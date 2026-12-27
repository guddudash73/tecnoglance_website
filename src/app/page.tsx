import type { Metadata } from 'next';
import { HomeView } from '../components/pages/HomeView';
import { createPageMetadata } from '../lib/seo';

export const metadata: Metadata = createPageMetadata({
  title: 'Geospatial, AI & Software Services',
  description:
    'Tecnoglance delivers end-to-end data annotation, LiDAR processing, GIS automation, survey, BIM, CAD, telecommunications, AI, and custom software services from Bhubaneswar, India.',
  path: '/',
});

export default function HomePage() {
  return <HomeView />;
}
