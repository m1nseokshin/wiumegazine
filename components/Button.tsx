'use client';
// 버튼과 화살표. 모양은 button.module.css 한 곳에서만 정한다.
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import b from './button.module.css';

type Tone = 'fill' | 'soft';
export const btn = (tone: Tone = 'fill') => `${b.btn} ${b[tone]}`;
export const btnRow = b.row;

// 글자 화살표(→ ↗)는 글꼴마다 굵기와 높이가 달라 그림으로 그린다. out = 다른 사이트로 나감
export function Arrow({ out = false, size = 20, className = '' }: { out?: boolean; size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {out ? <path d="M7 17 17 7M8.5 7H17v8.5" /> : <path d="M5 12h14M13 6l6 6-6 6" />}
    </svg>
  );
}

// 사이트 안에서 옮겨 가는 버튼
export function ButtonLink({ href, tone, arrow = false, children }: { href: string; tone?: Tone; arrow?: boolean; children: ReactNode }) {
  return <Link href={href} className={btn(tone)}>{children}{arrow && <Arrow className={b.go} />}</Link>;
}

// 복사: 요즘 방식이 막힌 브라우저(인스타그램 같은 앱 안 브라우저)에서는 옛 방식으로 한 번 더 해 본다
async function copyText(text: string) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* 아래 옛 방식으로 */ }
  const t = document.createElement('textarea');
  t.value = text; t.readOnly = true; t.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
  document.body.appendChild(t); t.select(); t.setSelectionRange(0, text.length);
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { ok = false; }
  t.remove();
  return ok;
}

export function CopyButton({ text, label, done, onFail }: { text: string; label: string; done: string; onFail: (failed: boolean) => void }) {
  const [ok, setOk] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const run = async () => {
    const copied = await copyText(text);
    onFail(!copied); setOk(copied);
    clearTimeout(timer.current);
    if (copied) timer.current = setTimeout(() => setOk(false), 2000);
  };
  const t = { duration: 0.14 };
  return (
    <button type="button" className={btn('soft')} onClick={run}>
      <svg className={b.ico} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <motion.g initial={false} animate={{ opacity: ok ? 0 : 1 }} transition={t}><rect x="9" y="9" width="11" height="11" rx="3" /><path d="M5.5 15H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v.5" /></motion.g>
        <motion.path d="m5 12.5 4.5 4.5L19 7.5" initial={false} animate={ok ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }} transition={{ duration: ok ? 0.28 : 0.1, delay: ok ? 0.08 : 0 }} />
      </svg>
      <span className={b.swap}>
        <span className={b.hold} aria-hidden>{label}</span>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={ok ? 'ok' : 'idle'} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={t}>{ok ? done : label}</motion.span>
        </AnimatePresence>
      </span>
      <span className="sr" role="status">{ok ? done : ''}</span>
    </button>
  );
}
