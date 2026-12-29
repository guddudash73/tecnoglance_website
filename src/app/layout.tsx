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
#tc-initial-curtain{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:#ffffff;transition:opacity .22s ease-out}
html.dark #tc-initial-curtain{background:#111113}
#tc-initial-curtain.tc-hide{opacity:0;pointer-events:none}
#tc-initial-curtain .tc-ic-inner{display:flex;flex-direction:column;align-items:center;gap:14px}
#tc-initial-curtain .tc-ic-row{display:flex;align-items:center;gap:10px}
#tc-initial-curtain .tc-ic-dot{width:8px;height:8px;border-radius:999px;background:#d78b51;animation:tc-ic-pulse 1.1s ease-in-out infinite}
#tc-initial-curtain .tc-ic-label{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;font-weight:500;letter-spacing:.2em;text-transform:uppercase;color:#475569}
html.dark #tc-initial-curtain .tc-ic-label{color:#cbd5e1}
#tc-initial-curtain .tc-ic-track{position:relative;width:160px;height:2px;overflow:hidden;background:#e2e8f0}
html.dark #tc-initial-curtain .tc-ic-track{background:rgba(255,255,255,.14)}
#tc-initial-curtain .tc-ic-bar{width:50%;height:100%;background:linear-gradient(90deg,#34637d 0%,#d78b51 100%);animation:tc-ic-slide .95s cubic-bezier(.4,0,.2,1) infinite}
@keyframes tc-ic-slide{0%{transform:translateX(-110%)}100%{transform:translateX(210%)}}
@keyframes tc-ic-pulse{0%,100%{opacity:1}50%{opacity:.4}}
`;

const initialCurtainScript = `
(function(){
  var el = document.getElementById('tc-initial-curtain');
  if (!el) return;
  var done = false;
  function hide() {
    if (done) return;
    done = true;
    clearTimeout(cap);
    requestAnimationFrame(function(){
      el.classList.add('tc-hide');
      setTimeout(function(){ if (el.parentNode) el.parentNode.removeChild(el); }, 250);
    });
  }
  var cap = setTimeout(hide, 2200);
  function waitImages() {
    var main = document.querySelector('main');
    if (!main) { hide(); return; }
    var vh = window.innerHeight || 900;
    var imgs = Array.prototype.slice.call(main.querySelectorAll('img')).filter(function(img){
      if (img.getAttribute('aria-hidden') === 'true') return false;
      var s = img.getAttribute('src') || '';
      if (!s) return false;
      var r = img.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) return false;
      if (img.loading === 'eager' || img.getAttribute('fetchpriority') === 'high') return true;
      return r.top < vh * 1.15 && r.bottom > 0;
    });
    if (imgs.length === 0) { hide(); return; }
    var jobs = imgs.map(function(img){
      function dec(){ return typeof img.decode === 'function' ? img.decode().catch(function(){}) : Promise.resolve(); }
      if (img.complete) return img.naturalWidth > 0 ? dec() : Promise.resolve();
      return new Promise(function(res){
        img.addEventListener('load', function(){ dec().then(res, res); }, { once: true });
        img.addEventListener('error', res, { once: true });
      });
    });
    Promise.all(jobs).then(hide, hide);
  }
  if (document.readyState === 'complete') {
    waitImages();
  } else if (document.readyState === 'interactive') {
    requestAnimationFrame(waitImages);
  } else {
    document.addEventListener('DOMContentLoaded', function(){ requestAnimationFrame(waitImages); }, { once: true });
  }
})();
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
        <noscript>
          <style>{`#tc-initial-curtain{display:none!important}`}</style>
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
        <div id="tc-initial-curtain" aria-hidden="true">
          <div className="tc-ic-inner">
            <div className="tc-ic-row">
              <span className="tc-ic-dot" />
              <span className="tc-ic-label">Loading</span>
            </div>
            <div className="tc-ic-track">
              <div className="tc-ic-bar" />
            </div>
          </div>
        </div>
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
        <script dangerouslySetInnerHTML={{ __html: initialCurtainScript }} />
      </body>
    </html>
  );
}
