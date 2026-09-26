'use client';
// 소개 페이지 타이틀 시퀀스. 전체화면에서 스스로 재생되고, 스크롤을 내리면 박스가 줄며 위로 사라진다.
//   0 Way · 1 In · 2 University   완전 블랙 화면 · 흰 글자. 글자가 한 글자씩 아래에서 차례로 올라온다.
//   3 ZOOM                        University의 흰 획 속으로 파고들듯 크게 확대한다. 끝에서는 흰 획이 화면을 가득 덮는다.
//   4 WHITE                       흰 화면에서 잠시 쉰다.
//   5 DOT                         검은 점이 화면 한가운데에서 scale 0 → 1.25 → 1로 튀어나온다.
//   6 WORDS                       점이 왼쪽으로 비켜나고, Way·In·University가 위에서부터 차례로 올라온다.
//   7 LINE                        축소되면서 한 줄 Way In University로 모인다(레이아웃 전환은 FLIP).
//   8 WIU                         머리글자만 남기고 나머지 글자가 폭 0으로 접혀 WIU가 된다.
// 움직임 기준은 seed-design.io 인트로 영상에서 원리만 가져왔다(형태·색은 가져오지 않았다).
//   · 빠르게 출발해 길게 잦아드는 expo 이징, 딱 멈추는 동작 없이 이어지는 축소
//   · 마크(점)가 가운데 있다가 글자가 들어오며 옆으로 비켜나는 전환
// 재생은 들어올 때 한 번. 맨 위(높이 0)에서 스크롤하면 처음부터 다시 돈다(0이 아닌 곳에서는 동작하지 않는다).
// '동작 줄이기'면 마지막 장면(WIU)만 그린다.
import { animate, motion, useMotionValue, useReducedMotion, useScroll, useTransform, type MotionStyle } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import f from './film.module.css';

const EASE = [0.22, 1, 0.36, 1] as const;
const EXPO = [0.16, 1, 0.3, 1] as const;       // 들어오는 움직임: 빠르게 출발해 길게 잦아든다
const EXPO_IN = [0.7, 0, 0.84, 0] as const;    // 확대: 처음엔 천천히, 끝에서 폭발적으로
const GLIDE = [0.65, 0, 0.35, 1] as const;     // 카메라처럼 흐르는 움직임: 가속·감속 모두 부드럽게

// 모션 배속. 값이 크면 느려진다. 아래 시간은 모두 이 값을 곱해 쓴다.
const SLOW = 1.5;
const D = (sec: number) => sec * SLOW;   // 지속시간·지연(초)

const CUT = D(0.24);        // 장면 전환(초)
const STAGGER = D(0.038);   // 글자 사이 간격(초)
const ENTER = D(0.14);      // 앞 단어가 거의 사라진 뒤 다음 단어가 올라온다(두 단어가 겹쳐 보이지 않게)

// 장면 길이(ms)
const LEN = [1100, 1100, 1100, 520, 1000, 700, 1400, 900, 900].map(x => x * SLOW);   // 3번(ZOOM)은 짧고 빠르게
const CUTS = LEN.reduce<number[]>((acc, ms) => [...acc, (acc.at(-1) ?? 0) + ms], []);
const TOTAL = CUTS.at(-1)!;

const WAY = 0, UNIV = 2, ZOOM = 3, WHITE = 4, DOT = 5, WORDS = 6, LINE = 7, WIU = 8;
type Phase = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
const phaseAt = (ms: number): Phase => (CUTS.findIndex(c => ms < c) < 0 ? WIU : CUTS.findIndex(c => ms < c)) as Phase;

// 머리글자만 대문자로 쓴다. W·I·U가 그대로 드러나 WIU로 모이는 흐름이 분명해진다.
const WORD_LIST = ['Way', 'In', 'University'];
const LOCKUP = WORD_LIST;
const TOTAL_CH = LOCKUP.join('').length;
const BLACK = '#000000';
const WHITE_BG = '#ffffff';

type State = 'before' | 'on' | 'after';

// 올라오기 전 글자를 내려 두는 거리. 마스크 아래 여백(0.24em)보다 충분히 아래여야 i의 점까지 숨는다.
const HIDE = '140%';

// ── 확대 목표점 ─────────────────────────────────────────────
// 확대는 transform: scale이 아니라 글자 크기(font-size)를 키운다. scale은 글자를 비트맵으로 늘려서
// 크게 키우면 깨지지만, font-size는 매 프레임 벡터로 다시 그려 몇백 배를 키워도 선명하다.
// 들어갈 자리는 흰 획 안쪽이어야 한다(글자 사이 틈으로 들어가면 검은 화면이 된다).
// 그래서 단어를 캔버스에 같은 글꼴·같은 자리로 그리고, 획 바깥까지의 거리(거리 변환)를 재서
// '획이 가장 두껍고 단어 가운데에 가까운 점'을 고른다. 그 점을 화면 가운데로 끌어당기며 키우면
// 끝에서는 흰 획이 화면을 가득 덮는다.
type Target = { tx: number; ty: number; k: number };   // tx·ty: 단어 가운데에서 목표점까지(em) · k: 최종 배율
const FALLBACK: Target = { tx: 0, ty: 0, k: 40 };

function findZoomTarget(solo: HTMLElement): Target | null {
  const cs = getComputedStyle(solo);
  const fs = parseFloat(cs.fontSize);
  // 마스크(.clip)에는 위아래 여백이 붙어 있으므로, 글자 줄 상자(.glyph)의 위치로 잰다
  const cells = [...solo.querySelectorAll<HTMLElement>(`.${f.glyph}`)];
  if (!fs || !cells.length || !solo.offsetWidth) return null;

  const C = 100;                         // 캔버스 글자 크기(px) — 1em
  const r = C / fs, pad = Math.ceil(C * 0.3);
  const W = Math.ceil(solo.offsetWidth * r) + pad * 2;
  const H = Math.ceil(solo.offsetHeight * r) + pad * 2;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d', { willReadFrequently: true });
  if (!g) return null;
  g.font = `${cs.fontWeight} ${C}px ${cs.fontFamily}`;
  g.textBaseline = 'alphabetic';
  const m = g.measureText('H');
  const asc = m.fontBoundingBoxAscent, desc = m.fontBoundingBoxDescent;
  if (!asc) return null;
  const base = (C - (asc + desc)) / 2 + asc;          // line-height: 1 상자 안의 기준선 높이(CSS와 같은 계산)
  // offsetLeft·offsetTop은 transform의 영향을 받지 않는 레이아웃 값이라, 등장 중 scale이 걸려 있어도 그대로 맞다
  for (const el of cells) g.fillText(el.textContent ?? '', pad + el.offsetLeft * r, pad + el.offsetTop * r + base);

  // 거리 변환(3-4 chamfer): 획 안쪽의 각 픽셀이 바깥에서 얼마나 떨어져 있는지
  const px = g.getImageData(0, 0, W, H).data;
  const d = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) d[i] = px[i * 4 + 3] > 127 ? 1e9 : 0;
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x;
    if (d[i]) d[i] = Math.min(d[i], d[i - 1] + 3, d[i - W] + 3, d[i - W - 1] + 4, d[i - W + 1] + 4);
  }
  for (let y = H - 2; y > 0; y--) for (let x = W - 2; x > 0; x--) {
    const i = y * W + x;
    if (d[i]) d[i] = Math.min(d[i], d[i + 1] + 3, d[i + W] + 3, d[i + W + 1] + 4, d[i + W - 1] + 4);
  }

  // 두꺼울수록, 단어 가운데에 가까울수록 좋다(카메라가 옆으로 크게 흐르지 않게)
  const cx = pad + (solo.offsetWidth * r) / 2, cy = pad + (solo.offsetHeight * r) / 2;
  let best = -Infinity, bx = cx, by = cy, thick = 0;
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const v = d[y * W + x] / 3;
    if (!v) continue;
    const score = v - 0.06 * Math.hypot(x - cx, y - cy);
    if (score > best) { best = score; bx = x; by = y; thick = v; }
  }
  if (!thick) return null;

  // 끝에서 화면 대각선의 절반이 흰 획 안에 들어오는 배율(여유 1.3배)
  const half = Math.hypot(window.innerWidth, window.innerHeight) / 2;
  const k = Math.min(600, Math.max(20, (half / ((thick / C) * fs)) * 1.3));
  return { tx: (bx - cx) / C, ty: (by - cy) / C, k };
}

// 한 글자씩 마스크 상자 안에서 아래에서 올라온다.
// 되감을 때(before)는 즉시 아래로 내려 둔다 — 보이는 창을 지나가며 번쩍이지 않게.
function Rise({ text, state }: { text: string; state: State }) {
  return (
    <span className={f.word} aria-hidden>
      {text.split('').map((ch, i) => (
        <span key={i} className={f.clip}>
          <motion.span className={f.glyph}
            initial={false}
            animate={{ y: state === 'before' ? HIDE : '0%' }}
            transition={state === 'on'
              ? { duration: D(0.7), delay: ENTER + i * STAGGER, ease: EXPO }
              : { duration: 0 }}>
            {ch}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

export default function Film() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  // 첫 렌더는 서버와 같아야 한다(동작 줄이기 여부로 마크업을 가르면 hydration이 어긋난다).
  const [phase, setPhase] = useState<Phase>(WAY);
  const phaseRef = useRef<Phase>(WAY);
  phaseRef.current = phase;

  // 스크롤: 박스가 줄어들며 위로 사라진다
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.78]);
  const y = useTransform(scrollYProgress, [0, 1], ['0vh', '-14vh']);
  const radius = useTransform(scrollYProgress, [0, 0.4], [0, 32]);
  const fade = useTransform(scrollYProgress, [0.45, 0.95], [1, 0]);

  // 재생. 0→1 값 하나를 읽어 장면을 바꾼다(프레임마다 리렌더하지 않는다).
  const ctrl = useRef<{ stop: () => void } | null>(null);
  const playing = useRef(false);
  const play = () => {
    ctrl.current?.stop();
    setPhase(WAY);
    playing.current = true;
    let last = -1;
    ctrl.current = animate(0, 1, {
      duration: TOTAL / 1000, ease: 'linear',
      onUpdate: v => { const next = phaseAt(v * TOTAL); if (next !== last) { last = next; setPhase(next); } },
      onComplete: () => { playing.current = false; }
    });
  };

  useEffect(() => {
    if (reduce) { setPhase(WIU); return; }   // 동작 줄이기: 마지막 장면만
    play();
    // 맨 위(높이 0)에서 스크롤하면 처음부터 다시 재생한다. 0이 아닌 곳에서는 아무 일도 없다.
    const onScrollAttempt = () => {
      if (window.scrollY > 1 || playing.current) return;
      play();
    };
    window.addEventListener('wheel', onScrollAttempt, { passive: true });
    window.addEventListener('touchmove', onScrollAttempt, { passive: true });
    return () => {
      ctrl.current?.stop();
      window.removeEventListener('wheel', onScrollAttempt);
      window.removeEventListener('touchmove', onScrollAttempt);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce]);

  // ── 확대: 목표점을 재 두고, ZOOM 장면에서 글자 크기(k)와 카메라 이동(p)을 함께 움직인다 ──
  const univRef = useRef<HTMLSpanElement>(null);
  const [target, setTarget] = useState<Target>(FALLBACK);
  const k = useMotionValue(1);   // 글자 크기 배율
  const p = useMotionValue(0);   // 목표점을 화면 가운데로 끌어오는 정도(0 → 1)
  useEffect(() => {
    const measure = () => {
      if (phaseRef.current >= ZOOM) return;   // 확대 중에는 크기가 계속 바뀌므로 재지 않는다
      const el = univRef.current;
      const t = el ? findZoomTarget(el) : null;
      if (t) setTarget(t);
    };
    document.fonts?.ready.then(measure);
    const ro = new ResizeObserver(measure);
    if (univRef.current) ro.observe(univRef.current);
    window.addEventListener('resize', measure);
    return () => { ro.disconnect(); window.removeEventListener('resize', measure); };
  }, []);

  const zoomAnims = useRef<{ stop: () => void }[]>([]);
  useEffect(() => {
    if (phase === ZOOM) {
      zoomAnims.current.forEach(a => a.stop());
      const dur = LEN[ZOOM] / 1000;
      zoomAnims.current = [
        animate(k, target.k, { duration: dur, ease: EXPO_IN }),
        // 카메라는 확대가 커지기 전에 목표점에 도착한다(크게 키운 뒤 옆으로 흐르면 틈이 보인다)
        animate(p, 1, { duration: dur * 0.55, ease: GLIDE })
      ];
    } else if (phase < ZOOM) {
      zoomAnims.current.forEach(a => a.stop());
      zoomAnims.current = [];
      k.set(1); p.set(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);
  useEffect(() => () => zoomAnims.current.forEach(a => a.stop()), []);

  // 점이 비켜나는 거리. 점을 묶음 한가운데에 두려면 (점 오른쪽 끝 → 글자 묶음 오른쪽 끝)의 절반만큼 민다.
  // offsetLeft·offsetWidth는 transform(묶음의 scale)의 영향을 받지 않는 레이아웃 값이라 그대로 쓸 수 있다.
  const dotRef = useRef<HTMLSpanElement>(null);
  const linesRef = useRef<HTMLDivElement>(null);
  const [shift, setShift] = useState(0);
  useEffect(() => {
    const measure = () => {
      if (phaseRef.current > WORDS) return;   // 한 줄로 모인 뒤에는 잴 필요가 없다(접히는 동안 매 프레임 재지 않게)
      const d = dotRef.current, l = linesRef.current;
      if (!d || !l) return;
      setShift((l.offsetLeft + l.offsetWidth - (d.offsetLeft + d.offsetWidth)) / 2);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (dotRef.current) ro.observe(dotRef.current);
    if (linesRef.current) ro.observe(linesRef.current);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, []);

  const stacked = phase <= WORDS;      // 한 줄로 모이기 전까지는 세로로 쌓아 둔다(점 위치를 미리 잴 수 있게)
  const merged = phase >= WIU;
  const showGroup = phase >= DOT;
  // 배경은 확대가 거의 끝나 흰 획이 화면을 덮은 뒤에 흰색으로 바꾼다.
  // 일찍 바꾸면 흰 글자가 흰 배경에 녹아 확대해 들어가는 느낌이 사라진다.
  const bg = phase >= ZOOM ? WHITE_BG : BLACK;
  const zoomDur = LEN[ZOOM] / 1000;
  const lateWhite = { duration: zoomDur * 0.12, delay: zoomDur * 0.88, ease: 'linear' as const };

  return (
    <section ref={ref} className={f.wrap} aria-label="WIU — Way In University">
      {/* 헤더 전환 지점(시퀀스 화면 절반쯤). 위치는 film.module.css의 .trigger가 잡는다. */}
      <div id="hdr-trigger" className={f.trigger} aria-hidden />
      <div className={f.sticky}>
        <motion.div className={f.box} style={{ scale, y, borderRadius: radius, opacity: fade }}
          animate={{ backgroundColor: bg }}
          transition={phase === ZOOM ? lateWhite : { duration: CUT, ease: EASE }}>

          {/* 0·1·2 — 한 단어씩. University는 3에서 흰 획 속으로 확대된다. */}
          {WORD_LIST.map((word, i) => {
            const isUniv = i === UNIV;
            const state: State = phase === i || (isUniv && phase === ZOOM) ? 'on' : phase > i ? 'after' : 'before';
            return (
              <motion.span key={word} ref={isUniv ? univRef : undefined} className={f.solo}
                // University만 확대 변수를 받는다(--k: 글자 크기 배율, --p·--tx·--ty: 카메라 이동)
                style={isUniv ? ({ '--k': k, '--p': p, '--tx': target.tx, '--ty': target.ty } as unknown as MotionStyle) : undefined}
                initial={false}
                animate={state === 'on' ? { opacity: 1, scale: 1, y: '0%' }
                  // 지나간 단어: 살짝 위로 흐르며 옅어진다(확대된 University는 흰 면 아래에서 그대로 사라진다)
                  : state === 'after' ? { opacity: 0, scale: 1, y: isUniv ? '0%' : '-4%' }
                  // 차례가 아닌 단어는 컨테이너째 투명하게 둔다(마스크만 믿지 않는다 — 겹침 사고가 있었다)
                  : { opacity: 0, scale: 1.08, y: '0%' }}
                transition={
                  // 장면이 끝날 때까지 계속 줄어든다(다음 글자로 넘어가기 전에 멈추지 않는다).
                  // 투명도는 바로 켠다 — 글자가 마스크 안에서 올라오는 것만으로 등장이 충분하다.
                  state === 'on' ? { scale: { duration: LEN[i] / 1000, ease: 'easeOut' }, opacity: { duration: D(0.12) }, y: { duration: 0 } }
                  : state === 'after' ? { duration: CUT, ease: EXPO }
                  : { duration: 0 }}>
                <Rise text={word} state={state} />
              </motion.span>
            );
          })}

          {/* 확대 끝자락에만 흰 면을 얹는다. 흰 획이 이미 화면을 덮은 뒤라 보이지 않고,
              모서리에 남을 수 있는 틈만 깔끔하게 지운다. */}
          <motion.div className={f.white} aria-hidden
            initial={false}
            animate={{ opacity: phase >= ZOOM ? 1 : 0 }}
            transition={phase === ZOOM ? lateWhite : { duration: phase >= ZOOM ? CUT : 0, ease: EASE }} />

          {/* 5~8 — 검은 점 + 단어 묶음 */}
          <motion.div className={f.group}
            initial={false}
            animate={{
              opacity: showGroup ? 1 : 0,
              x: phase === WORDS ? '3%' : '0%',
              // 점·글자가 나오는 동안 1.12 → 1로 부드럽게 줌아웃하고, 한 줄로 모일 때 더 줄인다
              scale: phase === DOT ? 1.12 : phase === WORDS ? 1 : phase >= LINE ? 0.82 : 1.12
            }}
            transition={{
              opacity: showGroup ? { duration: D(0.3), ease: EASE } : { duration: 0 },
              x: { duration: LEN[WORDS] / 1000, ease: GLIDE },
              // 장면이 끝날 때까지 계속 줄어든다. 한 줄로 모일 때는 expo로 빠르게 당긴다.
              scale: { duration: (LEN[phase] ?? LEN[WORDS]) / 1000, ease: phase >= LINE ? EXPO : 'easeOut' }
            }}>

            {/* 점: 처음에는 화면 한가운데(shift만큼 밀려 있다) → 글자가 들어오면 제자리로 비켜난다 */}
            <motion.span ref={dotRef} className={f.dotWrap}
              initial={false}
              animate={{ x: phase <= DOT ? shift : 0 }}
              transition={phase === WORDS ? { duration: D(0.9), ease: EXPO } : { duration: 0 }}>
              <motion.i className={f.dot} aria-hidden
                initial={false}
                animate={showGroup
                  ? { scale: phase === DOT ? [0, 1.25, 1] : 1, width: phase >= LINE ? '0.2em' : '0.62em', height: phase >= LINE ? '0.2em' : '0.62em' }
                  : { scale: 0, width: '0.62em', height: '0.62em' }}
                transition={{
                  // 튀어나오는 구간은 expo로 빠르게, 제자리로 돌아오는 구간은 부드럽게
                  scale: phase === DOT
                    ? { duration: LEN[DOT] / 1000, times: [0, 0.42, 1], ease: [EXPO, GLIDE] }
                    : { duration: showGroup ? D(0.5) : 0, ease: EASE },
                  width: { duration: D(0.7), ease: EXPO },
                  height: { duration: D(0.7), ease: EXPO }
                }} />
            </motion.span>

            {/* 단어: 6에서 위에서부터 차례로 올라오고, 7에서 한 줄로(FLIP), 8에서 WIU로 접힌다 */}
            <motion.div ref={linesRef} className={f.lines} layout
              style={{ flexDirection: stacked ? 'column' : 'row', alignItems: stacked ? 'flex-start' : 'baseline' }}
              transition={{ duration: D(0.8), ease: EXPO }}>
              {LOCKUP.map((word, wi) => {
                const shown = phase >= WORDS;
                return (
                  <motion.span key={word} className={f.lineWord} layout
                    transition={{ layout: { duration: D(0.8), ease: EXPO } }}>
                    <span className={f.lineMask}>
                      <motion.span className={f.lineRise}
                        initial={false}
                        animate={{ y: shown ? '0%' : HIDE }}
                        transition={phase === WORDS
                          ? { duration: D(0.7), delay: D(0.1) + wi * D(0.14), ease: EXPO }   // 위에서부터 차례로
                          : { duration: 0 }}>
                        {word.split('').map((ch, ci) => {
                          const idx = LOCKUP.slice(0, wi).join('').length + ci;
                          const keep = ci === 0;
                          const collapse = merged && !keep;
                          // 남는 글자(W·I·U)는 폭을 건드리지 않고 자르지도 않는다(음수 자간에 깎이지 않게).
                          // 사라지는 글자만 폭 0으로 접고 잘라 낸다.
                          if (keep) return <span key={ci} className={f.ch}>{ch}</span>;
                          return (
                            <motion.span key={ci} className={collapse ? `${f.ch} ${f.chClip}` : f.ch}
                              initial={false}
                              animate={{ width: collapse ? 0 : 'auto', opacity: collapse ? 0 : 1 }}
                              transition={{ duration: D(0.6), delay: collapse ? (TOTAL_CH - idx) * D(0.02) : 0, ease: EXPO }}>
                              {ch}
                            </motion.span>
                          );
                        })}
                      </motion.span>
                    </span>

                    {/* 한 줄일 때 단어 사이 여백. WIU로 접힐 때 같이 사라진다. */}
                    {wi < 2 ? (
                      <motion.span className={f.gap} aria-hidden
                        initial={false}
                        animate={{ width: merged ? 0 : stacked ? 0 : '0.3em' }}
                        transition={{ duration: D(0.5), ease: EXPO }} />
                    ) : null}
                  </motion.span>
                );
              })}
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
