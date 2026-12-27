import type { Metadata } from 'next';
import { CareersView } from '../../components/pages/CareersView';
import { createPageMetadata } from '../../lib/seo';

export const metadata: Metadata = createPageMetadata({
  title: 'Careers',
  description:
    'Join Tecnoglance Consulting Pvt. Ltd. in Bhubaneswar, Odisha. Explore open engineering, LiDAR, GIS, and software roles and submit your CV.',
  path: '/careers',
  image: '/assets/generated/careers-odisha.webp',
});

export default function CareersPage() {
  return <CareersView />;
}
