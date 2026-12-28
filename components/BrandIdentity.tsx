'use client';
// About = 브랜드 이야기 (2026-12-05 개편)
//   디자이너용 설명(로고 그리드·컬러 칩·타이포 스케일·이징)은 빼고, 독자가 WIU를 어떻게 기억할지에 집중한다.
//   흐름: 히어로(조각이 모여 문) → 왜 WIU인가(흩어진 정보가 기준으로 모이는 연출) → 이름 → 미션·비전·목표(겹쳐 쌓이는 카드)
//        → 지키는 것 → 사람 → 만드는 것(가로로 흐르는 시리즈) → 로고 이야기(짧게) → 마무리
//   '동작 줄이기'면 스크롤 연출 대신 마지막 상태를 그린다.
import { motion, useMotionValue, useMotionValueEvent, useScroll, useSpring, useTime, useTransform, type MotionValue } from 'motion/react';
import { useReducedMotion } from './reducedMotion';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Reveal, SplitLines } from './motion';
import HeaderTrigger from './HeaderTrigger';
import ChannelIcon from './ChannelIcon';
import { Arrow } from './Button';
import MotionToggle, { usePaused } from './MotionToggle';
import s from './identity.module.css';
import { CHANNELS, asset } from './site';
import { Piece, Symbol, type Kind } from './brand';
import { useMediaReady } from './skeleton';

const useIsoLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/* ── 히어로: 흩어진 조각 → wiu → 문(심볼) ─────────────────── */
type Pose = [x: number, y: number, scale: number, rotate: number, opacity: number];
// 캔버스 640×360. [흩어짐, 워드마크, 워드마크(유지), 심볼, 심볼(유지)]
const POSES: Record<string, { kind: Kind; at: Pose[] }> = {
  t1: { kind: 'tri', at: [[178, 116, 1.4, -24, 1], [200, 190, 1, 0, 1], [200, 190, 1, 0, 1], [278, 218, 1.05, 0, 1], [278, 218, 1.05, 0, 1]] },
  t2: { kind: 'tri', at: [[470, 262, 1.2, 38, 1], [268, 190, 1, 0, 1], [268, 190, 1, 0, 1], [278, 218, 1.05, 0, 0], [278, 218, 1.05, 0, 0]] },
  dt: { kind: 'dot', at: [[452, 118, 1.5, 0, 1], [344, 140, .6, 0, 1], [344, 140, .6, 0, 1], [320, 124, 1.05, 0, 1], [320, 124, 1.05, 0, 1]] },
  st: { kind: 'stem', at: [[214, 262, 1.2, 64, 1], [344, 192, 1, 0, 1], [344, 192, 1, 0, 1], [320, 124, .6, 0, 0], [320, 124, .6, 0, 0]] },
  cp: { kind: 'cup', at: [[330, 196, 1.3, -40, 1], [428, 190, 1, 0, 1], [428, 190, 1, 0, 1], [362, 218, 1.05, 0, 1], [362, 218, 1.05, 0, 1]] }
};
const STOPS = [0, 0.3, 0.48, 0.72, 1];

// 흩어진 첫 화면에서 조각마다 다른 박자로 둥실둥실 떠다닌다. [속도, 위상, 좌우 폭, 위아래 폭, 기울기]
const DRIFT: Record<string, [number, number, number, number, number]> = {
  t1: [0.9, 0.0, 7, 11, 6], t2: [0.7, 2.1, 9, 9, 8], dt: [1.1, 4.0, 6, 13, 0], st: [0.8, 1.2, 8, 10, 7], cp: [1.0, 3.3, 7, 12, 5]
};

function HeroPiece({ id, p }: { id: string; p: MotionValue<number> }) {
  const { kind, at } = POSES[id];
  const reduce = useReducedMotion();
  const paused = usePaused();
  const clock = useTime();
  // 멈춤 버튼을 누르면 그 자리에 서고, 다시 누르면 이어서 움직인다
  const time = useMotionValue(0), last = useRef(0);
  useMotionValueEvent(clock, 'change', t => { if (!paused) time.set(time.get() + Math.min(64, t - last.current)); last.current = t; });
  // 조각이 모이기 시작하면 흔들림을 줄여서 wiu 글자가 정확히 맞춰지게
  const amp = useTransform(p, [0, 0.22], reduce ? [0, 0] : [1, 0]);
  const [sp, ph, ax, ay, ar] = DRIFT[id];
  const wave = (k: number, off = 0) => useTransform([time, amp] as MotionValue<number>[], ([t, a]: number[]) => Math.sin((t / 1000) * sp * k + ph + off) * a);
  const dx = wave(0.6, 1.3), dy = wave(1), dr = wave(0.8, 2.2);
  const bx = useTransform(p, STOPS, at.map(a => a[0]));
  const by = useTransform(p, STOPS, at.map(a => a[1]));
  const br = useTransform(p, STOPS, at.map(a => a[3]));
  const x = useTransform([bx, dx] as MotionValue<number>[], ([b, d]: number[]) => b + d * ax);
  const y = useTransform([by, dy] as MotionValue<number>[], ([b, d]: number[]) => b + d * ay);
  const rotate = useTransform([br, dr] as MotionValue<number>[], ([b, d]: number[]) => b + d * ar);
  const scale = useTransform(p, STOPS, at.map(a => a[2]));
  const opacity = useTransform(p, STOPS, at.map(a => a[4]));
  return (
    <motion.g style={{ x, y, opacity }}>
      <motion.g style={{ rotate, scale, transformBox: 'fill-box', transformOrigin: '50% 50%' }}><Piece kind={kind} /></motion.g>
    </motion.g>
  );
}

function useInk() {
  // CSS 변수는 보간이 안 돼서 실제 글자색을 읽는다(다크 모드도 맞게)
  const [ink, setInk] = useState('#212124');
  useEffect(() => {
    const read = () => setInk(getComputedStyle(document.documentElement).getPropertyValue('--ink').trim() || '#212124');
    read();
    const mo = new MutationObserver(read); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => mo.disconnect();
  }, []);
  return ink;
}

function useScrub(ref: React.RefObject<HTMLElement | null>, offset: ['start start', 'end end'] | ['start end', 'end start'] = ['start start', 'end end']) {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset });
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.4 });
  const still = useMotionValue(1);
  return reduce ? still : smooth;
}

function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const p = useScrub(ref);
  const tile = useTransform(p, [0.55, 0.72], [0, 1]);
  const tileScale = useTransform(p, [0.55, 0.72], [0.6, 1]);
  const inkHex = useInk();
  const ink = useTransform(p, [0.58, 0.7], [inkHex, '#ffffff']);
  const cap = [useTransform(p, [0, 0.12, 0.2], [1, 1, 0]), useTransform(p, [0.2, 0.3, 0.48, 0.56], [0, 1, 1, 0]), useTransform(p, [0.62, 0.74, 1], [0, 1, 1])];
  const word = useTransform(p, [0, 0.3], [0, 1]);
  const brandCol = useTransform(word, [0, 1], ['var(--ink)', 'var(--brand)']);
  const restOp = useTransform(word, [0, 1], [1, 0.22]);

  return (
    <section ref={ref} className={s.hero} aria-label="WIU 소개">
      <div className={s.heroSticky}>
        <p className={s.eyebrow}>About WIU</p>
        <h1 className={s.wayin} aria-label="Way Into University">
          {['Way', 'Into', 'University'].map(w => (
            <span key={w} className={s.wayWord}><motion.b style={{ color: brandCol }}>{w[0]}</motion.b>
              <motion.i style={{ opacity: restOp }}>{w.slice(1)}</motion.i></span>
          ))}
        </h1>
        <div className={s.stage}>
          <svg viewBox="150 70 340 230" className={s.stageSvg} preserveAspectRatio="xMidYMid meet" aria-hidden>
            <motion.rect x="212" y="64" width="216" height="216" rx="52" fill="var(--brand-fill)" style={{ opacity: tile, scale: tileScale, transformOrigin: '320px 172px' }} />
            <motion.g style={{ color: ink }}>
              {Object.keys(POSES).map(id => <HeroPiece key={id} id={id} p={p} />)}
            </motion.g>
          </svg>
        </div>
        <div className={s.caps}>
          <motion.p style={{ opacity: cap[0] }}>입시 정보는 여기저기 흩어져 있어요</motion.p>
          <motion.p style={{ opacity: cap[1] }}>모아서 정리하면, 비교할 수 있는 <b>기준</b>이 되고</motion.p>
          <motion.p style={{ opacity: cap[2] }}>기준이 쌓이면, 대학으로 들어가는 <b>하나의 문</b>이 돼요</motion.p>
        </div>
        <MotionToggle className={s.pause} />
      </div>
    </section>
  );
}

/* ── 섹션 머리 ───────────────────────────────────── */
function Head({ no, kicker, title, lead, center }: { no: string; kicker: string; title: string; lead?: ReactNode; center?: boolean }) {
  return (
    <header className={`${s.head} ${center ? s.headCenter : ''}`}>
      <span className={s.no}>{no}</span>
      <p className={s.kicker}>{kicker}</p>
      <SplitLines as="h2" className={s.title} text={title} />
      {lead && <Reveal><p className={s.lead}>{lead}</p></Reveal>}
    </header>
  );
}

/* ── 스크롤에 맞춰 글자가 채워지는 문단 ─────────── */
function FillText({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 45%'] });
  const words = text.split(' ');
  return (
    <p ref={ref} className={s.fill}>
      {words.map((w, i) => <FillWord key={i} w={w} p={scrollYProgress} a={i / words.length} b={(i + 1) / words.length} />)}
    </p>
  );
}
function FillWord({ w, p, a, b }: { w: string; p: MotionValue<number>; a: number; b: number }) {
  const reduce = useReducedMotion();
  const opacity = useTransform(p, [a, b], reduce ? [1, 1] : [0.16, 1]);
  return <motion.span style={{ opacity }}>{w} </motion.span>;
}

/* ── 왜 WIU인가: 흩어진 정보 → 확인한 것만 → 기준표 ─────────── */
// sx·sy: 흩어진 자리(무대 반폭·반높이에 대한 비율), r: 기울기, drop: 확인 안 된 정보라 사라짐
const CHIPS: { t: string; sx: number; sy: number; r: number; drop?: boolean }[] = [
  { t: '대학 모집요강', sx: -0.72, sy: -0.62, r: -8 },
  { t: '"여기 붙으면 인생 핌" 카더라', sx: 0.58, sy: -0.7, r: 6, drop: true },
  { t: '작년 경쟁률', sx: 0.74, sy: -0.12, r: 10 },
  { t: '정시 70% 컷', sx: -0.8, sy: 0.08, r: 7 },
  { t: '출처 없는 대학 순위 글', sx: -0.46, sy: 0.7, r: -11, drop: true },
  { t: '수시 교과 등급', sx: 0.5, sy: 0.66, r: -6 },
  { t: '학과 개편 소식', sx: 0.02, sy: -0.86, r: 4 },
  { t: '선배들의 이야기', sx: 0.04, sy: 0.88, r: -4 }
];

function GatherChip({ c, p, w, h, chipW }: { c: (typeof CHIPS)[number]; p: MotionValue<number>; w: number; h: number; chipW: number }) {
  // 남는 칩 6개는 2열 3행으로 줄을 선다
  const keep = CHIPS.filter(x => !x.drop);
  const k = keep.indexOf(c);
  const col = k % 2, row = Math.floor(k / 2);
  const tx = c.drop ? c.sx * w * 0.5 * 1.25 : (col ? 1 : -1) * (chipW / 2 + 6);
  const ty = c.drop ? c.sy * h * 0.5 * 1.25 : (row - 1) * 58 + 22;
  const x = useTransform(p, [0, 0.3, 0.62], [c.sx * w * 0.5, c.sx * w * 0.5, tx]);
  const y = useTransform(p, [0, 0.3, 0.62], [c.sy * h * 0.5, c.sy * h * 0.5, ty]);
  const rotate = useTransform(p, [0.3, 0.62], [c.r, 0]);
  const opacity = useTransform(p, [0.18, 0.32], c.drop ? [1, 0] : [1, 1]);
  const strike = useTransform(p, [0.08, 0.2], ['0%', '100%']);
  const on = useTransform(p, [0.55, 0.66], [0, 1]);
  return (
    <motion.div className={`${s.gChip} ${c.drop ? s.gDrop : ''}`} style={{ x, y, rotate, opacity, width: c.drop ? 'auto' : chipW }}>
      <motion.span className={s.gTint} style={{ opacity: on }} aria-hidden />
      <span className={s.gText}>{c.t}</span>
      {c.drop && <motion.i className={s.gStrike} style={{ width: strike }} aria-hidden />}
      {!c.drop && <motion.b className={s.gCheck} style={{ opacity: on }} aria-hidden>✓</motion.b>}
    </motion.div>
  );
}

function Gather() {
  const ref = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const p = useScrub(ref);
  const [box, setBox] = useState({ w: 900, h: 520 });
  useIsoLayout(() => {
    const el = stageRef.current; if (!el) return;
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el); return () => ro.disconnect();
  }, []);
  const chipW = Math.min(230, Math.max(140, box.w * 0.24));
  const frame = useTransform(p, [0.5, 0.66], [0, 1]);
  const frameScale = useTransform(p, [0.5, 0.66], [0.92, 1]);
  const cap = [useTransform(p, [0, 0.08, 0.16], [1, 1, 0]), useTransform(p, [0.16, 0.24, 0.42, 0.5], [0, 1, 1, 0]), useTransform(p, [0.58, 0.68, 1], [0, 1, 1])];
  return (
    <div ref={ref} className={s.gather}>
      <div className={s.gatherSticky}>
        <div className={s.gCaps}>
          <motion.p style={{ opacity: cap[0] }}>검색할수록 정보는 늘어나는데</motion.p>
          <motion.p style={{ opacity: cap[1] }}>확인되지 않은 이야기는 <b>지우고</b></motion.p>
          <motion.p style={{ opacity: cap[2] }}>확인한 것만 모아 <b>한 장의 기준</b>으로</motion.p>
        </div>
        <div ref={stageRef} className={s.gStage}>
          <motion.div className={s.gFrame} style={{ opacity: frame, scale: frameScale, width: chipW * 2 + 12 + 40 }} aria-hidden>
            <span><i className={s.gDot} />WIU 기준표</span>
          </motion.div>
          {CHIPS.map(c => <GatherChip key={c.t} c={c} p={p} w={box.w} h={box.h} chipW={chipW} />)}
        </div>
      </div>
    </div>
  );
}

function Why() {
  return (
    <section id="why" className={s.section}>
      <Head no="Why" kicker="왜 WIU인가" title={'정보는 넘치는데\n기준은 없었어요'} />
      <FillText text="경쟁률과 입결은 여기저기 흩어져 있고, 어떤 말을 믿어야 할지 헷갈려요. 주변에 물어볼 사람이 있느냐 없느냐에 따라 출발선도 달라져요. WIU는 대학이 직접 공개한 자료를 모아 같은 잣대로 다시 정리해요. 그 기준을 보고 고르는 건 각자의 몫이에요." />
      <Gather />
    </section>
  );
}

/* ── 이름 ───────────────────────────────────────── */
function Name() {
  return (
    <section id="name" className={s.section}>
      <div className={s.nameBlock}>
        <Reveal className={s.nameRow}><b>W</b><span>ay</span><em>길</em></Reveal>
        <Reveal className={s.nameRow} delay={0.06}><b>I</b><span>nto</span><em>으로</em></Reveal>
        <Reveal className={s.nameRow} delay={0.12}><b>U</b><span>niversity</span><em>대학</em></Reveal>
        <Reveal delay={0.18}><p className={s.nameNote}>WIU는 Way Into University, <b>대학으로 가는 길</b>의 줄임말이에요. 출발선에서 대학 문 앞까지, 그 길을 처음부터 끝까지 같이 가려고 지은 이름이에요.</p></Reveal>
      </div>
    </section>
  );
}

/* ── 미션·비전·목표: 스크롤하면 카드가 겹쳐 쌓인다 ─────────── */
const PILLARS: { en: string; ko: string; kind: Kind; title: string; text: string; list?: string[]; tone: 'blue' | 'ink' | 'soft' }[] = [
  { en: 'Mission', ko: '미션', kind: 'tri', tone: 'blue', title: '흩어진 입시 정보를\n누구나 비교할 수 있는 기준으로',
    text: '대학이 공개한 모집요강, 경쟁률, 입결을 직접 모아 한 표에 나란히 놓아요. 검색창을 몇 번씩 열지 않아도 한눈에 비교할 수 있어요.' },
  { en: 'Vision', ko: '비전', kind: 'dot', tone: 'ink', title: '어디에 살든\n같은 정보로 시작하는 입시',
    text: '학원가 옆에 살지 않아도, 물어볼 선배가 없어도 괜찮아요. 휴대폰 하나로 누구나 같은 출발선에 서는 입시를 만들고 싶어요.' },
  { en: 'Goal', ko: '목표', kind: 'cup', tone: 'soft', title: '모든 대학과 학과를\n한 장의 지도 위에',
    text: '대학을 고를 때 알고 싶은 것들을 한곳에 모으는 게 목표예요.',
    list: ['전국 4년제 대학의 학과를 같은 기준으로 비교해요', '매일 아침 한 편씩, 꾸준히 쌓아요', '입결 너머 대학의 역사와 이야기까지 담아요'] }
];

function PillarCard({ it, i, n, p }: { it: (typeof PILLARS)[number]; i: number; n: number; p: MotionValue<number> }) {
  const reduce = useReducedMotion();
  const start = i / n;
  const scale = useTransform(p, [start, 1], reduce ? [1, 1] : [1, 1 - (n - 1 - i) * 0.05]);
  const dim = useTransform(p, [start + 1 / n * 0.4, start + 1 / n], reduce || i === n - 1 ? [0, 0] : [0, 0.28]);
  const artRot = useTransform(p, [Math.max(0, start - 1 / n), start + 1 / n], reduce ? [0, 0] : [-30, 12]);
  return (
    <div className={s.pillarSlot} style={{ top: `calc(88px + ${i * 22}px)` }}>
      <motion.article className={`${s.pillar} ${s['pt_' + it.tone]}`} style={{ scale }}>
        <div className={s.pillarText}>
          <p className={s.pillarEn}><span className="num">0{i + 1}</span> {it.en} · {it.ko}</p>
          <h3>{it.title.split('\n').map((l, k) => <span key={k}>{l}</span>)}</h3>
          <p className={s.pillarBody}>{it.text}</p>
          {it.list && <ul className={s.pillarList}>{it.list.map(x => <li key={x}>{x}</li>)}</ul>}
        </div>
        <motion.svg viewBox="-60 -60 120 120" className={s.pillarArt} style={{ rotate: artRot }} aria-hidden><Piece kind={it.kind} /></motion.svg>
        <motion.span className={s.pillarDim} style={{ opacity: dim }} aria-hidden />
      </motion.article>
    </div>
  );
}

function Pillars() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  return (
    <section id="mission" className={s.section}>
      <Head no="Mission" kicker="WIU가 하려는 일" title={'우리가 걷는 길은\n이렇게 생겼어요'} />
      <div ref={ref} className={s.pillars}>
        {PILLARS.map((it, i) => <PillarCard key={it.en} it={it} i={i} n={PILLARS.length} p={scrollYProgress} />)}
      </div>
    </section>
  );
}

/* ── 지키는 것 ─────────────────────────────────── */
function Values() {
  const values: { k: string; kind: Kind; p: string }[] = [
    { k: '정확하게', kind: 'tri', p: '확인한 것만 써요. 숫자는 대학이 공개한 자료에서 가져오고, 확실하지 않은 이야기는 싣지 않아요.' },
    { k: '다정하게', kind: 'dot', p: '‘지금 안 하면 늦는다’ 같은 말로 겁주지 않아요. 낯선 입시 용어는 처음 보는 사람도 알 수 있게 풀어서 써요.' },
    { k: '대담하게', kind: 'cup', p: '다들 궁금해하면서도 대놓고 말하지 않던 주제를 다뤄요. 티어, 라이벌처럼 민감한 이야기도 피하지 않아요.' }
  ];
  return (
    <section id="values" className={s.section}>
      <Head no="Promise" kicker="우리가 지키는 것" title={'세 가지만은\n꼭 지켜요'} />
      <div className={s.values}>
        {values.map((v, i) => (
          <Reveal key={v.k} delay={i * 0.08} className={s.valueWrap}>
            <div className={s.value}>
              <svg viewBox="-50 -50 100 100" className={s.valueArt} aria-hidden><Piece kind={v.kind} /></svg>
              <span className={s.valueNo}>0{i + 1}</span>
              <h3>{v.k}</h3>
              <p>{v.p}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ── 사람: 이 과정 속의 사람들 (사진: Dreamina Seedream 5.5로 생성) ─────────── */
function WideShot() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start start'] });
  const scale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [1.18, 1]);
  const clipPath = useTransform(scrollYProgress, (v: number) => (reduce ? 'none' : `inset(0 ${(10 * (1 - v)).toFixed(2)}% round ${Math.round(32 * (1 - v))}px)`));
  const img = useMediaReady<HTMLImageElement>();
  return (
    <div ref={ref} className={s.wide}>
      <motion.div className={`${s.wideFrame} ${img.ready ? '' : 'skel'}`} style={{ clipPath }}>
        <motion.img ref={img.ref} onLoad={img.done} className="media-fade" data-ready={img.ready} src={asset('/media/people/gate.jpg')} alt="캠퍼스 정문을 함께 걸어 들어가며 웃는 대학생 세 명" style={{ scale }} />
        <div className={s.wideCap}>
          <SplitLines as="h2" className={s.wideTitle} text={'점수가 아니라\n사람을 봐요'} />
          <Reveal delay={0.1}><p>WIU를 읽는 사람들은 저마다 다른 고민을 안고 입시를 준비해요. 오늘도 한 걸음씩 대학 문에 다가가는 수험생, 그리고 그 곁의 가족이요.</p></Reveal>
        </div>
      </motion.div>
    </div>
  );
}

function Shot({ src, alt, title, text, shift }: { src: string; alt: string; title: string; text: string; shift: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [shift, -shift]);
  const imgY = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['-6%', '6%']);
  const img = useMediaReady<HTMLImageElement>();
  return (
    <motion.figure ref={ref} className={s.shot} style={{ y }}>
      <div className={`${s.shotImg} ${img.ready ? '' : 'skel'}`}><motion.img ref={img.ref} onLoad={img.done} className="media-fade" data-ready={img.ready} src={src} alt={alt} style={{ y: imgY, scale: 1.14 }} /></div>
      <figcaption><h3>{title}</h3><p>{text}</p></figcaption>
    </motion.figure>
  );
}

function People() {
  return (
    <section id="people" className={s.people} aria-label="이 과정 속의 사람들">
      <WideShot />
      <div className={s.wrap}>
        <div className={s.shots}>
          <Shot src={asset('/media/people/study.jpg')} alt="스터디카페에서 함께 공부하다 웃음이 터진 수험생 두 명" title="막막할 때 꺼내 보는 기준"
            text="정답을 정해 주지는 않아요. 비교할 수 있는 숫자와 먼저 겪은 사람들의 이야기를 나란히 놓아 둘 뿐이에요. 막막할 때 언제든 펼쳐 볼 수 있게요." shift={40} />
          <Shot src={asset('/media/people/phone.jpg')} alt="휴대폰 화면을 함께 보며 주먹을 쥐고 환하게 웃는 학생 두 명" title="그리고 마침내, 합격하는 날"
            text="긴 준비 끝에 원하는 대학에 닿는 날. 그날 짓게 될 후련한 표정을 떠올리며 하나씩 만들어요." shift={-40} />
        </div>
      </div>
    </section>
  );
}

/* ── 만드는 것: 세로 스크롤을 가로로 흐르게 ─────────── */
const SERIES: { tag: string; name: string; q: string; text: string; kind: Kind; tone: 'blue' | 'ink' | 'soft' | 'sky' }[] = [
  { tag: '카드뉴스', name: '학과 티어', q: '같은 학과,\n우리 학교는 어디쯤일까', text: '입결과 인지도를 함께 놓고 학과마다 높은 순으로 나눠 봐요. 댓글로 받은 의견도 반영해요.', kind: 'tri', tone: 'blue' },
  { tag: '카드뉴스', name: '지역 티어', q: '서울만\n대학이 아니니까', text: '권역마다 대학 지도를 따로 그려요. 거점국립대부터 지역 강소대까지요.', kind: 'cup', tone: 'soft' },
  { tag: '카드뉴스', name: '라이벌', q: '맞수끼리 붙여 보면\n보이는 것', text: '비슷한 듯 다른 두 학교를 입결, 캠퍼스, 분위기로 나란히 비교해요.', kind: 'dot', tone: 'ink' },
  { tag: '카드뉴스', name: '입시 달력', q: '놓치면 끝나는\n날짜들', text: '원서, 서류, 시험 당일까지 지금 챙겨야 할 것만 골라 알려 드려요.', kind: 'stem', tone: 'sky' },
  { tag: '영상', name: '학교 역사', q: '그 대학은\n어떻게 시작됐을까', text: '짧은 영상으로 보는 대학의 탄생과 성장 이야기예요.', kind: 'tri', tone: 'blue' }
];

function Series() {
  const ref = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [shift, setShift] = useState(0);
  const [narrow, setNarrow] = useState(false);
  useIsoLayout(() => {
    const measure = () => {
      const t = trackRef.current; if (!t) return;
      setNarrow(window.innerWidth < 768);
      setShift(Math.max(0, t.scrollWidth - window.innerWidth));
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);
  const flat = reduce || narrow;
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const sp = useSpring(scrollYProgress, { stiffness: 160, damping: 30, mass: 0.35 });
  const x = useTransform(sp, [0.04, 0.96], [0, -shift]);
  const bar = useTransform(sp, [0.04, 0.96], [0, 1]);
  return (
    <section id="series" className={s.seriesSec}>
      <div className={s.wrap}>
        <Head no="What" kicker="WIU가 만드는 것" title={'궁금했지만\n아무도 정리하지 않던 것들'} />
      </div>
      <div ref={ref} className={flat ? s.seriesFlat : s.seriesPin} style={flat ? undefined : { height: `calc(var(--vh, 1vh) * 100 + ${shift}px)` }}>
        <div className={flat ? undefined : s.seriesSticky}>
          <motion.div ref={trackRef} className={s.track} style={flat ? undefined : { x }}>
            {SERIES.map((c, i) => (
              <article key={c.name} className={`soft ${s.sCard} ${s['st_' + c.tone]}`}>
                <div className={s.sTop}><span className={s.sTag}>{c.tag}</span><span className="num">{String(i + 1).padStart(2, '0')}</span></div>
                <svg viewBox="-60 -60 120 120" className={s.sArt} aria-hidden><Piece kind={c.kind} /></svg>
                <div className={s.sBody}>
                  <p className={s.sName}>{c.name}</p>
                  <h3>{c.q.split('\n').map((l, k) => <span key={k}>{l}</span>)}</h3>
                  <p>{c.text}</p>
                </div>
              </article>
            ))}
            <a className={`${s.sCard} ${s.sMore}`} href="https://www.instagram.com/wiumagazine/" target="_blank" rel="noreferrer">
              <span className={s.sMoreIcon}><ChannelIcon id="instagram" size={34} /></span>
              <h3><span>전체 시리즈는</span><span>인스타그램에서</span></h3>
              <span className={s.sMoreGo}>@wiumagazine <Arrow out size={18} className={s.goOut} /></span>
            </a>
          </motion.div>
          {!flat && <div className={s.sBar} aria-hidden><motion.i style={{ scaleX: bar }} /></div>}
        </div>
      </div>
    </section>
  );
}

/* ── 로고 이야기: 글자 위에 올리면 조각으로 바뀐다 ──────────── */
function Origin() {
  const items: { ch: string; kinds: Kind[]; name: string; desc: string }[] = [
    { ch: 'w', kinds: ['tri', 'tri'], name: '▼ 길', desc: '여러 갈래의 고민이 한 방향으로 모이는 모양이에요. 길은 결국 직접 딛고 가는 것이라 꼭짓점이 아래를 향해요.' },
    { ch: 'i', kinds: ['dot', 'stem'], name: '● 사람', desc: '모든 이야기는 결국 사람에게서 시작해요. 그래서 모서리 없는 둥근 원으로 그렸어요.' },
    { ch: 'u', kinds: ['cup'], name: '◡ 대학', desc: '대학은 걸러내기 전에 먼저 받아들이는 곳이어야 해요. 위가 열린 그릇 모양을 그대로 둔 이유예요.' }
  ];
  return (
    <section id="logo" className={s.section}>
      <Head no="Logo" kicker="로고에 담은 이야기" title={'이름 안에\n이미 길이 있었어요'} lead="w, i, u를 하나씩 떼어 보니 길 ▼, 사람 ●, 대학 ◡이 나왔어요. 길을 따라 사람이 대학에 닿는 순서, WIU가 하는 일 그대로예요." />
      <div className={s.origin}>
        {items.map((it, i) => (
          <Reveal key={it.ch} delay={i * 0.08} className={s.originCard}>
            <div className={s.originArt} tabIndex={0} aria-label={`${it.ch} → ${it.name}`}>
              <span className={s.glyph}>{it.ch}</span>
              <svg viewBox="-80 -60 160 120" className={s.prims} aria-hidden>
                {it.kinds.map((k, j) => (
                  <g key={j} transform={it.kinds.length === 2 ? (k === 'dot' ? 'translate(0 -30) scale(.55)' : k === 'stem' ? 'translate(0 18) scale(.8)' : `translate(${j ? 34 : -34} 0) scale(.9)`) : 'scale(1.1)'}><Piece kind={k} /></g>
                ))}
              </svg>
            </div>
            <h3>{it.name}</h3>
            <p>{it.desc}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ── 마무리 ─────────────────────────────────────── */
function Outro() {
  return (
    <section className={s.outro}>
      <Reveal><Symbol size={112} tone="tile" /></Reveal>
      <SplitLines as="h2" className={s.outroTitle} text={'대학으로 가는 길,\n혼자 걷지 않도록'} />
      <Reveal delay={0.1}>
        <ul className={s.outroCh}>
          {CHANNELS.map(c => (
            <li key={c.id}>
              <a href={c.href} target="_blank" rel="noreferrer" className={s.chRow}>
                <ChannelIcon id={c.id} size={22} /><span>{c.name}</span><Arrow out size={20} className={s.goOut} />
              </a>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}

export default function BrandIdentity() {
  return (
    <div className={s.page}>
      <Hero />
      <HeaderTrigger />
      <div className={s.wrap}>
        <Why />
        <Name />
        <Pillars />
        <Values />
      </div>
      <People />
      <Series />
      <div className={s.wrap}>
        <Origin />
      </div>
      <Outro />
    </div>
  );
}
