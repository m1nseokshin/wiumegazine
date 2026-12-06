'use client';
// 404: "4●4" — 가운데 0 자리의 점(사람)이 통통 튀고, 길(▼)은 방향을 못 잡고 나침반처럼 헤매고, 대학(◡)은 갸웃거린다.
// 포인터를 움직이면 숫자가 살짝 따라오고, 점을 누르면 높이 뛴다.
import Link from 'next/link';
import { motion, useAnimationControls, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
import { useEffect } from 'react';
import { Piece } from './brand';
import n from './status.module.css';

export default function NotFound() {
  const reduce = useReducedMotion();
  const px = useMotionValue(0), py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 120, damping: 18 }), sy = useSpring(py, { stiffness: 120, damping: 18 });
  const nx = useTransform(sx, v => v * 18), ny = useTransform(sy, v => v * 12);
  const bx = useTransform(sx, v => v * -26), by = useTransform(sy, v => v * -18);
  const jump = useAnimationControls();

  useEffect(() => {
    if (reduce) return;
    const move = (e: PointerEvent) => { px.set(e.clientX / innerWidth - 0.5); py.set(e.clientY / innerHeight - 0.5); };
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, [reduce, px, py]);

  const bounce = reduce ? {} : {
    y: [0, -90, 0, -26, 0],
    scaleX: [1, 0.9, 1.22, 0.96, 1],
    scaleY: [1, 1.12, 0.78, 1.04, 1]
  };
  const hop = () => { if (!reduce) jump.start({ y: [0, -220, 0], scaleY: [1, 1.2, 0.7, 1], transition: { duration: 0.9, ease: 'easeOut' } }); };

  return (
    <section className={n.wrap}>
      <motion.div className={n.big} style={{ x: nx, y: ny }} aria-hidden>
        <span>4</span>
        <motion.button type="button" className={n.dotBtn} onClick={hop} animate={jump} aria-label="점 튀기기" tabIndex={-1}>
          <motion.svg viewBox="-34 -34 68 68" className={n.dot} animate={bounce}
            transition={{ duration: 1.6, times: [0, 0.38, 0.62, 0.8, 1], ease: ['easeOut', 'easeIn', 'easeOut', 'easeIn'], repeat: Infinity, repeatDelay: 0.25 }}
            style={{ transformOrigin: '50% 100%' }}>
            <Piece kind="dot" />
          </motion.svg>
        </motion.button>
        <span>4</span>
      </motion.div>

      <motion.div className={n.lost} style={{ x: bx, y: by }} aria-hidden>
        <motion.svg viewBox="-40 -40 80 80" className={n.tri}
          animate={reduce ? {} : { rotate: [0, 50, -35, 160, 120, 300, 360] }}
          transition={{ duration: 5.5, ease: 'easeInOut', repeat: Infinity }}>
          <Piece kind="tri" />
        </motion.svg>
        <motion.svg viewBox="-40 -40 80 80" className={n.cup}
          animate={reduce ? {} : { rotate: [0, -14, 10, -6, 0], y: [0, -6, 0, -3, 0] }}
          transition={{ duration: 3.2, ease: 'easeInOut', repeat: Infinity }}>
          <Piece kind="cup" />
        </motion.svg>
      </motion.div>

      <motion.div className={n.copy} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}>
        <p className={n.kicker}>404 · 페이지를 찾을 수 없어요</p>
        <h1 className={n.title}>길을 잘못 든 것 같아요</h1>
        <p className={n.lead}>주소가 바뀌었거나 없는 페이지예요. 대학으로 가는 길은 아래에서 다시 시작할 수 있어요.</p>
        <div className={n.actions}>
          <Link href="/" className="lg lg-tint">홈으로</Link>
          <Link href="/about" className="lg">WIU 이야기</Link>
        </div>
      </motion.div>
    </section>
  );
}
