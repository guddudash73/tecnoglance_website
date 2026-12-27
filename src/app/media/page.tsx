import type { Metadata } from 'next';
import { MediaView } from '../../components/pages/MediaView';
import { createPageMetadata } from '../../lib/seo';

export const metadata: Metadata = createPageMetadata({
  title: 'Media & Workplace',
  description:
    'A visual look inside Tecnoglance’s office, team culture, workplaces, and everyday moments in Bhubaneswar, Odisha.',
  path: '/media',
  image: '/assets/generated/workplace-odisha.webp',
});

export default function MediaPage() {
  return <MediaView />;
}
