import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ServiceDetailView } from '../../../components/pages/ServiceDetailView';
import { SERVICES_DATA, getServiceBySlug } from '../../../data/servicesData';
import { createPageMetadata } from '../../../lib/seo';

export function generateStaticParams() {
  return SERVICES_DATA.map((service) => ({
    slug: service.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = getServiceBySlug(slug);
  if (!service) {
    return { title: 'Service Not Found' };
  }
  return createPageMetadata({
    title: service.title,
    description: service.subtitle,
    path: `/services/${service.slug}`,
    image: service.imageSrc,
  });
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = getServiceBySlug(slug);
  if (!service) notFound();
  return <ServiceDetailView service={service} />;
}
