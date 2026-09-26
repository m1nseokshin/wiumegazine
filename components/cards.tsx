'use client';
// 홈과 뉴스가 함께 쓰는 카드 조각. 표시 규칙(메타·경쟁률·카드)을 한곳에 둔다.
// 스타일은 home.module.css를 그대로 쓴다(같은 모양이어야 하므로 복제하지 않는다).
import Link from 'next/link';
import { headlineStat, fmtDate, type Post } from '@/lib/content';
import { usePostText } from '@/lib/i18n';
import { useSeriesName } from './Chrome';
import Thumb from './Thumb';
import h from './home.module.css';

const fmtRatio = (v: number) => v.toFixed(2);

export function Meta({ p }: { p: Post }) {
  const sn = useSeriesName();
  return <div className={h.meta}><span className={h.cat}>{sn(p.series)}</span><span>{fmtDate(p.date)}</span></div>;
}

export function Stat({ p, big }: { p: Post; big?: boolean }) {
  const st = headlineStat(p);
  if (!st) return null;
  return <span className={`${h.stat} ${big ? h.statBig : ''} num`}>{fmtRatio(st.value)}<small>: 1</small></span>;
}

// 3열 격자에 들어가는 기사 카드
export function PostCard({ p }: { p: Post }) {
  const pt = usePostText(); const x = pt(p);
  return (
    <Link href={`/story/${p.slug}/`} className={h.card}>
      <Thumb p={p} size="md" className={h.cardImg} />
      <Meta p={p} />
      <h3 className={h.cardT}>{x.title}</h3>
      {x.sub ? <p className={h.cardS}>{x.sub}</p> : <p className={h.cardS}>{x.kicker}</p>}
      <div className={h.cardF}><span className={h.cardK}>{x.kicker}</span><Stat p={p} /></div>
    </Link>
  );
}
