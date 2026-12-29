'use client';
// 홈 벤토(2026-12-07 시안): 인트로 영상 아래, 우리 콘텐츠에서 나온 장면들이 타일마다 짧게 반복된다.
//   ① 티어 ⑥ 로고 ② 정시 비중 ③ 지역 길 ⑤ 카드뉴스 ④ 입시 달력 ⑦ 문구. 숫자·표지는 실제 게시한 것만 쓴다.
//   콘텐츠 칸(①②③④⑤)은 누르면 그 내용이 실린 인스타 글이 새 창으로 열린다. 오른쪽 위 화살표가 열리는 칸이라는 표시다(2026-12-29 사용자 시험: 다들 눌렀는데 안 열렸다).
//   화면에 보일 때만 반복하고, '동작 줄이기'나 멈춤 버튼이면 내용이 다 보이는 장면(rest)에 세워 둔다(반쯤 빈 칸·지나간 날짜로 굳지 않게).
import { AnimatePresence, animate, motion, useAnimationFrame, useInView, useMotionValue, useTransform, type MotionValue } from 'motion/react';
import { useReducedMotion } from './reducedMotion';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Piece, type Kind } from './brand';
import { Arrow } from './Button';
import MotionToggle, { usePaused } from './MotionToggle';
import b from './bento.module.css';

/* 단계별 머무는 시간(ms)대로 0,1,2…를 돌린다. 안 보이면 멈추고, 동작 줄이기·멈춤이면 rest 단계에 고정. hold면 지금 단계에 그대로 선다. */
function useStepLoop(durations: number[], active: boolean, rest: number, hold = false) {
  const reduce = useReducedMotion();
  const paused = usePaused();
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (reduce || !active || paused || hold) return;
    const t = setTimeout(() => setStep(s => (s + 1) % durations.length), durations[step]);
    return () => clearTimeout(t);
  }, [step, active, reduce, paused, hold, durations]);
  useEffect(() => { if (!active && !reduce && !paused) setStep(0); }, [active, reduce, paused]);
  return reduce || paused ? rest : step;
}

const post = (id: string) => `https://www.instagram.com/p/${id}/`;

type TileProps = { area: string; tone: string; i: number; label: string; children: ReactNode; href?: string; onHold?: (on: boolean) => void };
function Tile({ area, tone, i, label, children, href, onHold }: TileProps) {
  const look = {
    className: `${b.tile} ${b[tone]} ${href ? b.tileLink : ''}`, style: { gridArea: area }, 'data-area': area,
    initial: { opacity: 0, y: 40, scale: 0.96 }, whileInView: { opacity: 1, y: 0, scale: 1 },
    viewport: { once: true, amount: 0.25 }, transition: { duration: 0.7, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] as const }
  };
  if (!href) return <motion.div {...look} role="img" aria-label={label}>{children}</motion.div>;
  return (
    <motion.a {...look} href={href} target="_blank" rel="noreferrer" aria-label={`${label}. 인스타그램에서 보기(새 창)`}
      onPointerEnter={() => onHold?.(true)} onPointerLeave={() => onHold?.(false)} onFocus={e => { if (e.currentTarget.matches(':focus-visible')) onHold?.(true); }} onBlur={() => onHold?.(false)}>
      {children}
      <span className={b.go} aria-hidden><Arrow out size={20} /></span>
    </motion.a>
  );
}

/* ── ① 티어: 빈 칸에 학교가 아래 칸부터 차례로 내려앉고, S가 마지막에 '짠' ── */
const TIER_ROWS: { t: string; schools: string[]; more?: number }[] = [
  { t: 'S', schools: ['경희대', '세종대'] },
  { t: 'A', schools: ['경기대 서울'] },
  { t: 'B+', schools: ['수원대', '동국대 WISE', '우송대'] },
  { t: 'B', schools: ['경성대', '백석대', '남서울대'], more: 3 }
];
const TIER_STEPS = [500, 600, 600, 600, 1500, 7000, 400]; // 빈 칸 → B → B+ → A → S → 댓글 → 사라짐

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
      <p className={b.foot}>인스타그램 12월 6일 게시 · 보편적인 대학 인식을 참고한 에디터 판단</p>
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
  const still = useReducedMotion();
  const reduce = usePaused() || still;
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
  const bg = useTransform(near, n => `color-mix(in srgb, var(--brand-fill) ${Math.round(n * 100)}%, var(--paper))`);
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
  const still = useReducedMotion();
  const reduce = usePaused() || still;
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
        <motion.i className={b.walker} style={{ left: center }} animate={reduce ? { y: 0 } : { y: [0, -5, 0] }} transition={reduce ? { duration: 0.2 } : { duration: 0.6, repeat: Infinity, ease: 'easeInOut' }} />
      </div>
      <p className={b.regionNote}>서울만 대학이 아니니까, 권역마다 따로 나눠 봐요</p>
    </div>
  );
}

/* ── ② 정시 비중: 막대가 49.7%까지 차오르고, 수시·정시 인원 스티커가 붙는다 (10월 27일 게시) ──
   숫자는 움직이지 않는다. 0부터 세어 올리면 '1위 11.0%'처럼 틀린 숫자가 보이는 순간이 생긴다(2026-12-29 사용자 시험) */
const SHARE_STEPS = [400, 1600, 7000, 400];

function ShareTile() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const step = useStepLoop(SHARE_STEPS, inView, 2);
  const val = useMotionValue(0);
  useEffect(() => {
    const to = step === 1 || step === 2 ? 49.7 : 0;
    const c = animate(val, to, { duration: step === 1 ? 1.4 : 0.4, ease: [0.22, 1, 0.36, 1] });
    return () => c.stop();
  }, [step, val]);
  const fill = useTransform(val, v => `${v}%`);
  return (
    <div ref={ref} className={b.share}>
      <span className={`${b.tag} ${b.tagBrand}`}>정시 비중</span>
      <div className={b.shareMain}>
        <p className={b.shareNum}><b className="num">49.7</b><span>%</span></p>
        <p className={b.shareWho}>숙명여대 · 정시 비중 1위</p>
        <div className={b.gauge} aria-hidden><motion.i style={{ width: fill }} /><em style={{ left: '50%' }} /></div>
      </div>
      <div className={b.stickers} aria-hidden>
        {['수시 1,093명', '정시 1,078명'].map((t, k) => (
          <motion.span key={t} className={`${b.sticker} ${k ? b.stickerB : ''}`} initial={false}
            animate={step === 2 ? { opacity: 1, scale: 1, rotate: k ? 7 : -6 } : { opacity: 0, scale: 0.6, rotate: 0 }}
            transition={step === 2 ? { type: 'spring', stiffness: 460, damping: 18, delay: k * 0.18 } : { duration: 0.2 }}>{t}</motion.span>
        ))}
      </div>
      <p className={b.footInk}>모집 1천 명 이상 대학(본교) 기준 · 대학알리미 2026학년도</p>
    </div>
  );
}

/* ── ⑤ 카드뉴스: 실제 게시한 표지가 한 장씩 옆으로 넘어간다. 누르면 맨 앞에 보이는 표지의 글이 열리고, 마우스를 올리거나 초점이 오면 넘기기를 멈춘다(누르려는 사이에 바뀌지 않게) ── */
const CARD_STEPS = [2300, 2300, 2300, 2300];
const CARDS = [
  { k: '2027 편입학 · 12월 일정', h: '12월 편입 일정,\n달력 한 장에 담았어요', d: '12.07', id: 'DgoErNLDOiX' },
  { k: '학과 티어 · 호텔경영', h: '호텔경영\n학과 티어 정리', d: '12.06', id: 'Dgle5NFAWA0' },
  { k: '학과 티어 · 컴퓨터공학', h: '컴퓨터공학\n학과 티어 정리', d: '12.04', id: 'DggQtXqFSAu' },
  { k: '2026 정시 비중 TOP 10', h: '정시로 절반 뽑는\n대학이 있어요', d: '10.27', id: 'De-af-VCWj8' }
];

function CardsTile({ i }: { i: number }) {
  const [hold, setHold] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const step = useStepLoop(CARD_STEPS, inView, 0, hold);
  const front = CARDS[step];
  return (
    <Tile area="card" tone="tInk" i={i} href={post(front.id)} onHold={setHold} label={`카드뉴스: ${front.h.replace('\n', ' ')}`}>
    <div ref={ref} className={b.cards}>
      <span className={b.tag}>카드뉴스</span>
      <div className={b.deck}>
        {CARDS.map((c, k) => {
          const pos = (k - step + CARDS.length) % CARDS.length; // 0이 맨 앞
          const gone = pos === CARDS.length - 1;
          return (
            <motion.article key={c.d} className={b.card} initial={false}
              animate={gone ? { x: [0, -260, 0], rotate: [0, -12, 0], scale: [1, 0.96, 0.84], opacity: [1, 0, 0], zIndex: 0 }
                : { x: pos * 16, y: pos * -6, rotate: pos * 3, scale: 1 - pos * 0.06, opacity: 1 - pos * 0.18, zIndex: CARDS.length - pos }}
              transition={gone ? { duration: 0.75, times: [0, 0.55, 1], ease: 'easeInOut' } : { type: 'spring', stiffness: 260, damping: 26 }}>
              <p className={b.cardK}>{c.k}</p>
              <h4 className={b.cardH}>{c.h}</h4>
              <footer className={b.cardF}><i aria-hidden /><span>{c.d} 게시</span></footer>
            </motion.article>
          );
        })}
      </div>
      <div className={b.dots} aria-hidden>{CARDS.map((_, k) => <i key={k} className={k === step ? b.dotOn : ''} />)}</div>
    </div>
    </Tile>
  );
}

/* ── ④ 입시 달력: D-30 → D-day 숫자가 넘어가고, 마지막에 '원서 마감' 도장 ── */
const DDAY_STEPS = [900, 800, 800, 900, 2600];
const DDAYS = ['D-30', 'D-14', 'D-7', 'D-1', 'D-day'];

function DdayTile() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const step = useStepLoop(DDAY_STEPS, inView, 0);
  return (
    <div ref={ref} className={b.dday}>
      <span className={b.tag}>입시 달력</span>
      <div className={b.ddayNum}>
        <AnimatePresence initial={false}>
          <motion.b key={step} className="num" initial={{ y: '105%' }} animate={{ y: 0 }} exit={{ y: '-105%' }} transition={{ duration: 0.38, ease: [0.65, 0, 0.35, 1] }}>{DDAYS[step]}</motion.b>
        </AnimatePresence>
      </div>
      <motion.span className={b.stamp} initial={false} animate={step === 4 ? { opacity: 1, scale: 1, rotate: -12 } : { opacity: 0, scale: 1.8, rotate: -4 }}
        transition={step === 4 ? { type: 'spring', stiffness: 520, damping: 16, delay: 0.25 } : { duration: 0.2 }} aria-hidden>원서 마감</motion.span>
      <p className={b.ddayNote}>원서 마감까지 남은 날 (예시)</p>
    </div>
  );
}

/* ── ⑦ 문구: Way Into University를 치고, 지우고, 대학으로 가는 길 ── */
const PHRASES = ['Way Into University', '대학으로 가는 길'];

function PhraseTile() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const still = useReducedMotion();
  const reduce = usePaused() || still;
  const [state, setState] = useState({ i: 0, n: PHRASES[0].length, del: false });
  useEffect(() => {
    if (reduce || !inView) return;
    const word = [...PHRASES[state.i]];
    let t: ReturnType<typeof setTimeout>;
    if (!state.del && state.n < word.length) t = setTimeout(() => setState(s => ({ ...s, n: s.n + 1 })), state.i ? 150 : 75);
    else if (!state.del) t = setTimeout(() => setState(s => ({ ...s, del: true })), 1800);
    else if (state.n > 0) t = setTimeout(() => setState(s => ({ ...s, n: s.n - 1 })), 38);
    else t = setTimeout(() => setState(s => ({ i: (s.i + 1) % PHRASES.length, n: 0, del: false })), 320);
    return () => clearTimeout(t);
  }, [state, inView, reduce]);
  const text = [...PHRASES[state.i]].slice(0, reduce ? undefined : state.n).join('');
  return (
    <div ref={ref} className={b.phrase}>
      <span className={`${b.tag} ${b.tagBrand}`}>WIU</span>
      <p className={`${b.phraseTxt} ${state.i ? b.phraseKo : ''}`} aria-hidden><span>{text}</span><i className={`${b.caret} ${reduce ? b.caretOff : ''}`} /></p>
    </div>
  );
}

export default function Bento() {
  return (
    <section aria-label="WIU가 만드는 것들">
    <div className={b.bento}>
      <Tile area="tier" tone="tBlue" i={0} href={post('Dgle5NFAWA0')} label="호텔경영 학과 티어"><TierTile /></Tile>
      <Tile area="logo" tone="tInk" i={1} label="WIU 로고: 조각이 모여 로고가 되는 장면"><LogoTile /></Tile>
      <Tile area="count" tone="tSoft" i={2} href={post('De-af-VCWj8')} label="정시 비중 1위 숙명여대 49.7%, 수시 1,093명·정시 1,078명"><ShareTile /></Tile>
      <Tile area="region" tone="tSky" i={3} href={post('DhIOQCYjcAV')} label="지역 티어: 충청권 종합대학 티어"><RegionTile /></Tile>
      <CardsTile i={4} />
      <Tile area="dday" tone="tBlue" i={5} href={post('DgoErNLDOiX')} label="입시 달력: 12월 편입 일정"><DdayTile /></Tile>
      <Tile area="phrase" tone="tSoft" i={6} label="Way Into University, 대학으로 가는 길"><PhraseTile /></Tile>
    </div>
    <div className={b.pauseRow}><MotionToggle /></div>
    </section>
  );
}
