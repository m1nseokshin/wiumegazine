import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import 'lenis/dist/lenis.css';   // Lenis 권장 스타일(부드러운 스크롤 중 네이티브 동작을 끈다)
import './globals.css';
import { MotionRoot } from '@/components/motion';
import { Header, Footer } from '@/components/Chrome';
import SmoothScroll from '@/components/SmoothScroll';
import { I18nProvider } from '@/lib/i18n';

export const metadata: Metadata = {
  title: { default: 'WIU MAGAZINE — 숫자로 읽는 입시 이야기', template: '%s · WIU MAGAZINE' },
  description: '대학·학과 경쟁률을 1차 출처로 모아, 이야기로 풀어 쓰는 입시 매거진.'
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: [{ media: '(prefers-color-scheme: light)', color: '#ffffff' }, { media: '(prefers-color-scheme: dark)', color: '#17171a' }] };

// 첫 페인트 전에 테마를 정한다(저장값 → 없으면 시스템 설정). 깜빡임 방지.
const THEME_INIT = `try{var t=localStorage.getItem('wiu-theme');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='light'}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // data-scroll-behavior="smooth": globals.css의 scroll-behavior를 Next가 알고,
    // 페이지 이동 중에는 잠시 꺼서 '위로 스르륵 올라가며 등장 모션이 줄줄이 켜지는' 현상을 막는다.
    <html lang="ko" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: THEME_INIT }} /></head>
      <body>
        <I18nProvider>
          <MotionRoot>
            <SmoothScroll />
            <Header />
            <main>{children}</main>
            <Footer />
          </MotionRoot>
        </I18nProvider>
      </body>
    </html>
  );
}
