// WIU 로고 부품: w·i·u에서 떼어낸 조각(▼●◡▮), 심볼, 워드마크. 홈과 브랜드 페이지가 함께 쓴다.
/* ── 조각 ───────────────────────────────────────── 모든 조각은 원점 중심, 한 변 약 72 */
const SHAPE = {
  tri: 'M-36 -30H36L0 30Z',
  dot: 'M0 -30A30 30 0 1 1 0 30A30 30 0 1 1 0 -30Z',
  cup: 'M-36 -32H36V-4A36 36 0 0 1 -36 -4Z',
  stem: 'M-12 -30H12A6 6 0 0 1 18 -24V24A6 6 0 0 1 12 30H-12A6 6 0 0 1 -18 24V-24A6 6 0 0 1 -12 -30Z'
} as const;
export type Kind = keyof typeof SHAPE;

export function Piece({ kind, fill = 'currentColor' }: { kind: Kind; fill?: string }) {
  return <path d={SHAPE[kind]} fill={fill} />;
}

// 정적 로고(심볼·워드마크). size는 px, tone은 바탕
export function Symbol({ size = 120, tone = 'blue' }: { size?: number; tone?: 'blue' | 'ink' | 'white' | 'tile' | 'dark' }) {
  const bg = tone === 'tile' ? 'var(--brand)' : tone === 'dark' ? '#17171a' : 'none';
  const fg = tone === 'blue' ? 'var(--brand)' : tone === 'ink' ? 'var(--ink)' : tone === 'dark' ? '#4d94ff' : '#fff';
  return (
    <svg viewBox="0 0 256 256" width={size} height={size} role="img" aria-label="WIU 심볼">
      {bg !== 'none' && <rect width="256" height="256" rx="60" fill={bg} />}
      <g fill={fg}>
        <g transform="translate(128 78) scale(1.15)"><Piece kind="dot" /></g>
        <g transform="translate(78 170) scale(1.15)"><Piece kind="tri" /></g>
        <g transform="translate(178 170) scale(1.15)"><Piece kind="cup" /></g>
      </g>
    </svg>
  );
}

export function Wordmark({ height = 56, color = 'var(--ink)' }: { height?: number; color?: string }) {
  return (
    <svg viewBox="0 0 330 120" height={height} role="img" aria-label="wiu" style={{ display: 'block' }}>
      <g fill={color}>
        <g transform="translate(40 72)"><Piece kind="tri" /></g>
        <g transform="translate(108 72)"><Piece kind="tri" /></g>
        <g transform="translate(178 30) scale(.6)"><Piece kind="dot" /></g>
        <g transform="translate(178 74)"><Piece kind="stem" /></g>
        <g transform="translate(260 72)"><Piece kind="cup" /></g>
      </g>
    </svg>
  );
}
