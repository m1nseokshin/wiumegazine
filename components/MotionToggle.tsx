'use client';
// 저절로 계속 움직이는 화면(인트로 영상, 홈 벤토, About 첫 장면)을 멈추는 버튼(2026-12-29, 지식망 design-system 3-8: 5초 넘게 움직이면 멈출 수 있어야 한다).
// 한 곳에서 누르면 다른 곳도 함께 멈춘다. 페이지를 옮겨도 이어지고, 새로 열면 다시 움직인다.
import { useSyncExternalStore } from 'react';
import m from './motionToggle.module.css';

let paused = false;
const subs = new Set<() => void>();
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
const toggle = () => { paused = !paused; subs.forEach(f => f()); };
export const usePaused = () => useSyncExternalStore(subscribe, () => paused, () => false);

export default function MotionToggle({ className = '' }: { className?: string }) {
  const off = usePaused();
  const label = off ? '다시 움직이기' : '움직임 멈추기';
  return (
    <button type="button" className={`${m.btn} ${className}`} onClick={toggle} aria-label={label} title={label}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        {off ? <path d="M8 5.2v13.6a1 1 0 0 0 1.5.86l11-6.8a1 1 0 0 0 0-1.72l-11-6.8A1 1 0 0 0 8 5.2Z" /> : <><rect x="6" y="5" width="4.4" height="14" rx="1.6" /><rect x="13.6" y="5" width="4.4" height="14" rx="1.6" /></>}
      </svg>
    </button>
  );
}
