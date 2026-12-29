'use client';
// 부드러운 스크롤(Lenis). seed-design.io도 같은 라이브러리를 쓴다.
// Lenis는 창을 실제로 스크롤하면서 위치만 이어 붙이기 때문에, 이 사이트의
// 스크롤 연동 연출(타이틀 시퀀스·선언·타이포 베리에이션·헤더 전환)이 그대로 동작한다.
//   · '동작 줄이기'를 켜 두면 아예 켜지 않는다(네이티브 스크롤로 둔다).
//   · 앵커 이동(#latest)은 Lenis가 맡는다(anchors).
//   · 페이지를 옮기면 맨 위로 즉시 보낸다(부드럽게 올라가며 모션이 줄줄이 켜지는 걸 막는다).
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import Lenis from 'lenis';

let current: Lenis | null = null;   // 헤더·꼬리 로고가 맨 위로 보낼 때 같은 Lenis를 쓴다(따로 스크롤하면 서로 당긴다)

// 지금 보는 페이지의 맨 위로. '동작 줄이기'면 움직임 없이 바로 간다.
export function toTop() {
  if (current) current.scrollTo(0, { duration: 0.9 });
  else window.scrollTo({ top: 0, behavior: 'instant' });
}

export default function SmoothScroll() {
  const pathname = usePathname();
  const lenis = useRef<Lenis | null>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const l = new Lenis({
      duration: 1.05,                                    // 따라붙는 데 걸리는 시간(초)
      easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      wheelMultiplier: 1,
      touchMultiplier: 1.6,
      smoothWheel: true,
      anchors: { offset: -68 },                          // 헤더 높이만큼 띄워 앵커로 이동
      autoRaf: true
    });
    lenis.current = current = l;
    // 네이티브 부드러운 스크롤과 겹치면 서로 당긴다 → Lenis가 켜진 동안은 끈다
    document.documentElement.style.scrollBehavior = 'auto';

    return () => { l.destroy(); lenis.current = current = null; document.documentElement.style.scrollBehavior = ''; };
  }, []);

  // 페이지를 옮기면 맨 위로(애니메이션 없이). 주소에 #contact처럼 갈 곳이 있으면 그 구역으로 간다
  // (늘 맨 위로 보내면 브라우저의 앵커 이동과 겹쳐, About에서 문의를 눌렀을 때 맨 위에 멈추곤 했다)
  useEffect(() => {
    const el = document.getElementById(location.hash.slice(1));
    if (!el) { lenis.current?.scrollTo(0, { immediate: true }); return; }
    // resize 먼저: Lenis는 페이지 높이를 기억해 두고 그 안에서만 움직인다. 느린 망에서는 다 펼쳐지기 전 높이가 남아 중간에 멈췄다
    const go = () => { lenis.current?.resize(); lenis.current?.scrollTo(el, { immediate: true, offset: -68 }); };
    go();
    // 글꼴·그림이 늦게 들어오면 자리가 밀린다 → 다 불러온 뒤 한 번 더 맞춘다. 그사이 직접 움직였으면 그대로 둔다
    const off = new AbortController();
    const EVENTS = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
    EVENTS.forEach(e => window.addEventListener(e, () => off.abort(), { passive: true, signal: off.signal }));
    const loaded = document.readyState === 'complete' ? Promise.resolve() : new Promise<void>(r => window.addEventListener('load', () => r(), { once: true, signal: off.signal }));
    Promise.all([loaded, document.fonts.ready]).then(() => requestAnimationFrame(() => { if (!off.signal.aborted) go(); off.abort(); }));
    return () => off.abort();
  }, [pathname]);

  return null;
}
