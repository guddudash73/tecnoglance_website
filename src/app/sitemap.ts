import type { MetadataRoute } from 'next';
import { SITE_CONFIG } from '../data/siteConfig';
import { SERVICES_DATA } from '../data/servicesData';
import { SHOWCASE_PRODUCTS } from '../data/productsData';
import { BLOG_POSTS } from '../data/blogData';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_CONFIG.url, lastModified: now, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${SITE_CONFIG.url}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_CONFIG.url}/services`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_CONFIG.url}/blog`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_CONFIG.url}/media`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_CONFIG.url}/careers`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${SITE_CONFIG.url}/contact`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
  ];

  const serviceRoutes: MetadataRoute.Sitemap = SERVICES_DATA.map((service) => ({
    url: `${SITE_CONFIG.url}/services/${service.slug}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.85,
  }));

  const productRoutes: MetadataRoute.Sitemap = SHOWCASE_PRODUCTS.map((product) => ({
    url: `${SITE_CONFIG.url}/products/${product.slug}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.85,
  }));

  const blogRoutes: MetadataRoute.Sitemap = BLOG_POSTS.map((post) => ({
    url: `${SITE_CONFIG.url}/blog/${post.slug}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  return [...staticRoutes, ...serviceRoutes, ...productRoutes, ...blogRoutes];
}
