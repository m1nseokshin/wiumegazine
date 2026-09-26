import type { Metadata } from 'next';
import { Suspense } from 'react';
import NewsView from '@/components/News';

export const metadata: Metadata = { title: '뉴스' };

export default function NewsPage() {
  return <Suspense><NewsView /></Suspense>;
}
