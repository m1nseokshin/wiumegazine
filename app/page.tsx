import type { Metadata } from 'next';
import Home from '@/components/Home';

export const metadata: Metadata = {
  title: { absolute: 'WIU Magazine' },
  description: '대학으로 가는 길을 함께 정리하는 입시 매거진 WIU. 인스타그램·틱톡·유튜브 채널과 문의 메일.'
};

export default function Page() {
  return <Home />;
}
