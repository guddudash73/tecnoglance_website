import type { Metadata } from 'next';
import { AboutView } from '../../components/pages/AboutView';
import { createPageMetadata } from '../../lib/seo';

export const metadata: Metadata = createPageMetadata({
  title: 'About Us',
  description:
    'Founded in 2016, Tecnoglance Consulting Pvt. Ltd. partners with organizations worldwide on geospatial, LiDAR, survey, BIM, telecom engineering, and custom software.',
  path: '/about',
  image: '/assets/generated/workplace-odisha.webp',
});

export default function AboutPage() {
  return <AboutView />;
}
