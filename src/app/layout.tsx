import type { Metadata, Viewport } from 'next';
import { Inter, Geist_Mono, Dancing_Script, Playfair_Display } from 'next/font/google';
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

const dancingScript = Dancing_Script({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-celebration',
  display: 'swap',
});

const playfairDisplay = Playfair_Display({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-celebration-num',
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
#tc-page-loader{position:fixed;inset:0;z-index:95;display:flex;align-items:center;justify-content:center;background:#ffffff;opacity:0;visibility:hidden;pointer-events:none;transition:opacity .22s ease-out,visibility .22s ease-out}
html.dark #tc-page-loader{background:#111113}
#tc-page-loader.tc-sub-route{top:64px;z-index:45}
html.tc-booting #tc-page-loader,#tc-page-loader.tc-visible{opacity:1;visibility:visible;pointer-events:auto}
#tc-page-loader .tc-pl-inner{display:flex;flex-direction:column;align-items:center;gap:14px}
#tc-page-loader .tc-pl-row{display:flex;align-items:center;gap:10px}
#tc-page-loader .tc-pl-dot{width:8px;height:8px;border-radius:999px;background:#d78b51;animation:tc-pl-pulse 1.1s ease-in-out infinite}
#tc-page-loader .tc-pl-label{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;font-weight:500;letter-spacing:.2em;text-transform:uppercase;color:#475569}
html.dark #tc-page-loader .tc-pl-label{color:#cbd5e1}
#tc-page-loader .tc-pl-track{position:relative;width:168px;height:2px;overflow:hidden;background:#e2e8f0}
html.dark #tc-page-loader .tc-pl-track{background:rgba(255,255,255,.14)}
#tc-page-loader .tc-pl-bar{width:46%;height:100%;background:linear-gradient(90deg,#34637d 0%,#d78b51 100%);animation:tc-pl-slide .9s cubic-bezier(.4,0,.2,1) infinite}
@keyframes tc-pl-slide{0%{transform:translateX(-110%)}100%{transform:translateX(230%)}}
@keyframes tc-pl-pulse{0%,100%{opacity:1}50%{opacity:.4}}
`;

const themeInitScript = `
(function() {
  var d = document.documentElement;
  d.classList.add('tc-booting');
  setTimeout(function() { d.classList.remove('tc-booting'); }, 2600);
  try {
    var raw = localStorage.getItem('tc_a11y_prefs_v1');
    if (!raw) return;
    var p = JSON.parse(raw);
    if (p.dark) d.classList.add('dark');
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
  const isChristmasTheme = SITE_CONFIG.seasonalTheme === 'christmas';
  const isNewYearTheme = SITE_CONFIG.seasonalTheme === 'new_year';
  const seasonalClass = isChristmasTheme
    ? ' tc-theme-christmas'
    : isNewYearTheme
      ? ' tc-theme-new-year'
      : '';

  return (
    <html
      lang="en"
      className={`${inter.variable} ${geistMono.variable} ${dancingScript.variable} ${playfairDisplay.variable}${seasonalClass}`}
      suppressHydrationWarning
    >
      <head>
        <style dangerouslySetInnerHTML={{ __html: criticalStyles }} />
        <noscript>
          <style>{`#tc-page-loader{display:none!important}`}</style>
        </noscript>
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
