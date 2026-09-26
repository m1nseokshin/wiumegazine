// 대학 엠블럼을 '보이는 크기'로 맞춰 그린다(인스타 카드의 marks.js와 같은 원리).
// 이미지 파일의 여백이 대학마다 달라서, measure_marks.mjs가 잰 마크 영역(bbox)만 보이게 잘라 같은 지름으로 맞춘다.
// object-view-box는 사파리가 지원하지 않아서 overflow:hidden 상자 안에서 이미지를 옮기는 방식으로 자른다.
import { marks } from '@/lib/content';

export default function Emblem({ id, size, name, className }: { id?: string | null; size: number; name?: string; className?: string }) {
  const m = id ? marks[id] : undefined;
  if (!m) {
    return name ? (
      <span className={className} aria-label={name} style={{ width: size, height: size, borderRadius: '50%', background: 'var(--paper-contents)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.3, fontWeight: 700, color: 'var(--ink-2)', flex: 'none' }}>
        {name.slice(0, 1)}
      </span>
    ) : null;
  }
  const d = size * (m.optical ?? 1);
  const [w, h] = m.aspect >= 1 ? [d, d / m.aspect] : [d * m.aspect, d];
  const scale = w / m.bbox.w;
  return (
    <span className={`emblem${m.shape === 'circle' ? ' emblem-circle' : ''} ${className ?? ''}`} role="img" aria-label={name ?? ''} style={{ width: w, height: h, overflow: 'hidden', display: 'inline-block', flex: 'none', position: 'relative' }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={m.src} alt="" draggable={false} loading="lazy"
        style={{ position: 'absolute', width: m.natural.w * scale, height: m.natural.h * scale, left: -m.bbox.x * scale, top: -m.bbox.y * scale }} />
    </span>
  );
}
