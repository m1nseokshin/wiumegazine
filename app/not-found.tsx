import type { Metadata } from 'next';
import NotFound from '@/components/NotFound';

export const metadata: Metadata = { title: '페이지를 찾을 수 없어요', robots: { index: false, follow: true }, alternates: { canonical: null } };

export default function NotFoundPage() {
  return <NotFound />;
}
