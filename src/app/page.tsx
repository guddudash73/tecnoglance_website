import type { Metadata } from 'next';
import { HomeView } from '../components/pages/HomeView';
import { createPageMetadata } from '../lib/seo';

export const metadata: Metadata = createPageMetadata({
  title: 'Geospatial, LiDAR, Survey, BIM, Telecom & Software Services',
  description:
    'Global ISO-certified provider of GIS, LiDAR processing, drone & DGPS survey, BIM, OSP telecom engineering, data annotation, AI automation, and custom software development.',
  path: '/',
});

export default function HomePage() {
  return <HomeView />;
}
