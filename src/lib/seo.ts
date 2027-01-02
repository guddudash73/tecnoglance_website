import type { Metadata } from 'next';
import { getServices, getSiteConfig, resolveAssetUrl } from './cms';
import type { ServiceDetail } from '../data/servicesData';
import type { ProductDetail } from '../data/productsData';
import type { BlogPost } from '../data/blogData';
import type { WorkProject } from '../data/workData';

interface PageMetadataOptions {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: 'website' | 'article';
  publishedTime?: string;
  keywords?: string[];
}

export function createPageMetadata({
  title,
  description,
  path,
  image,
  type = 'website',
  publishedTime,
  keywords,
}: PageMetadataOptions): Metadata {
  const siteConfig = getSiteConfig();
  const baseUrl = siteConfig.url.replace(/\/+$/, '');
  const canonicalUrl = path === '/' ? baseUrl : `${baseUrl}${path}`;
  const ogImage = resolveAssetUrl(image || siteConfig.ogDefaultImage, baseUrl);

  return {
    title,
    description,
    ...(keywords && keywords.length > 0 ? { keywords } : {}),
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${title} | ${siteConfig.name}`,
      description,
      url: canonicalUrl,
      siteName: siteConfig.name,
      locale: 'en_US',
      type,
      ...(publishedTime ? { publishedTime } : {}),
      images: [
        {
          url: ogImage,
          alt: `${title} - ${siteConfig.name}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | ${siteConfig.name}`,
      description,
      images: [ogImage],
    },
  };
}

export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function getOrganizationJsonLd() {
  const siteConfig = getSiteConfig();
  const baseUrl = siteConfig.url.replace(/\/+$/, '');
  const services = getServices();

  return {
    '@context': 'https://schema.org',
    '@type': ['Organization', 'ProfessionalService'],
    '@id': `${baseUrl}/#organization`,
    name: siteConfig.legalName,
    alternateName: siteConfig.name,
    url: baseUrl,
    logo: resolveAssetUrl(siteConfig.logoLight || '/assets/logo-light.png', baseUrl),
    image: resolveAssetUrl(siteConfig.ogDefaultImage, baseUrl),
    email: siteConfig.email,
    telephone: siteConfig.phone,
    foundingDate: String(siteConfig.foundedYear),
    description: siteConfig.shortDescription,
    areaServed: [
      { '@type': 'Place', name: 'Worldwide' },
      { '@type': 'Country', name: 'India' },
      { '@type': 'Country', name: 'United States' },
      { '@type': 'Country', name: 'United Kingdom' },
      { '@type': 'Country', name: 'Australia' },
      { '@type': 'Country', name: 'United Arab Emirates' },
      { '@type': 'Country', name: 'Japan' },
      { '@type': 'Country', name: 'Romania' },
    ],
    address: {
      '@type': 'PostalAddress',
      streetAddress: siteConfig.address.street,
      addressLocality: siteConfig.address.city,
      addressRegion: siteConfig.address.region,
      postalCode: siteConfig.address.postalCode,
      addressCountry: siteConfig.address.country,
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 20.3386473,
      longitude: 85.8042232,
    },
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      opens: '09:30',
      closes: '18:30',
    },
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: siteConfig.phone,
      email: siteConfig.email,
      contactType: 'sales',
      areaServed: 'Worldwide',
      availableLanguage: ['English'],
    },
    sameAs: siteConfig.socialLinks.map((s) => s.href),
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: `${siteConfig.name} Services`,
      itemListElement: services.map((service) => ({
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: service.title,
          description: service.subtitle,
          url: `${baseUrl}/services/${service.slug}`,
        },
      })),
    },
  };
}

export function getWebSiteJsonLd() {
  const siteConfig = getSiteConfig();
  const baseUrl = siteConfig.url.replace(/\/+$/, '');
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${baseUrl}/#website`,
    name: siteConfig.name,
    alternateName: siteConfig.legalName,
    url: baseUrl,
    publisher: { '@id': `${baseUrl}/#organization` },
  };
}

export function getBreadcrumbJsonLd(items: { name: string; path: string }[]) {
  const baseUrl = getSiteConfig().url.replace(/\/+$/, '');
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.path === '/' ? baseUrl : `${baseUrl}${item.path}`,
    })),
  };
}

export function getServiceJsonLd(service: ServiceDetail) {
  const siteConfig = getSiteConfig();
  const baseUrl = siteConfig.url.replace(/\/+$/, '');
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.title,
    serviceType: service.title,
    description: service.subtitle,
    url: `${baseUrl}/services/${service.slug}`,
    image: resolveAssetUrl(service.imageSrc, baseUrl),
    provider: { '@id': `${baseUrl}/#organization` },
    areaServed: 'Worldwide',
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: service.capabilitiesHeading,
      itemListElement: service.capabilities.map((cap) => ({
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: cap.title,
          description: cap.description,
        },
      })),
    },
  };
}

export function getSoftwareAppJsonLd(product: ProductDetail) {
  const siteConfig = getSiteConfig();
  const baseUrl = siteConfig.url.replace(/\/+$/, '');
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: product.name,
    applicationCategory: product.category || 'BusinessApplication',
    operatingSystem: 'Web',
    description: product.summary,
    url: `${baseUrl}/products/${product.slug}`,
    image: resolveAssetUrl(product.heroImageSrc, baseUrl),
    publisher: { '@id': `${baseUrl}/#organization` },
    areaServed: 'Worldwide',
  };
}

export function getProjectJsonLd(project: WorkProject) {
  const siteConfig = getSiteConfig();
  const baseUrl = siteConfig.url.replace(/\/+$/, '');
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.title,
    description: project.summary,
    url: `${baseUrl}/work/${project.slug}`,
    image: resolveAssetUrl(project.imageSrc, baseUrl),
    genre: project.category,
    creator: { '@id': `${baseUrl}/#organization` },
    publisher: { '@id': `${baseUrl}/#organization` },
  };
}

export function getArticleJsonLd(post: BlogPost) {
  const siteConfig = getSiteConfig();
  const baseUrl = siteConfig.url.replace(/\/+$/, '');
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt,
    image: resolveAssetUrl(post.imageSrc, baseUrl),
    url: `${baseUrl}/blog/${post.slug}`,
    articleSection: post.category,
    author: {
      '@type': 'Organization',
      name: post.author || siteConfig.legalName,
    },
    publisher: { '@id': `${baseUrl}/#organization` },
  };
}
