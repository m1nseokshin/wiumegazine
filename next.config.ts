import type { NextConfig } from 'next';

// 정적 사이트로 내보낸다(out/). 어느 정적 호스팅(Vercel·Netlify·S3·GitHub Pages)에도 올릴 수 있다.
// GitHub Pages 배포 때는 워크플로가 NEXT_PUBLIC_BASE_PATH=/wiumegazine 을 넣는다. 로컬은 빈 값.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || undefined;
const config: NextConfig = {
  output: 'export',
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true
};
export default config;
