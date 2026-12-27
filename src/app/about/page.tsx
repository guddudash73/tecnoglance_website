import type { Metadata } from 'next';
import { AboutView } from '../../components/pages/AboutView';
import { createPageMetadata } from '../../lib/seo';

export const metadata: Metadata = createPageMetadata({
  title: 'About Us',
  description:
    'Founded in 2016 in Bhubaneswar, Odisha, Tecnoglance Consulting Pvt. Ltd. partners with organizations worldwide on GIS, LiDAR, AI data annotation, and custom software engineering.',
  path: '/about',
  image: '/assets/generated/workplace-odisha.webp',
});

export default function AboutPage() {
  return <AboutView />;
}
