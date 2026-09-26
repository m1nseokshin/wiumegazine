// 영어 모드에서 한국어로 남는 문구를 찾는다. `node scripts/i18n-audit.mjs [--list]`
// 화면에 실제로 그려지는 필드만 본다(blocks.tsx·StoryView.tsx·Home.tsx 기준).
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tr, hasKo, setOverrides } from '../lib/ko-en.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = f => JSON.parse(readFileSync(join(ROOT, f), 'utf8'));
const posts = read('content/posts.json');
const en = read('content/en.json');
const strings = existsSync(join(ROOT, 'content/en-strings.json')) ? read('content/en-strings.json') : {};
setOverrides(strings);

const miss = new Map(); // 원문 → { field, count }
const seen = { total: 0, ok: 0 };
const check = (field, v, where) => {
  if (!hasKo(v)) return;
  seen.total++;
  const t = tr(v);
  if (t.ok) { seen.ok++; return; }
  const m = miss.get(v) ?? { field, count: 0, where };
  m.count++; miss.set(v, m);
};

for (const p of posts) {
  // 게시물 메타는 en.json이 담당
  if (!en[p.slug]) check('en.json 누락', p.title, p.slug);
  check('caption', p.caption, p.slug);
  for (const h of p.hashtags ?? []) check('hashtag', h, p.slug);
  for (const s of p.slides) {
    const w = `${p.slug}#${s.n}`;
    check('slide.kicker', s.kicker, w); check('slide.headline', s.headline, w); check('slide.sub', s.sub, w);
    check('slide.basis', s.basis, w); check('slide.note', s.note, w); check('slide.footnote', s.footnote, w);
    check('slide.cta', s.cta, w); check('slide.cta_sub', s.cta_sub, w); check('slide.credit', s.credit, w);
    for (const pt of s.points ?? []) { check('points.h', pt.h, w); check('points.p', pt.p, w); }
    for (const d of s.sides ?? []) { check('sides.name', d.name, w); check('sides.tag', d.tag, w); }
    for (const r of s.rows ?? []) {
      check('rows.label', r.label, w); check('rows.note', r.note, w); check('rows.name', r.name, w);
      check('rows.head', r.head, w); check('rows.desc', r.desc, w);
      for (const c of [r.a, r.b]) if (c) { check('cell.unit', c.unit, w); check('cell.sub', c.sub, w); check('cell.na', c.na, w); check('cell.v', c.v, w); }
    }
    for (const it of s.items ?? []) { check('items.univ', it.univ, w); check('items.unit', it.unit, w); check('items.chip', it.chip, w); check('items.company', it.company, w); }
    for (const t of s.tiers ?? []) for (const u of t.items) check('mark.name', u.name, w);
    for (const g of s.groups ?? []) { check('groups.label', g.label, w); check('groups.note', g.note, w); for (const u of g.items) check('mark.name', u.name, w); }
    if (s.strip) { check('strip.label', s.strip.label, w); check('strip.note', s.strip.note, w); for (const u of s.strip.items) check('mark.name', u.name, w); }
    if (s.others) { check('others.label', s.others.label, w); for (const u of s.others.items) check('mark.name', u.name, w); }
    for (const b of s.body ?? []) check('body.t', b.t, w);
  }
}

const pct = seen.total ? ((seen.ok / seen.total) * 100).toFixed(1) : '100.0';
console.log(`번역 커버리지 ${pct}%  (${seen.ok}/${seen.total} 문구) · 남은 원문 ${miss.size}종`);
const byField = {};
for (const [, m] of miss) byField[m.field] = (byField[m.field] ?? 0) + 1;
const rows = Object.entries(byField).sort((a, b) => b[1] - a[1]);
if (rows.length) console.log(rows.map(([f, n]) => `  ${f}: ${n}`).join('\n'));
if (process.argv.includes('--list')) {
  console.log('\n--- 남은 원문 ---');
  for (const [k, m] of [...miss].sort((a, b) => b[1].count - a[1].count)) console.log(`[${m.field} ×${m.count} ${m.where}] ${JSON.stringify(k)}`);
}
if (process.argv.includes('--json')) {
  const out = {};
  for (const [k] of miss) out[k] = '';
  console.log(JSON.stringify(out, null, 1));
}
