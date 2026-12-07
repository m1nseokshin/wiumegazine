'use client';
// 홈 벤토(2026-12-07 시안): 인트로 영상 아래, 우리 콘텐츠에서 나온 장면들이 타일마다 짧게 반복된다.
//   시안 1차: ① 티어 ⑥ 로고 ③ 지역 길 세 칸만 움직이고, 나머지(② 경쟁률 ④ D-day ⑤ 카드뉴스 ⑦ 문구)는 자리만 잡아 둔다.
//   화면에 보일 때만 반복하고, '동작 줄이기'면 각 타일의 마지막 장면을 멈춘 채 보여 준다.
import { AnimatePresence, motion, useAnimationFrame, useInView, useMotionValue, useReducedMotion, useTransform, type MotionValue } from 'motion/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Piece, type Kind } from './brand';
import b from './bento.module.css';

/* 단계별 머무는 시간(ms)대로 0,1,2…를 돌린다. 안 보이면 멈추고, 동작 줄이기면 rest 단계에 고정. */
function useStepLoop(durations: number[], active: boolean, rest: number) {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (reduce || !active) return;
    const t = setTimeout(() => setStep(s => (s + 1) % durations.length), durations[step]);
    return () => clearTimeout(t);
  }, [step, active, reduce, durations]);
  useEffect(() => { if (!active && !reduce) setStep(0); }, [active, reduce]);
  return reduce ? rest : step;
}

function Tile({ area, tone, i, label, children }: { area: string; tone: string; i: number; label: string; children: ReactNode }) {
  return (
    <motion.div
      className={`${b.tile} ${b[tone]}`} style={{ gridArea: area }} aria-label={label} role="img"
      initial={{ opacity: 0, y: 40, scale: 0.96 }} whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.25 }} transition={{ duration: 0.7, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] }}
    >{children}</motion.div>
  );
}

/* ── ① 티어: 빈 칸에 학교가 아래 칸부터 차례로 내려앉고, S가 마지막에 '짠' ── */
const TIER_ROWS: { t: string; schools: string[]; more?: number }[] = [
  { t: 'S', schools: ['경희대', '세종대'] },
  { t: 'A', schools: ['경기대 서울'] },
  { t: 'B+', schools: ['수원대', '동국대 WISE', '우송대'] },
  { t: 'B', schools: ['경성대', '백석대', '남서울대'], more: 3 }
];
const TIER_STEPS = [700, 850, 850, 850, 1500, 2600, 500]; // 빈 칸 → B → B+ → A → S → 댓글 → 사라짐

function TierTile() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const step = useStepLoop(TIER_STEPS, inView, 5);
  const shownFrom = (row: number) => 4 - row; // S(0)는 4단계, B(3)는 1단계에 나타남
  const leaving = step === 6;
  return (
    <div ref={ref} className={b.tier}>
      <div className={b.tierHead}><span className={b.tag}>학과 티어</span><b>호텔경영 학과</b></div>
      <div className={b.rows}>
        {TIER_ROWS.map((r, ri) => {
          const on = step >= shownFrom(ri) && !leaving;
          return (
            <div key={r.t} className={`${b.row} ${ri === 0 ? b.rowTop : ''}`}>
              <span className={b.badge}>{r.t}</span>
              <div className={b.lane}>
                {[...r.schools, ...(r.more ? [`+${r.more}`] : [])].map((name, ci) => (
                  <motion.span
                    key={name} className={`${b.chip} ${name.startsWith('+') ? b.chipMore : ''}`}
                    initial={false}
                    animate={on ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: -26, scale: 0.9 }}
                    transition={on ? { type: 'spring', stiffness: 520, damping: 26, delay: ci * 0.07 + (ri === 0 ? 0.15 : 0) } : { duration: 0.3 }}
                  >{name}</motion.span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <AnimatePresence>
        {step === 5 && (
          <motion.div className={b.bubble} initial={{ opacity: 0, y: 14, scale: 0.85 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.95 }} transition={{ type: 'spring', stiffness: 420, damping: 24 }}>
            <i aria-hidden>💬</i> 다음은 우리 학과도 해 주세요
          </motion.div>
        )}
      </AnimatePresence>
      <p className={b.foot}>인스타그램 12월 6일 게시 · 입결과 인지도 기준</p>
    </div>
  );
}

/* ── ⑥ 로고: 떠다니던 조각 → wiu → ▼●◡ 한 줄 로고, 사람 ●이 통통 ── */
type P = [x: number, y: number, s: number, r: number, o: number];
// viewBox 400×260. [흩어짐, wiu 워드마크, 한 줄 로고]
const LOGO: { id: string; kind: Kind; at: [P, P, P] }[] = [
  { id: 't1', kind: 'tri', at: [[78, 70, 1.2, -24, 1], [75, 142, 1, 0, 1], [120, 130, 1, 0, 1]] },
  { id: 't2', kind: 'tri', at: [[322, 196, 1.1, 38, 1], [143, 142, 1, 0, 1], [120, 130, 1, 0, 0]] },
  { id: 'st', kind: 'stem', at: [[118, 200, 1.1, 64, 1], [213, 144, 1, 0, 1], [200, 130, 0.6, 0, 0]] },
  { id: 'dt', kind: 'dot', at: [[318, 66, 1.3, 0, 1], [213, 100, 0.6, 0, 1], [200, 130, 1, 0, 1]] },
  { id: 'cp', kind: 'cup', at: [[214, 128, 1.2, -40, 1], [295, 142, 1, 0, 1], [280, 130, 1, 0, 1]] }
];
const LOGO_STEPS = [2600, 2000, 2800];
const LOGO_CAP = ['흩어진 조각들이', '모여서 wiu가 되고', '길 ▼ 사람 ● 대학 ◡'];

function LogoTile() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const step = useStepLoop(LOGO_STEPS, inView, 2);
  const reduce = useReducedMotion();
  return (
    <div ref={ref} className={b.logo}>
      <svg viewBox="0 0 400 260" className={b.logoSvg} aria-hidden>
        <motion.g initial={false} animate={{ color: step === 2 ? '#4d94ff' : '#ffffff' }} transition={{ duration: 0.5 }}>
          {LOGO.map((p, k) => {
            const [x, y, s, r, o] = p.at[step];
            const floating = step === 0 && !reduce;
            return (
              <motion.g key={p.id} initial={false} animate={{ x, y, opacity: o }} transition={{ type: 'spring', stiffness: 170, damping: 19, delay: step === 0 ? k * 0.05 : (4 - k) * 0.04 }}>
                <motion.g
                  initial={false}
                  animate={floating ? { y: [0, -10, 0, 6, 0], rotate: [r, r + 6, r, r - 5, r], scale: s }
                    : p.id === 'dt' && step === 2 && !reduce ? { y: [0, 0, -38, 0, -14, 0], rotate: r, scale: s } : { y: 0, rotate: r, scale: s }}
                  transition={floating ? { duration: 3.2 + k * 0.35, repeat: Infinity, ease: 'easeInOut' }
                    : p.id === 'dt' && step === 2 ? { duration: 1.3, times: [0, 0.3, 0.52, 0.72, 0.86, 1], ease: 'easeOut' } : { type: 'spring', stiffness: 170, damping: 19 }}
                  style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}
                ><Piece kind={p.kind} /></motion.g>
              </motion.g>
            );
          })}
        </motion.g>
      </svg>
      <div className={b.logoCap}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={step} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>{LOGO_CAP[step]}</motion.span>
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ── ③ 지역 길: 권역 정류장이 옆으로 흘러가고, 가운데 사람 ●이 지나는 곳마다 불이 켜진다 ── */
const REGIONS = ['수도권', '강원', '충청', '대구·경북', '부산·울산·경남', '호남', '제주'];
const GAP = 210;

function Stop({ name, base, x, center, span }: { name: string; base: number; x: MotionValue<number>; center: number; span: number }) {
  const pos = useTransform(x, v => ((((base + v) % span) + span) % span) - GAP);
  const near = useTransform(pos, v => Math.max(0, 1 - Math.abs(v - center) / 110));
  const bg = useTransform(near, n => `color-mix(in srgb, var(--brand) ${Math.round(n * 100)}%, var(--paper))`);
  const fg = useTransform(near, n => (n > 0.5 ? '#ffffff' : 'var(--ink)'));
  const scale = useTransform(near, n => 1 + n * 0.12);
  return (
    <motion.div className={b.stop} style={{ x: pos }}>
      <i className={b.stopDot} />
      <motion.span className={b.stopName} style={{ background: bg, color: fg, scale }}>{name}</motion.span>
    </motion.div>
  );
}

function RegionTile() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const reduce = useReducedMotion();
  const [w, setW] = useState(1200);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width)); ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const x = useMotionValue(0);
  useAnimationFrame((_, dt) => { if (inView && !reduce) x.set(x.get() - dt * 0.055); });
  const copies = Math.max(2, Math.ceil((w + GAP * 2) / (REGIONS.length * GAP)) + 1);
  const span = REGIONS.length * GAP * copies;
  const center = w / 2;
  return (
    <div ref={ref} className={b.region}>
      <span className={`${b.tag} ${b.regionTag}`}>지역 티어</span>
      <div className={b.track} aria-hidden>
        <i className={b.line} />
        {Array.from({ length: copies }).flatMap((_, c) => REGIONS.map((r, k) => (
          <Stop key={`${c}-${r}`} name={r} base={(c * REGIONS.length + k) * GAP} x={x} center={center} span={span} />
        )))}
        <motion.i className={b.walker} style={{ left: center }} animate={reduce ? undefined : { y: [0, -5, 0] }} transition={{ duration: 0.6, repeat: Infinity, ease: 'easeInOut' }} />
      </div>
      <p className={b.regionNote}>서울만 대학이 아니니까, 권역마다 따로 나눠 봐요</p>
    </div>
  );
}

/* ── 아직 안 만든 칸 ── */
function Slot({ no, name }: { no: string; name: string }) {
  return <div className={b.slot}><b>{no}</b><span>{name}</span><em>다음 시안</em></div>;
}

export default function Bento() {
  return (
    <section className={b.bento} aria-label="WIU가 만드는 것들">
      <Tile area="tier" tone="tBlue" i={0} label="호텔경영 학과 티어: 학교가 칸마다 내려앉는 장면"><TierTile /></Tile>
      <Tile area="logo" tone="tInk" i={1} label="WIU 로고: 조각이 모여 로고가 되는 장면"><LogoTile /></Tile>
      <Tile area="count" tone="tSlot" i={2} label="경쟁률 타일 자리"><Slot no="②" name="경쟁률 온도계" /></Tile>
      <Tile area="region" tone="tSky" i={3} label="지역 티어: 권역을 따라 걷는 장면"><RegionTile /></Tile>
      <Tile area="card" tone="tSlot" i={4} label="카드뉴스 타일 자리"><Slot no="⑤" name="카드뉴스 넘김" /></Tile>
      <Tile area="dday" tone="tSlot" i={5} label="D-day 타일 자리"><Slot no="④" name="입시 D-day" /></Tile>
      <Tile area="phrase" tone="tSlot" i={6} label="문구 타일 자리"><Slot no="⑦" name="Way Into University 타이핑" /></Tile>
    </section>
  );
}
