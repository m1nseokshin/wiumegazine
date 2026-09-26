'use client';
// 목록용 키 이미지. 실사가 있으면 사진, 없으면 등장 대학 엠블럼을 모아 보인다(새 이미지를 만들지 않는다).
import { keyVisual, type Post } from '@/lib/content';
import Emblem from './Emblem';
import t from './thumb.module.css';

const EM_SIZE = { sm: 26, md: 40, lg: 92 } as const;
const EM_MAX = { sm: 3, md: 4, lg: 4 } as const;

export default function Thumb({ p, size = 'md', className }: { p: Post; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const kv = keyVisual(p);
  const cls = `${t.thumb} ${t[size]} ${className ?? ''}`;
  if (kv.photo) {
    return (
      <span className={cls} data-photo>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={kv.photo} alt="" loading="lazy" draggable={false} className={t.img} />
      </span>
    );
  }
  if (!kv.emblems.length) return <span className={`${cls} ${t.blank}`} aria-hidden />;
  return (
    <span className={cls} data-series={p.series} aria-hidden>
      <span className={t.marks}>
        {kv.emblems.slice(0, EM_MAX[size]).map((e, i) => (
          <Emblem key={(e.mark ?? '') + i} id={e.mark} size={EM_SIZE[size]} name={e.name} className={t.mark} />
        ))}
      </span>
    </span>
  );
}
