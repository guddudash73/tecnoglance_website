import rawSnapshot from '../data/generated/cms-snapshot.json';
import { SITE_CONFIG as DEFAULT_SITE_CONFIG, type SiteConfigData } from '../data/siteConfig';
import { SERVICES_DATA as DEFAULT_SERVICES, type ServiceDetail } from '../data/servicesData';
import { SHOWCASE_PRODUCTS as DEFAULT_PRODUCTS, type ProductDetail } from '../data/productsData';
import { BLOG_POSTS as DEFAULT_BLOG_POSTS, type BlogPost } from '../data/blogData';
import { MEDIA_ITEMS as DEFAULT_MEDIA_ITEMS, type MediaItem } from '../data/mediaData';
import { DEFAULT_HOME_DATA, type HomeData } from '../data/homeData';
import { DEFAULT_ABOUT_DATA, type AboutData } from '../data/aboutData';
import { DEFAULT_OPEN_ROLES, type CareerRole } from '../data/careersData';
import { DEFAULT_WORK_PROJECTS, type WorkProject } from '../data/workData';
import { encodePathOnce } from './utils';

export interface CmsSnapshot {
  schemaVersion: number;
  source: 'defaults' | 'cms';
  generatedAt: string | null;
  siteConfig?: Partial<SiteConfigData>;
  services?: ServiceDetail[];
  products?: ProductDetail[];
  workProjects?: WorkProject[];
  blogPosts?: BlogPost[];
  mediaItems?: MediaItem[];
  careers?: CareerRole[];
  home?: Partial<HomeData>;
  about?: Partial<AboutData>;
}

const snapshot = rawSnapshot as unknown as CmsSnapshot;
const isCmsActive = snapshot && snapshot.schemaVersion === 1 && snapshot.source === 'cms';

/**
 * Only permit safe URL schemes to prevent javascript:/data: XSS injection via CMS data.
 */
export function sanitizeHref(raw: string | undefined | null, fallback = '#'): string {
  const val = String(raw ?? '').trim();
  if (!val) return fallback;
  if (val.startsWith('/') && !val.startsWith('//')) return val;
  if (val.startsWith('#')) return val;
  try {
    const parsed = new URL(val);
    if (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:' ||
      parsed.protocol === 'mailto:' ||
      parsed.protocol === 'tel:'
    ) {
      return val;
    }
  } catch {
    return fallback;
  }
  return fallback;
}

/**
 * Resolve either absolute R2/CDN URLs or root-relative local asset paths safely.
 */
export function resolveAssetUrl(src: string | undefined | null, siteUrl?: string): string {
  const val = String(src ?? '').trim();
  if (!val) return '';
  if (val.startsWith('https://') || val.startsWith('http://')) {
    return sanitizeHref(val, '');
  }
  const safePath = val.startsWith('/') ? val : `/${val}`;
  const encoded = encodePathOnce(safePath);
  if (siteUrl) {
    return `${siteUrl.replace(/\/+$/, '')}${encoded}`;
  }
  return encoded;
}

function visibleSorted<T extends { isVisible?: boolean; sortOrder?: number }>(items: T[]): T[] {
  return items
    .filter((item) => item.isVisible !== false)
    .slice()
    .sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
}

/**
 * Extract and strictly validate a Google Maps embed URL from either a raw URL
 * or a pasted `<iframe src="...">` snippet. Falls back safely to an address-based embed.
 */
export function sanitizeGoogleMapsEmbedUrl(
  raw: string | undefined | null,
  fallbackUrl: string,
  fallbackAddress?: string
): string {
  const input = String(raw ?? '').trim();
  const buildFromAddress = () => {
    const q = encodeURIComponent(
      (fallbackAddress || 'Tecnoglance Consulting Pvt. Ltd., E-51, Infocity, Patia, Bhubaneswar, Odisha 751024').trim()
    );
    return `https://www.google.com/maps?q=${q}&z=16&output=embed`;
  };

  let candidate = input;
  if (candidate.toLowerCase().includes('<iframe')) {
    const match = candidate.match(/\bsrc\s*=\s*["']([^"']+)["']/i);
    candidate = match ? match[1].trim() : '';
  }

  if (!candidate) {
    return fallbackUrl || buildFromAddress();
  }

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return fallbackUrl || buildFromAddress();
    }
    const host = parsed.hostname.toLowerCase();
    const allowedHosts = new Set([
      'www.google.com',
      'google.com',
      'maps.google.com',
      'www.google.co.in',
      'google.co.in',
    ]);
    if (!allowedHosts.has(host)) {
      return fallbackUrl || buildFromAddress();
    }
    parsed.protocol = 'https:';
    if (parsed.pathname.startsWith('/maps/embed')) {
      return parsed.toString();
    }
    if (parsed.searchParams.has('q') || parsed.searchParams.has('ll') || parsed.searchParams.has('pb')) {
      if (!parsed.searchParams.has('output')) {
        parsed.searchParams.set('output', 'embed');
      }
      if (parsed.pathname === '/' || parsed.pathname === '') {
        parsed.pathname = '/maps';
      }
      return parsed.toString();
    }
    return fallbackUrl || buildFromAddress();
  } catch {
    return fallbackUrl || buildFromAddress();
  }
}

export function getSiteConfig(): SiteConfigData {
  const envTheme = process.env.NEXT_PUBLIC_SEASONAL_THEME;
  const isValidTheme = (v?: string): v is SiteConfigData['seasonalTheme'] & string =>
    v === 'default' || v === 'christmas' || v === 'new_year';
  const resolveTheme = (raw?: string): 'default' | 'christmas' | 'new_year' =>
    isValidTheme(envTheme) ? envTheme : isValidTheme(raw) ? raw : 'default';

  if (!isCmsActive || !snapshot.siteConfig) {
    return {
      ...DEFAULT_SITE_CONFIG,
      mapsEmbedUrl: sanitizeGoogleMapsEmbedUrl(
        DEFAULT_SITE_CONFIG.mapsEmbedUrl,
        DEFAULT_SITE_CONFIG.mapsEmbedUrl ?? '',
        DEFAULT_SITE_CONFIG.address.full
      ),
      seasonalTheme: resolveTheme(DEFAULT_SITE_CONFIG.seasonalTheme),
    };
  }
  const sc = snapshot.siteConfig;
  const resolvedAddress = {
    ...DEFAULT_SITE_CONFIG.address,
    ...(sc.address ?? {}),
  };
  const resolvedMapsUrl = sanitizeHref(sc.mapsUrl, DEFAULT_SITE_CONFIG.mapsUrl ?? '');
  const orgName = String(sc.legalName || DEFAULT_SITE_CONFIG.legalName || 'Tecnoglance Consulting Pvt. Ltd.').trim();
  const matchesDefaultCity =
    resolvedAddress.city.trim().toLowerCase() === DEFAULT_SITE_CONFIG.address.city.toLowerCase();
  const autoOfficeEmbed = matchesDefaultCity
    ? (DEFAULT_SITE_CONFIG.mapsEmbedUrl ?? '')
    : `https://www.google.com/maps?q=${encodeURIComponent(
        `${orgName}, ${resolvedAddress.full}`
      )}&z=16&output=embed`;
  return {
    ...DEFAULT_SITE_CONFIG,
    ...sc,
    seasonalTheme: resolveTheme(sc.seasonalTheme),
    url: sanitizeHref(sc.url, DEFAULT_SITE_CONFIG.url),
    phoneHref: sanitizeHref(sc.phoneHref, DEFAULT_SITE_CONFIG.phoneHref),
    landlineHref: sanitizeHref(sc.landlineHref, DEFAULT_SITE_CONFIG.landlineHref ?? ''),
    emailHref: sanitizeHref(sc.emailHref, DEFAULT_SITE_CONFIG.emailHref),
    mapsUrl: resolvedMapsUrl,
    mapsEmbedUrl: sanitizeGoogleMapsEmbedUrl(
      sc.mapsEmbedUrl,
      autoOfficeEmbed,
      `${orgName}, ${resolvedAddress.full}`
    ),
    officeMapImage: sc.officeMapImage
      ? resolveAssetUrl(sc.officeMapImage)
      : DEFAULT_SITE_CONFIG.officeMapImage,
    logoLight: sc.logoLight ? resolveAssetUrl(sc.logoLight) : DEFAULT_SITE_CONFIG.logoLight,
    logoDark: sc.logoDark ? resolveAssetUrl(sc.logoDark) : DEFAULT_SITE_CONFIG.logoDark,
    ogDefaultImage: sc.ogDefaultImage || DEFAULT_SITE_CONFIG.ogDefaultImage,
    address: resolvedAddress,
    socialLinks: Array.isArray(sc.socialLinks)
      ? sc.socialLinks.map((s) => ({
          ...s,
          href: sanitizeHref(s.href, '#'),
        }))
      : DEFAULT_SITE_CONFIG.socialLinks,
  };
}

export function getServices(): ServiceDetail[] {
  const list = isCmsActive && Array.isArray(snapshot.services) ? snapshot.services : DEFAULT_SERVICES;
  return visibleSorted(list).map((s) => ({
    ...s,
    imageSrc: resolveAssetUrl(s.imageSrc),
    capabilityImageSrc: s.capabilityImageSrc ? resolveAssetUrl(s.capabilityImageSrc) : undefined,
  }));
}

export function getServiceBySlugFromCms(slug: string): ServiceDetail | undefined {
  return getServices().find((s) => s.slug === slug);
}

export function getProducts(): ProductDetail[] {
  const list = isCmsActive && Array.isArray(snapshot.products) ? snapshot.products : DEFAULT_PRODUCTS;
  return visibleSorted(list).map((p) => ({
    ...p,
    heroImageSrc: resolveAssetUrl(p.heroImageSrc),
    imageSrc: resolveAssetUrl(p.imageSrc),
  }));
}

export function getWorkProjects(): WorkProject[] {
  const list =
    isCmsActive && Array.isArray(snapshot.workProjects)
      ? snapshot.workProjects
      : DEFAULT_WORK_PROJECTS;
  return visibleSorted(list).map((p) => ({
    ...p,
    imageSrc: resolveAssetUrl(p.imageSrc),
    deliverables: Array.isArray(p.deliverables) ? p.deliverables : [],
  }));
}

export function getWorkProjectBySlug(slug: string): WorkProject | undefined {
  return getWorkProjects().find((p) => p.slug === slug);
}

export function getBlogPosts(): BlogPost[] {
  const list = isCmsActive && Array.isArray(snapshot.blogPosts) ? snapshot.blogPosts : DEFAULT_BLOG_POSTS;
  return visibleSorted(list).map((p) => ({
    ...p,
    imageSrc: resolveAssetUrl(p.imageSrc),
    linkedinUrl: sanitizeHref(p.linkedinUrl, '#'),
  }));
}

export function getMediaItems(): MediaItem[] {
  const list = isCmsActive && Array.isArray(snapshot.mediaItems) ? snapshot.mediaItems : DEFAULT_MEDIA_ITEMS;
  return visibleSorted(list).map((m, idx) => ({
    ...m,
    id: m.id ?? idx + 1,
    src: resolveAssetUrl(m.src),
    orientation: m.orientation ?? inferMediaOrientation(m.id),
  }));
}

function inferMediaOrientation(id: number): 'landscape' | 'portrait' | 'panorama' {
  if (id === 7) return 'panorama';
  if (id === 4 || id === 5 || id === 8) return 'portrait';
  return 'landscape';
}

export function getCareerRoles(): CareerRole[] {
  const list = isCmsActive && Array.isArray(snapshot.careers) ? snapshot.careers : DEFAULT_OPEN_ROLES;
  return visibleSorted(list);
}

export function getHomeData(): HomeData {
  const h = isCmsActive && snapshot.home ? snapshot.home : {};
  return {
    heroHighlightWords:
      Array.isArray(h.heroHighlightWords) && h.heroHighlightWords.length > 0
        ? h.heroHighlightWords
        : DEFAULT_HOME_DATA.heroHighlightWords,
    marqueeHeading:
      typeof h.marqueeHeading === 'string' && h.marqueeHeading.trim()
        ? h.marqueeHeading.trim()
        : DEFAULT_HOME_DATA.marqueeHeading,
    servicesHeading:
      typeof h.servicesHeading === 'string' && h.servicesHeading.trim()
        ? h.servicesHeading.trim()
        : DEFAULT_HOME_DATA.servicesHeading,
    servicesSubheading:
      typeof h.servicesSubheading === 'string' && h.servicesSubheading.trim()
        ? h.servicesSubheading.trim()
        : DEFAULT_HOME_DATA.servicesSubheading,
    heroSlides: visibleSorted(
      Array.isArray(h.heroSlides) ? h.heroSlides : DEFAULT_HOME_DATA.heroSlides
    ).map((s) => ({ ...s, imageSrc: resolveAssetUrl(s.imageSrc) })),
    selectedProjects: visibleSorted(
      Array.isArray(h.selectedProjects) ? h.selectedProjects : DEFAULT_HOME_DATA.selectedProjects
    ).map((p) => ({
      ...p,
      imageSrc: resolveAssetUrl(p.imageSrc),
      to: sanitizeHref(p.to, '/blog'),
    })),
    clientLogos: visibleSorted(
      Array.isArray(h.clientLogos) ? h.clientLogos : DEFAULT_HOME_DATA.clientLogos
    ).map((c) => ({
      ...c,
      logoUrl: c.logoUrl ? resolveAssetUrl(c.logoUrl) : undefined,
    })),
    testimonials: visibleSorted(
      Array.isArray(h.testimonials) ? h.testimonials : DEFAULT_HOME_DATA.testimonials
    ),
    deliveryPillars: visibleSorted(
      Array.isArray(h.deliveryPillars) ? h.deliveryPillars : DEFAULT_HOME_DATA.deliveryPillars
    ),
    companyFacts:
      Array.isArray(h.companyFacts) ? h.companyFacts : DEFAULT_HOME_DATA.companyFacts,
    showGhostFibers:
      typeof h.showGhostFibers === 'boolean' ? h.showGhostFibers : DEFAULT_HOME_DATA.showGhostFibers,
    showTopography:
      typeof h.showTopography === 'boolean' ? h.showTopography : DEFAULT_HOME_DATA.showTopography,
    announcementBanner: {
      ...DEFAULT_HOME_DATA.announcementBanner,
      ...(h.announcementBanner ?? {}),
      linkHref: sanitizeHref(h.announcementBanner?.linkHref, '/contact'),
    },
  };
}

export function getAboutData(): AboutData {
  const a = isCmsActive && snapshot.about ? snapshot.about : {};
  const dq = a.directorQuote ?? DEFAULT_ABOUT_DATA.directorQuote;
  return {
    whoWeAreHeading:
      typeof a.whoWeAreHeading === 'string' && a.whoWeAreHeading.trim()
        ? a.whoWeAreHeading.trim()
        : DEFAULT_ABOUT_DATA.whoWeAreHeading,
    whoWeAreParagraphs:
      Array.isArray(a.whoWeAreParagraphs) && a.whoWeAreParagraphs.length > 0
        ? a.whoWeAreParagraphs
        : DEFAULT_ABOUT_DATA.whoWeAreParagraphs,
    missionHeading:
      typeof a.missionHeading === 'string' && a.missionHeading.trim()
        ? a.missionHeading.trim()
        : DEFAULT_ABOUT_DATA.missionHeading,
    missionSubheading:
      typeof a.missionSubheading === 'string' && a.missionSubheading.trim()
        ? a.missionSubheading.trim()
        : DEFAULT_ABOUT_DATA.missionSubheading,
    missionParagraphs:
      Array.isArray(a.missionParagraphs) && a.missionParagraphs.length > 0
        ? a.missionParagraphs
        : DEFAULT_ABOUT_DATA.missionParagraphs,
    missionStats:
      Array.isArray(a.missionStats) && a.missionStats.length > 0
        ? a.missionStats
        : DEFAULT_ABOUT_DATA.missionStats,
    companyFacts:
      Array.isArray(a.companyFacts) ? a.companyFacts : DEFAULT_ABOUT_DATA.companyFacts,
    principles: visibleSorted(
      Array.isArray(a.principles) ? a.principles : DEFAULT_ABOUT_DATA.principles
    ).map((p) => ({ ...p, imageSrc: resolveAssetUrl(p.imageSrc) })),
    projectSteps: visibleSorted(
      Array.isArray(a.projectSteps) ? a.projectSteps : DEFAULT_ABOUT_DATA.projectSteps
    ),
    registrations:
      Array.isArray(a.registrations) ? a.registrations : DEFAULT_ABOUT_DATA.registrations,
    directorQuote: {
      ...DEFAULT_ABOUT_DATA.directorQuote,
      ...dq,
      portraitSrc: resolveAssetUrl(dq.portraitSrc),
    },
    reachNodes: visibleSorted(
      Array.isArray(a.reachNodes) ? a.reachNodes : DEFAULT_ABOUT_DATA.reachNodes
    ),
  };
}

export function getCmsMeta() {
  return {
    source: isCmsActive ? 'cms' : 'defaults',
    generatedAt: snapshot.generatedAt ?? null,
    schemaVersion: snapshot.schemaVersion ?? 1,
  };
}
