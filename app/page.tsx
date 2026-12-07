import type { Metadata } from 'next';
import Home from '@/components/Home';
import { CHANNELS, CONTACT_EMAIL, SITE_NAME, SITE_URL, share } from '@/components/site';

const desc = '대학으로 가는 길을 함께 정리하는 입시 매거진 WIU. 학과 티어·입결·입시 달력을 인스타그램·틱톡·유튜브에서 만나요.';
export const metadata: Metadata = {
  title: { absolute: SITE_NAME },
  description: desc,
  ...share('/', SITE_NAME, desc)
};

// 검색엔진용 구조화 데이터: 단체(채널 주소·문의 메일)와 웹사이트. 값은 site.ts에서 가져온다.
const JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Organization', '@id': `${SITE_URL}/#org`, name: SITE_NAME, alternateName: ['WIU', '위우', 'Way Into University'], url: `${SITE_URL}/`,
      logo: `${SITE_URL}/apple-icon.png`, email: CONTACT_EMAIL, sameAs: CHANNELS.map(c => c.href) },
    { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, name: SITE_NAME, url: `${SITE_URL}/`, inLanguage: 'ko-KR', publisher: { '@id': `${SITE_URL}/#org` } }
  ]
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
      <Home />
    </>
  );
}
