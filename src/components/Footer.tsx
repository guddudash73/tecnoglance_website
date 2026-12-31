'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import dynamic from 'next/dynamic';
import { getSiteConfig } from '../lib/cms';

const SITE_CONFIG = getSiteConfig();
import { Modal } from './ui/Modal';
import { useSmoothScroll } from './SmoothScrollProvider';
import { FooterWordmarkSnowFront } from './FooterWordmarkSnow';
import { FireworksCanvas } from './FireworksCanvas';

const IS_CHRISTMAS_THEME = SITE_CONFIG.seasonalTheme === 'christmas';
const IS_NEW_YEAR_THEME = SITE_CONFIG.seasonalTheme === 'new_year';

const TechText = dynamic(() => import('./TechText'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center font-display text-5xl font-semibold tracking-tight text-[#1D394B]/15 md:text-8xl">
      Tecnoglance
    </div>
  ),
});

const SOCIAL_ICONS: Record<'linkedin' | 'facebook' | 'instagram' | 'twitter', React.ReactNode> = {
  linkedin: (
    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  ),
  facebook: (
    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
      <path d="M12 2.04c-5.5 0-10 4.49-10 10.02 0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7a10 10 0 0 0 8.44-9.9c0-5.53-4.5-10.02-10-10.02z" />
    </svg>
  ),
  instagram: (
    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
      <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z" />
    </svg>
  ),
  twitter: (
    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  ),
};

const COMPANY_LINKS = [
  { label: 'About us', href: '/about' },
  { label: 'Our work', href: '/work' },
  { label: 'Products', href: '/#products' },
  { label: 'Blog', href: '/blog' },
  { label: 'Media', href: '/media' },
  { label: 'Careers', href: '/careers' },
  { label: 'Contact us', href: '/contact' },
];

const KEY_SERVICE_LINKS = [
  { label: 'Survey services', href: '/services/survey' },
  { label: 'LiDAR services', href: '/services/lidar-services' },
  { label: 'BIM services', href: '/services/bim' },
  { label: 'Telecommunications', href: '/services/telecommunications' },
  { label: 'Data annotation', href: '/services/data-annotation' },
  { label: 'Software development', href: '/services/software-development' },
  { label: 'AI automation & agentic systems', href: '/services/ai-product-development' },
];

export const Footer: React.FC = () => {
  const [legalModal, setLegalModal] = useState<'terms' | 'privacy' | null>(null);
  const pathname = usePathname() || '/';
  const { scrollToTop } = useSmoothScroll();

  const handleLogoClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (pathname === '/') {
      e.preventDefault();
      scrollToTop();
    }
  };

  return (
    <>
      <footer className="relative z-10 border-t border-[var(--tc-line-color)] bg-white text-[#1D394B]">
        <div data-rail="all" className="tc-band">
          <div className="grid grid-cols-1 divide-y divide-[var(--tc-line-color)] md:grid-cols-2 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            {/* Brand & Description */}
            <div className="px-5 py-10 md:px-7 md:py-12 lg:col-span-4 lg:px-9">
              <Link
                href="/"
                onClick={handleLogoClick}
                aria-label={`${SITE_CONFIG.name} home`}
                className="inline-flex items-center"
              >
                <img
                  src={SITE_CONFIG.logoLight || '/assets/logo-light.png'}
                  alt={SITE_CONFIG.name}
                  loading="lazy"
                  decoding="async"
                  className="logo-light h-8 w-auto object-contain"
                />
                <img
                  src={SITE_CONFIG.logoDark || '/assets/logo-dark.png'}
                  alt={SITE_CONFIG.name}
                  loading="lazy"
                  decoding="async"
                  className="logo-dark h-8 w-auto object-contain"
                />
              </Link>
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#526475]">
                {SITE_CONFIG.shortDescription}
              </p>
              <p className="mt-4 font-mono text-[11px] tracking-[0.06em] text-[#64748B]">
                {SITE_CONFIG.address.city}, {SITE_CONFIG.address.region} · CIN: {SITE_CONFIG.cin}
              </p>
              <div className="mt-5 flex items-center gap-2.5">
                {SITE_CONFIG.socialLinks.map((item) => (
                  <a
                    key={item.id}
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={item.label}
                    title={item.label}
                    className="inline-flex h-9 w-9 items-center justify-center border border-[#CBD5E1] bg-white text-[#1D394B] transition-colors hover:border-[#DB8D53] hover:text-[#DB8D53]"
                  >
                    {SOCIAL_ICONS[item.id]}
                  </a>
                ))}
              </div>
            </div>

            {/* Company */}
            <div className="px-5 py-10 md:px-7 md:py-12 lg:col-span-2 lg:px-8">
              <h3 className="text-sm font-bold text-[#1D394B]">Company</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#526475]">
                {COMPANY_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="transition-colors hover:text-[#DB8D53]">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Key services */}
            <div className="px-5 py-10 md:px-7 md:py-12 lg:col-span-3 lg:px-8">
              <h3 className="text-sm font-bold text-[#1D394B]">Key services</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#526475]">
                {KEY_SERVICE_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="transition-colors hover:text-[#DB8D53]">
                      {link.label}
                    </Link>
                  </li>
                ))}
                <li className="pt-1">
                  <Link
                    href="/#services"
                    className="font-mono text-xs font-semibold text-[#366684] transition-colors hover:text-[#DB8D53]"
                  >
                    All services →
                  </Link>
                </li>
              </ul>
            </div>

            {/* Contact */}
            <div className="px-5 py-10 md:px-7 md:py-12 lg:col-span-3 lg:px-8">
              <h3 className="text-sm font-bold text-[#1D394B]">Contact</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#526475]">
                <li>{SITE_CONFIG.address.street}</li>
                <li>
                  {SITE_CONFIG.address.city}, {SITE_CONFIG.address.region}{' '}
                  {SITE_CONFIG.address.postalCode}
                </li>
                <li>
                  <a href={SITE_CONFIG.phoneHref} className="transition-colors hover:text-[#DB8D53]">
                    {SITE_CONFIG.phone}
                  </a>
                </li>
                <li>
                  <a href={SITE_CONFIG.emailHref} className="transition-colors hover:text-[#DB8D53]">
                    {SITE_CONFIG.email}
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col items-start justify-between gap-4 border-t border-[var(--tc-line-color)] px-5 py-6 text-xs text-[#64748B] sm:flex-row sm:items-center md:px-7 lg:px-9">
            <p>© {SITE_CONFIG.legalName} All rights reserved.</p>
            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={() => setLegalModal('terms')}
                className="cursor-pointer transition-colors hover:text-[#1D394B]"
              >
                Terms of service
              </button>
              <button
                type="button"
                onClick={() => setLegalModal('privacy')}
                className="cursor-pointer transition-colors hover:text-[#1D394B]"
              >
                Privacy policy
              </button>
            </div>
          </div>
        </div>

        {/* Full-Width Interactive Footer Wordmark (uniform reduced height across all themes) */}
        <div className="footer-wordmark-shell relative w-full overflow-hidden border-t border-[var(--tc-line-color)] px-4 pb-0 pt-2 md:px-10">
          {IS_NEW_YEAR_THEME && (
            <FireworksCanvas
              variant="footer"
              className="pointer-events-none absolute inset-0 z-[1] h-full w-full"
            />
          )}
          <div
            className={`relative z-10 mx-auto h-[84px] max-w-[1088px] sm:h-[112px] md:h-[138px] lg:h-[156px] ${
              IS_CHRISTMAS_THEME ? 'pb-1 sm:pb-1.5 md:pb-2' : ''
            }`}
          >
            <TechText
              text={SITE_CONFIG.name}
              fontFamily="'Inter', system-ui, sans-serif"
              fontWeight={600}
              fontSize={220}
              letterSpacing={-0.05}
              align="center"
              color="currentColor"
              accentColor="#DB8D53"
              reveal="letter"
              dashLength={4}
              dashGap={2}
              strokeWidth={1.5}
              specks={15}
              intro="none"
              introDuration={2}
              clickKick
              draggable
              selection
              labels
              guides={false}
            />
          </div>
          {IS_CHRISTMAS_THEME && <FooterWordmarkSnowFront />}
        </div>
      </footer>

      <Modal
        open={legalModal !== null}
        onClose={() => setLegalModal(null)}
        ariaLabel={legalModal === 'terms' ? 'Terms of service' : 'Privacy policy'}
      >
        <p className="text-xs font-semibold text-[#DB8D53]">{SITE_CONFIG.legalName}</p>
        <h3 className="mt-2 font-display text-2xl font-bold">
          {legalModal === 'terms' ? 'Terms of service' : 'Privacy policy'}
        </h3>
        <p className="mt-4 text-sm leading-relaxed text-[#475569]">
          {legalModal === 'terms'
            ? `All geospatial, AI data annotation, engineering, and software services provided by ${SITE_CONFIG.legalName} (CIN: ${SITE_CONFIG.cin}) are governed by project-specific statements of work, confidentiality agreements, and quality assurance standards.`
            : `${SITE_CONFIG.legalName} respects client data security and privacy. Information submitted via contact or career forms is used solely for project communication or recruitment evaluation at our Bhubaneswar office (${SITE_CONFIG.address.street}).`}
        </p>
      </Modal>
    </>
  );
};
