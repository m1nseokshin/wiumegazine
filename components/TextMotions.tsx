'use client';
// 소개 페이지 — 'What is WIU?'. WIU가 무엇인지, 무엇을 하려는지 타이포 모션으로 밝힌다.
// 모두 스크롤 위치에 물려 있다(scroll-scrubbed): 되감으면 그대로 되돌아간다.
//   ① 글자가 아래에서 차례로 올라온다(마스크)
//   ② 단어마다 초점이 맞는다(블러 → 선명)
//   ③ 줄이 좌 → 우로 드러난다(clip-path)
//   ④ 숫자가 굴러 맞춰진다(자리별 롤)
// 스크롤 위치에 물린 값이라 '동작 줄이기'에서도 그대로 쓴다(애니메이션이 아니라 위치 표현이다).
import { motion, useMotionTemplate, useScroll, useTransform, type MotionValue } from 'motion/react';
import { useRef, type ReactNode } from 'react';
import stats from '@/content/stats.json';
import { useI18n } from '@/lib/i18n';
import m from './textmotions.module.css';

const T = {
  ko: {
    eyebrow: 'What is WIU?',
    rise: 'Way In University',
    focus: '대학 진학을 희망하는 모든 수험생을 응원해요',
    wipe: '필요한 정보를 가장 빠르게 전해요',
    countTail: '개 대학의 경쟁률을 모아 왔어요'
  },
  en: {
    eyebrow: 'What is WIU?',
    rise: 'Way In University',
    focus: 'We are behind every student aiming for university',
    wipe: 'The information you need, as fast as we can get it',
    countTail: 'universities surveyed so far'
  }
};

// 구간마다 진행값을 따로 받는다. 화면에 들어오기 시작해 가운데를 지날 때까지가 한 구간.
function Band({ children, className }: { children: (p: MotionValue<number>) => ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 88%', 'end 45%'] });
  return <div ref={ref} className={`${m.band} ${className ?? ''}`}>{children(scrollYProgress)}</div>;
}

// ① 글자가 아래에서 차례로 — 글자마다 진행 구간을 조금씩 밀어 준다
function Glyph({ p, ch, i, n }: { p: MotionValue<number>; ch: string; i: number; n: number }) {
  const a = (i / n) * 0.65, b = a + 0.35;
  const y = useTransform(p, [a, b], ['115%', '0%']);
  return (
    <span className={m.clip}>
      <motion.span className={m.glyph} style={{ y }}>{ch === ' ' ? '\u00A0' : ch}</motion.span>
    </span>
  );
}
function Rise({ p, text }: { p: MotionValue<number>; text: string }) {
  const chars = [...text];
  return (
    <h3 className={m.rise}>
      <span className={m.srOnly}>{text}</span>
      <span className={m.row} aria-hidden>
        {chars.map((ch, i) => <Glyph key={i} p={p} ch={ch} i={i} n={chars.length} />)}
      </span>
    </h3>
  );
}

// ② 단어마다 초점이 맞는다
function FocusWord({ p, word, i, n }: { p: MotionValue<number>; word: string; i: number; n: number }) {
  const a = (i / n) * 0.7, b = a + 0.3;
  const blur = useTransform(p, [a, b], [12, 0]);
  const filter = useMotionTemplate`blur(${blur}px)`;
  const opacity = useTransform(p, [a, b], [0.15, 1]);
  const scale = useTransform(p, [a, b], [1.08, 1]);
  return <motion.span className={m.focusWord} style={{ filter, opacity, scale }}>{word}</motion.span>;
}
function Focus({ p, text }: { p: MotionValue<number>; text: string }) {
  const words = text.split(' ');
  return (
    <h3 className={m.focus}>
      <span className={m.srOnly}>{text}</span>
      <span className={m.row} aria-hidden>{words.map((w, i) => <FocusWord key={i} p={p} word={w} i={i} n={words.length} />)}</span>
    </h3>
  );
}

// ③ 줄이 좌 → 우로 드러난다
function Wipe({ p, text }: { p: MotionValue<number>; text: string }) {
  const right = useTransform(p, [0.05, 0.85], [100, 0]);
  const clipPath = useMotionTemplate`inset(0 ${right}% 0 0)`;
  const barX = useTransform(p, [0.05, 0.85], ['0%', '100%']);
  return (
    <div className={m.wipeBox}>
      <h3 className={m.wipeGhost} aria-hidden>{text}</h3>
      <motion.h3 className={m.wipeFill} style={{ clipPath }}>{text}</motion.h3>
      <motion.i className={m.wipeBar} style={{ left: barX }} aria-hidden />
    </div>
  );
}

// ④ 숫자가 굴러 맞춰진다 — 자리마다 0~9 기둥을 올린다
const ROWS = 20;   // 0~9를 두 번 쌓는다(한 바퀴 돌고 멈추게)
function Digit({ p, d, i, n }: { p: MotionValue<number>; d: number; i: number; n: number }) {
  const a = (i / n) * 0.45, b = a + 0.55;
  // 한 칸이 1em이므로 em으로 옮긴다.
  // %로 옮기면 기둥 전체 높이(20em)를 기준으로 잡혀 스무 배 멀리 가 버린다(숫자가 화면에서 사라졌다).
  const y = useTransform(p, [a, b], ['0em', `-${10 + d}em`]);
  return (
    <span className={m.digitClip} aria-hidden>
      <motion.span className={m.digitCol} style={{ y }}>
        {Array.from({ length: ROWS }, (_, k) => <span key={k}>{k % 10}</span>)}
      </motion.span>
    </span>
  );
}
function CountRoll({ p, value, tail }: { p: MotionValue<number>; value: number; tail: string }) {
  const digits = String(value).split('').map(Number);
  return (
    <h3 className={m.count}>
      <span className={m.countNum} aria-label={String(value)}>
        {digits.map((d, i) => <Digit key={i} p={p} d={d} i={i} n={digits.length} />)}
      </span>
      <span className={m.countTail}>{tail}</span>
    </h3>
  );
}

export default function TextMotions() {
  const { lang } = useI18n();
  const t = T[lang];
  const univ = stats.universities ?? 184;
  return (
    <section className={m.wrap} aria-labelledby="what-is-wiu">
      <h2 id="what-is-wiu" className={m.head}>{t.eyebrow}</h2>
      <Band>{p => <Rise p={p} text={t.rise} />}</Band>
      <Band>{p => <Focus p={p} text={t.focus} />}</Band>
      <Band>{p => <Wipe p={p} text={t.wipe} />}</Band>
      <Band>{p => <CountRoll p={p} value={univ} tail={t.countTail} />}</Band>
    </section>
  );
}
