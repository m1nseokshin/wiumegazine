'use client';
// 브랜드 소개 페이지 (2026-11-30 리브랜딩 시안)
//   토스·당근(SEED) 디자인 사이트처럼 큰 타이포와 스크롤 연출로 아이덴티티를 소개한다.
//   로고 조형: w의 V(▼)·i의 점(●)과 기둥(▮)·u의 그릇(◡)을 떼어 만든 조각. 조각이 모이면 wiu, 더 모이면 정사각형 심볼.
//   '동작 줄이기'면 스크롤 연출 대신 마지막 상태를 그린다.
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { EASE, Reveal, SplitLines } from './motion';
import HeaderTrigger from './HeaderTrigger';
import s from './identity.module.css';

/* ── 조각 ───────────────────────────────────────── 모든 조각은 원점 중심, 한 변 약 72 */
const SHAPE = {
  tri: 'M-36 -30H36L0 30Z',
  dot: 'M0 -30A30 30 0 1 1 0 30A30 30 0 1 1 0 -30Z',
  cup: 'M-36 -32H36V-4A36 36 0 0 1 -36 -4Z',
  stem: 'M-12 -30H12A6 6 0 0 1 18 -24V24A6 6 0 0 1 12 30H-12A6 6 0 0 1 -18 24V-24A6 6 0 0 1 -12 -30Z'
} as const;
type Kind = keyof typeof SHAPE;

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

/* ── 히어로: 흩어진 조각 → wiu → 심볼 ─────────────────── */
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

function HeroPiece({ id, p }: { id: string; p: MotionValue<number> }) {
  const { kind, at } = POSES[id];
  const x = useTransform(p, STOPS, at.map(a => a[0]));
  const y = useTransform(p, STOPS, at.map(a => a[1]));
  const scale = useTransform(p, STOPS, at.map(a => a[2]));
  const rotate = useTransform(p, STOPS, at.map(a => a[3]));
  const opacity = useTransform(p, STOPS, at.map(a => a[4]));
  // 바깥 g가 위치를, 안쪽 g가 회전·크기를 맡는다(조각은 원점 중심이라 제자리에서 돈다)
  return (
    <motion.g style={{ x, y, opacity }}>
      <motion.g style={{ rotate, scale, transformBox: 'fill-box', transformOrigin: '50% 50%' }}><Piece kind={kind} /></motion.g>
    </motion.g>
  );
}

function Hero() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.4 });
  const still = useMotionValue(1);
  const p = reduce ? still : smooth;
  const tile = useTransform(p, [0.55, 0.72], [0, 1]);
  const tileScale = useTransform(p, [0.55, 0.72], [0.6, 1]);
  // CSS 변수는 보간이 안 돼서 실제 글자색을 읽어 흰색으로 넘긴다(다크 모드도 맞게)
  const [inkHex, setInkHex] = useState('#212124');
  useEffect(() => {
    const read = () => setInkHex(getComputedStyle(document.documentElement).getPropertyValue('--ink').trim() || '#212124');
    read();
    const mo = new MutationObserver(read); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => mo.disconnect();
  }, []);
  const ink = useTransform(p, [0.58, 0.7], [inkHex, '#ffffff']);
  const cap = [useTransform(p, [0, 0.12, 0.2], [1, 1, 0]), useTransform(p, [0.2, 0.3, 0.48, 0.56], [0, 1, 1, 0]), useTransform(p, [0.62, 0.74, 1], [0, 1, 1])];
  const word = useTransform(p, [0, 0.3], [0, 1]);

  return (
    <section ref={ref} className={s.hero} aria-label="WIU 로고 소개">
      <div className={s.heroSticky}>
        <p className={s.eyebrow}>WIU Brand Identity · 2026</p>
        <h1 className={s.wayin} aria-label="Way In University">
          {['Way', 'In', 'University'].map(w => (
            <span key={w} className={s.wayWord}><motion.b style={{ color: useTransform(word, [0, 1], ['var(--ink)', 'var(--brand)']) }}>{w[0]}</motion.b>
              <motion.i style={{ opacity: useTransform(word, [0, 1], [1, 0.22]) }}>{w.slice(1)}</motion.i></span>
          ))}
        </h1>
        <div className={s.stage}>
          <svg viewBox="150 70 340 230" className={s.stageSvg} preserveAspectRatio="xMidYMid meet" aria-hidden>
            <motion.rect x="212" y="64" width="216" height="216" rx="52" fill="var(--brand)" style={{ opacity: tile, scale: tileScale, transformOrigin: '320px 172px' }} />
            <motion.g style={{ color: ink }}>
              {Object.keys(POSES).map(id => <HeroPiece key={id} id={id} p={p} />)}
            </motion.g>
          </svg>
        </div>
        <div className={s.caps}>
          <motion.p style={{ opacity: cap[0] }}>w · i · u 를 쪼갰습니다</motion.p>
          <motion.p style={{ opacity: cap[1] }}>조각이 모이면, <b>wiu</b></motion.p>
          <motion.p style={{ opacity: cap[2] }}>한 번 더 모이면, 대학으로 들어가는 <b>하나의 문</b></motion.p>
        </div>
        <div className={s.scrollHint} aria-hidden />
      </div>
    </section>
  );
}

/* ── 섹션 머리 ───────────────────────────────────── */
function Head({ no, kicker, title, lead }: { no: string; kicker: string; title: string; lead?: ReactNode }) {
  return (
    <header className={s.head}>
      <span className={s.no}>{no}</span>
      <p className={s.kicker}>{kicker}</p>
      <SplitLines as="h2" className={s.title} text={title} />
      {lead && <Reveal><p className={s.lead}>{lead}</p></Reveal>}
    </header>
  );
}

/* ── 00 WIU: 매거진 소개 ──────────────────────────── */
function About() {
  const values = [
    { k: '정확하게', p: '숫자는 출처와 함께 적어요. 확인하지 못한 이야기는 쓰지 않아요. 불안한 시기일수록 믿을 수 있는 한 줄이 필요하니까요.' },
    { k: '다정하게', p: '겁주지 않아요. 같은 길을 먼저 걸어 본 선배가 옆자리에서 말해 주듯, 쉬운 말로 천천히 풀어요.' },
    { k: '대담하게', p: '모두가 궁금해하지만 누구도 정리하지 않은 것을 먼저 꺼내요. 티어, 라이벌, 순위처럼 말하기 조심스러운 주제도 피하지 않아요.' }
  ];
  return (
    <section id="about" className={s.section}>
      <Head no="00" kicker="WIU 매거진" title={'대학으로 가는 길을\n함께 걷는 매거진'} />
      <FillText text="입시 정보는 넘치는데, 정작 길은 잘 보이지 않아요. 경쟁률과 입결은 여기저기 흩어져 있고, 누구 말을 믿어야 할지 모르겠어요. WIU는 그 숫자들을 1차 출처에서 모아 한 장의 이야기로 엮어요. 대학 앞에서 망설이는 사람이 자기 길을 스스로 고를 수 있도록요." />
      <div className={s.nameBlock}>
        <Reveal className={s.nameRow}><b>W</b><span>ay</span><em>길</em></Reveal>
        <Reveal className={s.nameRow} delay={0.06}><b>I</b><span>n</span><em>들어섬</em></Reveal>
        <Reveal className={s.nameRow} delay={0.12}><b>U</b><span>niversity</span><em>대학</em></Reveal>
        <Reveal delay={0.18}><p className={s.nameNote}>WIU는 Way In University, 대학으로 들어가는 길이라는 뜻이에요. 길을 찾고, 그 길에 들어서고, 마침내 대학에 닿는 세 장면을 이름에 담았어요.</p></Reveal>
      </div>
      <div className={s.values}>
        {values.map((v, i) => (
          <Reveal key={v.k} delay={i * 0.08} className={s.value}>
            <span className={s.valueNo}>{String(i + 1).padStart(2, '0')}</span>
            <h3>{v.k}</h3>
            <p>{v.p}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ── 사람: 이 길 위의 사람들 (사진: Dreamina Seedream 5.5로 생성) ─────────── */
function WideShot() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start start'] });
  // 둥근 카드로 들어와서 화면 가득 펼쳐진다
  const scale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [1.18, 1]);
  const clipPath = useTransform(scrollYProgress, (v: number) => (reduce ? 'none' : `inset(0 ${(10 * (1 - v)).toFixed(2)}% round ${Math.round(32 * (1 - v))}px)`));
  return (
    <div ref={ref} className={s.wide}>
      <motion.div className={s.wideFrame} style={{ clipPath }}>
        <motion.img src="/media/people/gate.jpg" alt="캠퍼스 정문을 함께 걸어 들어가며 웃는 대학생 세 명" style={{ scale }} />
        <div className={s.wideCap}>
          <SplitLines as="h2" className={s.wideTitle} text={'같은 문 앞에 선\n사람들'} />
          <Reveal delay={0.1}><p>WIU의 독자는 숫자가 아니라 사람이에요. 오늘도 대학의 문 앞에서 웃고, 고민하고, 다시 한 걸음을 내딛는 사람들이요.</p></Reveal>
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
  return (
    <motion.figure ref={ref} className={s.shot} style={{ y }}>
      <div className={s.shotImg}><motion.img src={src} alt={alt} style={{ y: imgY, scale: 1.14 }} /></div>
      <figcaption><h3>{title}</h3><p>{text}</p></figcaption>
    </motion.figure>
  );
}

function People() {
  return (
    <section id="people" className={s.people} aria-label="이 길 위의 사람들">
      <WideShot />
      <div className={s.wrap}>
        <div className={s.shots}>
          <Shot src="/media/people/study.jpg" alt="스터디카페에서 함께 공부하다 웃음이 터진 수험생 두 명" title="고민이 길어질수록, 곁에 있는 이야기"
            text="정답을 대신 정해 주지는 않아요. 대신 비교할 수 있는 숫자와 먼저 지나간 사람들의 이야기를 곁에 둬요. 혼자 고민하지 않아도 되게요." shift={40} />
          <Shot src="/media/people/phone.jpg" alt="휴대폰 화면을 함께 보며 두 팔을 들고 기뻐하는 학생 두 명" title="그리고 마침내, 문이 열리는 순간"
            text="긴 길 끝에서 문이 열리는 날을 상상하며 만들어요. 그날 웃는 얼굴이 우리가 가장 보고 싶은 장면이에요." shift={-40} />
        </div>
      </div>
    </section>
  );
}

/* ── 01 왜 이 조형인가: 글자 위에 올리면 조각으로 바뀐다 ──────────── */
function Origin() {
  const items: { ch: string; kinds: Kind[]; name: string; desc: string }[] = [
    { ch: 'w', kinds: ['tri', 'tri'], name: '▼ 길', desc: 'w에는 골짜기가 둘 있어요. 여러 갈래의 고민이 아래로 모여 결국 한 방향을 고르는 순간과 닮았어요. 꼭짓점이 아래를 향하는 건, 길은 결국 발로 딛고 걷는 것이라서예요.' },
    { ch: 'i', kinds: ['dot', 'stem'], name: '● 사람', desc: 'i의 점은 사람의 머리, 기둥은 그 사람이 서 있는 자리예요. 우리 이야기의 주인공은 점수나 등급이 아니라 한 사람이에요. 그래서 모서리 없이 가장 온전한 도형인 원을 골랐어요.' },
    { ch: 'u', kinds: ['cup'], name: '◡ 대학', desc: 'u는 위가 열린 그릇이에요. 대학은 사람을 걸러 내는 곳이기 전에 받아 주는 곳이어야 한다고 믿어요. 그래서 뚜껑도 문턱도 없이 열린 모양 그대로 두었어요.' }
  ];
  return (
    <section id="origin" className={s.section}>
      <Head no="01" kicker="왜 이 조형인가" title={'글자를 쪼개 보니\n길이 보였어요'} lead="로고를 만들며 처음 한 일은 이름을 쪼개는 거였어요. w, i, u를 하나씩 뜯어보니 저마다 하나의 장면이 남았어요. 아래로 모이는 길, 그 길 위에 선 사람, 그리고 사람을 받아 주는 그릇. 입시라는 여정이 세 글자 안에 이미 들어 있었어요. 카드에 손을 올려 보세요." />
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
      <div className={s.gather}>
        <Reveal className={s.gatherArt}><Symbol size={200} tone="tile" /></Reveal>
        <div className={s.gatherText}>
          <Reveal><h3>흩어진 조각이 모이면, 문이 돼요</h3></Reveal>
          <Reveal delay={0.06}><p>세 조각은 따로 있을 때 그저 도형이에요. 그런데 사람(●)을 위에, 길(▼)과 대학(◡)을 그 아래에 모으면 하나의 문이 생겨요. 들어갈 수 있는 입구, 길의 끝에서 만나는 문이에요.</p></Reveal>
          <Reveal delay={0.12}><p>WIU가 하는 일도 같아요. 여기저기 흩어진 숫자와 소문을 모아 들어갈 수 있는 문으로 보여 주는 것. 그래서 이 조각들은 언제나 모이는 쪽으로만 움직여요.</p></Reveal>
          <Reveal delay={0.18}><p>도형을 일부러 단순하게 남긴 데에도 뜻이 있어요. 공책 귀퉁이에 낙서처럼 따라 그려도 WIU로 읽히는 로고. 누구나 그릴 수 있어야 누구에게나 열린 길이 되니까요.</p></Reveal>
        </div>
      </div>
    </section>
  );
}

/* ── 02 로고 ─────────────────────────────────────── */
function Logo() {
  const [guide, setGuide] = useState(false);
  return (
    <section id="logo" className={s.section}>
      <Head no="02" kicker="로고" title={'하나의 문,\n두 가지 모습'} lead="모인 조각은 두 가지 모습이 돼요. 세 조각이 문처럼 쌓인 정사각형 심볼은 우리를 알아보는 얼굴이고, 조각이 한 줄로 늘어선 워드마크 wiu는 우리 이름을 소리 내어 읽는 방식이에요. 어느 쪽이든 같은 조각으로만 만들어요." />
      <div className={s.logoGrid}>
        <Reveal className={`${s.logoCell} ${s.span7}`}>
          <div className={s.logoStage}>
            <div className={s.guideWrap}>
              <Symbol size={220} tone="blue" />
              {guide && <svg viewBox="0 0 256 256" className={s.guide} aria-hidden>
                {Array.from({ length: 9 }, (_, i) => <line key={'v' + i} x1={i * 32} y1="0" x2={i * 32} y2="256" />)}
                {Array.from({ length: 9 }, (_, i) => <line key={'h' + i} x1="0" y1={i * 32} x2="256" y2={i * 32} />)}
                <circle cx="128" cy="78" r="34.5" className={s.guideHi} />
              </svg>}
            </div>
          </div>
          <div className={s.cellFoot}><b>심볼</b><button className={s.chip} aria-pressed={guide} onClick={() => setGuide(v => !v)}>{guide ? '그리드 끄기' : '구성 그리드 보기'}</button></div>
        </Reveal>
        <Reveal className={`${s.logoCell} ${s.span5} ${s.cellBlue}`} delay={0.06}>
          <div className={s.logoStage}><Symbol size={150} tone="tile" /></div>
          <div className={s.cellFoot}><b>앱 아이콘</b><span>라운드 23%</span></div>
        </Reveal>
        <Reveal className={`${s.logoCell} ${s.span7}`} delay={0.08}>
          <div className={s.logoStage}><Wordmark height={96} /></div>
          <div className={s.cellFoot}><b>워드마크</b><span>w = ▼▼ · i = ● + ▮ · u = ◡</span></div>
        </Reveal>
        <Reveal className={`${s.logoCell} ${s.span5} ${s.cellDark}`} delay={0.1}>
          <div className={s.logoStage}><Wordmark height={64} color="#fff" /></div>
          <div className={s.cellFoot}><b>반전</b><span>어두운 바탕</span></div>
        </Reveal>
        <Reveal className={`${s.logoCell} ${s.span12} ${s.sizes}`} delay={0.12}>
          {[96, 64, 48, 32, 24, 16].map(n => (
            <div key={n} className={s.sizeItem}><Symbol size={n} tone="tile" /><span>{n}px</span></div>
          ))}
          <p className={s.sizeNote}>16px에서는 조각 사이 간격이 1px 아래로 줄어들어요. 그 크기에선 획을 두껍게 한 파비콘 전용 그림을 따로 써요.</p>
        </Reveal>
      </div>
    </section>
  );
}

/* ── 03 인터랙티브 그리드 ─────────────────────────── */
const GRID_SPEC = {
  12: { label: '데스크톱', range: '1280px 이상', gutter: 24, margin: 64 },
  8: { label: '태블릿', range: '768–1279px', gutter: 20, margin: 40 },
  4: { label: '모바일', range: '767px 이하', gutter: 16, margin: 20 }
} as const;

function FieldGrid() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const kinds: Kind[] = ['tri', 'dot', 'cup', 'stem'];
  const cells = Array.from({ length: 96 }, (_, i) => ({ k: kinds[(i * 7 + (i >> 3)) % 4], r: ((i * 53) % 4) * 90 }));
  useEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;
    const items = Array.from(el.querySelectorAll<HTMLElement>('[data-c]'));
    let raf = 0, mx = -9999, my = -9999;
    const paint = () => {
      raf = 0;
      for (const it of items) {
        const b = it.getBoundingClientRect();
        const d = Math.hypot(b.left + b.width / 2 - mx, b.top + b.height / 2 - my);
        const t = Math.max(0, 1 - d / 220);
        it.style.setProperty('--t', t.toFixed(3));
      }
    };
    const move = (e: PointerEvent) => { mx = e.clientX; my = e.clientY; if (!raf) raf = requestAnimationFrame(paint); };
    const leave = () => { mx = my = -9999; if (!raf) raf = requestAnimationFrame(paint); };
    el.addEventListener('pointermove', move); el.addEventListener('pointerleave', leave);
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); cancelAnimationFrame(raf); };
  }, [reduce]);
  return (
    <div ref={ref} className={s.field} aria-hidden>
      {cells.map((c, i) => (
        <span key={i} data-c className={s.fieldCell} style={{ ['--r' as string]: `${c.r}deg` }}>
          <svg viewBox="-40 -40 80 80"><Piece kind={c.k} /></svg>
        </span>
      ))}
    </div>
  );
}

function Grid() {
  const [cols, setCols] = useState<12 | 8 | 4>(12);
  const spec = GRID_SPEC[cols];
  return (
    <section id="grid" className={s.section}>
      <Head no="03" kicker="그리드" title={'정해진 칸은\n약속이에요'} lead="그리드는 제약이 아니라 독자와의 약속이에요. 어떤 화면에서든 비슷한 자리에서 비슷한 정보를 찾을 수 있게 같은 칸 위에 모든 것을 놓아요. 조각도 칸 하나에 하나씩 맞물려요. 아래 판 위로 마우스를 움직이면 조각이 고개를 들어요." />
      <Reveal><FieldGrid /></Reveal>
      <div className={s.gridDemo}>
        <div className={s.seg} role="tablist" aria-label="컬럼 수">
          {([12, 8, 4] as const).map(n => (
            <button key={n} role="tab" aria-selected={cols === n} onClick={() => setCols(n)}>{GRID_SPEC[n].label} · {n}</button>
          ))}
        </div>
        <motion.div layout className={s.colsFrame} style={{ maxWidth: cols === 12 ? '100%' : cols === 8 ? 768 : 375 }} transition={{ duration: 0.6, ease: EASE }}>
          <div className={s.cols} style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: spec.gutter, padding: `0 ${Math.round(spec.margin / 2)}px` }}>
            {Array.from({ length: cols }, (_, i) => (
              <motion.i key={`${cols}-${i}`} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.5, delay: i * 0.03, ease: EASE }} />
            ))}
          </div>
        </motion.div>
        <dl className={s.specs}>
          <div><dt>화면</dt><dd>{spec.range}</dd></div>
          <div><dt>컬럼</dt><dd className="num">{cols}</dd></div>
          <div><dt>거터</dt><dd className="num">{spec.gutter}px</dd></div>
          <div><dt>좌우 여백</dt><dd className="num">{spec.margin}px</dd></div>
        </dl>
        <div className={s.space}>
          {[4, 8, 12, 16, 24, 32, 48, 64, 96, 128].map((v, i) => (
            <Reveal key={v} delay={i * 0.03} className={s.spaceItem}><b style={{ width: v / 2 + 4, height: v / 2 + 4 }} /><span className="num">{v}</span></Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── 04 컬러 ─────────────────────────────────────── */
const BLUE = [['50', '#E6F0FF'], ['100', '#CCE0FF'], ['200', '#99C2FF'], ['300', '#66A3FF'], ['400', '#3385FF'], ['500', '#0066FF'], ['600', '#0052CC'], ['700', '#003D99'], ['800', '#002966'], ['900', '#001433']] as const;
const GRAY = [['Ink', '#212124'], ['Ink 2', '#4D5159'], ['Low', '#868B94'], ['Line', '#EAEBEE'], ['Paper', '#F7F8FA']] as const;

function Color() {
  const [copied, setCopied] = useState('');
  const copy = async (hex: string) => {
    try { await navigator.clipboard.writeText(hex); setCopied(hex); setTimeout(() => setCopied(''), 1400); } catch { /* 복사 권한이 없으면 조용히 넘어간다 */ }
  };
  return (
    <section id="color" className={s.section}>
      <Head no="04" kicker="컬러" title={'불안한 시기에는\n차분한 파랑'} lead="입시는 마음이 흔들리는 시기예요. 그래서 들뜨거나 경고하는 색 대신 맑고 차분한 파랑을 골랐어요. 하늘처럼 늘 그 자리에 있고, 믿고 기대도 되는 색이에요. 색은 하나만 분명하게 쓰고 나머지는 회색으로 받쳐요. 칩을 누르면 색 코드가 복사돼요." />
      <Reveal className={s.hueHero}>
        <div className={s.hueBig}><span className={s.hueName}>WIU Blue</span><span className="num">#0066FF</span><span className={s.hueSub}>RGB 0 102 255</span></div>
      </Reveal>
      <div className={s.ramp}>
        {BLUE.map(([n, h], i) => (
          <motion.button key={n} className={s.swatch} style={{ background: h, color: Number(n) >= 400 ? '#fff' : '#002966' }} onClick={() => copy(h)}
            initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: i * 0.04, ease: EASE }}
            whileHover={{ y: -8 }} aria-label={`Blue ${n} ${h} 복사`}>
            <b>{n}</b><span className="num">{copied === h ? '복사됨' : h}</span>
          </motion.button>
        ))}
      </div>
      <div className={s.ramp}>
        {GRAY.map(([n, h]) => (
          <button key={n} className={s.swatch} style={{ background: h, color: ['Line', 'Paper'].includes(n) ? '#212124' : '#fff' }} onClick={() => copy(h)} aria-label={`${n} ${h} 복사`}>
            <b>{n}</b><span className="num">{copied === h ? '복사됨' : h}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

/* ── 05 타이포그래피: 스크롤에 맞춰 글자가 채워진다 ─────────── */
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
  const opacity = useTransform(p, [a, b], [0.16, 1]);
  return <motion.span style={{ opacity }}>{w} </motion.span>;
}

function Type() {
  const scale = [['Display', 72, 700], ['Title 1', 48, 700], ['Title 2', 32, 700], ['Body', 18, 400], ['Caption', 13, 400]] as const;
  return (
    <section id="type" className={s.section}>
      <Head no="05" kicker="타이포그래피" title={'꾸미는 글씨보다\n빨리 읽히는 글씨'} lead="시간이 가장 귀한 사람들에게 말을 걸어요. 그래서 화려한 글씨 대신 한눈에 읽히는 글씨를 골랐어요. 서체는 하나만 쓰고, 중요한 것은 크기로 말해요." />
      <FillText text="숫자는 크게 쓰고 문장은 짧게 끊어요. 숫자는 표처럼 줄을 맞춰 비교하기 쉽게 두고, 한 문장에는 하나의 생각만 담아요. 서체는 Pretendard 하나예요." />
      <div className={s.marquee} aria-hidden>
        <div className={s.track}>
          {Array.from({ length: 2 }, (_, k) => (
            <span key={k}>서울대 S+ · 경쟁률 18.7 : 1 · 정시 70% 컷 · 지역 거점국립대 · 컴공 학과 티어 · 입시캘린더 · </span>
          ))}
        </div>
      </div>
      <div className={s.scale}>
        {scale.map(([n, px, wt], i) => (
          <Reveal key={n} delay={i * 0.05} className={s.scaleRow}>
            <span className={s.scaleMeta}>{n}<em className="num">{px}px · {wt}</em></span>
            <span style={{ fontSize: `min(${px}px, ${px / 10}vw + 12px)`, fontWeight: wt, letterSpacing: px >= 32 ? '-0.03em' : '-0.01em' }}>길을 여는 입시 매거진</span>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ── 06 모션 ─────────────────────────────────────── */
function Motion() {
  const rows: { name: string; ease: number[] | 'linear'; note: string }[] = [
    { name: '들어오기', ease: [0.22, 1, 0.36, 1], note: '빠르게 출발해 부드럽게 멈춰요. 등장·카드·조각 이동의 기본값' },
    { name: '강조하기', ease: [0.34, 1.56, 0.64, 1], note: '살짝 넘쳤다 돌아와요. 좋아요·복사 같은 작은 반응에만' },
    { name: '기계적', ease: 'linear', note: '쓰지 않아요. 비교용' }
  ];
  const [run, setRun] = useState(0);
  return (
    <section id="motion" className={s.section}>
      <Head no="06" kicker="모션" title={'조각은 모이고,\n흩어지지 않아요'} lead="모든 움직임은 '모인다'는 방향을 가져요. 화면에 들어올 때 조각이 제자리로 모이고, 나갈 때는 조용히 사라져요." />
      <div className={s.easeBox}>
        {rows.map(r => (
          <div key={r.name} className={s.easeRow}>
            <span className={s.easeName}>{r.name}</span>
            <div className={s.easeTrack}>
              <motion.span key={run} className={s.easeDot} initial={{ left: '0%' }} whileInView={{ left: 'calc(100% - 28px)' }} viewport={{ once: false, amount: 0.8 }}
                transition={{ duration: 1.1, ease: r.ease as never }}><svg viewBox="-36 -36 72 72"><Piece kind="dot" /></svg></motion.span>
            </div>
            <span className={s.easeNote}>{r.note}</span>
          </div>
        ))}
        <button className={s.chip} onClick={() => setRun(v => v + 1)}>다시 재생</button>
      </div>
    </section>
  );
}

/* ── 마무리 ─────────────────────────────────────── */
function Outro() {
  return (
    <section className={s.outro}>
      <Reveal><Symbol size={120} tone="tile" /></Reveal>
      <SplitLines as="h2" className={s.outroTitle} text={'대학으로 가는 길,\nWIU'} />
      <Reveal delay={0.1}><a href="https://www.instagram.com/wiumagazine/" target="_blank" rel="noreferrer" className={s.cta}>인스타그램에서 보기 ↗</a></Reveal>
      <p className={s.draft}>리브랜딩 시안 · 로고 조형은 확정 전이에요 · 인물 사진은 AI로 만든 이미지예요</p>
    </section>
  );
}

export default function BrandIdentity() {
  return (
    <div className={s.page}>
      <Hero />
      <HeaderTrigger />
      <div className={s.wrap}>
        <About />
      </div>
      <People />
      <div className={s.wrap}>
        <Origin />
        <Logo />
        <Grid />
        <Color />
        <Type />
        <Motion />
      </div>
      <Outro />
    </div>
  );
}
