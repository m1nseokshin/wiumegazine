'use client';
// 로딩 표시: 영상·사진이 뜨기 전 그 자리를 회색 박스(+지나가는 빛)로 보여 주고, 다 받으면 부드럽게 나타낸다.
// 페이지를 넘어갈 때(app/loading.tsx)도 같은 회색 박스로 화면 뼈대를 먼저 그린다.
import { useEffect, useRef, useState } from 'react';

export function useMediaReady<T extends HTMLImageElement | HTMLVideoElement>() {
  const ref = useRef<T>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // 캐시에서 바로 뜬 경우 onLoad가 하이드레이션 전에 지나가 버려서 직접 확인한다
    if (el instanceof HTMLImageElement ? el.complete && el.naturalWidth > 0 : el.readyState >= 2) setReady(true);
  }, []);
  return { ref, ready, done: () => setReady(true) };
}

export function PageSkeleton() {
  return (
    <div className="skel-page" aria-busy="true" aria-label="불러오는 중">
      <div className="skel skel-hero" />
      <div className="skel-body">
        <div className="skel skel-line" style={{ width: 120, height: 16 }} />
        <div className="skel skel-line" style={{ width: 'min(560px, 90%)', height: 56, marginTop: 18 }} />
        <div className="skel skel-line" style={{ width: 'min(420px, 70%)', height: 56, marginTop: 10 }} />
        <div className="skel skel-line" style={{ width: 'min(640px, 100%)', height: 18, marginTop: 28 }} />
        <div className="skel skel-line" style={{ width: 'min(520px, 85%)', height: 18, marginTop: 10 }} />
        <div className="skel-cards">
          {[0, 1, 2].map(i => <div key={i} className="skel skel-card" style={{ animationDelay: `${i * 0.12}s` }} />)}
        </div>
      </div>
    </div>
  );
}
