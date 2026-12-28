import type { Metadata } from 'next';
import { getSiteConfig, resolveAssetUrl } from './cms';

interface PageMetadataOptions {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: 'website' | 'article';
  publishedTime?: string;
}

export function createPageMetadata({
  title,
  description,
  path,
  image,
  type = 'website',
  publishedTime,
}: PageMetadataOptions): Metadata {
  const siteConfig = getSiteConfig();
  const baseUrl = siteConfig.url.replace(/\/+$/, '');
  const canonicalUrl = path === '/' ? baseUrl : `${baseUrl}${path}`;
  const ogImage = resolveAssetUrl(image || siteConfig.ogDefaultImage, baseUrl);

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${title} | ${siteConfig.name}`,
      description,
      url: canonicalUrl,
      siteName: siteConfig.name,
      locale: 'en_IN',
      type,
      ...(publishedTime ? { publishedTime } : {}),
      images: [
        {
          url: ogImage,
          alt: `${title} — ${siteConfig.name}`,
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

export function getOrganizationJsonLd() {
  const siteConfig = getSiteConfig();
  const baseUrl = siteConfig.url.replace(/\/+$/, '');
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: siteConfig.legalName,
    alternateName: siteConfig.name,
    url: baseUrl,
    logo: resolveAssetUrl(siteConfig.logoLight || '/assets/logo-light.png', baseUrl),
    email: siteConfig.email,
    telephone: siteConfig.phone,
    foundingDate: String(siteConfig.foundedYear),
    description: siteConfig.shortDescription,
    address: {
      '@type': 'PostalAddress',
      streetAddress: siteConfig.address.street,
      addressLocality: siteConfig.address.city,
      addressRegion: siteConfig.address.region,
      postalCode: siteConfig.address.postalCode,
      addressCountry: siteConfig.address.country,
    },
    sameAs: siteConfig.socialLinks.map((s) => s.href),
  };
}
