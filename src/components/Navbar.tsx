'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { NavCircleRipple, NavbarSatellite } from './NavbarSatellite';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Building2,
  Camera,
  ChevronDown,
  Code2,
  Compass,
  Cpu,
  Database,
  Globe2,
  Layers,
  Map,
  Moon,
  PenTool,
  Radio,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Sun,
} from 'lucide-react';
import { getProducts, getServices, getSiteConfig } from '../lib/cms';
import { safeImageSrc, throttleRaf } from '../lib/utils';

const SERVICES_DATA = getServices();
const SHOWCASE_PRODUCTS = getProducts();
const CMS_SITE_CONFIG = getSiteConfig();
const LOGO_LIGHT_SRC = safeImageSrc(CMS_SITE_CONFIG.logoLight || '') || '/assets/logo-light.png';
const LOGO_DARK_SRC = safeImageSrc(CMS_SITE_CONFIG.logoDark || '') || '/assets/logo-dark.png';
import {
  A11Y_SYNC_EVENT,
  hasExplicitThemePreference,
  loadA11yState,
  resolveSystemPrefersDark,
  toggleThemeMode,
} from '../lib/a11y';
import { useSmoothScroll } from './SmoothScrollProvider';
import { SITE_CONFIG } from '../data/siteConfig';

type DropdownMenuKey = 'about' | 'services' | 'products' | null;

const SERVICE_ICONS: Record<string, React.FC<{ className?: string }>> = {
  'data-annotation': Database,
  'lidar-services': ScanLine,
  'ai-product-development': Sparkles,
  telecommunications: Radio,
  'mapping-and-navigation': Map,
  'land-information': Layers,
  'gis-software-and-automation': Globe2,
  'cad-design-and-drafting': PenTool,
  'software-development': Code2,
  survey: Compass,
  bim: Building2,
};

const PRODUCT_ICONS: Record<string, React.FC<{ className?: string }>> = {
  agrosense: Sparkles,
  glancegis: Globe2,
  medcare: ShieldCheck,
  'commerce-gst': Cpu,
};

const ABOUT_MENU_LINKS = [
  {
    title: 'About Us',
    subtitle: 'Our story, leadership and global reach.',
    to: '/about',
    icon: Building2,
  },
  {
    title: 'Our Work',
    subtitle: 'Delivered projects across LiDAR, GIS, survey and inspection.',
    to: '/work',
    icon: Briefcase,
  },
  {
    title: 'Blog',
    subtitle: 'Field insights, LiDAR guides and LinkedIn updates.',
    to: '/blog',
    icon: BookOpen,
  },
  {
    title: 'Media',
    subtitle: 'Office photography, team culture and milestones.',
    to: '/media',
    icon: Camera,
  },
];

export const Navbar: React.FC = () => {
  const pathname = usePathname() || '/';
  const { scrollToTop } = useSmoothScroll();
  const [menuState, setMenuState] = useState<{ path: string; value: DropdownMenuKey }>({
    path: pathname,
    value: null,
  });
  const [mobileState, setMobileState] = useState<{ path: string; open: boolean }>({
    path: pathname,
    open: false,
  });
  const [mobileSectionState, setMobileSectionState] = useState<{
    path: string;
    value: DropdownMenuKey;
  }>({
    path: pathname,
    value: null,
  });
  const [isDark, setIsDark] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [themePulseCount, setThemePulseCount] = useState(0);
  const [mobilePulseCount, setMobilePulseCount] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const openMenu: DropdownMenuKey = menuState.path === pathname ? menuState.value : null;
  const mobileOpen: boolean = mobileState.path === pathname ? mobileState.open : false;
  const mobileSection: DropdownMenuKey =
    mobileSectionState.path === pathname ? mobileSectionState.value : null;

  const toggleMobileSection = (key: Exclude<DropdownMenuKey, null>) => {
    setMobileSectionState((prev) => {
      const current = prev.path === pathname ? prev.value : null;
      return { path: pathname, value: current === key ? null : key };
    });
  };

  const setOpenMenu = (
    next: DropdownMenuKey | ((prev: DropdownMenuKey) => DropdownMenuKey)
  ) => {
    setMenuState((prev) => {
      const current = prev.path === pathname ? prev.value : null;
      const value = typeof next === 'function' ? next(current) : next;
      return { path: pathname, value };
    });
  };

  const setMobileOpen = (next: boolean | ((prev: boolean) => boolean)) => {
    setMobileState((prev) => {
      const current = prev.path === pathname ? prev.open : false;
      const open = typeof next === 'function' ? next(current) : next;
      return { path: pathname, open };
    });
  };

  useEffect(() => {
    const syncResolvedTheme = () => {
      const resolved = loadA11yState().dark;
      document.documentElement.classList.toggle('dark', resolved);
      setIsDark(resolved);
    };
    syncResolvedTheme();

    const onSystemSchemeChange = () => {
      if (!hasExplicitThemePreference()) {
        const nextDark = resolveSystemPrefersDark();
        document.documentElement.classList.toggle('dark', nextDark);
        setIsDark(nextDark);
      }
    };
    const darkMq = window.matchMedia?.('(prefers-color-scheme: dark)');
    const lightMq = window.matchMedia?.('(prefers-color-scheme: light)');
    darkMq?.addEventListener?.('change', onSystemSchemeChange);
    lightMq?.addEventListener?.('change', onSystemSchemeChange);

    const onA11ySync = (ev: Event) => {
      const detail = (ev as CustomEvent<{ dark?: boolean }>).detail;
      if (detail && typeof detail.dark === 'boolean') {
        setIsDark(detail.dark);
      } else {
        syncResolvedTheme();
      }
    };
    window.addEventListener(A11Y_SYNC_EVENT, onA11ySync);

    const onScroll = throttleRaf(() => {
      const y = window.scrollY;
      setIsScrolled((prev) => (prev ? y > 20 : y > 48));
    });
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      onScroll.cancel();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener(A11Y_SYNC_EVENT, onA11ySync);
      darkMq?.removeEventListener?.('change', onSystemSchemeChange);
      lightMq?.removeEventListener?.('change', onSystemSchemeChange);
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setMenuState((prev) => (prev.value === null ? prev : { path: prev.path, value: null }));
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuState((prev) => (prev.value === null ? prev : { path: prev.path, value: null }));
        setMobileState((prev) => (!prev.open ? prev : { path: prev.path, open: false }));
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    const onSync = (e: Event) => {
      const detail = (e as CustomEvent<{ dark: boolean }>).detail;
      if (detail) setIsDark(detail.dark);
    };
    window.addEventListener(A11Y_SYNC_EVENT, onSync);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener(A11Y_SYNC_EVENT, onSync);
    };
  }, []);

  const navLinks: {
    label: string;
    to?: string;
    dropdownKey?: Exclude<DropdownMenuKey, null>;
  }[] = [
      { label: 'Home', to: '/' },
      { label: 'About', to: '/about', dropdownKey: 'about' },
      { label: 'Services', dropdownKey: 'services' },
      { label: 'Products', dropdownKey: 'products' },
      { label: 'Careers', to: '/careers' },
    ];

  const isActive = (item: { to?: string; dropdownKey?: Exclude<DropdownMenuKey, null> }) => {
    if (item.dropdownKey === 'services') return pathname.startsWith('/services');
    if (item.dropdownKey === 'products') return pathname.startsWith('/products');
    if (item.to === '/') return pathname === '/';
    if (item.to === '/about') {
      return (
        pathname.startsWith('/about') ||
        pathname.startsWith('/work') ||
        pathname.startsWith('/blog') ||
        pathname.startsWith('/media')
      );
    }
    return item.to ? pathname.startsWith(item.to) : false;
  };

  const handleHomeClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    setOpenMenu(null);
    setMobileOpen(false);
    if (pathname === '/') {
      e.preventDefault();
      scrollToTop();
    }
  };

  return (
    <>
      <header className="fixed left-0 right-0 top-0 z-50">
        <div
          ref={containerRef}
          className={`tc-nav-bar relative w-full ${isScrolled ? 'is-scrolled' : ''
            }`}
          onMouseLeave={() => setOpenMenu(null)}
        >
          {/* Minimal interactive satellite (or Christmas Santa sleigh) riding along the top bar bottom border */}
          <NavbarSatellite
            isDark={isDark}
            seasonalTheme={CMS_SITE_CONFIG.seasonalTheme}
          />

          <div className="tc-container-aligned relative z-10 flex h-16 items-center justify-between">
            {/* Left Cell: Brand Logo */}
            <div className="flex shrink-0 items-center">
              <Link
                href="/"
                onClick={handleHomeClick}
                aria-label="Tecnoglance home"
                className="group flex items-center focus:outline-none"
              >
                <img
                  src={LOGO_LIGHT_SRC}
                  alt="Tecnoglance"
                  className="logo-light h-7 w-auto object-contain md:h-[28px]"
                />
                <img
                  src={LOGO_DARK_SRC}
                  alt="Tecnoglance"
                  className="logo-dark h-7 w-auto object-contain md:h-[28px]"
                />
              </Link>
            </div>

            {/* Center Cell: Primary Desktop Navigation */}
            <nav className="hidden items-center justify-center gap-1 lg:flex xl:gap-2">
            {navLinks.map((item) => {
              const active = isActive(item);
              const isMenuOpen = Boolean(item.dropdownKey && openMenu === item.dropdownKey);

              if (item.dropdownKey) {
                const labelClass = `relative z-10 text-sm transition-colors ${active
                  ? 'text-accent-gradient font-semibold'
                  : isMenuOpen
                    ? 'font-medium text-[#1D394B]'
                    : 'font-medium text-[#475569] group-hover:text-[#1D394B]'
                  }`;
                const underline = (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 -bottom-[5px] flex justify-start"
                  >
                    {active ? (
                      <motion.span
                        layoutId="nav-active-line"
                        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                        className="bg-accent-gradient h-[2px] w-[70%] rounded-full"
                      />
                    ) : (
                      <span
                        className={`h-[1.5px] w-[70%] origin-left rounded-full bg-[#34637D] transition-transform duration-200 ease-out ${isMenuOpen ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                          }`}
                      />
                    )}
                  </span>
                );

                return (
                  <div
                    key={item.label}
                    className="group relative flex items-center gap-1 px-3 py-2"
                    onMouseEnter={() => setOpenMenu(item.dropdownKey!)}
                  >
                    {item.to ? (
                      <Link href={item.to} className={labelClass}>
                        {item.label}
                        {underline}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        data-no-snow="true"
                        onClick={() =>
                          setOpenMenu((prev) =>
                            prev === item.dropdownKey ? null : item.dropdownKey!
                          )
                        }
                        aria-expanded={isMenuOpen}
                        className={`${labelClass} cursor-pointer`}
                      >
                        {item.label}
                        {underline}
                      </button>
                    )}
                    <button
                      type="button"
                      data-no-snow="true"
                      onClick={() =>
                        setOpenMenu((prev) =>
                          prev === item.dropdownKey ? null : item.dropdownKey!
                        )
                      }
                      aria-label={`Toggle ${item.label} menu`}
                      aria-expanded={isMenuOpen}
                      className="relative z-10 text-[#475569] transition-colors"
                    >
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-[opacity,color] duration-250 ease-out ${isMenuOpen
                          ? 'text-[#D78B51] opacity-100'
                          : active
                            ? 'text-[#D78B51] opacity-85'
                            : 'opacity-45 group-hover:text-[#34637D] group-hover:opacity-100'
                          }`}
                      />
                    </button>
                  </div>
                );
              }

              return (
                <Link
                  key={item.label}
                  href={item.to || '/'}
                  onClick={item.to === '/' ? handleHomeClick : undefined}
                  onMouseEnter={() => setOpenMenu(null)}
                  className="group relative px-3 py-2 text-sm transition-colors"
                >
                  <span className="relative z-10 inline-block">
                    <span
                      className={`transition-colors ${active
                        ? 'text-accent-gradient font-semibold'
                        : 'font-medium text-[#475569] group-hover:text-[#1D394B]'
                        }`}
                    >
                      {item.label}
                    </span>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 -bottom-[5px] flex justify-start"
                    >
                      {active ? (
                        <motion.span
                          layoutId="nav-active-line"
                          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                          className="bg-accent-gradient h-[2px] w-[70%] rounded-full"
                        />
                      ) : (
                        <span className="h-[1.5px] w-[70%] origin-left scale-x-0 rounded-full bg-[#34637D] transition-transform duration-200 ease-out group-hover:scale-x-100" />
                      )}
                    </span>
                  </span>
                </Link>
              );
            })}
          </nav>

          {/* Right Cell: Theme Toggle + Cadvel-Style Split CTA Button */}
          <div className="flex shrink-0 items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => {
                setThemePulseCount((c) => c + 1);
                setIsDark(toggleThemeMode());
              }}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="tc-nav-icon-btn relative inline-flex h-9 w-9 items-center justify-center rounded-[4px] text-[#1D394B] hover:text-[#34637D]"
            >
              <NavCircleRipple
                pulseCount={themePulseCount}
                color={isDark ? '#7dd3fc' : '#0284c7'}
                sizePx={46}
                durationMs={640}
              />
              {isDark ? <Sun className="h-4 w-4 text-[#D78B51]" /> : <Moon className="h-4 w-4" />}
            </button>

            <Link
              href="/contact"
              className="group hidden h-9 items-stretch overflow-hidden border border-[#34637D] bg-[#34637D] text-sm font-medium text-white transition-colors hover:border-[#1D394B] hover:bg-[#1D394B] sm:inline-flex"
            >
              <span className="flex items-center px-3.5">Contact us</span>
              <span className="tc-nav-cta-arrow flex w-9 items-center justify-center border-l border-[#34637D] transition-colors group-hover:border-[#1D394B]">
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>

            <button
              type="button"
              onClick={() => {
                setMobilePulseCount((c) => c + 1);
                setMobileOpen((prev) => !prev);
              }}
              className="tc-nav-icon-btn relative inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[4px] text-[#1D394B] lg:hidden"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
            >
              <NavCircleRipple
                pulseCount={mobilePulseCount}
                color={isDark ? '#7dd3fc' : '#0284c7'}
                sizePx={46}
                durationMs={640}
              />
              {/* True smooth 3-bar CSS morph: Hamburger <-> Cross (×) */}
              <span aria-hidden="true" className="relative flex h-4 w-4 items-center justify-center">
                <span
                  className="absolute h-[1.5px] w-4 bg-current transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{
                    transform: mobileOpen
                      ? 'translate3d(0, 0, 0) rotate(45deg)'
                      : 'translate3d(0, -5px, 0) rotate(0deg)',
                  }}
                />
                <span
                  className="absolute h-[1.5px] w-4 bg-current transition-[transform,opacity] duration-200 ease-out"
                  style={{
                    opacity: mobileOpen ? 0 : 1,
                    transform: mobileOpen ? 'scaleX(0)' : 'scaleX(1)',
                  }}
                />
                <span
                  className="absolute h-[1.5px] w-4 bg-current transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{
                    transform: mobileOpen
                      ? 'translate3d(0, 0, 0) rotate(-45deg)'
                      : 'translate3d(0, 5px, 0) rotate(0deg)',
                  }}
                />
              </span>
            </button>
          </div>
          </div>

          {/* Architectural Hairline Grid Mega Dropdown */}
          <AnimatePresence>
            {openMenu && (
              <motion.div
                key="nav-mega-dropdown"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="tc-nav-dropdown absolute left-1/2 top-full z-50 mt-0 w-[min(1088px,96vw)] -translate-x-1/2 overflow-hidden rounded-b-[4px] border-t-0"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={openMenu}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {openMenu === 'about' ? (
                      <div className="grid grid-cols-1 lg:grid-cols-4">
                        {/* Left 3 Columns: Content Grid */}
                        <div className="grid grid-cols-1 divide-y divide-[#E2E8F0] sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:col-span-3">
                          {ABOUT_MENU_LINKS.map((item) => {
                            const Icon = item.icon;
                            const isCurrent = pathname === item.to;
                            return (
                              <Link
                                key={item.to}
                                href={item.to}
                                className={`group flex min-h-[220px] flex-col justify-between p-6 transition-colors duration-150 ${isCurrent ? 'bg-[#F8FAFC]' : 'bg-white hover:bg-[#F8FAFC]'
                                  }`}
                              >
                                <div>
                                  <Icon className="h-5 w-5 text-[#64748B] transition-colors duration-150 group-hover:text-[#34637D]" />
                                  <div
                                    className={`mt-3.5 text-[15px] font-semibold transition-colors duration-150 ${isCurrent ? 'text-accent-gradient' : 'text-[#1D394B]'
                                      }`}
                                  >
                                    {item.title}
                                  </div>
                                  <p className="mt-1.5 text-[12px] leading-relaxed text-[#64748B]">
                                    {item.subtitle}
                                  </p>
                                </div>
                                <span className="mt-6 inline-flex h-8 w-8 items-center justify-center rounded-[4px] border border-[#E2E8F0] bg-[#F8FAFC] text-[#1D394B] transition-colors duration-150 group-hover:border-[#34637D] group-hover:text-[#34637D]">
                                  <ArrowRight className="h-3.5 w-3.5" />
                                </span>
                              </Link>
                            );
                          })}
                        </div>

                        {/* Right 4th Column: Full-Height Dark Brand CTA Card */}
                        <Link
                          href="/contact"
                          className="group flex flex-col justify-between border-t border-[#E2E8F0] bg-gradient-to-br from-[#1D394B] via-[#274B61] to-[#132632] p-6 text-white lg:col-span-1 lg:border-l lg:border-t-0"
                        >
                          <div>
                            <div className="mt-4 text-[18px] font-medium leading-snug tracking-[-0.015em] text-white">
                              Work with our team shaping spatial data
                            </div>
                            <p className="mt-2.5 text-[12px] leading-relaxed text-white/70">
                              Dedicated geospatial analysts, engineers, and QA leads under one roof.
                            </p>
                          </div>
                          <div className="mt-6 flex h-10 w-full items-stretch overflow-hidden rounded-[4px] border border-white/15 bg-[#10212B]/90 text-xs font-medium text-white">
                            <span className="flex flex-1 items-center px-3.5">How we work</span>
                            <span className="flex w-10 items-center justify-center bg-[#F8FAFC] text-[#1D394B] transition-colors duration-150 group-hover:bg-white">
                              <ArrowRight className="h-3.5 w-3.5" />
                            </span>
                          </div>
                        </Link>
                      </div>
                    ) : openMenu === 'services' ? (
                      <div className="grid grid-cols-1 lg:grid-cols-4">
                        {/* Left 3 Columns: 11 Services in 3-Column Hairline Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:col-span-3 lg:grid-cols-3">
                          {SERVICES_DATA.map((service, idx) => {
                            const Icon = SERVICE_ICONS[service.slug] || Layers;
                            const isCurrent = pathname === `/services/${service.slug}`;
                            const isLast = idx === SERVICES_DATA.length - 1;
                            const isRightEdge = idx === 2 || idx === 5 || idx === 8 || isLast;
                            const isBottomRow = idx >= 9;
                            return (
                              <Link
                                key={service.slug}
                                href={`/services/${service.slug}`}
                                className={`group flex min-h-[112px] flex-col justify-between border-[#E2E8F0] p-4 transition-colors duration-150 ${isBottomRow ? 'border-b lg:border-b-0' : 'border-b'
                                  } ${isRightEdge ? 'lg:border-r-0' : 'sm:border-r'
                                  } ${isLast ? 'lg:col-span-2' : ''} ${isCurrent ? 'bg-[#F8FAFC]' : 'bg-white hover:bg-[#F8FAFC]'
                                  }`}
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <div>
                                    <Icon className="h-4.5 w-4.5 text-[#64748B] transition-colors duration-150 group-hover:text-[#34637D]" />
                                    <div
                                      className={`mt-2 text-[14px] font-semibold leading-snug transition-colors duration-150 ${isCurrent ? 'text-accent-gradient' : 'text-[#1D394B]'
                                        }`}
                                    >
                                      {service.title}
                                    </div>
                                    <div className="mt-0.5 text-[11.5px] leading-snug text-[#64748B]">
                                      {service.discipline}
                                    </div>
                                  </div>
                                  <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px] border border-[#E2E8F0] bg-[#F8FAFC] text-[#1D394B] transition-colors duration-150 group-hover:border-[#34637D] group-hover:text-[#34637D]">
                                    <ArrowRight className="h-3.5 w-3.5" />
                                  </span>
                                </div>
                              </Link>
                            );
                          })}
                        </div>

                        {/* Right 4th Column: Full-Height Dark Brand CTA Card */}
                        <Link
                          href="/contact"
                          className="group flex flex-col justify-between border-t border-[#E2E8F0] bg-gradient-to-br from-[#1D394B] via-[#274B61] to-[#132632] p-6 text-white lg:col-span-1 lg:border-l lg:border-t-0"
                        >
                          <div>
                            <div className="mt-4 text-[20px] font-medium leading-snug tracking-[-0.015em] text-white">
                              Need a custom or combined scope?
                            </div>
                            <p className="mt-3 text-[12px] leading-relaxed text-white/70">
                              Share your dataset, timeline, and QA requirements and our team will propose the right workflow.
                            </p>
                          </div>
                          <div className="mt-8 flex h-10 w-full items-stretch overflow-hidden rounded-[4px] border border-white/15 bg-[#10212B]/90 text-xs font-medium text-white">
                            <span className="flex flex-1 items-center px-3.5">Discuss your project</span>
                            <span className="flex w-10 items-center justify-center bg-[#F8FAFC] text-[#1D394B] transition-colors duration-150 group-hover:bg-white">
                              <ArrowRight className="h-3.5 w-3.5" />
                            </span>
                          </div>
                        </Link>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 lg:grid-cols-4">
                        {/* Left 3 Columns: 4 Products in 2x2 Hairline Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:col-span-3">
                          {SHOWCASE_PRODUCTS.map((product, idx) => {
                            const Icon = PRODUCT_ICONS[product.slug] || Globe2;
                            const isCurrent = pathname === `/products/${product.slug}`;
                            const isRightCol = idx % 2 === 1;
                            const isBottomRow = idx >= 2;
                            return (
                              <Link
                                key={product.slug}
                                href={`/products/${product.slug}`}
                                className={`group flex min-h-[150px] flex-col justify-between border-[#E2E8F0] p-6 transition-colors duration-150 ${isBottomRow ? 'border-b sm:border-b-0' : 'border-b'
                                  } ${isRightCol ? 'sm:border-r-0' : 'sm:border-r'
                                  } ${isCurrent ? 'bg-[#F8FAFC]' : 'bg-white hover:bg-[#F8FAFC]'
                                  }`}
                              >
                                <div>
                                  <Icon className="h-5 w-5 text-[#64748B] transition-colors duration-150 group-hover:text-[#34637D]" />
                                  <div
                                    className={`mt-3 text-[15px] font-semibold leading-snug transition-colors duration-150 ${isCurrent ? 'text-accent-gradient' : 'text-[#1D394B]'
                                      }`}
                                  >
                                    {product.name}
                                  </div>
                                  <p className="mt-1.5 text-[12px] leading-relaxed text-[#64748B]">
                                    {product.category}
                                  </p>
                                </div>
                                <span className="mt-4 inline-flex h-8 w-8 items-center justify-center rounded-[4px] border border-[#E2E8F0] bg-[#F8FAFC] text-[#1D394B] transition-colors duration-150 group-hover:border-[#34637D] group-hover:text-[#34637D]">
                                  <ArrowRight className="h-3.5 w-3.5" />
                                </span>
                              </Link>
                            );
                          })}
                        </div>

                        {/* Right 4th Column: Full-Height Dark Brand CTA Card */}
                        <Link
                          href="/contact"
                          className="group flex flex-col justify-between border-t border-[#E2E8F0] bg-gradient-to-br from-[#1D394B] via-[#274B61] to-[#132632] p-6 text-white lg:col-span-1 lg:border-l lg:border-t-0"
                        >
                          <div>
                            <div className="mt-4 text-[18px] font-medium leading-snug tracking-[-0.015em] text-white">
                              Need a custom spatial platform or workflow tool?
                            </div>
                            <p className="mt-2.5 text-[12px] leading-relaxed text-white/70">
                              Partner directly with our engineering team to scope, build, and deploy.
                            </p>
                          </div>
                          <div className="mt-6 flex h-10 w-full items-stretch overflow-hidden rounded-[4px] border border-white/15 bg-[#10212B]/90 text-xs font-medium text-white">
                            <span className="flex flex-1 items-center px-3.5">Talk to engineering</span>
                            <span className="flex w-10 items-center justify-center bg-[#F8FAFC] text-[#1D394B] transition-colors duration-150 group-hover:bg-white">
                              <ArrowRight className="h-3.5 w-3.5" />
                            </span>
                          </div>
                        </Link>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Mobile Right-Side Architectural Grid Sidebar */}
        <AnimatePresence>
          {mobileOpen && (
            <>
              {/* Blurred backdrop scrim */}
              <motion.button
                key="mobile-nav-scrim"
                type="button"
                aria-label="Close navigation menu"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                onClick={() => setMobileOpen(false)}
                className="fixed inset-x-0 bottom-0 top-16 z-40 bg-[#1D394B]/32 backdrop-blur-sm lg:hidden"
              />

              {/* Right-sliding architectural grid drawer */}
              <motion.nav
                key="mobile-nav-drawer"
                aria-label="Mobile navigation"
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                className={`pointer-events-auto fixed bottom-0 right-0 top-16 z-50 flex w-[min(360px,88vw)] flex-col border-l border-[var(--tc-line-color)] bg-white shadow-[-24px_0_64px_-20px_rgba(29,57,75,0.28)] lg:hidden ${
                  isDark ? 'bg-coord-grid-dark' : 'bg-coord-grid'
                }`}
              >
                {/* Scrollable Hairline Grid Rows */}
                <div
                  data-lenis-prevent
                  className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
                >
                  <div className="divide-y divide-[var(--tc-line-color)] border-b border-[var(--tc-line-color)]">
                    {/* Home */}
                    <motion.div
                      initial={{ opacity: 0, x: 18 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.28, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <Link
                        href="/"
                        onClick={handleHomeClick}
                        className={`relative grid h-[58px] grid-cols-[1fr_52px] items-stretch transition-colors ${
                          pathname === '/' ? 'bg-[#F8FAFC]' : 'bg-white/95 active:bg-[#F8FAFC]'
                        }`}
                      >
                        {pathname === '/' && (
                          <span
                            aria-hidden="true"
                            className="bg-accent-gradient-v absolute inset-y-0 left-0 w-[2.5px]"
                          />
                        )}
                        <span
                          className={`flex items-center px-5 text-[15px] font-semibold tracking-[-0.01em] ${
                            pathname === '/' ? 'text-accent-gradient' : 'text-[#1D394B]'
                          }`}
                        >
                          Home
                        </span>
                        <span className="flex items-center justify-center border-l border-[var(--tc-line-color)] text-[#64748B]">
                          <ArrowRight className="h-4 w-4" />
                        </span>
                      </Link>
                    </motion.div>

                    {/* About Dropdown */}
                    <motion.div
                      initial={{ opacity: 0, x: 18 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.28, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <button
                        type="button"
                        onClick={() => toggleMobileSection('about')}
                        aria-expanded={mobileSection === 'about'}
                        className={`relative grid h-[58px] w-full cursor-pointer grid-cols-[1fr_52px] items-stretch text-left transition-colors ${
                          mobileSection === 'about' || isActive({ to: '/about' })
                            ? 'bg-[#F8FAFC]'
                            : 'bg-white/95 active:bg-[#F8FAFC]'
                        }`}
                      >
                        {isActive({ to: '/about' }) && (
                          <span
                            aria-hidden="true"
                            className="bg-accent-gradient-v absolute inset-y-0 left-0 w-[2.5px]"
                          />
                        )}
                        <span
                          className={`flex items-center px-5 text-[15px] font-semibold tracking-[-0.01em] ${
                            isActive({ to: '/about' }) ? 'text-accent-gradient' : 'text-[#1D394B]'
                          }`}
                        >
                          About
                        </span>
                        <span className="flex items-center justify-center border-l border-[var(--tc-line-color)]">
                          <ChevronDown
                            className={`h-4 w-4 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                              mobileSection === 'about'
                                ? 'rotate-180 text-[#D78B51]'
                                : 'text-[#64748B]'
                            }`}
                          />
                        </span>
                      </button>

                      <AnimatePresence initial={false}>
                        {mobileSection === 'about' && (
                          <motion.div
                            key="mobile-about-panel"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                            className="overflow-hidden border-t border-[var(--tc-line-color)] bg-[#F8FAFC]"
                          >
                            <div className="divide-y divide-[var(--tc-line-color)]">
                              {ABOUT_MENU_LINKS.map((sub) => {
                                const Icon = sub.icon;
                                const isCurrent = pathname === sub.to;
                                return (
                                  <Link
                                    key={sub.to}
                                    href={sub.to}
                                    onClick={() => setMobileOpen(false)}
                                    className="grid grid-cols-[52px_1fr_40px] items-stretch transition-colors active:bg-white"
                                  >
                                    <span
                                      className={`flex items-center justify-center border-r border-[var(--tc-line-color)] ${
                                        isCurrent ? 'text-[#D78B51]' : 'text-[#366684]'
                                      }`}
                                    >
                                      <Icon className="h-4 w-4" />
                                    </span>
                                    <span className="min-w-0 px-4 py-3">
                                      <span
                                        className={`block text-[13.5px] font-semibold leading-snug ${
                                          isCurrent ? 'text-accent-gradient' : 'text-[#1D394B]'
                                        }`}
                                      >
                                        {sub.title}
                                      </span>
                                      <span className="mt-0.5 block text-[11px] leading-snug text-[#64748B]">
                                        {sub.subtitle}
                                      </span>
                                    </span>
                                    <span className="flex items-center justify-center text-[#94A3B8]">
                                      <ArrowUpRight className="h-3.5 w-3.5" />
                                    </span>
                                  </Link>
                                );
                              })}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>

                    {/* Services Dropdown */}
                    <motion.div
                      initial={{ opacity: 0, x: 18 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.28, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <button
                        type="button"
                        onClick={() => toggleMobileSection('services')}
                        aria-expanded={mobileSection === 'services'}
                        className={`relative grid h-[58px] w-full cursor-pointer grid-cols-[1fr_52px] items-stretch text-left transition-colors ${
                          mobileSection === 'services' || pathname.startsWith('/services')
                            ? 'bg-[#F8FAFC]'
                            : 'bg-white/95 active:bg-[#F8FAFC]'
                        }`}
                      >
                        {pathname.startsWith('/services') && (
                          <span
                            aria-hidden="true"
                            className="bg-accent-gradient-v absolute inset-y-0 left-0 w-[2.5px]"
                          />
                        )}
                        <span
                          className={`flex items-center px-5 text-[15px] font-semibold tracking-[-0.01em] ${
                            pathname.startsWith('/services')
                              ? 'text-accent-gradient'
                              : 'text-[#1D394B]'
                          }`}
                        >
                          Services
                        </span>
                        <span className="flex items-center justify-center border-l border-[var(--tc-line-color)]">
                          <ChevronDown
                            className={`h-4 w-4 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                              mobileSection === 'services'
                                ? 'rotate-180 text-[#D78B51]'
                                : 'text-[#64748B]'
                            }`}
                          />
                        </span>
                      </button>

                      <AnimatePresence initial={false}>
                        {mobileSection === 'services' && (
                          <motion.div
                            key="mobile-services-panel"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                            className="overflow-hidden border-t border-[var(--tc-line-color)] bg-[#F8FAFC]"
                          >
                            <div className="divide-y divide-[var(--tc-line-color)]">
                              {SERVICES_DATA.map((service) => {
                                const Icon = SERVICE_ICONS[service.slug] || Globe2;
                                const isCurrent = pathname === `/services/${service.slug}`;
                                return (
                                  <Link
                                    key={service.slug}
                                    href={`/services/${service.slug}`}
                                    onClick={() => setMobileOpen(false)}
                                    className="grid grid-cols-[52px_1fr_40px] items-stretch transition-colors active:bg-white"
                                  >
                                    <span
                                      className={`flex items-center justify-center border-r border-[var(--tc-line-color)] ${
                                        isCurrent ? 'text-[#D78B51]' : 'text-[#366684]'
                                      }`}
                                    >
                                      <Icon className="h-4 w-4" />
                                    </span>
                                    <span className="min-w-0 px-4 py-3">
                                      <span
                                        className={`block truncate text-[13.5px] font-semibold leading-snug ${
                                          isCurrent ? 'text-accent-gradient' : 'text-[#1D394B]'
                                        }`}
                                      >
                                        {service.title}
                                      </span>
                                      <span className="block text-[11px] text-[#64748B]">
                                        {service.discipline}
                                      </span>
                                    </span>
                                    <span className="flex items-center justify-center text-[#94A3B8]">
                                      <ArrowUpRight className="h-3.5 w-3.5" />
                                    </span>
                                  </Link>
                                );
                              })}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>

                    {/* Products Dropdown */}
                    <motion.div
                      initial={{ opacity: 0, x: 18 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.28, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <button
                        type="button"
                        onClick={() => toggleMobileSection('products')}
                        aria-expanded={mobileSection === 'products'}
                        className={`relative grid h-[58px] w-full cursor-pointer grid-cols-[1fr_52px] items-stretch text-left transition-colors ${
                          mobileSection === 'products' || pathname.startsWith('/products')
                            ? 'bg-[#F8FAFC]'
                            : 'bg-white/95 active:bg-[#F8FAFC]'
                        }`}
                      >
                        {pathname.startsWith('/products') && (
                          <span
                            aria-hidden="true"
                            className="bg-accent-gradient-v absolute inset-y-0 left-0 w-[2.5px]"
                          />
                        )}
                        <span
                          className={`flex items-center px-5 text-[15px] font-semibold tracking-[-0.01em] ${
                            pathname.startsWith('/products')
                              ? 'text-accent-gradient'
                              : 'text-[#1D394B]'
                          }`}
                        >
                          Products
                        </span>
                        <span className="flex items-center justify-center border-l border-[var(--tc-line-color)]">
                          <ChevronDown
                            className={`h-4 w-4 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                              mobileSection === 'products'
                                ? 'rotate-180 text-[#D78B51]'
                                : 'text-[#64748B]'
                            }`}
                          />
                        </span>
                      </button>

                      <AnimatePresence initial={false}>
                        {mobileSection === 'products' && (
                          <motion.div
                            key="mobile-products-panel"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                            className="overflow-hidden border-t border-[var(--tc-line-color)] bg-[#F8FAFC]"
                          >
                            <div className="divide-y divide-[var(--tc-line-color)]">
                              {SHOWCASE_PRODUCTS.map((product) => {
                                const Icon = PRODUCT_ICONS[product.slug] || Globe2;
                                const isCurrent = pathname === `/products/${product.slug}`;
                                return (
                                  <Link
                                    key={product.slug}
                                    href={`/products/${product.slug}`}
                                    onClick={() => setMobileOpen(false)}
                                    className="grid grid-cols-[52px_1fr_40px] items-stretch transition-colors active:bg-white"
                                  >
                                    <span
                                      className={`flex items-center justify-center border-r border-[var(--tc-line-color)] ${
                                        isCurrent ? 'text-[#D78B51]' : 'text-[#366684]'
                                      }`}
                                    >
                                      <Icon className="h-4 w-4" />
                                    </span>
                                    <span className="min-w-0 px-4 py-3">
                                      <span
                                        className={`block truncate text-[13.5px] font-semibold leading-snug ${
                                          isCurrent ? 'text-accent-gradient' : 'text-[#1D394B]'
                                        }`}
                                      >
                                        {product.name}
                                      </span>
                                      <span className="block text-[11px] text-[#64748B]">
                                        {product.category}
                                      </span>
                                    </span>
                                    <span className="flex items-center justify-center text-[#94A3B8]">
                                      <ArrowUpRight className="h-3.5 w-3.5" />
                                    </span>
                                  </Link>
                                );
                              })}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>

                    {/* Careers */}
                    <motion.div
                      initial={{ opacity: 0, x: 18 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.28, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <Link
                        href="/careers"
                        onClick={() => setMobileOpen(false)}
                        className={`relative grid h-[58px] grid-cols-[1fr_52px] items-stretch transition-colors ${
                          pathname === '/careers' ? 'bg-[#F8FAFC]' : 'bg-white/95 active:bg-[#F8FAFC]'
                        }`}
                      >
                        {pathname === '/careers' && (
                          <span
                            aria-hidden="true"
                            className="bg-accent-gradient-v absolute inset-y-0 left-0 w-[2.5px]"
                          />
                        )}
                        <span
                          className={`flex items-center px-5 text-[15px] font-semibold tracking-[-0.01em] ${
                            pathname === '/careers' ? 'text-accent-gradient' : 'text-[#1D394B]'
                          }`}
                        >
                          Careers
                        </span>
                        <span className="flex items-center justify-center border-l border-[var(--tc-line-color)] text-[#64748B]">
                          <ArrowRight className="h-4 w-4" />
                        </span>
                      </Link>
                    </motion.div>
                  </div>
                </div>

                {/* Pinned Steel-Blue Grid CTA Footer — matching desktop mega-menu card */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  className="rail-steel-depth bg-coord-grid-dark tc-rail-dark shrink-0 border-t border-[var(--tc-line-color)] p-5 text-white"
                >
                  <div className="text-[11px] font-semibold tracking-[0.08em] text-[#7DD3FC] uppercase">
                    {SITE_CONFIG.address.city}, {SITE_CONFIG.address.region}
                  </div>
                  <Link
                    href="/contact"
                    onClick={() => setMobileOpen(false)}
                    className="group mt-3 flex h-11 w-full items-stretch overflow-hidden border border-white/20 bg-[#10212B]/90 text-sm font-medium text-white transition-colors hover:bg-[#10212B]"
                  >
                    <span className="flex flex-1 items-center px-4">Contact us</span>
                    <span className="flex w-11 items-center justify-center bg-[#F8FAFC] text-[#1D394B] transition-colors group-hover:bg-white">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </Link>
                  <a
                    href={SITE_CONFIG.phoneHref}
                    className="mt-3 block text-xs font-medium text-slate-200/85 transition-colors hover:text-[#F8D0A8]"
                  >
                    {SITE_CONFIG.phone}
                  </a>
                </motion.div>
              </motion.nav>
            </>
          )}
        </AnimatePresence>
      </header>

      {/* Blur backdrop over the rest of the page below navbar when hovering Services or Products */}
      <AnimatePresence>
        {openMenu && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-none fixed inset-x-0 bottom-0 top-16 z-40 bg-[#1D394B]/18 backdrop-blur-md"
          />
        )}
      </AnimatePresence>
    </>
  );
};
