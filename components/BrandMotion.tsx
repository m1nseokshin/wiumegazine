'use client';
// 브랜드 타이포 모션: WAY IN UNIVERSITY → WIU
//   ① 글자가 줄 아래에서 올라온다(단어 단위 스태거)
//   ② 머리글자(W·I·U)만 남기고 나머지 글자는 폭이 0으로 접히며 사라진다 → 자연히 세 글자가 모인다
//   ③ WIU를 들고 있는 동안 잠시 멈춘다 → 다시 ①
// 글자 폭은 마운트 뒤 한 번 실측한다(폰트 로딩 후). width:auto 애니메이션을 쓰지 않아 브라우저 간 차이가 없다.
// '동작 줄이기'면 마지막 상태(WIU + 뜻)만 그린다.
import { animate, motion, useInView, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { EASE } from './motion';
import b from './brand.module.css';

const WORDS = ['WAY', 'IN', 'UNIVERSITY'];
type Cell = { ch: string; keep: boolean; word: number; space: boolean };

// WAY IN UNIVERSITY → 머리글자만 keep
const CELLS: Cell[] = WORDS.flatMap((w, wi) => [
  ...(wi ? [{ ch: ' ', keep: false, word: wi, space: true }] : []),
  ...w.split('').map((ch, i) => ({ ch, keep: i === 0, word: wi, space: false }))
]);

// 모션 배속. 값이 크면 느려진다(소개 페이지 타이틀 시퀀스와 같은 기준).
const SLOW = 1.5;
const D = (sec: number) => sec * SLOW;
const HOLD = { words: 1900 * SLOW, merge: 1250 * SLOW, wiu: 2600 * SLOW };

export default function BrandMotion() {
  const reduce = useReducedMotion();
  const wrap = useRef<HTMLDivElement>(null);
  const cells = useRef<(HTMLSpanElement | null)[]>([]);
  const [w, setW] = useState<number[] | null>(null);
  const [phase, setPhase] = useState<0 | 1 | 2>(reduce ? 2 : 0);
  const [cycle, setCycle] = useState(0);
  const inView = useInView(wrap, { margin: '-20% 0px' });

  // 글자 폭 실측(폰트 적용 후) · 뷰포트 크기가 바뀌면 다시 잰다
  useEffect(() => {
    let alive = true;
    const measure = () => {
      if (!alive) return;
      const list = cells.current.map(el => (el ? el.getBoundingClientRect().width : 0));
      if (list.some(x => x > 0)) setW(list);
    };
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
    if (fonts?.ready) fonts.ready.then(measure); else measure();
    measure();
    const ro = new ResizeObserver(() => { setW(null); requestAnimationFrame(measure); });
    if (wrap.current) ro.observe(wrap.current);
    return () => { alive = false; ro.disconnect(); };
  }, []);

  // 루프: 화면에 보일 때만 돈다. 타이머를 잇지 않고 모션 값 하나(0→1)를 반복 재생해 단계를 읽는다.
  useEffect(() => {
    if (reduce || !inView) return;
    const total = HOLD.words + HOLD.merge + HOLD.wiu;
    let last = -1;
    const ctrl = animate(0, 1, {
      duration: total / 1000, ease: 'linear', repeat: Infinity,
      onUpdate: v => {
        const ms = v * total;
        const next = ms < HOLD.words ? 0 : ms < HOLD.words + HOLD.merge ? 1 : 2;
        if (next !== last) { last = next; setPhase(next); }   // 프레임마다 리렌더하지 않는다
      },
      onRepeat: () => { last = -1; setCycle(c => c + 1); }
    });
    return () => ctrl.stop();
  }, [reduce, inView]);

  const merged = phase >= 1;
  const keepIdx = CELLS.map((c, i) => (c.keep ? i : -1)).filter(i => i >= 0);

  return (
    <section className={b.brand} aria-label="WIU — Way In University">
      <div className={`wrap ${b.in}`} ref={wrap}>
        <div className={b.line} role="img" aria-label="Way In University, WIU">
          <motion.i className={b.dot} aria-hidden
            animate={merged ? { scale: 1, opacity: 1 } : { scale: 0.4, opacity: 0.25 }}
            transition={{ type: 'spring', stiffness: 320, damping: 22 }} />
          {CELLS.map((c, i) => {
            const collapse = merged && !c.keep;
            // 접히는 순서: 뒤 글자부터. 펼칠 때는 앞에서부터.
            const order = merged ? CELLS.length - i : keepIdx.indexOf(i) >= 0 ? 0 : i;
            return (
              <motion.span key={i} ref={el => { cells.current[i] = el; }} className={`${b.cell} ${c.keep ? b.keep : ''} ${c.space ? b.space : ''}`}
                animate={w ? { width: collapse ? 0 : w[i], opacity: collapse ? 0 : 1 } : undefined}
                transition={{ duration: D(0.5), delay: order * D(0.022), ease: EASE }}>
                <span className={b.clip}>
                  <motion.span className={b.glyph} key={`${cycle}-${i}`}
                    initial={reduce ? false : { y: '110%' }} animate={{ y: 0 }}
                    transition={{ duration: D(0.7), delay: reduce ? 0 : D(0.04) * i, ease: EASE }}>
                    {c.space ? '\u00A0' : c.ch}
                  </motion.span>
                </span>
              </motion.span>
            );
          })}
        </div>

      </div>
    </section>
  );
}
