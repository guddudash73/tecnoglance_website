import type { Metadata } from 'next';
import { ServicesView } from '../../components/pages/ServicesView';
import { createPageMetadata } from '../../lib/seo';

export const metadata: Metadata = createPageMetadata({
  title: 'Services',
  description:
    'Explore 11 specialized services across data annotation, LiDAR, surveying, GIS, BIM, CAD, telecommunications, AI product development, and custom software.',
  path: '/services',
  image: '/assets/generated/home-about.webp',
});

export default function ServicesPage() {
  return <ServicesView />;
}
