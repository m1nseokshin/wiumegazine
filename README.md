# WIU MAGAZINE — 웹 매거진

인스타 파이프라인(`../runs/`)의 결과물을 그대로 읽어 만드는 정적 매거진 사이트. Next.js 16 (App Router) + TypeScript + motion.

## 실행
```
npm install
npm run dev      # http://localhost:3000 (시작할 때 sync-content 실행)
npm run build    # out/ 정적 파일 (어느 정적 호스팅에나 업로드)
npm run calendar # 입시캘린더 갱신(1차 출처를 받아 content/calendar.json을 만든다)
```
`npm run calendar`만 네트워크를 쓴다. dev·build는 이미 만들어진 콘텐츠로 돈다.
프로젝트 루트의 `.claude/launch.json`에 `wiu-web` 미리보기 설정이 있다.

## 콘텐츠 흐름
- `scripts/sync-content.mjs`: `../runs/<날짜>/post-NNN/04_copy.json`(v2가 있으면 v2) → `content/posts.json`, `../brand/assets/marks.json` → `content/marks.json`, 엠블럼·사진·Pretendard를 `public/`으로 복사. **새 게시물을 만들면 다시 빌드만 하면 된다.**
  - `../runs`·`../brand`가 없는 환경(웹 소스만 따로 받은 경우)에서는 경고만 남기고 이미 만들어져 있는 `content/*.json`·`public/*`으로 계속한다. 그것마저 없으면 무엇이 없는지 알리고 멈춘다.
- `content/instagram.json`: 07_publish.json이 없는 게시물의 인스타 주소(수동).
- `content/en.json`: 게시물 제목·키커·부제 영어판(편집자 번역). 새 게시물은 여기에 한 줄 추가. 없으면 한국어로 나온다.
- `content/photo-overrides.json`: 게시물 사진 교체표(원래 경로 → 새 사진·출처). 새 사진은 git에 들어가는 `public/media/`에 둔다. `public/photos`는 sync가 덮어쓰고 git에서 빠진다. CC BY 계열은 `credit`·`creditUrl`로 작가·라이선스·원본 링크를 꼭 남긴다.
- `content/en-strings.json`: 본문 문구 영어판(슬라이드 제목·근거·출처·설명·캡션·해시태그). `lib/ko-en.ts`의 사전·문형 규칙이 못 옮기는 문구를 여기에 적는다.

### 입시캘린더 파이프라인
`scripts/sync-calendar.mjs` — 1차 출처를 받아 → 원문을 `data/raw/calendar/`에 저장 → 날짜를 뽑아 → **원문과 글자 그대로 대조** → `content/calendar.json`을 만든다. 하나라도 어긋나면 만들지 않고 멈춘다.
```
npm run calendar                          # 새로 받아 만든다
node scripts/sync-calendar.mjs --offline  # 저장된 원문으로만 다시 만든다
node scripts/sync-calendar.mjs --report   # 원문에서 찾은 일정 표를 확인한다
node scripts/sync-calendar.mjs --dry      # 만들지 않고 결과만 본다
```
- 출처는 스크립트 위쪽 `SOURCES`에 URL과 파서를 함께 적는다. 지금은 평가원 수능 홈페이지 하나.
- 제목·설명 문구는 `LABELS` 사전이 담당한다(편집자 말투). **날짜는 원문에서만 온다.**
- 받아올 수 없는 일정은 `content/calendar-manual.json`에 적는다. `source`가 없으면 파이프라인이 거부한다.
- `content/calendar.json`과 저장한 원문은 함께 커밋한다. 빌드가 네트워크에 기대지 않아야 하고, 나중에 다시 대조할 수 있어야 한다.
- 대학별 정시 모집군은 따로 모으지 않는다. `lib/content.ts`의 `admissionGroups()`가 게시물의 '모집군' 행에서 그대로 긁어온다.
- 수치는 새로 만들지 않는다. 카드 카피·수치를 그대로 쓴다(출처 대조는 파이프라인에서 끝났다).

## 구조
- `app/` — `layout.tsx`(테마 초기화 스크립트·한영·헤더), `page.tsx`(홈), `story/[slug]/page.tsx`(정적 생성)
- `components/Home.tsx` — 홈 정보 위계(eyesmag 참고, 텍스트 중심): ① 주요 기사/에디터 픽 탭(리드 1 + 목록 3) + 숫자 랭킹(1~7) ② 연재 4열 ③ 최신 기사 3열 카드 + 시리즈 필터(`/?s=top10`) + 더보기
- `components/Chrome.tsx` — 헤더(카테고리·검색·EN/한·다크 모드·인스타), 푸터. 검색은 한/영 제목·캡션·해시태그 전체, `/` 단축키, ↑↓ Enter
- `components/StoryView.tsx` + `blocks.tsx` — 인스타 템플릿(template_id)별 웹 블록: versus(카운트업·비율 막대), rank-list(순차 등장·막대), explainer(+CTA), tier-list, univ-groups, photo-split(패럴랙스), photo-list, cta-outro, QS 순위
- `components/Emblem.tsx` — marks.json bbox로 엠블럼 시각보정(사파리 호환 크롭). 다크 모드에선 흰 원판을 깐다
- `components/BrandMotion.tsx` — 홈 맨 위 브랜드 타이포 모션. WAY IN UNIVERSITY → 머리글자만 남겨 WIU로 모인다(글자 폭 실측 후 접는 방식)
- `components/Thumb.tsx` — 목록의 키 이미지. 실사가 있으면 사진, 없으면 등장 대학 엠블럼을 모아 쓴다
- `lib/i18n.tsx` — UI 사전, 대학명·라벨 사전(`WORDS`), `usePostText`/`useWord`/`useText`
- `lib/ko-en.ts` — 본문 한→영 번역기(사전 + 문형 규칙 + `en-strings.json` 오버라이드). 숫자는 그대로 둔다
- `scripts/i18n-audit.mjs` — 영어 모드에 한국어로 남는 문구를 찾는다. `node scripts/i18n-audit.mjs --list`
- 디자인 토큰: `app/globals.css` — seed light(화이트·#0066FF) / seed dark(#17171a·#4d94ff), Pretendard

## 원칙
- 타이포 크기로 위계를 만든다. 서체는 Pretendard 하나. 목록의 키 이미지는 파이프라인 자산(사진·엠블럼)만 쓰고 새로 만들지 않는다.
- 모션은 `prefers-reduced-motion`을 따른다(MotionConfig reducedMotion="user").
- 등장 모션은 처음 들어온 화면에서만 켠다. 사이트 안에서 페이지를 옮겨 온 화면은 끈다(`MotionRoot`의 `useEnter`). 스크롤에 물린 연출은 그대로 둔다.
- 영어 모드에서 번역이 없는 본문은 한국어 원문 그대로 두고 안내 문구를 보인다(지금은 커버리지 100%라 나오지 않는다).
