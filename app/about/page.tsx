import type { Metadata } from 'next';
import BrandIdentity from '@/components/BrandIdentity';
import { share } from '@/components/site';

const ABOUT_DESC = 'WIU(Way Into University, 대학으로 가는 길)가 하려는 일. 흩어진 입시 정보를 누구나 비교할 수 있는 기준으로 정리하는 매거진의 미션·비전·목표.';
export const metadata: Metadata = {
  title: 'About',
  description: ABOUT_DESC,
  ...share('/about/', 'About · WIU Magazine', ABOUT_DESC)
};

export default function About() {
  return <BrandIdentity />;
}
