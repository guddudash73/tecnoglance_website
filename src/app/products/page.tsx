import type { Metadata } from 'next';
import { HomeView } from '../../components/pages/HomeView';
import { createPageMetadata } from '../../lib/seo';

export const metadata: Metadata = createPageMetadata({
  title: 'Products & Platforms',
  description:
    'Explore Tecnoglance software platforms for geospatial AI, GIS automation, healthcare operations, and commerce.',
  path: '/products',
});

export default function ProductsIndexPage() {
  return <HomeView />;
}
