import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import 'lenis/dist/lenis.css';   // Lenis 권장 스타일(부드러운 스크롤 중 네이티브 동작을 끈다)
import './globals.css';
import { MotionRoot } from '@/components/motion';
import { Header, Footer } from '@/components/Chrome';
import SmoothScroll from '@/components/SmoothScroll';
import GlassFX from '@/components/GlassFX';
import { SITE_DESC, SITE_NAME, SITE_URL, share } from '@/components/site';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s · ${SITE_NAME}` },
  description: SITE_DESC,
  applicationName: SITE_NAME,
  keywords: ['WIU', 'WIU Magazine', '위우', '대학으로 가는 길', 'Way Into University', '입시', '학과 티어', '대학 티어', '입결', '경쟁률', '정시', '수시', '편입'],
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  ...share('/', SITE_NAME, SITE_DESC),
  robots: { index: true, follow: true },
  // 구글 서치 콘솔·네이버 서치어드바이저에 사이트를 등록하면 받는 확인 코드를 여기에 넣는다.
  // verification: { google: '...', other: { 'naver-site-verification': '...' } },
  formatDetection: { telephone: false, email: false, address: false }
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: [{ media: '(prefers-color-scheme: light)', color: '#ffffff' }, { media: '(prefers-color-scheme: dark)', color: '#17171a' }] };

// 첫 페인트 전에 테마를 정한다(저장값 → 없으면 시스템 설정). 깜빡임 방지.
const THEME_INIT = `try{var t=localStorage.getItem('wiu-theme');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='light'}`;

// 화면 높이 단위 --vh(1vh에 해당하는 px). CSS의 높이는 vh 대신 이 값을 쓴다.
// 인스타그램 같은 앱 안 브라우저는 스크롤하면 주소줄이 접히며 웹 화면 높이 자체가 바뀐다. vh도 따라 바뀌어 아래 내용이 백 px 넘게 밀리고 화면이 튀었다(2026-12-29).
// 그래서 터치 기기에서는 첫 터치나 스크롤 뒤로는 높이만 바뀐 것을 무시하고, 폭이 달라질 때(가로·세로 돌리기)만 다시 잰다.
// 그 전까지는 따라간다(앱 안 브라우저가 처음에 높이를 작게 알려 줬다가 고치는 때가 있다). 마우스를 쓰는 화면은 창 크기를 늘 따른다.
const VH_INIT = `(function(){var d=document.documentElement,t=matchMedia('(pointer: coarse)').matches,w=0,u=0,o={passive:true};function s(){var i=d.clientWidth,h=window.innerHeight;if(h<200||(t&&u&&i===w))return;w=i;d.style.setProperty('--vh',h/100+'px')}s();addEventListener('touchstart',function(){u=1},o);addEventListener('scroll',function(){if(scrollY>4)u=1},o);addEventListener('resize',s);addEventListener('load',s)})()`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // data-scroll-behavior="smooth": globals.css의 scroll-behavior를 Next가 알고,
    // 페이지 이동 중에는 잠시 꺼서 '위로 스르륵 올라가며 등장 모션이 줄줄이 켜지는' 현상을 막는다.
    <html lang="ko" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: THEME_INIT + ';' + VH_INIT }} /></head>
      <body>
          <MotionRoot>
            <SmoothScroll />
            <GlassFX />
            <Header />
            <main>{children}</main>
            <Footer />
          </MotionRoot>
      </body>
    </html>
  );
}
