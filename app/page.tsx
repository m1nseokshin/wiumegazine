import { Suspense } from 'react';
import HomeView from '@/components/Home';

export default function Home() {
  return <Suspense><HomeView /></Suspense>;
}
