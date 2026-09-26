import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { posts, getPost } from '@/lib/content';
import StoryView from '@/components/StoryView';

export const dynamicParams = false;
export function generateStaticParams() { return posts.map(p => ({ slug: p.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = getPost((await params).slug);
  return p ? { title: p.title, description: p.sub || p.kicker } : {};
}

export default async function Story({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!getPost(slug)) notFound();
  return <StoryView slug={slug} />;
}
