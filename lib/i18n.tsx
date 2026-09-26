'use client';
// 한/영 전환. 기본은 한국어, 선택은 localStorage('wiu-lang')에 저장한다.
// UI 문구는 UI 사전, 게시물 제목·부제는 content/en.json(편집자 번역), 본문 라벨·대학명은 사전으로 바꾼다.
// 사전에 없는 본문 문구는 한국어 그대로 둔다(본문은 한국어판이 원본).
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import enPosts from '@/content/en.json';
import enStrings from '@/content/en-strings.json';
import { hasKo, setOverrides, tr, trText } from './ko-en';
import type { Post } from './content';

export type Lang = 'ko' | 'en';

const UI = {
  ko: {
    tagline: '숫자로 읽는 입시 이야기', search: '대학·학과·키워드 검색', searchEmpty: '검색 결과가 없어요', results: '검색 결과',
    top: '주요 기사', pick: '에디터 픽', ranking: '숫자 랭킹', rankingNote: '게시물마다 가장 센 경쟁률', latest: '최신 기사', more: '더보기',
    series: '연재', all: '전체', readStory: '이야기 읽기', backHome: '매거진 홈', editorNote: '에디터 노트', onInstagram: '인스타그램에서 보기',
    saveOnIg: '인스타그램에서 저장하기', episodes: '편', themeDark: '다크 모드', themeLight: '라이트 모드', lang: 'EN',
    footer1: '수치는 대학 입학처·모집요강, 진학어플라이·유웨이어플라이 경쟁률 페이지 같은 1차 출처에서만 가져와요. 경쟁률은 언제나 모집·지원 인원과 함께 적어요.',
    footer2: '경쟁률은 합격 난이도와 같지 않아요. 원서를 쓰기 전에 각 대학 모집요강을 꼭 확인하세요.',
    koOnly: '', recruitApply: (r: string, a: string) => `${r}명 모집 · ${a}명 지원`, next: '다음 이야기', prev: '이전 이야기', section: '섹션', about: '소개',
    navHome: '홈', navAbout: '소개', navNews: '뉴스', navCalendar: '입시캘린더'
  },
  en: {
    tagline: 'College admissions, told in numbers', search: 'Search universities, majors, topics', searchEmpty: 'No results', results: 'Results',
    top: 'Top Stories', pick: "Editor's Pick", ranking: 'By the Numbers', rankingNote: 'Highest ratio in each story', latest: 'Latest', more: 'Load more',
    series: 'Series', all: 'All', readStory: 'Read the story', backHome: 'Magazine home', editorNote: "Editor's note", onInstagram: 'View on Instagram',
    saveOnIg: 'Save on Instagram', episodes: ' stories', themeDark: 'Dark mode', themeLight: 'Light mode', lang: '한',
    footer1: 'Every figure comes from primary sources only — university admission offices and guidelines, and the Jinhak Apply and Uway Apply ratio pages. Ratios are always shown with seats and applicants.',
    footer2: 'A high ratio is not the same as a hard admission. Always check each university’s official guidelines before you apply.',
    koOnly: 'Parts of this story are shown in the original Korean.', recruitApply: (r: string, a: string) => `${r} seats · ${a} applicants`, next: 'Next story', prev: 'Previous story', section: 'Section', about: 'About',
    navHome: 'Home', navAbout: 'About', navNews: 'News', navCalendar: 'Calendar'
  }
} as const;
export type UIKey = Exclude<keyof typeof UI.ko, 'recruitApply'>;

// 대학명·자주 쓰는 라벨 사전(본문용)
const WORDS: Record<string, string> = {
  경희대: 'Kyung Hee', 삼육대: 'Sahmyook', 아주대: 'Ajou', 성균관대: 'Sungkyunkwan', 가천대: 'Gachon', 국민대: 'Kookmin', 한양대: 'Hanyang', 인하대: 'Inha',
  연세대: 'Yonsei', 고려대: 'Korea Univ.', 서강대: 'Sogang', 중앙대: 'Chung-Ang', 이화여대: 'Ewha', 건국대: 'Konkuk', 동국대: 'Dongguk', 홍익대: 'Hongik', 홍대: 'Hongik',
  한국외대: 'HUFS', 서울시립대: 'Univ. of Seoul', 숭실대: 'Soongsil', 숙명여대: 'Sookmyung', 성신여대: 'Sungshin', 세종대: 'Sejong', 단국대: 'Dankook', 서울대: 'Seoul National',
  부산대: 'Pusan', 경북대: 'Kyungpook', 전남대: 'Chonnam', 충남대: 'Chungnam', 전북대: 'Jeonbuk', 강원대: 'Kangwon', 충북대: 'Chungbuk', 경상국립대: 'Gyeongsang', 제주대: 'Jeju',
  서울과기대: 'SeoulTech', 부경대: 'Pukyong', 영남대: 'Yeungnam', 계명대: 'Keimyung', 동아대: 'Dong-A', 조선대: 'Chosun', 덕성여대: 'Duksung', 가톨릭대: 'Catholic Univ.',
  학생부교과: 'Grades track', 학생부종합: 'Holistic review', 논술: 'Essay track', 기회균형: 'Equal opportunity', '수시 합산': 'Early total', '수시 전체': 'Early total',
  모집인원: 'Seats', 지원자: 'Applicants', '논술 경쟁률': 'Essay ratio', '논술 모집인원': 'Essay seats', 의약: 'Medical', 없음: 'None',
  경영: 'Business', 경제: 'Economics', 법학: 'Law', 미디어: 'Media', 컴퓨터: 'Computer Sci.', 의대: 'Medicine', 약대: 'Pharmacy', 반도체학과: 'Semiconductors'
};

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (k: UIKey) => string; ra: (r: number, a: number) => string };
const I18n = createContext<Ctx>({ lang: 'ko', setLang: () => {}, t: k => UI.ko[k] as string, ra: (r, a) => UI.ko.recruitApply(String(r), String(a)) });

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('ko');
  useEffect(() => { try { const v = localStorage.getItem('wiu-lang'); if (v === 'en' || v === 'ko') setLangState(v); } catch {} }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const setLang = (l: Lang) => { setLangState(l); try { localStorage.setItem('wiu-lang', l); } catch {} };
  const t = (k: UIKey) => UI[lang][k] as string;
  const ra = (r: number, a: number) => UI[lang].recruitApply(r.toLocaleString('en-US'), a.toLocaleString('en-US'));
  return <I18n.Provider value={{ lang, setLang, t, ra }}>{children}</I18n.Provider>;
}
export const useI18n = () => useContext(I18n);

const EN = enPosts as Record<string, { kicker: string; headline: string; sub: string }>;
// 게시물 메타(제목·키커·부제)
export function usePostText() {
  const { lang } = useI18n();
  return (p: Post) => {
    const e = lang === 'en' ? EN[p.slug] : undefined;
    return { kicker: e?.kicker ?? p.kicker, headline: e?.headline ?? p.headline, title: (e?.headline ?? p.headline).replace(/\n/g, ' '), sub: e?.sub ?? p.sub };
  };
}
// 본문 문구 번역기(lib/ko-en.ts): 사전 → 문형 규칙 → 오버라이드. 못 옮긴 문구는 한국어 원문 그대로.
setOverrides(enStrings as Record<string, string>);

// 본문 단어(대학명·라벨). 옛 WORDS를 먼저 보고, 없으면 번역 엔진에 넘긴다.
export function useWord() {
  const { lang } = useI18n();
  return (w?: string) => (w == null ? '' : lang === 'en' ? WORDS[w] ?? trText(w) : w);
}

// 본문 문장(제목·근거·출처·설명 등). 영어 모드에서만 번역한다.
export function useText() {
  const { lang } = useI18n();
  return (s?: string | null) => (s == null ? '' : lang === 'en' ? trText(s) : s);
}

// 영어 모드에서 아직 한국어로 남는 문구가 있는지(안내 문구를 붙일지 판단)
export function useHasKorean() {
  const { lang } = useI18n();
  return (...list: (string | null | undefined)[]) => lang === 'en' && list.some(s => hasKo(s) && !tr(s).ok);
}
