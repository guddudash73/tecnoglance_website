import type { Metadata } from 'next';
import { BlogView } from '../../components/pages/BlogView';
import { createPageMetadata } from '../../lib/seo';

export const metadata: Metadata = createPageMetadata({
  title: 'Blog & Insights',
  description:
    'Articles, field notes, LiDAR guides, and LinkedIn updates from Tecnoglance’s geospatial, AI, and software engineering teams.',
  path: '/blog',
  image: '/assets/generated/home-about.webp',
});

export default function BlogPage() {
  return <BlogView />;
}
