import type { Metadata } from 'next';
import BrandIdentity from '@/components/BrandIdentity';

export const metadata: Metadata = {
  title: { absolute: 'WIU — Brand Identity' },
  description: 'WIU의 아이덴티티. w·i·u에서 떼어낸 세 조각으로 만든 로고, 그리드, 컬러, 타이포그래피, 모션 원칙.'
};

export default function Home() {
  return <BrandIdentity />;
}
