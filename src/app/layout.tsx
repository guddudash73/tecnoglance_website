import type { Metadata, Viewport } from 'next';
import { Inter, Geist_Mono } from 'next/font/google';
import { SmoothScrollProvider } from '../components/SmoothScrollProvider';
import { PageTransitionShell } from '../components/AbstractPageTransition';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { SITE_CONFIG } from '../data/siteConfig';
import { getOrganizationJsonLd } from '../lib/seo';
import '../index.css';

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
  metadataBase: new URL(SITE_CONFIG.url),
  title: {
    default: `${SITE_CONFIG.name} — Geospatial, AI & Software Services`,
    template: `%s | ${SITE_CONFIG.name}`,
  },
  description: SITE_CONFIG.shortDescription,
  icons: {
    icon: '/favicon.svg',
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: SITE_CONFIG.url,
    siteName: SITE_CONFIG.name,
    title: `${SITE_CONFIG.name} — Geospatial, AI & Software Services`,
    description: SITE_CONFIG.shortDescription,
    images: [
      {
        url: `${SITE_CONFIG.url}${SITE_CONFIG.ogDefaultImage}`,
        alt: SITE_CONFIG.name,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_CONFIG.name} — Geospatial, AI & Software Services`,
    description: SITE_CONFIG.shortDescription,
    images: [`${SITE_CONFIG.url}${SITE_CONFIG.ogDefaultImage}`],
  },
  robots: {
    index: true,
    follow: true,
  },
};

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

  return (
    <html
      lang="en"
      className={`${inter.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
      </head>
      <body className="bg-[#F8FAFC] text-[#1D394B] antialiased selection:bg-[#DB8D53]/20 selection:text-[#366684]">
        <SmoothScrollProvider>
          {/* Subtle tactile paper grain overlay */}
          <svg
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
