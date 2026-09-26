'use client';
// 입시캘린더. 위에 달력(월 격자), 아래에 전체 일정 목록과 대학별 정시 모집군.
// 일정은 content/calendar.json — scripts/sync-calendar.mjs가 1차 출처를 받아 원문과 대조해 만든다.
// '오늘' 판단은 마운트 뒤에 한다(빌드 시점과 보는 시점이 달라서, 서버에서 정하면 화면이 어긋난다).
import Link from 'next/link';
import { motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import cal from '@/content/calendar.json';
import { admissionGroups } from '@/lib/content';
import { useI18n, useText, useWord } from '@/lib/i18n';
import HeaderTrigger from './HeaderTrigger';
import { EASE, useEnter } from './motion';
import c from './calendar.module.css';

type Ev = {
  id: string; from: string; to?: string;
  ko: { title: string; note: string }; en: { title: string; note: string };
  source: string; big?: boolean;
};
type Src = { ko: string; en: string; url: string | null };
type UnivItem = { from: string; to?: string; ko: { label: string }; en: { label: string } };
type UnivRow = { univ: string; group?: string; items: UnivItem[]; source: string };
type Holiday = { date: string; ko: string; en: string };

const T = {
  ko: {
    eyebrow: '입시캘린더', title: '2027학년도 주요 일정',
    lead: '수험생이 놓치면 안 되는 날만 모았어요. 모든 날짜는 1차 출처에서 그대로 가져와요.',
    prev: '이전 달', nextM: '다음 달', thisMonth: '이번 달로',
    week: ['일', '월', '화', '수', '목', '금', '토'],
    listT: '전체 일정', today: '오늘', past: '지남', dday: (n: number) => (n === 0 ? '오늘' : `D-${n}`),
    sourceLabel: '출처', selectedNone: '이 날에는 일정이 없어요',
    univT: '대학별 일정', univEmpty: '대학별 원서접수·합격 발표 일정은 모집요강 원문을 확인한 뒤에 올려요.',
    groupsT: '원서 쓸 때', groupsH: '대학별 정시 모집군',
    groupsP: '같은 군끼리는 한 곳만 지원할 수 있어요. 기사에서 모집요강과 대조한 값만 모았어요.',
    detail: '기사 보기',
    missingT: '아직 넣지 못한 일정',
    missing: '정시 원서접수와 등록 일정은 대학마다 달라요. 대교협 기본사항과 각 대학 모집요강 원문을 확인한 뒤에 올릴게요. 확인하지 못한 날짜는 적지 않아요.',
    more: '최신 기사 읽기'
  },
  en: {
    eyebrow: 'Admissions calendar', title: '2027 admissions key dates',
    lead: 'Only the dates you cannot afford to miss. Every date is taken straight from a primary source.',
    prev: 'Previous month', nextM: 'Next month', thisMonth: 'Jump to now',
    week: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    listT: 'All dates', today: 'Today', past: 'Past', dday: (n: number) => (n === 0 ? 'Today' : `D-${n}`),
    sourceLabel: 'Source', selectedNone: 'Nothing scheduled on this day',
    univT: 'By university', univEmpty: 'Per-university application and result dates will be added once checked against the official guidelines.',
    groupsT: 'Before you apply', groupsH: 'Regular-round groups by university',
    groupsP: 'Within the same group you can apply to only one. These are the values checked against official guidelines in our stories.',
    detail: 'Read',
    missingT: 'Not here yet',
    missing: 'Regular-round application and enrolment dates differ by university. We will add them once we have checked the KCUE framework and each set of official guidelines. We do not print dates we cannot verify.',
    more: 'Read the latest'
  }
};

const MONTH_LABEL = {
  ko: (y: number, m: number) => `${y}년 ${m}월`,
  en: (y: number, m: number) => `${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m - 1]} ${y}`
};
const MONTH_SHORT = { ko: (m: number) => `${m}월`, en: (m: number) => ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1] };

// 날짜는 'YYYY-MM-DD' 문자열로만 다룬다. 보는 사람의 시간대에 따라 하루가 밀리지 않게,
// '오늘'은 언제나 한국(Asia/Seoul) 기준으로 구한다. 문자열 비교만으로 앞뒤를 가릴 수 있다.
const KST = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' });
const kstToday = () => {
  const p = Object.fromEntries(KST.formatToParts(new Date()).map(x => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
};
// 다음 한국 자정까지 남은 시간(ms) — 탭을 열어 둔 채 날이 바뀌어도 따라가게 한다
const msToKstMidnight = () => {
  const now = new Date();
  const kstNow = new Date(now.getTime() + 9 * 3600000);
  const next = Date.UTC(kstNow.getUTCFullYear(), kstNow.getUTCMonth(), kstNow.getUTCDate() + 1);
  return next - kstNow.getTime() + 500;
};
const parse = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const utc = (s: string) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
const dayDiff = (a: string, b: string) => Math.round((utc(a) - utc(b)) / 86400000);
const monthOf = (s: string) => s.slice(0, 7);
const addMonth = (key: string, n: number) => {
  const [y, m] = key.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
};

export default function CalendarView() {
  const { lang } = useI18n();
  const t = T[lang];
  const enter = useEnter();
  const w = useWord();
  const tx = useText();
  const groups = admissionGroups();

  const events = cal.events as unknown as Ev[];
  const sources = cal.sources as unknown as Record<string, Src>;
  const univRows = ((cal as { universities?: unknown }).universities ?? []) as UnivRow[];
  // 공휴일은 날짜로 바로 찾을 수 있게 표로 만든다
  const holidays = useMemo(() => {
    const map = new Map<string, Holiday[]>();
    for (const h of (((cal as { holidays?: unknown }).holidays ?? []) as Holiday[])) {
      const list = map.get(h.date) ?? [];
      list.push(h); map.set(h.date, list);
    }
    return map;
  }, []);

  // 오늘(한국 기준). 서버 렌더와 첫 클라이언트 렌더를 맞추려고 null로 시작한다.
  const [today, setToday] = useState<string | null>(null);
  const [sel, setSel] = useState<string | null>(null);

  // 일정이 걸친 달 + 오늘이 있는 달까지 빈 달 없이 이어 붙인다(오늘 달로 열 수 있게)
  const months = useMemo(() => {
    let min = monthOf(events[0].from), max = min;
    for (const e of events) {
      min = [min, monthOf(e.from)].sort()[0];
      max = [max, monthOf(e.to ?? e.from)].sort()[1];
    }
    if (today) { min = [min, monthOf(today)].sort()[0]; max = [max, monthOf(today)].sort()[1]; }
    const out: string[] = [];
    for (let k = min; k <= max; k = addMonth(k, 1)) out.push(k);
    return out;
  }, [events, today]);

  // 첫 화면은 수능이 있는 달(서버와 같아야 한다) → 마운트 직후 오늘이 있는 달로 옮긴다
  const examMonth = monthOf(events.find(e => e.big && e.id === 'exam')?.from ?? events[0].from);
  const [month, setMonth] = useState(examMonth);

  // 오늘을 읽고, 한국 자정이 지나면 다시 읽는다
  useEffect(() => {
    let timer: number;
    const tick = () => {
      const d = kstToday();
      setToday(d);
      setMonth(monthOf(d));            // 들어오면 오늘이 있는 달로
      timer = window.setTimeout(tick, msToKstMidnight());
    };
    tick();
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 키보드로 옮겨 다니는 커서. 한 칸만 탭에 잡히고(roving tabindex) 방향키로 움직인다.
  const [cursor, setCursor] = useState<string | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const mi = Math.max(0, months.indexOf(month));
  const setMi = (next: number) => setMonth(months[Math.min(months.length - 1, Math.max(0, next))]);

  // 방향키로 날짜를 옮긴다. 달을 넘어가면 달도 함께 넘긴다.
  const moveCursor = (fromKey: string, deltaDays: number) => {
    const [yy, mm, dd] = fromKey.split('-').map(Number);
    const d = new Date(Date.UTC(yy, mm - 1, dd + deltaDays));
    const next = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
    const key = monthOf(next);
    if (!months.includes(key)) return;          // 다루는 범위 밖으로는 나가지 않는다
    setCursor(next);
    if (key !== month) setMonth(key);
    requestAnimationFrame(() => gridRef.current?.querySelector<HTMLButtonElement>(`[data-key="${next}"]`)?.focus());
  };
  const onGridKey = (e: ReactKeyboardEvent, key: string) => {
    const step: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (e.key in step) { e.preventDefault(); moveCursor(key, step[e.key]); return; }
    if (e.key === 'Home') { e.preventDefault(); moveCursor(key, 1 - Number(key.slice(8))); return; }
    if (e.key === 'End') { e.preventDefault(); moveCursor(key, daysInMonth - Number(key.slice(8))); return; }
    if (e.key === 'PageUp') { e.preventDefault(); setMi(mi - 1); setCursor(null); return; }
    if (e.key === 'PageDown') { e.preventDefault(); setMi(mi + 1); setCursor(null); return; }
  };

  const nextId = today
    ? events.filter(e => (e.to ?? e.from) >= today).sort((a, b) => a.from.localeCompare(b.from))[0]?.id
    : undefined;

  const [y, m] = months[mi].split('-').map(Number);
  const first = new Date(y, m - 1, 1);
  const daysInMonth = new Date(y, m, 0).getDate();
  const lead = first.getDay();                       // 1일 앞의 빈 칸(일요일 시작)
  // 탭으로 처음 들어올 때 잡히는 칸
  const monthKey = (d: number) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const cells: (number | null)[] = [...Array(lead).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);

  const focusKey = (sel && monthOf(sel) === month) ? sel
    : (today && monthOf(today) === month) ? today
    : monthKey(1);

  const onDay = (day: number) => {
    const key = `${y}-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return events.filter(e => key >= e.from && key <= (e.to ?? e.from));
  };

  const fmtDay = (key: string) => {
    const d = parse(key);
    return `${MONTH_SHORT[lang](d.getMonth() + 1)} ${d.getDate()}${lang === 'ko' ? '일' : ''} (${t.week[d.getDay()]})`;
  };
  const fmtRange = (e: Ev) => {
    const a = parse(e.from);
    const head = `${MONTH_SHORT[lang](a.getMonth() + 1)} ${a.getDate()}${lang === 'ko' ? '일' : ''}`;
    if (!e.to) return `${head} (${t.week[a.getDay()]})`;
    const b = parse(e.to);
    const tail = a.getMonth() === b.getMonth()
      ? `${b.getDate()}${lang === 'ko' ? '일' : ''}`
      : `${MONTH_SHORT[lang](b.getMonth() + 1)} ${b.getDate()}${lang === 'ko' ? '일' : ''}`;
    return `${head} – ${tail}`;
  };

  const selEvents = sel ? events.filter(e => sel >= e.from && sel <= (e.to ?? e.from)) : [];

  return (
    <div className={`wrap ${c.page}`}>
      <div className={c.head}>
        <div className="eyebrow">{t.eyebrow}</div>
        <h1 className={c.title}>{t.title}</h1>
        <p className={c.lead}>{t.lead}</p>
      </div>

      {/* 여기부터가 본문 — 달력이 헤더에 닿으면 헤더가 바 형태로 바뀐다 */}
      <HeaderTrigger />

      {/* ── 달력 ───────────────────────────────────────── */}
      <section className={c.calBox}>
        <div className={c.calHead}>
          <h2 className={c.month}>{MONTH_LABEL[lang](y, m)}</h2>
          <div className={c.nav}>
            <button onClick={() => setMi(mi - 1)} disabled={mi === 0} aria-label={t.prev}>←</button>
            <button onClick={() => setMi(mi + 1)} disabled={mi === months.length - 1} aria-label={t.nextM}>→</button>
          </div>
        </div>

        <div className={c.grid} ref={gridRef}>
          {t.week.map((d, i) => <div key={d} className={c.wd} data-end={i === 0 || i === 6 ? '' : undefined} aria-hidden>{d}</div>)}
          {cells.map((day, i) => {
            if (day == null) return <div key={`b${i}`} className={c.blank} />;
            const key = `${y}-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const list = onDay(day);
            const isToday = today === key;
            const isSel = sel === key;
            const big = list.some(e => e.big);
            const starts = list.filter(e => e.from === key);
            const hol = holidays.get(key);
            const holName = hol ? (lang === 'en' ? hol[0].en : hol[0].ko) : null;
            return (
              <button key={key} type="button" data-key={key}
                className={`${c.day} ${list.length ? c.hasEv : ''} ${big ? c.hasBig : ''} ${isToday ? c.isToday : ''} ${isSel ? c.isSel : ''} ${holName ? c.isHoliday : ''}`}
                data-end={i % 7 === 0 || i % 7 === 6 ? '' : undefined}
                tabIndex={key === (cursor ?? focusKey) ? 0 : -1}
                onKeyDown={ev => onGridKey(ev, key)}
                onFocus={() => setCursor(key)}
                onClick={() => setSel(isSel ? null : key)}
                aria-pressed={isSel}
                aria-label={[`${MONTH_SHORT[lang](m)} ${day}`, holName, ...list.map(e => (lang === 'en' ? e.en : e.ko).title)].filter(Boolean).join(' · ')}>
                <span className={c.dayNo}>{day}</span>
                {holName ? <span className={c.dayHol}>{holName}</span> : null}
                {starts.length ? (
                  <span className={c.dayEv}>{starts.map(e => (lang === 'en' ? e.en : e.ko).title).join(' · ')}</span>
                ) : list.length ? <span className={c.dayDot} aria-hidden /> : null}
              </button>
            );
          })}
        </div>

        {/* 고른 날의 일정 */}
        {sel ? (
          <div className={c.picked}>
            <b>{fmtDay(sel)}</b>
            {holidays.get(sel)?.length ? (
              <span className={c.pickedHol}>{holidays.get(sel)!.map(h => (lang === 'en' ? h.en : h.ko)).join(' · ')}</span>
            ) : null}
            {selEvents.length ? (
              <ul>
                {selEvents.map(e => {
                  const body = lang === 'en' ? e.en : e.ko;
                  return <li key={e.id}><strong>{body.title}</strong><span>{body.note}</span></li>;
                })}
              </ul>
            ) : holidays.get(sel)?.length ? null : <p>{t.selectedNone}</p>}
          </div>
        ) : null}
      </section>

      {/* ── 전체 일정(보조) ────────────────────────────── */}
      <section className={c.listSec}>
        <div className="eyebrow">{t.listT}</div>
        <ol className={c.list}>
          {events.map((e, i) => {
            const end = e.to ?? e.from;
            const past = today ? end < today : false;
            const isToday = today ? e.from <= today && today <= end : false;
            const isNext = e.id === nextId;
            const left = today ? dayDiff(e.from, today) : null;
            const src = sources[e.source];
            const body = lang === 'en' ? e.en : e.ko;
            return (
              <motion.li key={e.id} className={`${c.row} ${past ? c.isPast : ''} ${e.big ? c.isBig : ''} ${isNext ? c.isNext : ''}`}
                initial={enter ? { opacity: 0, y: 12 } : false} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: Math.min(i, 6) * 0.04, ease: EASE }}>
                <div className={c.when}>
                  <b>{fmtRange(e)}</b>
                  {isToday ? <span className={c.badgeNow}>{t.today}</span>
                    : isNext && left != null && left > 0 ? <span className={c.badgeNext}>{t.dday(left)}</span>
                    : past ? <span className={c.badgePast}>{t.past}</span> : null}
                </div>
                <div className={c.what}>
                  <h3>{body.title}</h3>
                  <p>{body.note}</p>
                  <div className={c.src}>
                    {t.sourceLabel}: {src.url ? <a href={src.url} target="_blank" rel="noreferrer">{src[lang]} ↗</a> : src[lang]}
                  </div>
                </div>
              </motion.li>
            );
          })}
        </ol>
      </section>

      {/* ── 대학별 일정(모집요강에서 확인한 것만) ──────── */}
      {univRows.length ? (
        <section className={c.univ}>
          <div className="eyebrow">{t.univT}</div>
          <ul className={c.uList}>
            {univRows.map(u => (
              <li key={u.univ} className={c.uRow}>
                <div className={c.uName}>
                  {w(u.univ)}{u.group ? <span className={c.uGroup}>{w(u.group)}</span> : null}
                </div>
                <ul className={c.uItems}>
                  {u.items.map((it, k) => (
                    <li key={k}>
                      <b>{fmtRange(it as unknown as Ev)}</b>
                      <span>{(lang === 'en' ? it.en : it.ko).label}</span>
                    </li>
                  ))}
                </ul>
                <div className={c.src}>
                  {t.sourceLabel}: {sources[u.source]?.url
                    ? <a href={sources[u.source].url as string} target="_blank" rel="noreferrer">{sources[u.source][lang]} ↗</a>
                    : sources[u.source]?.[lang]}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* ── 대학별 정시 모집군 ─────────────────────────── */}
      {groups.length ? (
        <section className={c.groups}>
          <div className="eyebrow">{t.groupsT}</div>
          <h2 className={c.groupsH}>{t.groupsH}</h2>
          <p className={c.groupsP}>{t.groupsP}</p>
          <ul className={c.gList}>
            {groups.map((g, i) => (
              <li key={g.univ + g.field + g.group + i} className={c.gRow}>
                <span className={c.gTag} data-g={g.group}>{w(g.group)}</span>
                <span className={c.gUniv}>{w(g.univ)}</span>
                <span className={c.gField}>{w(g.field)}{g.note ? ` · ${tx(g.note)}` : ''}</span>
                <Link href={`/story/${g.slug}/`} className={c.gLink}>{t.detail} →</Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className={c.note}>
        <div className="eyebrow">{t.missingT}</div>
        <p>{t.missing}</p>
        {univRows.length ? null : <p>{t.univEmpty}</p>}
        <Link href="/news/" className={c.link}>{t.more} →</Link>
      </div>
    </div>
  );
}
