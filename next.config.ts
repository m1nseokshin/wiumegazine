import type { NextConfig } from 'next';

// 정적 사이트로 내보낸다(out/). 어느 정적 호스팅(Vercel·Netlify·S3·GitHub Pages)에도 올릴 수 있다.
// 하위 경로에 올릴 때만 NEXT_PUBLIC_BASE_PATH를 넣는다. 지금은 wiumag.me 맨 앞에서 열려서 배포·로컬 모두 빈 값.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || undefined;
const config: NextConfig = {
  output: 'export',
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true
};
export default config;
