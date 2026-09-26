// 한→영 본문 번역기. 파이프라인 카피는 템플릿에서 나오기 때문에 '사전 + 문형 규칙'으로 옮긴다.
//   1) 오버라이드(content/en-strings.json) → 2) 사전 정확히 일치 → 3) 문형 규칙 → 4) 구분자 분해 → 5) 실패(한국어 그대로)
// 숫자는 절대 바꾸지 않는다. 규칙은 붙잡은 숫자를 그대로 다시 쓴다.
// React에 의존하지 않는다(scripts/i18n-audit.mjs도 같은 엔진을 쓴다).

export type Tr = { en: string; ok: boolean };

// ── 대학 이름 ─────────────────────────────────────────────
export const UNIV: Record<string, string> = {
  경희대: 'Kyung Hee', 삼육대: 'Sahmyook', 아주대: 'Ajou', 성균관대: 'Sungkyunkwan', 가천대: 'Gachon', 국민대: 'Kookmin',
  한양대: 'Hanyang', 인하대: 'Inha', 연세대: 'Yonsei', 고려대: 'Korea Univ.', 서강대: 'Sogang', 중앙대: 'Chung-Ang',
  이화여대: 'Ewha', 건국대: 'Konkuk', 동국대: 'Dongguk', 홍익대: 'Hongik', 홍대: 'Hongik', 한국외대: 'HUFS',
  서울시립대: 'Univ. of Seoul', 숭실대: 'Soongsil', 숙명여대: 'Sookmyung', 성신여대: 'Sungshin', 세종대: 'Sejong',
  단국대: 'Dankook', 서울대: 'Seoul National', 포스텍: 'POSTECH', 서울과기대: 'SeoulTech', 덕성여대: 'Duksung',
  가톨릭대: 'Catholic Univ.', 부산대: 'Pusan', 경북대: 'Kyungpook', 전남대: 'Chonnam', 충남대: 'Chungnam',
  전북대: 'Jeonbuk', 강원대: 'Kangwon', 충북대: 'Chungbuk', 경상국립대: 'Gyeongsang', 제주대: 'Jeju',
  부경대: 'Pukyong', 영남대: 'Yeungnam', 계명대: 'Keimyung', 동아대: 'Dong-A', 조선대: 'Chosun',
  // 지역 티어에 나오는 대학
  한림대: 'Hallym', 강릉원주대: 'Gangneung-Wonju', 가톨릭관동대: 'Catholic Kwandong', 상지대: 'Sangji', 한라대: 'Halla',
  경동대: 'Kyungdong', 한남대: 'Hannam', 순천향대: 'Soonchunhyang', 공주대: 'Kongju', 한밭대: 'Hanbat',
  대전대: 'Daejeon', 배재대: 'Pai Chai', 청주대: 'Cheongju', 호서대: 'Hoseo', 선문대: 'Sun Moon', 건양대: 'Konyang',
  목원대: 'Mokwon', 우송대: 'Woosong', 서원대: 'Seowon', 백석대: 'Baekseok', 남서울대: 'Namseoul',
  원광대: 'Wonkwang', 전주대: 'Jeonju', 군산대: 'Kunsan', 우석대: 'Woosuk', 호원대: 'Howon', 한일장신대: 'Hanil',
  예수대: 'Jesus Univ.', 순천대: 'Sunchon', 목포대: 'Mokpo', 호남대: 'Honam', 광주대: 'Gwangju', 동신대: 'Dongshin',
  초당대: 'Chodang', 세한대: 'Sehan', 남부대: 'Nambu', 부산교대: 'Busan Edu.', 한국해양대: 'Korea Maritime',
  경성대: 'Kyungsung', 동의대: 'Dong-eui', 부산외대: 'BUFS', 신라대: 'Silla', 동서대: 'Dongseo', 동명대: 'Tongmyong',
  고신대: 'Kosin', 부산가톨릭대: 'Catholic Univ. of Pusan', 대구가톨릭대: 'Daegu Catholic', 대구대: 'Daegu',
  대구한의대: 'Daegu Haany', 경일대: 'Kyungil', '한국기술 교육대': 'KOREATECH', 한국기술교육대: 'KOREATECH',
  // 이원화·분교 캠퍼스
  '연세대 미래': 'Yonsei Mirae', '고려대 세종': 'Korea Univ. Sejong', '홍익대 세종': 'Hongik Sejong',
  '단국대 천안': 'Dankook Cheonan', '건국대 글로컬': 'Konkuk Glocal', '상명대 천안': 'Sangmyung Cheonan',
  상명대: 'Sangmyung'
};

// ── 기관·출처 ─────────────────────────────────────────────
export const ORG: Record<string, string> = {
  진학어플라이: 'Jinhak Apply', 유웨이어플라이: 'Uway Apply', 대학알리미: 'Univ. Info Disclosure',
  교육부: 'the Ministry of Education', 한국대학신문: 'Korea University News', 카이스트: 'KAIST',
  네이버클라우드: 'Naver Cloud', 삼성전자: 'Samsung Electronics', 'LG전자': 'LG Electronics',
  현대자동차: 'Hyundai Motor', 'LG유플러스': 'LG Uplus', 'LG디스플레이': 'LG Display', '삼성SDI': 'Samsung SDI',
  'SK하이닉스': 'SK hynix', 삼성: 'Samsung', 한전: 'KEPCO', 한화: 'Hanwha'
};

// ── 전형·학과·라벨 ────────────────────────────────────────
export const TERM: Record<string, string> = {
  // 전형
  학생부교과: 'Grades track', 교과: 'Grades', 학생부종합: 'Holistic review', 학종: 'Holistic review', 종합: 'Holistic review',
  논술: 'Essay', 논술전형: 'Essay track', '논술 전형': 'Essay track', 실기: 'Practical', 실기고사: 'Practical exam',
  '실기 전형': 'Practical track', 실기전형: 'Practical track', 기회균형: 'Equal opportunity', 지역균형: 'Regional balance',
  논술우수자: 'Essay merit', 실기우수자: 'Practical merit', 미술우수자: 'Art merit', 수시: 'Early admission',
  정시: 'Regular admission', 전형: 'Track', '선발 방식': 'Selection method', '뽑는 방식': 'How they select',
  '실기로 뽑는 방식': 'How the practical track works', '실기 전형만 보면': 'Looking at the practical track alone',
  합산: 'Combined', 전체: 'Total', 경쟁률: 'Ratio', 모집인원: 'Seats', 지원자: 'Applicants', 충원: 'Waitlist',
  '최종 합격': 'Final admits', '수능 최저': 'Minimum CSAT', '수능 백분위 70%': 'CSAT 70th percentile',
  '정시 모집군': 'Regular admission groups', 모집군: 'Admission group', 개교: 'Founded', 재학생: 'Enrolled students',
  '신입생 충원율': 'Freshman fill rate', '전임교원 확보율': 'Full-time faculty ratio',
  '학생 1인당 교육비': 'Spending per student', '학생 1인당 장학금': 'Scholarships per student',
  '대표 학과': 'Flagship department', '대표 학부': 'Flagship school', '대표 디자인': 'Flagship design program',
  '학과 전체': 'All departments', '모든 모집단위': 'All units', '모든 전형 합산': 'All tracks combined',
  '교과 전형 합산': 'Grades track combined', '일반 학종 합산': 'General holistic combined',
  '논술 전형 합산': 'Essay track combined', '논술 전형 전체': 'All essay tracks', '실기 전형 전체': 'All practical tracks',
  '수시 전체': 'All early admission', '대학 수시 전체': 'University-wide early admission',
  '정원외 포함': 'Includes over-quota seats', '디자인·공예 등 포함': 'Includes design, crafts and more',
  '추천형 / 학교추천': 'Recommendation / School recommendation',
  '활동우수형 / 학업우수': 'Activity merit / Academic merit',
  '기회균형 / 고른기회': 'Equal opportunity / Broader opportunity',
  '숙명인재 / 자기주도인재': 'Sookmyung Talent / Self-directed Talent',
  '예능창의인재 / 일반학생': 'Creative Arts Talent / General',
  // 학과·계열
  '한의예과(인문)': 'Korean Medicine (Humanities)', 한의예과: 'Korean Medicine', 약학과: 'Pharmacy', 의예과: 'Medicine',
  의대: 'Medicine', 약대: 'Pharmacy', 의약: 'Medical', 의약계열: 'medical and pharmacy programs',
  '의예·약학·한의예': 'Medicine, pharmacy and Korean medicine',
  경영: 'Business', 경영학과: 'Business Administration', 경영학부: 'Business', 경영학전공: 'Business Administration',
  경제: 'Economics', 경제학과: 'Economics', 경제학부: 'Economics', 법학: 'Law', 법학부: 'Law',
  미디어: 'Media', 미디어학부: 'Media', 미디어커뮤니케이션: 'Media & Communication',
  미디어커뮤니케이션학과: 'Media & Communication', 컴퓨터: 'Computer Science', 컴퓨터공학: 'Computer Engineering',
  반도체: 'Semiconductors', 반도체학과: 'Semiconductors', 기계: 'Mechanical', 기계공학과: 'Mechanical Engineering',
  전자: 'Electronics', 전자공학과: 'Electronic Engineering', 전기전자공학부: 'Electrical & Electronic Engineering',
  화학공학: 'Chemical Engineering', 화학공학과: 'Chemical Engineering',
  '화공에너지공학부(화학공학전공)': 'Chemical & Energy Engineering (Chemical Engineering)',
  사이버보안: 'Cybersecurity', 정보보호학과: 'Information Security', 시각디자인: 'Visual Design',
  디자인학부: 'Design', 산업디자인: 'Industrial Design', 'AI디자인': 'AI Design', '섬유미술·패션': 'Textile Art & Fashion',
  패션: 'Fashion', 영상: 'Film & Video', '가구·리빙': 'Furniture & Living', 'AI·패션': 'AI & Fashion',
  디자인: 'Design', 디자인대학: 'College of Design', 공대: 'Engineering', 여대: "Women's universities",
  시스템반도체공학과: 'System Semiconductor Engineering', 반도체공학과: 'Semiconductor Engineering',
  반도체시스템공학과: 'Semiconductor Systems Engineering', 스마트가전공학과: 'Smart Appliance Engineering',
  지능형소프트웨어학과: 'Intelligent Software', 모바일AI공학전공: 'Mobile AI Engineering',
  스마트모빌리티학부: 'Smart Mobility', 차세대통신학과: 'Next-Generation Communications',
  디스플레이융합공학과: 'Display Convergence Engineering', 배터리학과: 'Battery Engineering',
  // 값·라벨
  없음: 'None', '안 뽑아요': 'Not offered', '학부 안에 포함': 'Within the school', '모집 없음': 'No intake',
  있음: 'Yes', '일괄 합산': 'Single stage', '2단계': 'Two stages', '수능+실기': 'CSAT + practical',
  '수능+서류': 'CSAT + documents', '실기+성적': 'Practical + grades', 실기만: 'Practical only',
  가군: 'Group A', 나군: 'Group B', 다군: 'Group C', '나군·다군': 'Groups B and C',
  '함께 빠진 곳': 'Also left out', '한눈에 정리': 'At a glance', '교육 여건': 'Learning environment',
  '대학 비교': 'University Match-up', '대학 티어': 'University Tiers', '전형별': 'By track', '학과별': 'By department', '전형별 경쟁률': 'Ratios by track', '학과별 경쟁률': 'Ratios by department',
  // 캠퍼스·지역
  서울: 'Seoul', 수원: 'Suwon', 국제캠퍼스: 'Global Campus', 세종: 'Sejong', '글로컬(충주)': 'Glocal (Chungju)',
  신촌: 'Sinchon', 죽전: 'Jukjeon', 대구: 'Daegu', 부산: 'Busan', 강원권: 'Gangwon', 충청권: 'Chungcheong',
  전북권: 'Jeonbuk', 전남권: 'Jeonnam', 부산권: 'Busan', 대구권: 'Daegu', 수도권: 'Seoul metro area',
  // 단위
  명: '', '만 원': 'M KRW', 등급: 'grade', 년: '', 계단: 'steps', 번: 'th',
  // 전형 요소·기타 라벨
  수능: 'CSAT', 서류: 'Documents', 학생부: 'School record', 성적: 'Grades', 면접: 'Interview',
  '알아둘 점': 'Worth knowing', '2027 신입생부터': 'Starting with the class of 2027',
  '누가 받나요?': 'Who qualifies?', '계속 받으려면': 'To keep it', '그만두면?': 'What if you quit?',
  '언제까지 늘어나요?': 'How far does it expand?', '지방 사립대는?': 'What about regional private universities?',
  본캠: 'main campuses', 글로컬: 'Glocal', 미술활동보고서: 'Art Activity Report', 국민프런티어: 'Kookmin Frontier',
  '대학 경쟁력 공시': 'university competitiveness disclosure', 입학처: 'admissions office',
  // 학과 이름(비교표 주석에 나오는 짝)
  컴퓨터공학과: 'Computer Engineering', 'AI컴퓨터공학부': 'AI & Computer Engineering',
  지능형반도체공학과: 'Intelligent Semiconductor Engineering', 디자인컨버전스: 'Design Convergence',
  디자인조형자유전공: 'Design & Fine Arts (open major)', '영상·애니메이션': 'Film & Animation',
  시각영상디자인: 'Visual & Video Design', 커뮤니케이션디자인: 'Communication Design',
  '의상(예체능)': 'Apparel (arts track)', 목조형가구: 'Wood & Furniture Design', 리빙디자인: 'Living Design',
  섬유미술: 'Textile Art', 산업디자인학과: 'Industrial Design', 시각디자인학과: 'Visual Design',
  경영대학: 'College of Business', 자유전공: 'Open major',
  교육비: 'Spending per student', 교원: 'Faculty', 규모: 'Scale', 인문: 'Humanities', 사회: 'Social sciences',
  '인문·사회': 'Humanities and social sciences', 화공: 'Chemical engineering', 국제캠: 'Global Campus',
  종합대학: 'comprehensive universities', 등록금: 'Tuition', '지방 국립대': 'regional national universities',
  '지방 사립대': 'regional private universities', 결과: 'Results', 차이: 'difference'
};

// 사전 합본(길이 긴 항목부터 매칭)
const DICT: Record<string, string> = { ...TERM, ...ORG, ...UNIV };

let OVERRIDE: Record<string, string> = {};
export function setOverrides(o: Record<string, string>) { OVERRIDE = o ?? {}; }

export const hasKo = (s?: string | null) => typeof s === 'string' && /[가-힣]/.test(s);

const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
const fail = (s: string): Tr => ({ en: s, ok: false });
const done = (s: string): Tr => ({ en: tidy(s), ok: true });

// 사전 조회: '연세대 미래*'처럼 별표가 붙은 이름은 별표를 떼고 찾은 뒤 다시 붙인다.
function dict(sRaw: string): Tr | null {
  const s = clean(sRaw);
  if (OVERRIDE[s] != null) return done(OVERRIDE[s]);
  if (DICT[s] != null) return done(DICT[s]);
  const star = s.match(/^(.+?)\s*\*$/);
  if (star) { const d = dict(star[1]); if (d?.ok) return done(d.en + '*'); }
  return null;
}

// 규칙에서 부분 조각을 다시 번역한다(하나라도 실패하면 규칙 자체를 포기).
type Rec = (s: string) => Tr;

type Rule = [RegExp, (m: RegExpMatchArray, r: Rec) => string | null];

// 조각 번역 도우미: 실패하면 예외로 규칙을 취소한다.
class Give extends Error {}
const mk = (r: Rec) => (s?: string) => {
  if (s == null || s === '') return '';
  const t = r(s);
  if (!t.ok) throw new Give();
  return t.en;
};

const RULES: Rule[] = [
  // ── 경쟁률 문형 ───────────────────────────────────────
  // "11명 모집에 4,280명이 지원해 389.09대 1이에요."
  [/^([\d,]+)명 모집에 ([\d,]+)명이 지원해 ([\d.,]+)대 1이에요\.?$/, (m) => `${m[2]} applicants for ${m[1]} seats — ${m[3]} to 1.`],
  // "경희대 한의예과(인문) 5명 모집에 3,111명이 지원했어요"
  [/^(.+?) ([\d,]+)명 모집에 ([\d,]+)명이 지원했어요\.?$/, (m, r) => { const w = mk(r); return `${m[3]} applicants for ${m[2]} seats in ${w(m[1])}`; }],
  // "5명 모집에 3,111명이 지원했어요."
  [/^([\d,]+)명 모집에 ([\d,]+)명이 지원했어요\.?$/, (m) => `${m[2]} applicants for ${m[1]} seats.`],
  // "7명 모집 · 60명 지원"
  [/^([\d,]+)명 모집 · ([\d,]+)명 지원$/, (m) => `${m[1]} seats · ${m[2]} applicants`],
  // "논술 1위는 622대 1이 넘었어요" / "가천대 의대 논술은 462대 1이 넘었어요"
  [/^(.+?)[은는] ([\d.,]+)대 1이 넘었어요\.?$/, (m, r) => { const w = mk(r); return `${w(m[1])} topped ${m[2]} to 1`; }],
  [/^(.+?)[은는] ([\d.,]+)대 1이었어요\.?$/, (m, r) => { const w = mk(r); return `${w(m[1])} hit ${m[2]} to 1`; }],
  [/^(.+?)[은는] ([\d.,]+)대 1이에요\.?$/, (m, r) => { const w = mk(r); return `${w(m[1])} stands at ${m[2]} to 1`; }],
  // "숭실대(39.70대 1)의 1.8배예요"
  [/^(.+?)\(([\d.,]+)대 1\)의 ([\d.,]+)배예요\.?$/, (m, r) => { const w = mk(r); return `${m[3]}x ${w(m[1])} (${m[2]} to 1)`; }],
  // "고려대 14.57대 1, 성균관대 12.16대 1이에요."
  [/^(.+?) ([\d.,]+)대 1, (.+?) ([\d.,]+)대 1이에요\.?$/, (m, r) => { const w = mk(r); return `${w(m[1])} ${m[2]} to 1, ${w(m[3])} ${m[4]} to 1.`; }],
  // "반도체학과 수시 전체는 고려대 14.57대 1, 성균관대 19.22대 1이에요."
  [/^(.+?)[은는] (.+?) ([\d.,]+)대 1, (.+?) ([\d.,]+)대 1이에요\.?$/, (m, r) => { const w = mk(r); return `For ${w(m[1])}: ${w(m[2])} ${m[3]} to 1, ${w(m[4])} ${m[5]} to 1.`; }],
  // "모든 전형을 합산하면 건국대 28.45대 1, 동국대 31.29대 1이에요."
  [/^모든 전형을 합산하면 (.+?) ([\d.,]+)대 1, (.+?) ([\d.,]+)대 1이에요\.?$/, (m, r) => { const w = mk(r); return `With every track combined: ${w(m[1])} ${m[2]} to 1, ${w(m[3])} ${m[4]} to 1.`; }],
  // "국민대 시각디자인이 40대 1을 넘었어요"
  [/^(.+?)[이가] ([\d.,]+)대 1을 넘었어요\.?$/, (m, r) => { const w = mk(r); return `${w(m[1])} topped ${m[2]} to 1`; }],
  // "논술 1위" / "논술 경쟁률 1위"
  [/^(.+?) (\d+)위$/, (m, r) => { const w = mk(r); return `the No.${m[2]} ${lower(w(m[1]))}`; }],
  // ── 우열 문형 ────────────────────────────────────────
  // "논술은 숙명여대, 실기는 성신여대가 높아요"
  [/^(.+?)[은는] (.+?), (.+?)[은는] (.+?)[이가] 높아요\.?$/, (m, r) => { const w = mk(r); return `${w(m[2])} leads on ${lower(w(m[1]))}, ${w(m[4])} on ${lower(w(m[3]))}`; }],
  // "컴퓨터는 아주대, 반도체는 비슷했어요"
  [/^(.+?)[은는] (.+?), (.+?)[은는] 비슷했어요\.?$/, (m, r) => { const w = mk(r); return `${w(m[2])} led on ${lower(w(m[1]))}; ${lower(w(m[3]))} was close`; }],
  // "교육비와 교원은 아주대가 앞서요"
  [/^(.+?)[은는] (.+?)[이가] 앞서요\.?$/, (m, r) => { const w = mk(r); return `${w(m[2])} leads on ${lower(w(m[1]))}`; }],
  [/^(.+?)[은는] (.+?)[이가] 앞섰어요\.?$/, (m, r) => { const w = mk(r); return `${w(m[2])} led on ${lower(w(m[1]))}`; }],
  // "논술 경쟁률은 아주대가 2배예요"
  [/^(.+?)[은는] (.+?)[이가] ([\d.]+)배예요\.?$/, (m, r) => { const w = mk(r); return `${w(m[2])}’s ${lower(w(m[1]))} is ${m[3]}x higher`; }],
  [/^(.+?)[은는] (.+?)[이가] (\d+)배$/, (m, r) => { const w = mk(r); return `${w(m[2])}’s ${lower(w(m[1]))} is ${m[3]}x`; }],
  // "두 학과 모두 경희대가 높았어요"
  [/^([두세네]) (전형|학과|곳|대학) 모두 (.+?)[이가] 높았어요\.?$/, (m, r) => { const w = mk(r); return `${w(m[3])} led in ${allOf(m[1], unitWord(m[2]))}`; }],
  [/^([두세네]) (전형|학과|곳|대학) 모두 (.+?)[이가] 높아요\.?$/, (m, r) => { const w = mk(r); return `${w(m[3])} leads in ${allOf(m[1], unitWord(m[2]))}`; }],
  // "학과별로 결과가 달라요" / "전형별로 강한 쪽이 달라요"
  [/^(.+?)별로 (결과|강한 쪽|앞서는 대학|모집군)[이가] 달라요\.?$/, (m, r) => { const w = mk(r); return `${diffWord(m[2])} differ${m[2] === '결과' ? '' : 's'} by ${lower(w(m[1]))}`; }],
  [/^(.+?)[이가] 달라요\.?$/, (m, r) => { const w = mk(r); return `${w(m[1])} differ`; }],
  // "실기 여부가 가장 큰 차이예요" / "논술 쏠림이 가장 큰 차이예요"
  [/^(.+?) 여부가 가장 큰 차이[예이]에?요\.?$/, (m, r) => { const w = mk(r); return `Whether there’s ${lower(w(m[1]))} is the biggest difference`; }],
  [/^(.+?) 쏠림이 가장 큰 차이[예이]에?요\.?$/, (m, r) => { const w = mk(r); return `The tilt toward ${lower(w(m[1]))} is the biggest difference`; }],
  [/^(.+?) 차이가 더 커요\.?$/, (m, r) => { const w = mk(r); return `The gap in ${lower(w(m[1]))} is wider`; }],
  // "논술은 숙명여대 쏠림"
  [/^(.+?)[은는] (.+?) 쏠림$/, (m, r) => { const w = mk(r); return `${lower(w(m[1]))} tilts to ${w(m[2])}`; }],
  // "연세대 vs 고려대 경영학과를 비교했어요"
  [/^(.+?) vs (.+?) (.+?)[을를] 비교했어요\.?$/, (m, r) => { const w = mk(r); return `${w(m[1])} vs ${w(m[2])}: ${lower(w(m[3]))} compared`; }],
  // "강원권 4년제 종합대학 티어"
  [/^(.+?) 4년제 종합대학 티어$/, (m, r) => { const w = mk(r); return `${w(m[1])} four-year university tiers`; }],
  // "교육비와 교원"
  [/^(.+?)와 (.+)$/, (m, r) => { const w = mk(r); return `${w(m[1])} and ${lower(w(m[2]))}`; }],
  [/^(.+?)과 (.+)$/, (m, r) => { const w = mk(r); return `${w(m[1])} and ${lower(w(m[2]))}`; }],
  [/^(.+?) 학과$/, (m, r) => { const w = mk(r); return `${w(m[1])} departments`; }],
  [/^(.+?) (수시|정시) 전체$/, (m, r) => { const w = mk(r); return `${w(m[1])} across the ${m[2] === '수시' ? 'early' : 'regular'} round`; }],
  [/^(수시|정시) 전체$/, (m) => `the whole ${m[1] === '수시' ? 'early' : 'regular'} round`],
  [/^(.+?) 전체$/, (m, r) => { const w = mk(r); return `all of ${lower(w(m[1]))}`; }],
  // "학종은 고려대가 높아요" / "합산은 성균관대가 높아요"
  [/^(.+?)[은는] (.+?)[이가] 높아요\.?$/, (m, r) => { const w = mk(r); return `${w(m[2])} leads on ${lower(w(m[1]))}`; }],
  [/^(.+?)[은는] (.+?)[이가] 높았어요\.?$/, (m, r) => { const w = mk(r); return `${w(m[2])} led on ${lower(w(m[1]))}`; }],
  // "두 전형 모두 고려대가 높았어요" / "세 전형 모두 가천대가 높았어요"
  [/^([두세네]) 전형 모두 (.+?)[이가] 높았어요\.?$/, (m, r) => { const w = mk(r); return `${w(m[2])} led in ${allOf(m[1], 'tracks')}`; }],
  [/^([두세네]) 전형 모두 (.+?)[이가] 높아요\.?$/, (m, r) => { const w = mk(r); return `${w(m[2])} leads in ${allOf(m[1], 'tracks')}`; }],
  // "합산 경쟁률도 성균관대가 높아요"
  [/^합산 경쟁률도 (.+?)[이가] 높아요\.?$/, (m, r) => { const w = mk(r); return `${w(m[1])} also leads on the combined ratio`; }],
  [/^합산 경쟁률도 (.+?)[이가] 높았어요\.?$/, (m, r) => { const w = mk(r); return `${w(m[1])} also led on the combined ratio`; }],
  // "모집인원은 성균관대가 더 많아요."
  [/^모집인원은 (.+?)[이가] 더 많아요\.?$/, (m, r) => { const w = mk(r); return `${w(m[1])} offers more seats.`; }],
  [/^지원자는 (.+?)[이가] 더 많았어요\.?$/, (m, r) => { const w = mk(r); return `${w(m[1])} drew more applicants.`; }],
  // "논술은 성균관대만 있어요"
  [/^(논술|실기|교과|학종|종합)[은는] (.+?)만 있어요\.?$/, (m, r) => { const w = mk(r); return `Only ${w(m[2])} runs ${/^[aeiou]/i.test(w(m[1])) ? 'an' : 'a'} ${lower(w(m[1]))} track`; }],
  [/^(.+?)[은는] (.+?)만 있어요\.?$/, (m, r) => { const w = mk(r); return `Only ${w(m[2])} offers ${lower(w(m[1]))}`; }],
  // "고려대 반도체학과는 2027 수시에서 논술로 뽑지 않아요."
  [/^(.+?)[은는] (\d{4}) 수시에서 (.+?)로 뽑지 않아요\.?$/, (m, r) => { const w = mk(r); return `${w(m[1])} does not use the ${lower(w(m[3]))} track in ${m[2]} early admission.`; }],
  // "전형별로 앞서는 대학이 달라요"
  [/^전형별로 앞서는 대학이 달라요\.?$/, () => 'The leader differs by track'],
  // "컴퓨터 전체로는 비슷했어요" / "경영 전체로는 비슷했어요"
  [/^(.+?) 전체로는 비슷했어요\.?$/, (m, r) => { const w = mk(r); return `Across ${lower(w(m[1]))} overall, the two were close`; }],
  // "전형별 경쟁률을 정리했어요"
  [/^(.+?)[을를] 정리했어요\.?$/, (m, r) => { const w = mk(r); return `${w(m[1])}, laid out`; }],
  // ── 순위 문형 ────────────────────────────────────────
  // "1위부터 5위까지 모두 의약계열이에요"
  [/^(\d+)위부터 (\d+)위까지 모두 (.+?)[이예]에?요\.?$/, (m, r) => { const w = mk(r); return `No.${m[1]} through No.${m[2]} are all ${lower(w(m[3]))}`; }],
  // "의약 밖 1위는 국민대 경영학전공이에요" / "...경영학전공"
  [/^의약 밖 (\d+)위는 (.+?)(?:이에요|예요)?\.?$/, (m, r) => { const w = mk(r); return `Outside medicine, No.${m[1]} is ${w(m[2])}`; }],
  // "10곳 중 8곳이 의약계열이에요"
  [/^(\d+)곳 중 (\d+)곳이 (.+?)[이예]에?요\.?$/, (m, r) => { const w = mk(r); return `${m[2]} of the ${m[1]} are ${lower(w(m[3]))}`; }],
  // "논술 TOP 10에서 보인 것들"
  [/^(.+?) TOP (\d+)에서 보인 것들$/, (m, r) => { const w = mk(r); return `What the ${lower(w(m[1]))} Top ${m[2]} shows`; }],
  // "논술 경쟁률 TOP 10 · 1~5위" → 키커 분해에서 처리
  [/^(\d+)~(\d+)위$/, (m) => `No.${m[1]}–${m[2]}`],
  [/^(\d+)위$/, (m) => `No.${m[1]}`],
  [/^공동 (\d+)위$/, (m) => `Tied ${m[1]}th`],
  [/^(\d{4}) 순위$/, (m) => `${m[1]} rank`],
  [/^(\d{4}) (.+?) 경쟁률$/, (m, r) => { const w = mk(r); return `${m[1]} ${lower(w(m[2]))} ratio`; }],
  [/^(\d{4}) (.+?) 전망$/, (m, r) => { const w = mk(r); return `${m[1]} ${lower(w(m[2]))} outlook`; }],
  [/^(\d{4}) (.+?) 모집$/, (m, r) => { const w = mk(r); return `${m[1]} ${lower(w(m[2]))} intake`; }],
  [/^(\d{4}) (.+?) 모집요강$/, (m, r) => { const w = mk(r); return `${m[1]} ${lower(w(m[2]))} guidelines`; }],
  [/^(\d{4}) (.+?) 경쟁률\(최종\)$/, (m, r) => { const w = mk(r); return `${m[1]} ${lower(w(m[2]))} ratios (final)`; }],
  [/^(\d{4})년도 예산안$/, (m) => `${m[1]} budget bill`],
  [/^(.+?) 경쟁률 TOP (\d+)$/, (m, r) => { const w = mk(r); return `${w(m[1])} Ratio Top ${m[2]}`; }],
  [/^(\d{4}) (.+?) 경쟁률 TOP (\d+)$/, (m, r) => { const w = mk(r); return `${m[1]} ${w(m[2])} Ratio Top ${m[3]}`; }],
  [/^(\d+)편 (.+)$/, (m, r) => { const w = mk(r); return `Part ${m[1]}: ${w(m[2])}`; }],
  // "1년 사이"
  [/^(\d+)년 사이$/, (m) => `Over ${m[1]} year${m[1] === '1' ? '' : 's'}`],
  // "2026 교과 경쟁률"
  [/^(\d{4}) (.+)$/, (m, r) => { const w = mk(r); return `${m[1]} ${lower(w(m[2]))}`; }],
  // ── 출처·근거 ────────────────────────────────────────
  [/^출처: (.+)$/, (m, r) => { const w = mk(r); return `Source: ${w(m[1])}`; }],
  [/^(.+?) (\d{4}) (수시|정시) 경쟁률\(최종\)$/, (m, r) => { const w = mk(r); return `${w(m[1])} ${m[2]} ${lower(w(m[3]))} ratios (final)`; }],
  [/^(.+?) (\d{4}) (수시|정시) 경쟁률$/, (m, r) => { const w = mk(r); return `${w(m[1])} ${m[2]} ${lower(w(m[3]))} ratios`; }],
  [/^(.+?) (\d{4}) (수시|정시) 모집요강$/, (m, r) => { const w = mk(r); return `${w(m[1])} ${m[2]} ${lower(w(m[3]))} guidelines`; }],
  [/^(.+?) (\d{4}) (수시·정시|수시|정시) 모집요강$/, (m, r) => { const w = mk(r); return `${w(m[1])} ${m[2]} ${lower(w(m[3]))} guidelines`; }],
  [/^(.+?) (\d{4}) 모집요강$/, (m, r) => { const w = mk(r); return `${w(m[1])} ${m[2]} admission guidelines`; }],
  [/^(.+?) 경쟁률 서비스$/, (m, r) => { const w = mk(r); return `${w(m[1])} ratio service`; }],
  [/^(.+?) 경쟁률 페이지$/, (m, r) => { const w = mk(r); return `${w(m[1])} ratio pages`; }],
  [/^(.+?) 보도자료\(([\d.]+)\)$/, (m, r) => { const w = mk(r); return `a ${w(m[1])} press release (${m[2]})`; }],
  [/^(.+?) 「(.+?)」\(([\d.]+)\)$/, (m, r) => { const w = mk(r); return `${w(m[1])}, “${w(m[2])}” (${m[3]})`; }],
  [/^(\d{4})년 (.+?) 청년 핵심 지원사업$/, (m, r) => { const w = mk(r); return `${m[1]} ${w(m[2])} core youth support program`; }],
  [/^(.+?) 청년 핵심 지원사업\(([\d.]+)\)$/, (m, r) => { const w = mk(r); return `${w(m[1])} core youth support program (${m[2]})`; }],
  [/^(.+?) 대학 경쟁력 공시\((\d{4})년 (\d+)월 조회\)$/, (m, r) => { const w = mk(r); return `${w(m[1])} university competitiveness disclosure (retrieved ${m[2]}.${m[3]})`; }],
  [/^(.+?) 입학처 (\d{4})학년도 입시결과$/, (m, r) => { const w = mk(r); return `${w(m[1])} admissions office ${m[2]} results`; }],
  [/^(\d{4})년도 (.+)$/, (m, r) => { const w = mk(r); return `${m[1]} ${lower(w(m[2]))}`; }],
  [/^(\d{4})년 (\d+)월( 조회)?$/, (m) => `${m[1]}.${m[2]}${m[3] ? ' (retrieved)' : ''}`],
  [/^(\d{4})년 결산$/, (m) => `${m[1]} settlement`],
  [/^(\d{4})년$/, (m) => `${m[1]}`],
  [/^(\d{4})학년도 (.+)$/, (m, r) => { const w = mk(r); return `${m[1]} ${lower(w(m[2]))}`; }],
  [/^최종등록자 평균$/, () => 'Average of final enrollees'],
  [/^최종등록자 (\d+)% 컷$/, (m) => `${m[1]}% cut, final enrollees`],
  [/^(\d+)% 컷 평균 백분위$/, (m) => `Average percentile at the ${m[1]}% cut`],
  [/^작년 (.+)$/, (m, r) => { const w = mk(r); return `Last year’s ${lower(w(m[1]))}`; }],
  // ── 전형 계산식 ──────────────────────────────────────
  [/^(.+?) → (.+)$/, (m, r) => { const w = mk(r); return `${w(m[1])} → ${w(m[2])}`; }],
  [/^(수능|교과|실기|서류|학생부|성적) (\d+) \+ (수능|교과|실기|서류|학생부|성적) (\d+)$/, (m, r) => { const w = mk(r); return `${w(m[1])} ${m[2]} + ${lower(w(m[3]))} ${m[4]}`; }],
  [/^(수능|교과|실기|서류|학생부|성적) (\d+)%?$/, (m, r) => { const w = mk(r); return `${w(m[1])} ${m[2]}${/%$/.test(m[0]) ? '%' : ''}`; }],
  [/^(.+?) 100\((\d+)배수\)$/, (m, r) => { const w = mk(r); return `${w(m[1])} 100 (${m[2]}x pool)`; }],
  [/^(\d)단계 (.+)$/, (m, r) => { const w = mk(r); return `Stage ${m[1]}: ${w(m[2])}`; }],
  [/^(\d)단계에서 (.+?) 반영 안 함$/, (m, r) => { const w = mk(r); return `${w(m[2])} not counted in stage ${m[1]}`; }],
  [/^수시·정시 모두$/, () => 'Both early and regular'],
  [/^(.+?) ([①②③④⑤])$/, (m, r) => { const w = mk(r); return `${w(m[1])} (${'①②③④⑤'.indexOf(m[2]) + 1})`; }],
  [/^(.+?) ([①②③④⑤]) (.+)$/, (m, r) => { const w = mk(r); return `${w(m[1])} (${'①②③④⑤'.indexOf(m[2]) + 1}): ${w(m[3])}`; }],
  [/^사진: (.+)$/, (m, r) => { const w = mk(r); return `Photo: ${w(m[1])}`; }],
  [/^(.+?) 기준$/, (m, r) => { const w = mk(r); return `Based on ${lower(w(m[1]))}`; }],
  [/^(\d+)개 대학 경쟁률 페이지$/, (m) => `ratio pages from ${m[1]} universities`],
  [/^([\d,]+)명 이상 뽑는 모집단위$/, (m) => `units with ${m[1]} or more seats`],
  [/^(.+?) 소재 대학 포함\.?$/, (m, r) => { const w = mk(r); return `Includes universities in ${w(m[1])}.`; }],
  [/^\* 분교·이원화 캠퍼스\.?$/, () => '* Branch or dual campus.'],
  // ── 계약학과·기타 문형 ───────────────────────────────
  [/^([\d,]+)명 모집$/, (m) => `${m[1]} seats`],
  [/^([\d,]+)명 지원$/, (m) => `${m[1]} applicants`],
  [/^모집인원은 ([\d,]+)~([\d,]+)명이에요\.?$/, (m) => `Seats range from ${m[1]} to ${m[2]}`],
  [/^적게 뽑는 곳일수록 경쟁률이 크게 뛰어요\.?$/, () => 'The fewer the seats, the sharper the ratio climbs.'],
  [/^(.+?)[이가] 상위권을 채웠어요\.?$/, (m, r) => { const w = mk(r); return `${w(m[1])} filled the top of the list.`; }],
  [/^(.+?)[은는] 모집인원이 적어 경쟁률이 크게 나와요\.?$/, (m, r) => { const w = mk(r); return `${w(m[1])} has few seats, so its ratio runs high.`; }],
  [/^기회균형 등 대상자 전형은 빼고 합산했어요\.?$/, () => 'Special-eligibility tracks such as equal opportunity are excluded from the total.'],
  [/^전형 이름이 달라도 성격이 같은 전형끼리 놓았어요\.?$/, () => 'Tracks are paired by how they select, even when the names differ.'],
  [/^대표 전형끼리 놓았어요\.?$/, () => 'Flagship tracks are paired.'],
  [/^전형 이름은 대학별로 달라요\.?$/, () => 'Track names differ by university.'],
  [/^두 곳 모두 (.+?)로 뽑는 인원이 ([\d,]+)명이 안 돼요\.?$/, (m, r) => { const w = mk(r); return `Both offer fewer than ${m[2]} seats through the ${lower(w(m[1]))} track.`; }],
  [/^(.+?)[은는] (.+?) 전형이 더 있어요\.?$/, (m, r) => { const w = mk(r); return `${w(m[1])} also runs a ${w(m[2])} track.`; }],
  [/^(.+?) 모집인원이 (.+?)의 (\d+)배예요\.?$/, (m, r) => { const w = mk(r); return `Its ${lower(w(m[1]))} intake is ${m[3]}x that of ${w(m[2])}.`; }],
  [/^(.+?) 전형이에요\.?$/, (m, r) => { const w = mk(r); return `These are the ${w(m[1])} tracks.`; }],
  // ── 커버·목차 문형 ───────────────────────────────────
  [/^(.+?)부터 (.+?)까지$/, (m, r) => { const w = mk(r); return `From ${lower(w(m[1]))} to ${lower(w(m[2]))}`; }],
  [/^(.+?)[을를] 정리했어요$/, (m, r) => { const w = mk(r); return `${w(m[1])}, laid out`; }],
  [/^(.+?) vs (.+)$/, (m, r) => { const w = mk(r); return `${w(m[1])} vs ${w(m[2])}`; }],
  // 대학+학과/전형 조합: "고려대 반도체학과", "경희대 한의예과(인문)", "국민대 경영학전공"
  [/^(\S+대(?:학교)?|\S+대\s*\S*캠퍼스)\s+(.+)$/, (m, r) => { const u = dict(m[1]); if (!u?.ok) return null; const w = mk(r); return `${u.en} ${w(m[2])}`; }],
  [/^(.+?) (수시|정시|논술|교과|학종|종합|실기)$/, (m, r) => { const w = mk(r); return `${w(m[1])} ${lower(w(m[2]))}`; }],
  [/^(.+?) (수시|정시) (전체|합산)$/, (m, r) => { const w = mk(r); return `${w(m[1])} ${lower(w(m[2]))} ${lower(w(m[3]))}`; }],
  [/^(.+?) 경쟁률$/, (m, r) => { const w = mk(r); return `${w(m[1])} ratio`; }],
  [/^(.+?) 모집인원$/, (m, r) => { const w = mk(r); return `${w(m[1])} seats`; }],
  [/^(.+?)권$/, (m, r) => { const w = mk(r); return w(m[1]); }]
];

const lower = (s: string) => (s.includes('·') || /^[A-Z]{2,}/.test(s) || /^(Korea|Seoul|Kyung|Sung|Han|Yon|Ewha|Sook|Dong|Kook|Chung|Gachon|Inha|Soongsil|Sogang|Hongik|Ajou|Dankook|Sejong|POSTECH|SeoulTech|HUFS|Pusan|Kyungpook|Chonnam|Jeonbuk|Jeju)/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));
const numWord = (k: string) => ({ 두: 'two', 세: 'three', 네: 'four' } as Record<string, string>)[k] ?? k;
// '두 전형 모두' → both tracks / '세 전형 모두' → all three tracks
const allOf = (k: string, unit: string) => (k === '두' ? `both ${unit}` : `all ${numWord(k)} ${unit}`);
const unitWord = (k: string) => ({ 전형: 'tracks', 학과: 'departments', 곳: 'schools', 대학: 'universities' } as Record<string, string>)[k] ?? k;
const diffWord = (k: string) => ({ 결과: 'Results', '강한 쪽': 'The stronger side', '앞서는 대학': 'The leader', 모집군: 'The admission group' } as Record<string, string>)[k] ?? k;

// 구분자로 나눠 각각 번역(모두 성공해야 채택)
const SEPS: [string, string][] = [['\n', '\n'], [' · ', ' · '], [' / ', ' / '], ['·', ' · ']];
// 가운뎃점 앞뒤 간격을 한 가지로 맞춘다(규칙과 분해가 섞여도 'A · B'로 보이게)
const tidy = (s: string) => s.replace(/\s*·\s*/g, ' · ').replace(/[ \t]{2,}/g, ' ').trim();

export function tr(input?: string | null): Tr {
  if (input == null) return done('');
  const raw = String(input);
  if (!hasKo(raw)) return done(raw);
  const s = raw.trim();

  // 1) 오버라이드·사전
  if (OVERRIDE[s] != null) return done(OVERRIDE[s]);
  if (OVERRIDE[clean(s)] != null) return done(OVERRIDE[clean(s)]);
  const d = dict(s);
  if (d) return d;

  // 1-b) 카드용 줄바꿈은 번역에 의미가 없다. 한 줄로 합쳐 먼저 시도한다(웹은 자동 줄바꿈).
  if (s.includes('\n')) {
    const one = tr(clean(s));
    if (one.ok) return one;
  }

  // 2) 문장이 여러 개면 문장 단위로
  if (/[.?!]\s/.test(s)) {
    const parts = s.split(/(?<=[.?!])\s+/);
    if (parts.length > 1) {
      const out = parts.map(p => tr(p));
      if (out.every(o => o.ok)) return done(out.map(o => o.en).join(' '));
    }
  }

  // 3) 문형 규칙
  for (const [re, fn] of RULES) {
    const m = s.match(re);
    if (!m) continue;
    try {
      const en = fn(m, tr);
      if (en) return done(en);
    } catch (e) { if (!(e instanceof Give)) throw e; }
  }

  // 4) 구분자 분해
  for (const [sep, join] of SEPS) {
    if (!s.includes(sep)) continue;
    const parts = s.split(sep);
    if (parts.length < 2 || parts.some(x => !x.trim())) continue;   // 빈 조각이 있으면 분해가 아니다
    const out = parts.map(p => tr(p.trim()));
    if (out.every(o => o.ok)) return done(out.map(o => o.en).join(join));
  }

  return fail(raw);
}

// 화면에 쓰는 래퍼: 실패해도 한국어 원문을 돌려준다.
export const trText = (s?: string | null) => tr(s).en;
