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
    lenis.current = l;
    // 네이티브 부드러운 스크롤과 겹치면 서로 당긴다 → Lenis가 켜진 동안은 끈다
    document.documentElement.style.scrollBehavior = 'auto';

    return () => { l.destroy(); lenis.current = null; document.documentElement.style.scrollBehavior = ''; };
  }, []);

  // 페이지를 옮기면 맨 위로(애니메이션 없이)
  useEffect(() => { lenis.current?.scrollTo(0, { immediate: true }); }, [pathname]);

  return null;
}
