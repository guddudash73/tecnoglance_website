import type { Metadata } from 'next';
import { SITE_CONFIG } from '../data/siteConfig';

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
  image = SITE_CONFIG.ogDefaultImage,
  type = 'website',
  publishedTime,
}: PageMetadataOptions): Metadata {
  const canonicalUrl = path === '/' ? SITE_CONFIG.url : `${SITE_CONFIG.url}${path}`;
  const ogImage = image.startsWith('http') ? image : `${SITE_CONFIG.url}${encodeURI(image)}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${title} | ${SITE_CONFIG.name}`,
      description,
      url: canonicalUrl,
      siteName: SITE_CONFIG.name,
      locale: 'en_IN',
      type,
      ...(publishedTime ? { publishedTime } : {}),
      images: [
        {
          url: ogImage,
          alt: `${title} — ${SITE_CONFIG.name}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | ${SITE_CONFIG.name}`,
      description,
      images: [ogImage],
    },
  };
}

export function getOrganizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_CONFIG.legalName,
    alternateName: SITE_CONFIG.name,
    url: SITE_CONFIG.url,
    logo: `${SITE_CONFIG.url}/assets/logo-light.png`,
    email: SITE_CONFIG.email,
    telephone: SITE_CONFIG.phone,
    foundingDate: String(SITE_CONFIG.foundedYear),
    description: SITE_CONFIG.shortDescription,
    address: {
      '@type': 'PostalAddress',
      streetAddress: SITE_CONFIG.address.street,
      addressLocality: SITE_CONFIG.address.city,
      addressRegion: SITE_CONFIG.address.region,
      postalCode: SITE_CONFIG.address.postalCode,
      addressCountry: SITE_CONFIG.address.country,
    },
    sameAs: SITE_CONFIG.socialLinks.map((s) => s.href),
  };
}
