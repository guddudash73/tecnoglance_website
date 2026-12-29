import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { WorkDetailView } from '../../../components/pages/WorkDetailView';
import { getWorkProjectBySlug, getWorkProjects } from '../../../lib/cms';
import {
  createPageMetadata,
  getBreadcrumbJsonLd,
  getProjectJsonLd,
  safeJsonLd,
} from '../../../lib/seo';

export function generateStaticParams() {
  return getWorkProjects().map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getWorkProjectBySlug(slug);
  if (!project) {
    return { title: 'Project Not Found' };
  }
  return createPageMetadata({
    title: project.title,
    description: project.summary,
    path: `/work/${project.slug}`,
    image: project.imageSrc,
  });
}

export default async function WorkDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const all = getWorkProjects();
  const project = all.find((item) => item.slug === slug);
  if (!project) notFound();
  const relatedProjects = all.filter((item) => item.slug !== project.slug).slice(0, 3);
  const projectJsonLd = getProjectJsonLd(project);
  const breadcrumbJsonLd = getBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Our Work', path: '/work' },
    { name: project.title, path: `/work/${project.slug}` },
  ]);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(projectJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }}
      />
      <WorkDetailView project={project} relatedProjects={relatedProjects} />
    </>
  );
}
