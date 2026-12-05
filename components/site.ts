// 사이트 공통 정보: 채널 주소와 문의 메일. 바꿀 일이 있으면 여기만 고친다.
export const CONTACT_EMAIL = 'wiumagazine@gmail.com';

export const CHANNELS = [
  { id: 'instagram', name: 'Instagram', handle: '@wiumagazine', href: 'https://www.instagram.com/wiumagazine/', desc: '학과 티어, 라이벌, 입결 정리를 카드뉴스로 봐요.' },
  { id: 'tiktok', name: 'TikTok', handle: '@wiumagazine', href: 'https://www.tiktok.com/@wiumagazine', desc: '짧은 영상으로 보는 대학과 입시 이야기예요.' },
  { id: 'youtube', name: 'YouTube', handle: '@wiumagazine', href: 'https://www.youtube.com/@wiumagazine', desc: '학교의 역사와 입시 이야기를 영상으로 풀어요.' }
] as const;
export type ChannelId = (typeof CHANNELS)[number]['id'];

// 홈 첫 화면의 브랜드 인트로 영상. 파일을 public/media에 넣고 경로를 적으면 빈 칸 대신 영상이 나온다.
export const INTRO_VIDEO = '/media/brand/intro.mp4';
