import type { MetadataRoute } from 'next';
import { getBlogPosts, getProducts, getServices, getSiteConfig, getWorkProjects } from '../lib/cms';

export const dynamic = 'force-static';

function safeLastModified(value: string | number | Date | undefined, fallback: Date): Date {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value;
  }
  if (typeof value === 'number') {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? fallback : d;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed) {
      const d = new Date(trimmed);
      return Number.isNaN(d.getTime()) ? fallback : d;
    }
  }
  return fallback;
}

function isValidSlug(slug: unknown): slug is string {
  return typeof slug === 'string' && slug.trim() !== '' && !slug.includes('undefined');
}

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const siteConfig = getSiteConfig();
  const baseUrl = siteConfig.url.replace(/\/+$/, '');
  const services = getServices();
  const products = getProducts();
  const workProjects = getWorkProjects();
  const blogPosts = getBlogPosts();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: now, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${baseUrl}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/work`, lastModified: now, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${baseUrl}/blog`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/media`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${baseUrl}/careers`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${baseUrl}/contact`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
  ];

  const serviceRoutes: MetadataRoute.Sitemap = services
    .filter((service) => isValidSlug(service.slug))
    .map((service) => ({
      url: `${baseUrl}/services/${service.slug}`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.85,
    }));

  const productRoutes: MetadataRoute.Sitemap = products
    .filter((product) => isValidSlug(product.slug))
    .map((product) => ({
      url: `${baseUrl}/products/${product.slug}`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.85,
    }));

  const workRoutes: MetadataRoute.Sitemap = workProjects
    .filter((project) => isValidSlug(project.slug))
    .map((project) => ({
      url: `${baseUrl}/work/${project.slug}`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    }));

  const blogRoutes: MetadataRoute.Sitemap = blogPosts
    .filter((post) => isValidSlug(post.slug))
    .map((post) => ({
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: safeLastModified(post.date, now),
      changeFrequency: 'weekly',
      priority: 0.7,
    }));

  return [...staticRoutes, ...serviceRoutes, ...productRoutes, ...workRoutes, ...blogRoutes];
}
