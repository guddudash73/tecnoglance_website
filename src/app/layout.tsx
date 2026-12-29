import type { Metadata, Viewport } from 'next';
import { Inter, Geist_Mono } from 'next/font/google';
import { SmoothScrollProvider } from '../components/SmoothScrollProvider';
import { PageTransitionShell } from '../components/AbstractPageTransition';
import { PageReadyLoader } from '../components/PageReadyLoader';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { getSiteConfig, resolveAssetUrl } from '../lib/cms';
import { getOrganizationJsonLd, getWebSiteJsonLd, safeJsonLd } from '../lib/seo';
import '../index.css';

const SITE_CONFIG = getSiteConfig();
const SITE_BASE_URL = SITE_CONFIG.url.replace(/\/+$/, '');
const DEFAULT_OG_IMAGE_URL = resolveAssetUrl(SITE_CONFIG.ogDefaultImage, SITE_BASE_URL);

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

const geistMono = Geist_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-geist-mono',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#111113' },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_BASE_URL),
  title: {
    default: `${SITE_CONFIG.name} — Geospatial, AI & Software Services`,
    template: `%s | ${SITE_CONFIG.name}`,
  },
  description: SITE_CONFIG.shortDescription,
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-32x32.png', type: 'image/png', sizes: '32x32' },
      { url: '/favicon-16x16.png', type: 'image/png', sizes: '16x16' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  manifest: '/site.webmanifest',
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: SITE_BASE_URL,
    siteName: SITE_CONFIG.name,
    title: `${SITE_CONFIG.name} — Geospatial, AI & Software Services`,
    description: SITE_CONFIG.shortDescription,
    images: [
      {
        url: DEFAULT_OG_IMAGE_URL,
        alt: SITE_CONFIG.name,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_CONFIG.name} — Geospatial, AI & Software Services`,
    description: SITE_CONFIG.shortDescription,
    images: [DEFAULT_OG_IMAGE_URL],
  },
  robots: {
    index: true,
    follow: true,
  },
};

const criticalStyles = `
html,body{margin:0;background:#ffffff;color:#1d394b}
html.dark,html.dark body{background:#111113;color:#f4f4f5}
header{position:fixed;top:0;left:0;right:0;z-index:50}
header .logo-light,header .logo-dark{height:28px;width:auto;max-width:200px;object-fit:contain}
header .logo-dark{display:none}
html.dark header .logo-light{display:none}
html.dark header .logo-dark{display:block}
#tc-grain-overlay{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:90;opacity:.026}
`;

const themeInitScript = `
(function() {
  try {
    var raw = localStorage.getItem('tc_a11y_prefs_v1');
    if (!raw) return;
    var p = JSON.parse(raw);
    if (p.dark) document.documentElement.classList.add('dark');
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const orgJsonLd = getOrganizationJsonLd();
  const webSiteJsonLd = getWebSiteJsonLd();

  return (
    <html
      lang="en"
      className={`${inter.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <style dangerouslySetInnerHTML={{ __html: criticalStyles }} />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: safeJsonLd(orgJsonLd),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: safeJsonLd(webSiteJsonLd),
          }}
        />
      </head>
      <body className="bg-[#F8FAFC] text-[#1D394B] antialiased selection:bg-[#DB8D53]/20 selection:text-[#366684]">
        <SmoothScrollProvider>
          {/* Subtle tactile paper grain overlay */}
          <svg
            id="tc-grain-overlay"
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[90] h-full w-full opacity-[0.026] mix-blend-multiply"
          >
            <filter id="tc-paper-grain">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.8"
                numOctaves="3"
                stitchTiles="stitch"
              />
            </filter>
            <rect width="100%" height="100%" filter="url(#tc-paper-grain)" />
          </svg>

          <div className="flex min-h-screen flex-col">
            <Navbar />
            <PageReadyLoader />
            <main className="flex-1">
              <PageTransitionShell>{children}</PageTransitionShell>
            </main>
            <Footer />
          </div>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
