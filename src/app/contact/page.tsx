import type { Metadata } from 'next';
import { ContactView } from '../../components/pages/ContactView';
import { createPageMetadata } from '../../lib/seo';

export const metadata: Metadata = createPageMetadata({
  title: 'Contact Us',
  description:
    'Contact Tecnoglance Consulting Pvt. Ltd. in Infocity, Bhubaneswar for GIS, LiDAR, data annotation, survey, AI, and custom software projects.',
  path: '/contact',
  image: '/assets/generated/contact-hero.webp',
});

export default function ContactPage() {
  return <ContactView />;
}
