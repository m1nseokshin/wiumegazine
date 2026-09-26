import type { Metadata } from 'next';
import AboutView from '@/components/About';

export const metadata: Metadata = { title: '소개', description: 'WIU MAGAZINE은 대학·학과 경쟁률을 1차 출처로 모아 이야기로 풀어 쓰는 입시 매거진이에요.' };

export default function About() {
  return <AboutView />;
}
