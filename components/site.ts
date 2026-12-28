// 사이트 공통 정보: 주소·이름·채널·문의 메일. 바꿀 일이 있으면 여기만 고친다.
export const SITE_URL = 'https://wiumag.me';
export const SITE_NAME = 'WIU Magazine';
export const SITE_DESC = '대학으로 가는 길(Way Into University). 흩어진 입시 정보를 학과 티어·입결·경쟁률처럼 비교할 수 있는 기준으로 정리하는 입시 매거진이에요.';
// 공유 미리보기(OG·트위터) 공통값. 페이지에서 openGraph·twitter를 쓰면 위 단계 값을 통째로 덮어쓰므로 항상 이걸 펼쳐 넣는다.
const OG_IMAGE = { url: '/opengraph-image.png', width: 1200, height: 630, alt: 'WIU Magazine — 대학으로 가는 길, Way Into University 입시 매거진 (wiumag.me)' };
export const share = (path: string, title: string, description: string) => ({
  alternates: { canonical: path },
  openGraph: { type: 'website' as const, locale: 'ko_KR', siteName: SITE_NAME, url: path, title, description, images: [OG_IMAGE] },
  twitter: { card: 'summary_large_image' as const, title, description, images: [OG_IMAGE.url] }
});
export const CONTACT_EMAIL = 'wiumagazine@gmail.com';

export const CHANNELS = [
  { id: 'instagram', name: 'Instagram', handle: '@wiumagazine', href: 'https://www.instagram.com/wiumagazine/', desc: '학과 티어, 라이벌, 입결 정리를 카드뉴스로 봐요.' },
  { id: 'tiktok', name: 'TikTok', handle: '@wiumagazine', href: 'https://www.tiktok.com/@wiumagazine', desc: '짧은 영상으로 보는 대학과 입시 이야기예요.' },
  { id: 'youtube', name: 'YouTube', handle: '@wiumagazine', href: 'https://www.youtube.com/@wiumagazine', desc: '학교의 역사와 입시 이야기를 영상으로 풀어요.' }
] as const;
export type ChannelId = (typeof CHANNELS)[number]['id'];

// 하위 경로에 올릴 때 public 파일 주소 앞에 붙는 경로. 지금은 wiumag.me 맨 앞에서 열려서 빈 값.
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
export const asset = (path: string) => `${BASE_PATH}${path}`;

// 홈 첫 화면의 브랜드 인트로 영상. 파일을 public/media에 넣고 경로를 적으면 빈 칸 대신 영상이 나온다.
export const INTRO_VIDEO = asset('/media/brand/intro.mp4');
// 다크 모드용. 같은 영상의 흰 바탕만 다크 바탕색(--paper #17171a)으로 바꾼 것이라 길이와 동작이 같다. 다크 바탕색을 바꾸면 이 영상도 다시 만든다.
export const INTRO_VIDEO_DARK = asset('/media/brand/intro-dark.mp4');
