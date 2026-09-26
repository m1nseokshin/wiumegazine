// 콘텐츠 타입과 로더. content/*.json은 scripts/sync-content.mjs가 인스타 파이프라인(runs/)에서 만든다.
import postsJson from '@/content/posts.json';
import marksJson from '@/content/marks.json';
import photoOverridesJson from '@/content/photo-overrides.json';

export type Series = 'top10' | 'versus' | 'tier' | 'issue';
export const SERIES: { id: Series | 'all'; label: string; desc: string }[] = [
  { id: 'all', label: '전체', desc: '' },
  { id: 'top10', label: 'TOP 10', desc: '전국 경쟁률 순위 연재' },
  { id: 'versus', label: '대학 비교', desc: '두 대학, 같은 학과를 나란히' },
  { id: 'tier', label: '지역 티어', desc: '지역별 4년제 대학 지도' },
  { id: 'issue', label: '이슈 스토리', desc: '정책·뉴스를 숫자로' }
];
export const seriesLabel = (s: Series) => SERIES.find(x => x.id === s)?.label ?? '';

export type MarkRef = { name: string; mark?: string | null };
export type Cell = { v: string | null; unit?: string; sub?: string; na?: string };
export type Slide = {
  n: number;
  template_id: string;
  kicker?: string;
  headline?: string;
  sub?: string;
  basis?: string;
  footnote?: string;
  note?: string;
  // cover-hook
  emblems?: MarkRef[];
  // versus
  sides?: { name: string; mark?: string; tag?: string }[];
  rows?: { label: string; note?: string; a: Cell; b: Cell; better: 'a' | 'b' | null }[] | PhotoRow[];
  strip?: { label: string; note?: string; items: MarkRef[] };
  // explainer
  points?: { h: string; p?: string }[];
  cta?: string;
  cta_sub?: string;
  // rank-list / contract-list / reels-rank
  items?: RankItem[];
  // tier-list
  tiers?: { tier: string; items: MarkRef[] }[];
  // univ-groups
  groups?: { label: string; note?: string; hi?: boolean; items: MarkRef[] }[];
  // photo-split
  photo?: string;
  credit?: string;
  creditUrl?: string;   // 사진 출처 페이지(라이선스 표기용)
  no?: number;
  mark?: string;
  body?: { t: string; hi?: boolean }[];
  // photo-list
  others?: { label: string; items: MarkRef[] };
};
export type PhotoRow = { name: string; mark?: string; head?: string; desc?: string; photo?: string };
export type RankItem = {
  rank?: number; krank?: number; univ: string; unit?: string; mark?: string | null; univ_mark?: string; company?: string; chip?: string;
  ratio?: number; recruit?: number; applicants?: number;
  r27_label?: string; r26_label?: string; change?: number;
};
export type Post = {
  slug: string; date: string; series: Series;
  kicker: string; title: string; headline: string; sub: string;
  emblems: MarkRef[]; caption: string; hashtags: string[]; instagram: string | null;
  slides: Slide[];
};
export type Mark = { src: string; natural: { w: number; h: number }; bbox: { x: number; y: number; w: number; h: number }; aspect: number; optical: number; shape?: string | null };

// 사진 교체표(content/photo-overrides.json). 흐린 사진 등을 출처가 분명한 새 사진으로 바꾼다.
// posts.json은 파이프라인이 다시 만들기 때문에 거기를 고치지 않고, 불러올 때 여기서 덮어쓴다.
type PhotoOverride = { photo: string; credit?: string; creditUrl?: string };
const PHOTO_OVERRIDES = Object.fromEntries(
  Object.entries(photoOverridesJson as Record<string, unknown>).filter(([k]) => !k.startsWith('_'))
) as Record<string, PhotoOverride>;
const withPhotoOverrides = (list: Post[]): Post[] => list.map(p => ({
  ...p,
  slides: p.slides.map(s => {
    const o = s.photo ? PHOTO_OVERRIDES[s.photo] : undefined;
    return o ? { ...s, photo: o.photo, credit: o.credit ?? s.credit, creditUrl: o.creditUrl } : s;
  })
}));

export const posts = withPhotoOverrides(postsJson as unknown as Post[]);
export const marks = marksJson as unknown as Record<string, Mark>;
export const getPost = (slug: string) => posts.find(p => p.slug === slug);

// 게시물에서 가장 센 숫자(카드·랭킹용): 순위표 1위 또는 비교표의 가장 큰 경쟁률.
// label = 한국어 표시용(대학 + 분야 + 항목), univ/what = 번역용 조각
export type Stat = { label: string; value: number; univ: string; what: string };
const subjectOf = (p: Post) => (p.kicker.includes('·') ? p.kicker.split('·').pop()!.trim() : '');
export function headlineStat(p: Post): Stat | null {
  let best: Stat | null = null;
  const subj = subjectOf(p);
  for (const s of p.slides) {
    for (const it of s.items ?? []) if (typeof it.ratio === 'number' && (!best || it.ratio > best.value)) best = { label: `${it.univ} ${it.unit ?? ''}`.trim(), value: it.ratio, univ: it.univ, what: it.unit ?? '' };
    if (s.sides) for (const r of (s.rows ?? []) as { label: string; a: Cell; b: Cell }[]) for (const [i, c] of [r.a, r.b].entries()) {
      const v = c?.v != null && c.unit?.includes(':') ? Number(c.v) : NaN;
      const univ = s.sides[i]?.name ?? '';
      if (!Number.isNaN(v) && (!best || v > best.value)) best = { label: [univ, subj, r.label].filter(Boolean).join(' '), value: v, univ, what: r.label };
    }
  }
  return best;
}
export const fmtDate = (d: string) => d.replace(/^(\d{4})-(\d{2})-(\d{2})$/, '$1.$2.$3');

// 목록의 키 이미지: 실사가 있으면 사진, 없으면 등장 대학 엠블럼을 모아 쓴다(카드에 쓴 자산 그대로).
export type KeyVisual = { photo: string | null; emblems: MarkRef[] };
const pushMark = (out: MarkRef[], seen: Set<string>, name?: string, mark?: string | null) => {
  if (!mark || seen.has(mark)) return;
  seen.add(mark); out.push({ name: name ?? '', mark });
};
export function keyVisual(p: Post): KeyVisual {
  for (const s of p.slides) {
    if (s.photo) return { photo: '/' + s.photo.replace(/^\/+/, ''), emblems: [] };
    for (const r of (s.rows ?? []) as PhotoRow[]) if (r?.photo) return { photo: '/' + r.photo.replace(/^\/+/, ''), emblems: [] };
  }
  const out: MarkRef[] = [];
  const seen = new Set<string>();
  for (const e of p.emblems ?? []) pushMark(out, seen, e.name, e.mark);
  for (const s of p.slides) {
    for (const d of s.sides ?? []) pushMark(out, seen, d.name, d.mark);
    for (const it of s.items ?? []) pushMark(out, seen, it.univ, it.mark ?? it.univ_mark);
    for (const t of s.tiers ?? []) for (const it of t.items) pushMark(out, seen, it.name, it.mark);
    for (const g of s.groups ?? []) for (const it of g.items) pushMark(out, seen, it.name, it.mark);
    for (const it of s.strip?.items ?? []) pushMark(out, seen, it.name, it.mark);
    if (out.length >= 4) break;
  }
  return { photo: null, emblems: out.slice(0, 4) };
}

// 원서 쓸 때 확인하는 대학별 정시 모집군. 게시물에서 '모집군' 행을 그대로 긁어온다.
// 날짜를 새로 만들지 않는 것과 같은 원칙 — 파이프라인이 모집요강과 대조한 값만 쓴다.
export type GroupRow = { univ: string; group: string; note?: string; field: string; slug: string; source: string };
export function admissionGroups(): GroupRow[] {
  const out: GroupRow[] = [];
  const seen = new Set<string>();
  for (const p of posts) {
    // 키커 뒤쪽이 분야(예: '대학 비교 · 디자인' → 디자인)
    const field = p.kicker.includes('·') ? p.kicker.split('·').pop()!.trim() : p.kicker.trim();
    for (const s of p.slides) {
      if (!s.sides) continue;
      for (const r of (s.rows ?? []) as { label: string; a: Cell; b: Cell }[]) {
        if (!/모집군/.test(r.label ?? '')) continue;
        for (const [i, cell] of [r.a, r.b].entries()) {
          const univ = s.sides[i]?.name;
          if (!univ || cell?.v == null) continue;
          const key = univ + '|' + field + '|' + cell.v;
          if (seen.has(key)) continue;
          seen.add(key);
          out.push({ univ, group: String(cell.v), note: cell.sub, field, slug: p.slug, source: s.footnote ?? '' });
        }
      }
    }
  }
  return out.sort((a, b) => a.group.localeCompare(b.group, 'ko') || a.univ.localeCompare(b.univ, 'ko'));
}
