// 사이트 공통 정보: 채널 주소와 문의 메일. 바꿀 일이 있으면 여기만 고친다.
export const CONTACT_EMAIL = 'wiumagazine@gmail.com';

export const CHANNELS = [
  { id: 'instagram', name: 'Instagram', handle: '@wiumagazine', href: 'https://www.instagram.com/wiumagazine/', desc: '학과 티어, 라이벌, 입결 정리를 카드뉴스로 봐요.' },
  { id: 'tiktok', name: 'TikTok', handle: '@wiumagazine', href: 'https://www.tiktok.com/@wiumagazine', desc: '짧은 영상으로 보는 대학과 입시 이야기예요.' },
  { id: 'youtube', name: 'YouTube', handle: '@wiumagazine', href: 'https://www.youtube.com/@wiumagazine', desc: '학교의 역사와 입시 이야기를 영상으로 풀어요.' }
] as const;
export type ChannelId = (typeof CHANNELS)[number]['id'];

// GitHub Pages처럼 하위 경로(/wiumegazine)에 올릴 때 public 파일 주소 앞에 붙는 경로. 로컬에서는 빈 값.
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
export const asset = (path: string) => `${BASE_PATH}${path}`;

// 홈 첫 화면의 브랜드 인트로 영상. 파일을 public/media에 넣고 경로를 적으면 빈 칸 대신 영상이 나온다.
export const INTRO_VIDEO = asset('/media/brand/intro.mp4');
