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
    { color: '#111113' },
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
#tc-page-loader{position:fixed;inset:0;z-index:95;display:flex;align-items:center;justify-content:center;background:#ffffff;opacity:0;visibility:hidden;pointer-events:none;transition:opacity .24s ease-out,visibility .24s ease-out}
html.dark #tc-page-loader{background:#111113}
#tc-page-loader.tc-sub-route{top:64px;z-index:45}
html.tc-booting #tc-page-loader,#tc-page-loader.tc-visible{opacity:1;visibility:visible;pointer-events:auto}
#tc-page-loader .tc-pl-inner{display:flex;flex-direction:column;align-items:center;gap:16px}
#tc-page-loader .tc-pl-mark{position:relative;width:clamp(54px,12vw,72px);aspect-ratio:170/215;overflow:visible}
#tc-page-loader .tc-pl-svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;will-change:transform,opacity}
#tc-page-loader .tc-pl-shard-top{animation:tc-pl-from-tl .54s cubic-bezier(.22,1,.36,1) both}
#tc-page-loader .tc-pl-shard-bot{animation:tc-pl-from-br .54s cubic-bezier(.22,1,.36,1) both}
#tc-page-loader .tc-pl-shine-layer{opacity:0;animation:tc-pl-shine-reveal .22s ease-out .52s forwards}
#tc-page-loader .tc-pl-shine-sweep{animation:tc-pl-sweep 1.35s cubic-bezier(.45,.05,.55,.95) .52s infinite}
#tc-page-loader .tc-pl-label{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:clamp(10px,2.4vw,11px);font-weight:600;letter-spacing:.26em;padding-left:.26em;text-transform:uppercase;color:#475569;animation:tc-pl-pulse 1.3s ease-in-out infinite}
html.dark #tc-page-loader .tc-pl-label{color:#cbd5e1}
@keyframes tc-pl-from-tl{0%{opacity:0;transform:translate3d(-34px,-28px,0) scale(.86)}65%{opacity:1}100%{opacity:1;transform:translate3d(0,0,0) scale(1)}}
@keyframes tc-pl-from-br{0%{opacity:0;transform:translate3d(34px,28px,0) scale(.86)}65%{opacity:1}100%{opacity:1;transform:translate3d(0,0,0) scale(1)}}
@keyframes tc-pl-shine-reveal{0%{opacity:0}100%{opacity:1}}
@keyframes tc-pl-sweep{0%{transform:translate3d(-240px,-40px,0)}100%{transform:translate3d(260px,40px,0)}}
@keyframes tc-pl-pulse{0%,100%{opacity:1}50%{opacity:.45}}
@media (prefers-reduced-motion:reduce){
  #tc-page-loader .tc-pl-shard-top,#tc-page-loader .tc-pl-shard-bot{animation:none;opacity:1;transform:none}
  #tc-page-loader .tc-pl-shine-layer{opacity:0;animation:none}
  #tc-page-loader .tc-pl-shine-sweep,#tc-page-loader .tc-pl-label{animation:none}
}
`;

const themeInitScript = `
(function() {
  var d = document.documentElement;
  d.classList.add('tc-booting');
  setTimeout(function() { d.classList.remove('tc-booting'); }, 2600);
  var useDark = true;
  var hasExplicit = false;
  try {
    var raw = localStorage.getItem('tc_a11y_prefs_v1');
    if (raw) {
      var p = JSON.parse(raw);
      if (p && typeof p.dark === 'boolean') {
        useDark = p.dark;
        hasExplicit = true;
      }
    }
  } catch (e) {}
  if (!hasExplicit) {
    try {
      if (typeof window.matchMedia === 'function') {
        var mDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        var mLight = window.matchMedia('(prefers-color-scheme: light)').matches;
        useDark = mDark ? true : mLight ? false : true;
      }
    } catch (e2) {
      useDark = true;
    }
  }
  if (useDark) d.classList.add('dark');
  else d.classList.remove('dark');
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
