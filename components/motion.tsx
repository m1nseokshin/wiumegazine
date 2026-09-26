'use client';
// 공용 모션 부품: 스크롤 등장(Reveal), 숫자 카운트업(CountUp), 줄 단위 제목 등장(SplitLines), 읽기 진행 막대(ScrollProgress).
// 사용자가 '동작 줄이기'를 켜 두면 MotionConfig(reducedMotion="user")가 움직임을 끈다.
import { motion, useInView, useScroll, useSpring, animate, MotionConfig } from 'motion/react';
import { usePathname } from 'next/navigation';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

export const EASE = [0.22, 1, 0.36, 1] as const;

// 등장 모션을 켤지 여부. 처음 들어온 페이지에서는 켜고,
// 사이트 안에서 페이지를 옮겨 온 화면에서는 끈다(스크롤이 위로 되돌아가며 모션이 줄줄이 켜지는 게 거슬리기 때문).
// 스크롤에 물린 연출(About의 scroll-scrubbed)은 등장 모션이 아니라서 그대로 둔다.
const EnterCtx = createContext(true);
export const useEnter = () => useContext(EnterCtx);

export function MotionRoot({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const seen = useRef<string | null>(null);
  const navigated = seen.current !== null && seen.current !== pathname;
  if (seen.current !== pathname) seen.current = pathname;   // 이동해 온 경로는 기억해 둔다
  return (
    <MotionConfig reducedMotion="user">
      <EnterCtx.Provider value={!navigated}>{children}</EnterCtx.Provider>
    </MotionConfig>
  );
}

export function Reveal({ children, delay = 0, y = 28, className, as = 'div' }: { children: ReactNode; delay?: number; y?: number; className?: string; as?: 'div' | 'section' | 'li' | 'article' }) {
  const enter = useEnter();
  if (!enter) { const Tag = as; return <Tag className={className}>{children}</Tag>; }
  const M = motion[as];
  return (
    <M className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-12% 0px' }}
      transition={{ duration: 0.7, delay, ease: EASE }}>
      {children}
    </M>
  );
}

// 숫자 카운트업. 소수 자릿수·천 단위 쉼표는 목표값 표기를 그대로 따른다.
export function CountUp({ value, decimals, className, duration = 1.2, delay = 0 }: { value: number; decimals?: number; className?: string; duration?: number; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const enter = useEnter();
  const dec = decimals ?? (Number.isInteger(value) ? 0 : 2);
  const fmt = (v: number) => v.toLocaleString('ko-KR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  const [text, setText] = useState(fmt(value));   // 첫 렌더(정적 HTML)엔 최종값이 들어가 검색·JS 꺼짐에도 읽힌다
  useEffect(() => {
    if (!enter || !inView) return;
    const c = animate(0, value, { duration, delay, ease: EASE, onUpdate: v => setText(fmt(v)) });
    return () => c.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enter, inView, value]);
  useEffect(() => { if (enter && !inView) setText(fmt(0)); /* 화면 밖에선 0에서 대기 */ // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <span ref={ref} className={`num ${className ?? ''}`}>{text}</span>;
}

// 제목을 줄 단위로 가려 두었다가 아래에서 밀어 올린다
export function SplitLines({ text, className, delay = 0, as = 'h1' }: { text: string; className?: string; delay?: number; as?: 'h1' | 'h2' | 'h3' }) {
  const Tag = as;
  const lines = text.split('\n');
  // 줄 조각은 overflow:hidden 상자 밖에 숨어 있어 스스로는 '보임'을 감지하지 못한다 → 제목 전체의 inView로 움직인다
  const ref = useRef<HTMLHeadingElement>(null);
  const inView = useInView(ref, { once: true });
  const enter = useEnter();
  // 이동해 온 화면: 밀어 올리지 않고 제자리에 그린다
  if (!enter) return <Tag className={className}>{lines.map((l, i) => <span key={i} style={{ display: 'block' }}>{l}</span>)}</Tag>;
  return (
    <Tag ref={ref} className={className} aria-label={text.replace(/\n/g, ' ')}>
      {lines.map((l, i) => (
        <span key={i} aria-hidden style={{ display: 'block', overflow: 'hidden', paddingBottom: '0.06em' }}>
          <motion.span style={{ display: 'block' }} initial={{ y: '105%' }} animate={inView ? { y: 0 } : { y: '105%' }}
            transition={{ duration: 0.85, delay: delay + i * 0.09, ease: EASE }}>{l}</motion.span>
        </span>
      ))}
    </Tag>
  );
}

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 160, damping: 30, mass: 0.3 });
  return <motion.div aria-hidden style={{ scaleX, transformOrigin: '0 50%', position: 'fixed', top: 0, left: 0, right: 0, height: 3, background: 'var(--accent)', zIndex: 60 }} />;
}

// 비율 막대: 화면에 들어오면 0에서 목표 폭까지 자란다
export function GrowBar({ pct, color = 'var(--accent)', delay = 0, height = 8, track = 'var(--paper-contents)' }: { pct: number; color?: string; delay?: number; height?: number; track?: string }) {
  const enter = useEnter();
  const to = Math.max(0.02, Math.min(1, pct));
  return (
    <div style={{ height, background: track, borderRadius: height, overflow: 'hidden' }}>
      <motion.div style={{ height: '100%', background: color, borderRadius: height, transformOrigin: '0 50%', ...(enter ? null : { scaleX: to }) }}
        initial={enter ? { scaleX: 0 } : false} whileInView={enter ? { scaleX: to } : undefined} viewport={{ once: true }}
        transition={{ duration: 1.1, delay, ease: EASE }} />
    </div>
  );
}
