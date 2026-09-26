// 입시캘린더 파이프라인. 1차 출처를 받아 → 원문을 저장하고 → 날짜를 뽑고 → 원문과 대조한 뒤 content/calendar.json을 만든다.
//   node scripts/sync-calendar.mjs            원문을 새로 받아 만든다
//   node scripts/sync-calendar.mjs --offline  저장된 원문만 써서 다시 만든다(네트워크 없이)
//   node scripts/sync-calendar.mjs --dry      만들지 않고 결과만 보여 준다
//   node scripts/sync-calendar.mjs --report   저장된 원문에서 찾은 일정 표를 그대로 보여 준다
//
// 원칙(이 저장소 공통): 날짜를 새로 만들지 않는다. 뽑은 날짜가 원문에 글자 그대로 있는지 코드로 대조하고,
// 하나라도 어긋나면 만들지 않는다. 받아올 수 없는 일정은 빈칸으로 두고 무엇이 없는지 알린다.
// 설명 문구(note)는 편집자가 쓰는 것이라 아래 사전에 두고, 날짜와 구분한다.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const WEB = join(dirname(fileURLToPath(import.meta.url)), '..');
const RAW = join(WEB, 'data', 'raw', 'calendar');
const OUT = join(WEB, 'content', 'calendar.json');
const MANUAL = join(WEB, 'content', 'calendar-manual.json');

const argv = process.argv.slice(2);
const has = f => argv.includes(f);
const OFFLINE = has('--offline'), DRY = has('--dry'), REPORT = has('--report');

// ── 출처 ──────────────────────────────────────────────────
const SOURCES = [
  {
    id: 'kice',
    url: 'https://www.suneung.re.kr/sub/info.do?m=0101&s=suneung',
    ko: '한국교육과정평가원 수능 홈페이지',
    en: 'KICE CSAT website',
    parse: parseKice
  }
];

// 공휴일 출처. 연휴가 원서·발표 일정과 겹치는지 보이게 하려고 함께 싣는다.
// 법정공휴일이 아닌 날(제헌절·노동절)은 빼고, 대체공휴일은 실제로 쉬는 날짜만 남긴다.
const HOLIDAY_API = y => `https://date.nager.at/api/v3/PublicHolidays/${y}/KR`;
const NOT_HOLIDAY = ['제헌절', '노동절'];   // 기념일이지만 쉬는 날은 아니다

// 업무 이름 → 화면에 쓸 제목·설명. 날짜는 원문에서만 오고, 이 사전은 말투만 담당한다.
const LABELS = {
  '시행기본계획 발표': {
    id: 'plan-basic',
    ko: { title: '수능 시행기본계획 발표', note: '출제 방향과 영역·과목 구성을 먼저 알리는 자리예요.' },
    en: { title: 'CSAT basic plan announced', note: "Sets out the exam's direction and subject structure." }
  },
  '시행세부계획 공고': {
    id: 'plan-detail',
    ko: { title: '수능 시행세부계획 공고', note: '시험일·시간·배점·응시 자격이 확정돼 공고돼요.' },
    en: { title: 'CSAT detailed plan published', note: 'Exam date, timetable, scoring and eligibility are fixed.' }
  },
  '원서 교부, 접수 및 변경': {
    id: 'apply',
    ko: { title: '수능 응시원서 접수', note: '재학생은 학교에서, 졸업생은 출신 학교나 교육청에서 접수해요.' },
    en: { title: 'CSAT registration', note: 'Current students register at school; graduates at their former school or the education office.' }
  },
  '시험 실시': {
    id: 'exam', big: true,
    ko: { title: '수능', note: '대학수학능력시험을 하루 동안 치러요.' },
    en: { title: 'CSAT', note: 'The College Scholastic Ability Test, held in a single day.' }
  },
  '문제 및 정답 이의신청': {
    id: 'objection',
    ko: { title: '문제·정답 이의신청', note: '시험이 끝난 뒤 며칠간 받아요.' },
    en: { title: 'Objections to questions and answers', note: 'Open for a few days after the exam.' }
  },
  '정답 확정': {
    id: 'answer-final',
    ko: { title: '정답 확정', note: '이의신청 심사를 마치고 정답을 확정해 공개해요.' },
    en: { title: 'Final answer key', note: 'Published once the objections have been reviewed.' }
  },
  '채점': {
    id: 'scoring',
    ko: { title: '채점', note: '이 기간에 채점을 해요.' },
    en: { title: 'Scoring', note: 'Papers are marked during this period.' }
  },
  '성적 통지': {
    id: 'score', big: true,
    ko: { title: '수능 성적 통지', note: '표준점수·백분위·등급이 함께 나와요. 정시 지원 전략은 이 성적표에서 시작해요.' },
    en: { title: 'CSAT scores released', note: 'Standard scores, percentiles and grades arrive together. Regular-round strategy starts here.' }
  }
};

// ── 도우미 ────────────────────────────────────────────────
const log = (...a) => console.log(...a);
const pad = n => String(n).padStart(2, '0');

// HTML → 줄 단위 텍스트
function toText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|tr|th|td|h\d|table|tbody|thead)>/gi, '\n')
    .replace(/<[^>]+>/g, '\n')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
    .split('\n').map(x => x.replace(/\s+/g, ' ').trim()).filter(Boolean)
    .join('\n');
}

async function load(src) {
  mkdirSync(RAW, { recursive: true });
  const file = join(RAW, `${src.id}.txt`);
  if (OFFLINE || REPORT) {
    if (!existsSync(file)) throw new Error(`저장된 원문이 없어요: ${file} (한 번은 --offline 없이 실행해야 해요)`);
    return readFileSync(file, 'utf8');
  }
  const res = await fetch(src.url, { headers: { 'user-agent': 'wiu-magazine/calendar (+https://www.instagram.com/wiumagazine/)' } });
  if (!res.ok) throw new Error(`${src.id}: HTTP ${res.status}`);
  const text = toText(await res.text());
  writeFileSync(file, text);            // 원문을 남겨 둔다(나중에 다시 대조할 수 있게)
  return text;
}

// ── 평가원 수능 홈페이지 파서 ──────────────────────────────
// "시험 일시 : 2026년 11월 19일(목)"에서 연도를 잡고,
// "주요 업무 추진 일정" 아래의 'M.D.(요일)' 값을 업무 이름과 짝지운다.
function parseKice(text) {
  const yearM = text.match(/시험 일시\s*:?\s*(\d{4})년\s*(\d{1,2})월\s*(\d{1,2})일/);
  if (!yearM) throw new Error('kice: 시험 일시를 찾지 못했어요');
  const year = Number(yearM[1]);

  const start = text.indexOf('주요 업무 추진 일정');
  if (start < 0) throw new Error('kice: 주요 업무 추진 일정 표를 찾지 못했어요');
  const lines = text.slice(start).split('\n');

  const DATE = /^(\d{1,2})\.(\d{1,2})\.(?:\([월화수목금토일]\))?(?:\s*~\s*(\d{1,2})\.(\d{1,2})\.(?:\([월화수목금토일]\))?)?$/;
  const found = [];
  let label = null;
  for (const line of lines) {
    if (LABELS[line]) { label = line; continue; }
    const m = line.match(DATE);
    if (m && label) {
      found.push({ label, raw: line, from: [year, +m[1], +m[2]], to: m[3] ? [year, +m[3], +m[4]] : null });
      label = null;
    }
  }
  if (!found.length) throw new Error('kice: 일정 행을 읽지 못했어요');
  return { year, rows: found };
}

// ── 공휴일 ────────────────────────────────────────────────
async function loadHolidays(years) {
  const out = [];
  for (const y of years) {
    const file = join(RAW, `holidays-${y}.json`);
    let raw;
    if (OFFLINE || REPORT) {
      if (!existsSync(file)) throw new Error(`저장된 공휴일 원문이 없어요: ${file}`);
      raw = readFileSync(file, 'utf8');
    } else {
      const res = await fetch(HOLIDAY_API(y));
      if (!res.ok) throw new Error(`holidays ${y}: HTTP ${res.status}`);
      raw = await res.text();
      writeFileSync(file, raw);
    }
    for (const h of JSON.parse(raw)) {
      if (NOT_HOLIDAY.includes(h.localName)) continue;
      out.push({ date: h.date, ko: h.localName, en: h.name });
    }
  }
  return out;
}

// ── 만들기 ────────────────────────────────────────────────
const iso = ([y, m, d]) => `${y}-${pad(m)}-${pad(d)}`;

async function main() {
  const events = [];
  const sources = {};
  const problems = [];

  for (const src of SOURCES) {
    const text = await load(src);
    const { year, rows } = src.parse(text);
    sources[src.id] = { ko: src.ko, en: src.en, url: src.url };

    if (REPORT) {
      log(`\n[${src.id}] ${year}년 · 찾은 일정 ${rows.length}건`);
      for (const r of rows) log(`  ${r.raw.padEnd(28)} ${r.label}`);
    }

    for (const r of rows) {
      // 원문 대조: 뽑은 날짜 표기가 원문에 글자 그대로 있어야 한다
      if (!text.includes(r.raw)) { problems.push(`${src.id}: '${r.raw}'를 원문에서 다시 찾지 못했어요`); continue; }
      const meta = LABELS[r.label];
      events.push({
        id: meta.id, from: iso(r.from), ...(r.to ? { to: iso(r.to) } : {}),
        ko: meta.ko, en: meta.en, source: src.id, ...(meta.big ? { big: true } : {}),
        rawDate: r.raw
      });
    }
  }

  // 손으로 넣은 일정(출처 필수)
  let manual = { sources: {}, events: [], universities: [] };
  if (existsSync(MANUAL)) manual = JSON.parse(readFileSync(MANUAL, 'utf8'));
  for (const [k, v] of Object.entries(manual.sources ?? {})) sources[k] = v;
  for (const e of manual.events ?? []) {
    if (!e.source || !sources[e.source]) { problems.push(`manual: '${e.id}'에 출처가 없어요`); continue; }
    if (!e.from) { problems.push(`manual: '${e.id}'에 날짜가 없어요`); continue; }
    events.push(e);
  }

  // 대학별 일정(정시 원서접수·합격 발표 등). 모집요강에서 확인한 것만 넣는다.
  const universities = [];
  for (const u of manual.universities ?? []) {
    if (!u.univ) { problems.push('manual.universities: 대학 이름이 없어요'); continue; }
    if (!u.source || !sources[u.source]) { problems.push(`manual.universities: '${u.univ}'에 출처가 없어요`); continue; }
    const items = (u.items ?? []).filter(it => {
      if (it.from) return true;
      problems.push(`manual.universities: '${u.univ}'의 '${it.ko?.label ?? it.label ?? '?'}'에 날짜가 없어요`);
      return false;
    });
    if (items.length) universities.push({ ...u, items });
  }

  events.sort((a, b) => a.from.localeCompare(b.from) || (a.to ?? '').localeCompare(b.to ?? ''));

  // 일정이 걸친 해의 공휴일(+ 다음 해까지 — 정시는 해를 넘긴다)
  const years = [...new Set(events.flatMap(e => [e.from.slice(0, 4), (e.to ?? e.from).slice(0, 4)]))].sort();
  const yearSet = [...new Set([...years, String(Number(years.at(-1)) + 1)])];
  const holidays = await loadHolidays(yearSet);
  holidays.sort((a, b) => a.date.localeCompare(b.date));

  const school = `${Number(events.find(e => e.id === 'exam')?.from.slice(0, 4) ?? 0) + 1}학년도`;
  const out = { year: school, generatedAt: new Date().toISOString().slice(0, 10), sources, events, universities, holidays };

  log(`\n일정 ${events.length}건 · 대학별 ${universities.length}곳 · 공휴일 ${holidays.length}일 · 출처 ${Object.keys(sources).length}곳 · ${school}`);
  for (const e of events) log(`  ${e.from}${e.to ? `~${e.to}` : '        '}  ${e.ko.title}  [${e.source}]`);

  if (problems.length) {
    console.error('\n대조에서 걸린 항목이 있어 만들지 않았어요.');
    problems.forEach(p => console.error('  ✗ ' + p));
    process.exit(1);
  }
  if (DRY || REPORT) { log('\n(--dry/--report 이므로 파일은 그대로 둬요)'); return; }
  writeFileSync(OUT, JSON.stringify(out, null, 2) + '\n');
  log(`\n→ ${OUT.replace(WEB + '/', '')}`);
}

main().catch(e => { console.error('\nsync-calendar 실패: ' + e.message); process.exit(1); });
