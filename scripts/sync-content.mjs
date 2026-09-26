// 인스타 파이프라인의 결과물(runs/*/post-NNN/04_copy.json)을 웹 매거진 콘텐츠로 옮긴다.
//   → content/posts.json (게시물 목록 + 슬라이드 데이터), content/marks.json (엠블럼 실측값)
//   → public/marks/* (엠블럼·기업 로고), public/photos/* (대학 실사), public/fonts/* (Pretendard)
// 수치는 새로 만들지 않는다. 카드에 들어간 카피·수치를 그대로 쓴다(출처 대조는 파이프라인이 이미 했다).
//
// 파이프라인 폴더(../runs, ../brand)가 없는 환경(웹 소스만 따로 받은 경우)에서는
// 이미 만들어져 있는 content/*.json·public/* 을 그대로 두고 건너뛴다. 그래야 npm run dev·build가 돈다.
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync, copyFileSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const WEB = join(dirname(fileURLToPath(import.meta.url)), '..');
const ROOT = join(WEB, '..');
const RUNS = join(ROOT, 'runs');
const BRAND = join(ROOT, 'brand', 'assets');
const mk = d => mkdirSync(d, { recursive: true });
const readJson = f => JSON.parse(readFileSync(f, 'utf8'));
const warn = m => console.warn(`  · ${m}`);

const skipped = [];
let posts = null;      // runs/ 에서 다시 만든 경우에만 채운다
let outMarks = null;   // brand/assets 에서 다시 만든 경우에만 채운다

// ── 게시물 ────────────────────────────────────────────────
if (existsSync(RUNS)) {
  // 인스타 게시 주소: 07_publish.json에 있으면 그걸 쓰고, 없으면 content/instagram.json(수동 기록)에서 찾는다.
  const igManual = existsSync(join(WEB, 'content', 'instagram.json')) ? readJson(join(WEB, 'content', 'instagram.json')) : {};
  posts = [];
  for (const day of readdirSync(RUNS).filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort()) {
    for (const p of readdirSync(join(RUNS, day)).filter(x => /^post-\d+$/.test(x))) {
      // 조회수 개선판(v2)이 있으면 그 카피를 쓴다
      const v2 = join(RUNS, day, 'v2', p, '04_copy.json');
      const f = existsSync(v2) ? v2 : join(RUNS, day, p, '04_copy.json');
      if (!existsSync(f)) continue;
      const c = readJson(f);
      let ig = igManual[p] || null;   // 빈 문자열('아직 주소 없음')도 없는 것으로 본다
      const pub = join(RUNS, day, p, '07_publish.json');
      if (!ig && existsSync(pub)) ig = (readFileSync(pub, 'utf8').match(/https:\/\/www\.instagram\.com\/wiumagazine\/p\/[\w-]+\//) || [null])[0];
      const slides = (c.slides ?? []).filter(s => !s.pending_layout);
      const body = slides.length ? slides : (c.reels ?? []);
      const cover = body.find(s => (s.template_id ?? c.template_id) === 'cover-hook') ?? body[0];
      const kinds = new Set(body.map(s => s.template_id ?? c.template_id));
      const series = kinds.has('rank-list') || kinds.has('contract-list') ? 'top10' : kinds.has('tier-list') ? 'tier' : kinds.has('versus') ? 'versus' : 'issue';
      posts.push({
        slug: p, date: day, series,
        kicker: cover?.kicker ?? '', title: (cover?.headline ?? '').replace(/\n/g, ' '), headline: cover?.headline ?? '', sub: cover?.sub ?? '',
        emblems: cover?.emblems ?? (body[0]?.tiers ? body[0].tiers.flatMap(t => t.items).slice(0, 4) : []),
        caption: c.caption ?? c.reels_caption ?? '', hashtags: c.hashtags ?? c.reels_hashtags ?? [],
        instagram: ig,
        slides: body.map(s => ({ ...s, template_id: s.template_id ?? c.template_id }))
      });
    }
  }
  posts.sort((a, b) => b.slug.localeCompare(a.slug, 'en', { numeric: true }));
  mk(join(WEB, 'content'));
  writeFileSync(join(WEB, 'content', 'posts.json'), JSON.stringify(posts));
} else {
  skipped.push(`게시물(runs/ 없음) → content/posts.json 그대로`);
}

// ── 엠블럼·사진·폰트 ──────────────────────────────────────
if (existsSync(join(BRAND, 'marks.json'))) {
  // 엠블럼: marks.json의 file 경로(brand/assets 기준)를 public/marks/<basename>으로 옮긴다
  const marks = readJson(join(BRAND, 'marks.json')).marks;
  mk(join(WEB, 'public', 'marks'));
  outMarks = {};
  for (const [id, m] of Object.entries(marks)) {
    const src = join(BRAND, m.file);
    if (!existsSync(src)) continue;
    const name = id.replace(':', '_') + '.' + (m.file.split('.').pop());
    copyFileSync(src, join(WEB, 'public', 'marks', name));
    outMarks[id] = { src: '/marks/' + name, natural: m.natural, bbox: m.bbox, aspect: m.aspect, optical: m.optical ?? 1, shape: m.shape ?? null };
  }
  writeFileSync(join(WEB, 'content', 'marks.json'), JSON.stringify(outMarks));

  // 사진
  if (existsSync(join(BRAND, 'photos'))) {
    mk(join(WEB, 'public', 'photos'));
    for (const f of readdirSync(join(BRAND, 'photos'))) if (!f.endsWith('.json')) copyFileSync(join(BRAND, 'photos', f), join(WEB, 'public', 'photos', f));
  }
} else {
  skipped.push('엠블럼·사진(brand/assets 없음) → content/marks.json·public/marks 그대로');
}

// 폰트
if (existsSync(join(ROOT, 'brand', 'fonts'))) {
  mk(join(WEB, 'public', 'fonts'));
  for (const f of readdirSync(join(ROOT, 'brand', 'fonts')).filter(x => x.endsWith('.woff2'))) copyFileSync(join(ROOT, 'brand', 'fonts', f), join(WEB, 'public', 'fonts', f));
} else {
  skipped.push('폰트(brand/fonts 없음) → public/fonts 그대로');
}

// ── 소개 페이지용 숫자 ────────────────────────────────────
// 모두 파이프라인 산출물에서 센다. 다시 만들지 못했으면 기존 stats.json을 둔다.
if (posts && outMarks) {
  const allRows = join(RUNS, '_src2027', 'all', 'all_rows.json');
  const stats = {
    posts: posts.length,
    series: Object.fromEntries(['top10', 'versus', 'tier', 'issue'].map(k => [k, posts.filter(p => p.series === k).length])),
    universities: existsSync(allRows) ? readJson(allRows).length : null,
    emblems: Object.keys(outMarks).filter(k => k.startsWith('univ:')).length,
    firstDate: posts.at(-1)?.date ?? null
  };
  writeFileSync(join(WEB, 'content', 'stats.json'), JSON.stringify(stats));
  console.log(`posts ${posts.length} · marks ${Object.keys(outMarks).length} · univs ${stats.universities}`);
  const noIg = posts.filter(p => !p.instagram).map(p => p.slug);
  if (noIg.length) console.log(`  · 인스타 주소가 없는 게시물 ${noIg.length}건 → content/instagram.json에 적어 주세요: ${noIg.join(', ')}`);
} else {
  skipped.push('소개 페이지 수치 → content/stats.json 그대로');
}

// ── 건너뛴 경우: 이미 있는 콘텐츠로 빌드가 되는지 확인 ────
if (skipped.length) {
  console.warn('sync-content: 파이프라인 산출물을 찾지 못해 일부를 건너뜁니다.');
  skipped.forEach(warn);
  const required = [
    ['content/posts.json', '게시물'],
    ['content/marks.json', '엠블럼 실측값'],
    ['content/stats.json', '소개 페이지 수치']
  ].filter(([f]) => !existsSync(join(WEB, f)));
  if (required.length) {
    console.error('\nsync-content: 빌드에 필요한 파일이 없습니다.');
    required.forEach(([f, what]) => console.error(`  ✗ ${f} (${what})`));
    console.error('\n이 저장소는 인스타 파이프라인과 나란히 두고 씁니다.');
    console.error('../runs 와 ../brand 가 있는 위치에 두고 다시 실행하세요.');
    process.exit(1);
  }
  console.warn('  → 이미 만들어져 있는 콘텐츠로 계속합니다.');
}
void basename;
