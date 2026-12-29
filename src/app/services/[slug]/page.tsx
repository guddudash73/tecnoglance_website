import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ServiceDetailView } from '../../../components/pages/ServiceDetailView';
import { getServiceBySlugFromCms, getServices } from '../../../lib/cms';
import {
  createPageMetadata,
  getBreadcrumbJsonLd,
  getServiceJsonLd,
  safeJsonLd,
} from '../../../lib/seo';

export function generateStaticParams() {
  return getServices().map((service) => ({
    slug: service.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = getServiceBySlugFromCms(slug);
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
  const service = getServiceBySlugFromCms(slug);
  if (!service) notFound();
  const serviceJsonLd = getServiceJsonLd(service);
  const breadcrumbJsonLd = getBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: service.title, path: `/services/${service.slug}` },
  ]);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(serviceJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }}
      />
      <ServiceDetailView service={service} />
    </>
  );
}
