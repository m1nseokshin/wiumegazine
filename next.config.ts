import type { NextConfig } from 'next';

// 정적 사이트로 내보낸다(out/). 어느 정적 호스팅(Vercel·Netlify·S3·GitHub Pages)에도 올릴 수 있다.
const config: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true
};
export default config;
