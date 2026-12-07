import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/components/site';

// 정적 내보내기(out/sitemap.xml). 주소는 trailingSlash 설정과 같게 끝에 / 를 붙인다(리다이렉트 없이 바로 열림).
export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE_URL}/about/`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 }
  ];
}
