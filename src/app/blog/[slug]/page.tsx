import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BlogDetailView } from '../../../components/pages/BlogDetailView';
import { getBlogPosts } from '../../../lib/cms';
import { createPageMetadata } from '../../../lib/seo';

export function generateStaticParams() {
  return getBlogPosts().map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPosts().find((item) => item.slug === slug);
  if (!post) {
    return { title: 'Article Not Found' };
  }
  return createPageMetadata({
    title: post.title,
    description: post.excerpt,
    path: `/blog/${post.slug}`,
    image: post.imageSrc,
    type: 'article',
  });
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const allPosts = getBlogPosts();
  const post = allPosts.find((item) => item.slug === slug);
  if (!post) notFound();
  const relatedPosts = allPosts.filter((item) => item.slug !== post.slug).slice(0, 3);
  return <BlogDetailView post={post} relatedPosts={relatedPosts} />;
}
