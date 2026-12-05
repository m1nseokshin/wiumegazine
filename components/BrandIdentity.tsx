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
import { asset } from './site';

import { LogoMark, Piece, Symbol, Wordmark, type Kind } from './brand';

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
        <h2 className={s.wayin} aria-label="Way Into University">
          {['Way', 'Into', 'University'].map(w => (
            <span key={w} className={s.wayWord}><motion.b style={{ color: useTransform(word, [0, 1], ['var(--ink)', 'var(--brand)']) }}>{w[0]}</motion.b>
              <motion.i style={{ opacity: useTransform(word, [0, 1], [1, 0.22]) }}>{w.slice(1)}</motion.i></span>
          ))}
        </h2>
        <div className={s.stage}>
          <svg viewBox="150 70 340 230" className={s.stageSvg} preserveAspectRatio="xMidYMid meet" aria-hidden>
            <motion.rect x="212" y="64" width="216" height="216" rx="52" fill="var(--brand)" style={{ opacity: tile, scale: tileScale, transformOrigin: '320px 172px' }} />
            <motion.g style={{ color: ink }}>
              {Object.keys(POSES).map(id => <HeroPiece key={id} id={id} p={p} />)}
            </motion.g>
          </svg>
        </div>
        <div className={s.caps}>
          <motion.p style={{ opacity: cap[0] }}>w · i · u 를 나눴어요</motion.p>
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
    { k: '정확하게', p: '확인한 것만 써요. 경쟁률과 입결은 대학이 공개한 자료에서 가져오고, 확실하지 않은 이야기는 싣지 않아요.' },
    { k: '다정하게', p: '불안을 부추기지 않아요. 먼저 입시를 겪어 본 선배처럼 쉬운 말로 차분하게 설명해요.' },
    { k: '대담하게', p: '모두가 궁금해하지만 아무도 정리하지 않은 주제를 다뤄요. 티어, 라이벌, 순위처럼 민감한 이야기도 피하지 않아요.' }
  ];
  return (
    <section id="about" className={s.section}>
      <Head no="00" kicker="WIU 매거진" title={'대학으로 가는 길을\n함께 정리하는 매거진'} />
      <FillText text="입시 정보는 넘치는데 정작 필요한 기준을 찾기는 어려워요. 경쟁률과 입결은 여기저기 흩어져 있고, 어떤 말을 믿어야 할지 헷갈려요. WIU는 1차 출처의 데이터를 모아 하나의 흐름으로 정리해요. 수험생이 스스로 진로를 선택할 수 있도록 돕기 위해서예요." />
      <div className={s.nameBlock}>
        <Reveal className={s.nameRow}><b>W</b><span>ay</span><em>길</em></Reveal>
        <Reveal className={s.nameRow} delay={0.06}><b>I</b><span>nto</span><em>으로</em></Reveal>
        <Reveal className={s.nameRow} delay={0.12}><b>U</b><span>niversity</span><em>대학</em></Reveal>
        <Reveal delay={0.18}><p className={s.nameNote}>WIU는 Way Into University, 대학으로 가는 길이라는 뜻이에요. 길 위에서 출발해 대학에 닿을 때까지, 그 과정 전체를 함께 걷겠다는 마음을 이름에 담았어요.</p></Reveal>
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

/* ── 사람: 이 과정 속의 사람들 (사진: Dreamina Seedream 5.5로 생성) ─────────── */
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
        <motion.img src={asset("/media/people/gate.jpg")} alt="캠퍼스 정문을 함께 걸어 들어가며 웃는 대학생 세 명" style={{ scale }} />
        <div className={s.wideCap}>
          <SplitLines as="h2" className={s.wideTitle} text={'같은 목표를 향해\n준비하는 사람들'} />
          <Reveal delay={0.1}><p>WIU의 독자는 단순한 점수가 아니라 각자의 고민을 안고 입시를 준비하는 사람들이에요. 오늘도 대학 진학을 앞두고 고민하며 한 걸음씩 나아가는 수험생들이요.</p></Reveal>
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
    <section id="people" className={s.people} aria-label="이 과정 속의 사람들">
      <WideShot />
      <div className={s.wrap}>
        <div className={s.shots}>
          <Shot src={asset("/media/people/study.jpg")} alt="스터디카페에서 함께 공부하다 웃음이 터진 수험생 두 명" title="고민이 깊어질수록, 참고할 수 있는 기준"
            text="정답을 대신 정해주지는 않아요. 대신 비교 가능한 데이터와 먼저 경험한 사람들의 이야기를 함께 제공해요. 혼자 막막하게 고민하지 않도록요." shift={40} />
          <Shot src={asset("/media/people/phone.jpg")} alt="휴대폰 화면을 함께 보며 두 팔을 들고 기뻐하는 학생 두 명" title="그리고 마침내, 합격하는 순간"
            text="긴 준비 끝에 원하는 대학에 닿는 날을 생각하며 만들어요. 그날의 후련한 표정이 우리가 가장 바라는 결과예요." shift={-40} />
        </div>
      </div>
    </section>
  );
}

/* ── 01 왜 이 조형인가: 글자 위에 올리면 조각으로 바뀐다 ──────────── */
function Origin() {
  const items: { ch: string; kinds: Kind[]; name: string; desc: string }[] = [
    { ch: 'w', kinds: ['tri', 'tri'], name: '▼ 길', desc: 'w에는 골짜기가 둘 있어요. 여러 갈래의 고민이 하나로 모여 결국 한 방향을 선택하는 과정과 닮았어요. 꼭짓점이 아래를 향하는 건, 길은 결국 직접 딛고 나아가야 하는 것이라서예요.' },
    { ch: 'i', kinds: ['dot', 'stem'], name: '● 사람', desc: 'i의 점은 사람, 기둥은 그 사람이 서 있는 자리예요. 우리 이야기의 중심은 점수나 등급이 아니라 사람 자체예요. 그래서 모서리 없이 가장 기본이 되는 도형인 원을 골랐어요.' },
    { ch: 'u', kinds: ['cup'], name: '◡ 대학', desc: 'u는 위가 열린 그릇이에요. 대학은 사람을 걸러내는 곳이기 전에 받아들이는 공간이어야 한다고 생각해요. 그래서 뚜껑이나 문턱 없이 열린 형태 그대로 두었어요.' }
  ];
  return (
    <section id="origin" className={s.section}>
      <Head no="01" kicker="왜 이 조형인가" title={'글자를 나누어 보니\n방향이 보였어요'} lead="로고를 만들며 처음 한 일은 이름을 나누는 거였어요. w, i, u를 하나씩 떼어보니 각자 하나의 의미를 담고 있었어요. 아래로 모이는 길, 그 위에 선 사람, 그리고 사람을 받아주는 그릇. 입시의 과정이 세 글자 안에 이미 들어 있었어요. 카드에 마우스를 올려 보세요." />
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
          <Reveal delay={0.06}><p>세 조각은 따로 있을 때 그저 도형이에요. 하지만 사람 ● 을 위에, 길 ▼ 과 대학 ◡ 을 그 아래에 배치하면 하나의 문이 만들어져요. 들어갈 수 있는 입구, 준비 끝에 마주하는 문이에요.</p></Reveal>
          <Reveal delay={0.12}><p>WIU가 하는 일도 같아요. 여기저기 흩어진 데이터와 소문을 모아 들어갈 수 있는 문으로 정리해 보여주는 것. 그래서 이 조각들은 언제나 모이는 방향으로만 움직여요.</p></Reveal>
          <Reveal delay={0.18}><p>도형을 단순하게 남긴 이유도 분명해요. 공책 귀퉁이에 가볍게 따라 그려도 WIU로 읽히는 로고. 누구나 쉽게 그릴 수 있어야 누구에게나 열린 기준이 되니까요.</p></Reveal>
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
      <Head no="02" kicker="로고" title={'같은 조각,\n세 가지 형태'} lead="대표 로고는 길 ▼, 사람 ●, 대학 ◡ 을 한 줄로 놓은 모양이에요. 왼쪽에서 오른쪽으로 읽으면 길을 따라 사람이 대학에 닿는 순서가 돼요. 정사각형 자리에는 세 조각을 문처럼 쌓은 심볼을, 이름을 또렷하게 보여야 할 때는 워드마크 wiu를 써요. 어느 쪽이든 같은 조각으로만 만들어요." />
      <div className={s.logoGrid}>
        <Reveal className={`${s.logoCell} ${s.span12} ${s.cellMain}`}>
          <div className={s.logoStage}><LogoMark height={120} /></div>
          <div className={s.cellFoot}><b>기업 로고</b><span>▼ 길 · ● 사람 · ◡ 대학 · 웹·헤더·문서</span></div>
        </Reveal>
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
          <div className={s.cellFoot}><b>심볼</b><button className={`lg ${s.chip}`} aria-pressed={guide} onClick={() => setGuide(v => !v)}>{guide ? '그리드 끄기' : '구성 그리드 보기'}</button></div>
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
          <p className={s.sizeNote}>16px에서는 조각 사이 간격이 1px 아래로 줄어들어요. 이 크기에서는 획을 두껍게 다듬은 파비콘 전용 그래픽을 따로 써요.</p>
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
      <Head no="03" kicker="그리드" title={'정해진 칸은\n기준이에요'} lead="그리드는 제약이 아니라 독자와의 약속이에요. 어떤 화면에서든 비슷한 위치에서 원하는 정보를 찾을 수 있도록 같은 칸 위에 모든 요소를 배치해요. 조각도 칸 하나에 하나씩 정확히 맞물려요. 아래 판 위로 마우스를 움직이면 조각이 반응해요." />
      <Reveal><FieldGrid /></Reveal>
      <div className={s.gridDemo}>
        <div className={`lg ${s.seg}`} role="tablist" aria-label="컬럼 수">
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
      <Head no="04" kicker="컬러" title={'복잡한 시기에는\n차분한 파랑'} lead="입시는 여러 정보 속에서 마음이 흔들리기 쉬운 시기예요. 그래서 자극적이거나 경고하는 색 대신 맑고 차분한 파랑을 골랐어요. 늘 한결같고 신뢰감을 주는 색이에요. 포인트 컬러는 하나만 분명하게 쓰고 나머지는 회색으로 받쳐요. 칩을 누르면 색상 코드가 복사돼요." />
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
      <Head no="05" kicker="타이포그래피" title={'꾸미는 글씨보다\n잘 읽히는 글씨'} lead="시간이 가장 부족한 수험생들에게 말을 걸어요. 그래서 화려한 서체 대신 한눈에 들어오는 서체를 골랐어요. 글꼴은 하나만 쓰고, 위계는 크기로 구분해요." />
      <FillText text="숫자는 크게 쓰고 문장은 짧게 끊어요. 숫자는 표처럼 줄을 맞춰 비교하기 쉽게 두고, 한 문장에는 하나의 정보만 담아요. 서체는 Pretendard 하나예요." />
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
    { name: '들어오기', ease: [0.22, 1, 0.36, 1], note: '빠르게 출발해 부드럽게 멈춰요. 등장·카드·조각 이동의 기본값이에요.' },
    { name: '강조하기', ease: [0.34, 1.56, 0.64, 1], note: '살짝 넘쳤다 돌아와요. 좋아요·복사 같은 가벼운 반응에만 써요.' },
    { name: '기계적', ease: 'linear', note: '쓰지 않아요. 비교용' }
  ];
  const [run, setRun] = useState(0);
  return (
    <section id="motion" className={s.section}>
      <Head no="06" kicker="모션" title={'조각은 모이고,\n흩어지지 않아요'} lead="모든 움직임은 '모인다'는 방향성을 가져요. 화면에 들어올 때 조각이 제자리로 모이고, 나갈 때는 조용히 사라져요." />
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
        <button className={`lg ${s.chip}`} onClick={() => setRun(v => v + 1)}>다시 재생</button>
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
      <Reveal delay={0.1}><a href="https://www.instagram.com/wiumagazine/" target="_blank" rel="noreferrer" className={`lg lg-tint ${s.cta}`}>인스타그램에서 보기 ↗</a></Reveal>
      <p className={s.draft}>리브랜딩 시안 · 로고 조형은 확정 전이에요 · 인물 사진은 AI로 생성한 이미지예요</p>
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
