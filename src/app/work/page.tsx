import type { Metadata } from 'next';
import { WorkView } from '../../components/pages/WorkView';
import { createPageMetadata } from '../../lib/seo';

export const metadata: Metadata = createPageMetadata({
  title: 'Our Work & Delivered Projects',
  description:
    'Explore delivered projects across LiDAR processing, municipal GIS and LULC mapping, drone photogrammetry, ETS stockpile verification, and infrastructure inspections.',
  path: '/work',
});

export default function WorkPage() {
  return <WorkView />;
}
