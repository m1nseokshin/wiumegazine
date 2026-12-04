# WIU — 브랜드 아이덴티티 사이트

WIU(Way Into University, 대학으로 가는 길)의 브랜드 소개 페이지. Next.js 16 (App Router) + TypeScript + motion + Lenis, 정적 내보내기.
기사·게시물은 웹에 올리지 않는다(인스타그램 @wiumagazine 에서만 발행). 2026-11-30에 매거진 기능을 걷어내고 브랜드 소개만 남겼다.

## 실행
```
npm install
npm run dev      # http://localhost:3000  (ig_autowork/.claude/launch.json의 wiu-site 설정은 3100 포트)
npm run build    # out/ 정적 파일
```

## 구조
- `app/page.tsx` — 홈 = 브랜드 소개(`components/BrandIdentity.tsx`)
- `components/BrandIdentity.tsx` + `identity.module.css` — 섹션: 히어로(조각 → wiu → 심볼 스크롤 연출), 01 조형, 02 로고, 03 그리드(인터랙티브), 04 컬러, 05 타이포, 06 모션
- `components/Chrome.tsx` — 헤더(섹션 바로가기·인스타·다크 모드), 푸터
- `components/motion.tsx` — 공용 모션(Reveal, SplitLines 등). `prefers-reduced-motion`을 따른다
- `app/globals.css` — 디자인 토큰(seed light/dark, #0066FF, Pretendard)

## 로고 조형 (시안)
w의 V(▼) · i의 점(●)과 기둥(▮) · u의 그릇(◡). 조각이 모이면 워드마크 wiu, 더 모이면 정사각형 심볼.

## 그리드
데스크톱 12컬럼(거터 24·여백 64·최대 1280) / 태블릿 8(20·40) / 모바일 4(16·20), 8pt 간격.
