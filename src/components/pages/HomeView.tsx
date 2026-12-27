'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ChevronRight, Globe2, Layers, Lock, ShieldCheck } from 'lucide-react';
import { AbstractVisual, Reveal } from '../AbstractPageTransition';
const GhostFibers = dynamic(() => import('../GhostFibers'), { ssr: false });
import dynamic from 'next/dynamic';
const Topography = dynamic(() => import('../Topography'), { ssr: false });
import {
  fetchLiveWeather,
  loadCachedWeather,
  loadSavedLocation,
  loadSavedPermission,
  requestBrowserLocation,
  savePermission,
  type WeatherSnapshot,
} from '../../services/weatherService';
const ProductionPipelineSection = dynamic(() => import('../ProductionPipelineSection').then(m => m.ProductionPipelineSection));
const RawClassifiedSliderSection = dynamic(() => import('../RawClassifiedSliderSection').then(m => m.RawClassifiedSliderSection));
const ServicesScrollySection = dynamic(() => import('../ServicesScrollySection').then(m => m.ServicesScrollySection));
const CapabilitiesScrollShowcase = dynamic(() => import('../CapabilitiesScrollShowcase').then(m => m.CapabilitiesScrollShowcase));
const ProductsScrollShowcase = dynamic(() => import('../ProductsScrollShowcase').then(m => m.ProductsScrollShowcase));
import { ContactBanner } from '../ContactBanner';
import { RotatingHighlightWord } from '../ui';

const HERO_HIGHLIGHT_WORDS = ['impact.', 'insight.', 'action.', 'results.'];

const HOME_SERVICES: {
  title: string;
  description: string;
  to: string;
  imageSrc: string;
}[] = [
    {
      title: 'Data annotation',
      description: 'Accurate, scalable labeling for AI and machine learning.',
      to: '/services/data-annotation',
      imageSrc: '/assets/generated/industry-mobility.webp',
    },
    {
      title: 'LiDAR services',
      description: 'High-resolution point clouds, classification, and 3D mapping.',
      to: '/services/lidar-services',
      imageSrc: '/assets/generated/industry-infra.webp',
    },
    {
      title: 'Survey services',
      description: 'LiDAR Survey, DGPS Survey, and Drone Survey for terrain and sites.',
      to: '/services/survey',
      imageSrc: '/assets/Service/survey-services.webp',
    },
    {
      title: 'Mapping & GIS',
      description: 'Spatial data, navigation, and parcel mapping workflows.',
      to: '/services/mapping-and-navigation',
      imageSrc: '/assets/generated/mapping-odisha.webp',
    },
    {
      title: 'BIM & CAD',
      description: '3D Building Information Modeling, MEP, and technical drafting.',
      to: '/services/bim',
      imageSrc: '/assets/Service/bim-services.webp',
    },
    {
      title: 'Telecommunications',
      description: 'Geospatial support for telecom planning and networks.',
      to: '/services/telecommunications',
      imageSrc: '/assets/generated/service-telecom.webp',
    },
    {
      title: 'GIS automation',
      description: 'Tailored GIS applications, spatial databases, and QA automation.',
      to: '/services/gis-software-and-automation',
      imageSrc: '/assets/Service/gis-software-and-automation.webp',
    },
    {
      title: 'AI & software development',
      description: 'Custom AI products and business software.',
      to: '/services/ai-product-development',
      imageSrc: '/assets/Service/software-development.webp',
    },
  ];

const SELECTED_PROJECTS = [
  {
    location: 'Romania',
    title: 'Building interpretation in ArcMap',
    description: 'Mapped building footprints, heights, roofs, and other attributes.',
    motif: 'urban' as const,
    imageSrc: '/assets/generated/project-romania.webp',
    to: '/blog/building-interpretation-in-arcmap',
  },
  {
    location: 'Australia',
    title: 'Satellite footprint mapping',
    description: 'Extracted building footprints from satellite imagery across New South Wales.',
    motif: 'mapping' as const,
    imageSrc: '/assets/generated/project-australia.webp',
    to: '/blog/satellite-footprint-mapping',
  },
  {
    location: 'India',
    title: 'Power line classification',
    description: 'Captured 3D line and clearance data to support maintenance and planning.',
    motif: 'lidar' as const,
    imageSrc: '/assets/generated/industry-infra.webp',
    to: '/blog/power-line-classification',
  },
];

const CLIENT_LOGOS = [
  { name: 'TerraGrid', sector: 'GIS' },
  { name: 'AeroVector', sector: 'LiDAR' },
  { name: 'Kalinga Infra', sector: 'Civil' },
  { name: 'NordicMap', sector: 'Mapping' },
  { name: 'SkyLine Survey', sector: 'UAV' },
  { name: 'UrbanAxis BIM', sector: 'BIM' },
  { name: 'GridPulse Utilities', sector: 'Energy' },
  { name: 'Vertex GeoAI', sector: 'AI Data' },
  { name: 'Meridian Roads', sector: 'Transit' },
  { name: 'Odisha Digital', sector: 'GovTech' },
];

const TESTIMONIALS = [
  {
    quote:
      '“Dependable turnaround on high-density LiDAR classification and corridor QA workflows.”',
    author: 'Infrastructure Partner',
    role: 'Utility Engineering · India',
  },
  {
    quote:
      '“Greatest appreciation to you and your team for the outstanding job you did for us.”',
    author: 'Steeve',
    role: 'Geospatial Delivery',
  },
  {
    quote: '“The best Auto CAD and GIS Service provider company.”',
    author: 'Asish Kumar',
    role: 'CAD & Mapping',
  },
];

const HERO_SLIDES = [
  {
    id: 'bim',
    imageSrc: '/assets/generated/hero-bim.webp',
    alt: '3D BIM Building Information Modeling and structural digital twin',
  },
  {
    id: 'gis',
    imageSrc: '/assets/generated/hero-gis.webp',
    alt: 'Aerial GIS spatial mapping with vector parcel and corridor overlays',
  },
  {
    id: 'survey',
    imageSrc: '/assets/generated/hero-survey.webp',
    alt: 'Drone LiDAR and DGPS field surveying across terrain corridor',
  },
];

const DELIVERY_PILLARS = [
  {
    title: 'Cost-effective delivery',
    description:
      'Scalable Bhubaneswar-based production teams that lower turnaround cost without trading away engineering precision.',
    meta: 'Dedicated pods · Flexible ramp-up',
    icon: Layers,
  },
  {
    title: 'Peer-reviewed QA',
    description:
      'Multi-pass validation across point clouds, vector layers, and ML annotations to sustain our 99.5% accuracy benchmark.',
    meta: 'Multi-stage audit · Spec compliance',
    icon: ShieldCheck,
  },
  {
    title: 'Data security & NDA',
    description:
      'Isolated project workspaces, strict role-based access, and NDA-backed handling for enterprise and public datasets.',
    meta: 'Encrypted transfer · Access control',
    icon: Lock,
  },
  {
    title: 'Global delivery & support',
    description:
      'Predictable handoffs and milestone reporting for geospatial and engineering teams across India, Europe, and Australia.',
    meta: 'Cross-timezone · Responsive PMs',
    icon: Globe2,
  },
];

const COMPANY_FACTS = [
  { label: 'Headquarters', value: 'Infocity, Bhubaneswar' },
  { label: 'Active regions', value: 'India · Europe · Australia' },
  { label: 'Incorporated', value: '2016 · Pvt. Ltd.' },
  { label: 'Engagement', value: 'Dedicated pods & turnkey' },
];

const SHOW_GHOST_FIBERS = false;
const SHOW_TOPOGRAPHY = true;

export const HomeView: React.FC = () => {
  const [heroIdx, setHeroIdx] = useState(0);
  const [isDark, setIsDark] = useState(() =>
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
  );
  const [weatherSnapshot, setWeatherSnapshot] = useState<WeatherSnapshot | null>(() => {
    if (loadSavedPermission() !== 'granted') return null;
    return loadCachedWeather();
  });

  useEffect(() => {
    let cancelled = false;
    const savedPerm = loadSavedPermission();

    const syncFromGranted = async () => {
      const savedLoc = loadSavedLocation();
      const cached = loadCachedWeather();
      if (
        savedLoc &&
        cached &&
        Math.abs(cached.location.lat - savedLoc.lat) < 0.05 &&
        Math.abs(cached.location.lon - savedLoc.lon) < 0.05
      ) {
        if (!cancelled) setWeatherSnapshot(cached);
        return;
      }
      try {
        const loc = savedLoc ?? (await requestBrowserLocation());
        const snap = await fetchLiveWeather(loc);
        if (!cancelled) setWeatherSnapshot(snap);
      } catch {
        if (!cancelled) setWeatherSnapshot(null);
      }
    };

    const run = async () => {
      // Previously denied: respect choice and keep hero weather-free
      if (savedPerm === 'denied') return;

      // Previously granted: silently use cached or refresh live weather
      if (savedPerm === 'granted') {
        await syncFromGranted();
        return;
      }

      // Check browser Permissions API before prompting if supported
      if (typeof navigator !== 'undefined' && navigator.permissions?.query) {
        try {
          const status = await navigator.permissions.query({ name: 'geolocation' });
          if (status.state === 'denied') {
            savePermission('denied');
            return;
          }
          if (status.state === 'granted') {
            savePermission('granted');
            await syncFromGranted();
            return;
          }
        } catch {
          // fall through to standard request
        }
      }

      // First visit: request browser location once; if denied, no weather effect renders
      try {
        const loc = await requestBrowserLocation();
        const snap = await fetchLiveWeather(loc);
        if (!cancelled) setWeatherSnapshot(snap);
      } catch {
        if (!cancelled) setWeatherSnapshot(null);
      }
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, []);

  const weatherProp = useMemo(
    () =>
      weatherSnapshot
        ? {
            condition: weatherSnapshot.condition,
            isDay: weatherSnapshot.isDay,
            windKmh: weatherSnapshot.windKmh,
          }
        : null,
    [weatherSnapshot]
  );

  useEffect(() => {
    const root = document.documentElement;
    const syncTheme = () => setIsDark(root.classList.contains('dark'));
    syncTheme();
    const observer = new MutationObserver(syncTheme);
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, []);

  const currentSlide = HERO_SLIDES[heroIdx];

  return (
    <div className="bg-[#F8FAFC]">
      {/* HERO — Mintlify-proportioned hero extending cleanly behind floating translucent navbar */}
      <section
        id="hero"
        className="relative z-[16] flex min-h-[108svh] flex-col overflow-hidden border-b border-[#E2E8F0] bg-white sm:min-h-[100svh] lg:block lg:h-[clamp(760px,105svh,1120px)] lg:min-h-0"
      >
        {/* Interactive WebGL2 Hero Backdrop: Topography active (GhostFibers kept hidden) */}
        <div className="pointer-events-none absolute inset-0 z-0">
          {SHOW_GHOST_FIBERS && (
            <GhostFibers
              glowColor="#449dd1"
              layers={1}
              twist={1}
              threads={58}
              fiberStyle="dots"
              depthOfField={0.55}
              hoverEffect="focus"
              intro
              mouseInteraction
              lineColor="#34637d"
              secondaryColor="#000000"
              gradient="depth"
              waves={0.5}
              volume={1}
              spread={1}
              scale={1}
              rotation={18}
              perspective={1}
              density={1}
              thickness={1}
              tips={0}
              foldGlow={1}
              speed={1}
              flow={0.4}
              rollSpeed={0.15}
              focusDepth={0}
              particles={0.2}
              sparkle={0.5}
              glow={0.8}
              brightness={1}
              vignette={0.3}
              grain={0.06}
              mouseStrength={1}
              pulseOnClick
              lightMode={!isDark}
            />
          )}

          {SHOW_TOPOGRAPHY && (
            <Topography
              color={isDark ? '#449dd1' : '#34637d'}
              lineCount={50}
              lineWidth={1}
              elevation={0.2}
              foreground={1}
              tilt={15}
              speed={0.2}
              direction="forward"
              glow={0}
              depthOfField={0}
              fog={0.75}
              hoverEffect="light"
              clickEffect="pulse"
              majorLines
              scale={0.5}
              detail={0}
              morph={0}
              brightness={0.5}
              markers="none"
              glitch={0}
              opacity={1}
              mouseInteraction
              mouseRadius={0.5}
              mouseStrength={1.5}
              trail={0.3}
              parallax={0.5}
              intro
              lightMode={!isDark}
              networkOverlay
              weather={weatherProp}
            />
          )}
        </div>

        <div className="tc-container-aligned pointer-events-none relative z-10 flex flex-col pt-32 pb-12 sm:pt-32 sm:pb-12 md:pt-36 md:pb-14 lg:block lg:h-full lg:pb-0 lg:pt-[clamp(112px,17svh,184px)]">
          <Reveal trigger="mount" className="pointer-events-auto shrink-0 lg:w-[44%] lg:max-w-[500px]">

            <h1 className="tc-hero-h1 font-display">
              From raw data
              <br />
              <span className="sm:whitespace-nowrap">
                to real{' '}
                <RotatingHighlightWord words={HERO_HIGHLIGHT_WORDS} intervalMs={3000} />
              </span>
            </h1>

            <p className="mt-5 max-w-[440px] text-base leading-relaxed text-[#475569] sm:mt-6 md:text-[17px]">
              Precise <strong className="font-semibold text-[#1D394B]">geospatial data</strong>,{' '}
              <strong className="font-semibold text-[#1D394B]">AI-ready annotation</strong>, and{' '}
              <strong className="font-semibold text-[#1D394B]">custom software</strong> built by
              our team in Odisha for partners worldwide.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-8">
              <Link
                href="/services"
                className="inline-flex items-center gap-1.5 rounded-none bg-[#34637D] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1D394B]"
              >
                <span>Explore services</span>
                <ChevronRight className="h-4 w-4" />
              </Link>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-none border border-[#1D394B]/30 bg-white px-5 py-2.5 text-sm font-medium text-[#1D394B] transition-colors hover:border-[#1D394B] hover:bg-[#1D394B] hover:text-white"
              >
                <span>Explore products</span>
              </Link>
            </div>
          </Reveal>
        </div>

        {/* Mobile & Tablet Lower-Right Image Box + matching L-shaped hairline frame — in normal flex flow so it never overlaps copy or buttons */}
        <div className="pointer-events-none relative z-[5] ml-auto mt-auto w-[calc(82%+16px)] max-w-[700px] border-l border-t border-[#E2E8F0] pl-4 pt-4 sm:w-[calc(76%+20px)] sm:pl-5 sm:pt-5 md:w-[calc(70%+22px)] md:pl-[22px] md:pt-[22px] lg:hidden">
          <div className="relative aspect-square max-h-[380px] w-full overflow-hidden rounded-none border-l border-t border-[#E2E8F0] bg-white shadow-[0_28px_72px_-24px_rgba(29,57,75,0.22)] sm:aspect-[16/11] sm:max-h-none md:aspect-[16/10]">
            <AnimatePresence mode="sync">
              <motion.img
                key={`mobile-${currentSlide.imageSrc}`}
                src={currentSlide.imageSrc}
                alt={currentSlide.alt}
                initial={{ opacity: 0, scale: 1.05 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{
                  opacity: { duration: 1.1, ease: 'easeInOut' },
                  scale: { duration: 5.0, ease: 'easeOut' },
                }}
                className="absolute inset-0 h-full w-full object-cover"
              />
            </AnimatePresence>
          </div>
        </div>

        {/* L-shaped architectural hairline frame around the top & left of the hero image box */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-0 z-[4] hidden w-[calc(52%+26px)] border-l border-t border-[#E2E8F0] lg:block lg:h-[calc(62%+26px)] xl:w-[calc(53%+26px)]"
        />

        {/* Desktop Lower-Right Image Box — Full-bleed to right viewport edge */}
        <div className="pointer-events-none absolute bottom-0 right-0 z-[5] hidden w-[52%] overflow-hidden rounded-none border-l border-t border-[#E2E8F0] bg-white shadow-[0_28px_72px_-24px_rgba(29,57,75,0.22)] lg:block lg:h-[62%] xl:w-[53%]">
          <AnimatePresence mode="sync">
            <motion.img
              key={currentSlide.imageSrc}
              src={currentSlide.imageSrc}
              alt={currentSlide.alt}
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{
                opacity: { duration: 1.1, ease: 'easeInOut' },
                scale: { duration: 5.0, ease: 'easeOut' },
              }}
              className="absolute inset-0 h-full w-full object-cover"
            />
          </AnimatePresence>
        </div>
      </section>

      {/* EXPERIENCE METRICS */}
      <section id="at-a-glance" className="overflow-x-clip bg-white">
        {/* Compact Experience Metrics — Framed with Vertical Rails */}
        <div
          data-rail="all"
          data-line="inset"
          className="tc-band px-5 py-10 md:px-7 md:py-12 lg:px-9"
        >
          <Reveal className="grid grid-cols-1 items-center gap-8 md:grid-cols-4">
            <div>
              <h2 className="font-display text-[#1D394B]">Built on experience.</h2>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium text-[#64748B]">
                <span>Cost-effective</span>
                <span>QA tested</span>
                <span>Data security</span>
              </div>
            </div>

            <div className="border-l border-[#E2E8F0] pl-6">
              <div className="font-display text-4xl font-semibold text-[#366684]">10+</div>
              <div className="mt-1.5 text-sm text-[#475569]">Years of spatial &amp; software delivery</div>
            </div>

            <div className="border-l border-[#E2E8F0] pl-6">
              <div className="font-display text-4xl font-semibold text-[#366684]">100+</div>
              <div className="mt-1.5 text-sm text-[#475569]">Global clients &amp; public partners</div>
            </div>

            <div className="border-l border-[#E2E8F0] pl-6">
              <div className="font-display text-4xl font-semibold text-[#366684]">99.5%</div>
              <div className="mt-1.5 text-sm text-[#475569]">Peer-reviewed QA accuracy benchmark</div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* WHO WE ARE + 4 DELIVERY PILLARS — Seamless rail continuation above Services */}
      <section id="who-we-are" className="overflow-x-clip bg-white">
        <div data-rail="all" className="tc-band">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Intro Column */}
            <Reveal className="flex flex-col justify-between border-b border-[var(--tc-line-color)] lg:col-span-5 lg:border-b-0 lg:border-r">
              <div className="px-5 pt-10 pb-8 md:px-7 md:pt-12 lg:px-9 lg:pt-[52px]">
                <h2 className="tc-hash-heading font-display text-[#1D394B]">
                  One team from capture to delivery.
                </h2>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-[#475569] md:text-[15px]">
                  Headquartered in Bhubaneswar, Odisha, Tecnoglance Consulting brings GIS, LiDAR,
                  survey, AI annotation, and software engineers together under one roof — so your
                  team works with a single accountable delivery partner.
                </p>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-[#475569] md:text-[15px]">
                  From raw drone orthophotos and dense point clouds to verified cadastral layers
                  and custom web platforms, we handle the full production lifecycle end to end.
                </p>
              </div>

              <div>
                {/* Full-width 2×2 Company Facts Table — lines connect flush to left & right rails */}
                <div className="grid grid-cols-2 border-y border-[var(--tc-line-color)]">
                  {COMPANY_FACTS.map((fact, idx) => (
                    <div
                      key={fact.label}
                      className={`py-4 ${idx >= 2 ? 'border-t border-[var(--tc-line-color)]' : ''} ${
                        idx % 2 === 1
                          ? 'border-l border-[var(--tc-line-color)] pl-5 pr-5 md:pl-6 md:pr-7 lg:pr-9'
                          : 'pl-5 pr-4 md:pl-7 md:pr-5 lg:pl-9'
                      }`}
                    >
                      <div className="text-[11px] font-medium tracking-[0.06em] text-[#64748B] uppercase">
                        {fact.label}
                      </div>
                      <div className="mt-1 text-sm font-semibold text-[#1D394B]">
                        {fact.value}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-6 px-5 py-7 md:px-7 md:py-8 lg:px-9 lg:py-9">
                  <Link
                    href="/about"
                    className="group/about inline-flex items-center gap-1.5 border-b border-[#1D394B]/30 pb-0.5 text-sm font-semibold text-[#366684] transition-colors hover:border-[#D78B51] hover:text-[#D78B51]"
                  >
                    <span>About Tecnoglance</span>
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover/about:translate-x-0.5 group-hover/about:-translate-y-0.5" />
                  </Link>
                  <Link
                    href="/contact"
                    className="group/contact inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] transition-colors hover:text-[#1D394B]"
                  >
                    <span>Talk to our team</span>
                    <ChevronRight className="h-4 w-4 transition-transform duration-200 group-hover/contact:translate-x-0.5" />
                  </Link>
                </div>
              </div>
            </Reveal>

            {/* Right 4 Stacked Delivery Pillar Rows */}
            <div className="flex flex-col lg:col-span-7">
              {DELIVERY_PILLARS.map((pillar, idx) => {
                const Icon = pillar.icon;
                return (
                  <Reveal
                    key={pillar.title}
                    delay={idx * 0.05}
                    className={`group flex flex-1 items-start justify-between gap-5 px-5 py-7 transition-colors duration-200 hover:bg-[#F8FAFC] md:px-7 md:py-8 lg:px-9 ${
                      idx > 0 ? 'border-t border-[var(--tc-line-color)]' : ''
                    }`}
                  >
                    <div className="min-w-0">
                      <h3 className="font-display text-base font-semibold tracking-tight text-[#1D394B] transition-colors group-hover:text-[#366684] md:text-[17px]">
                        {pillar.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                        {pillar.description}
                      </p>
                      <p className="mt-2.5 text-xs font-medium text-[#64748B]">
                        {pillar.meta}
                      </p>
                    </div>

                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center border border-[var(--tc-line-color)] bg-white text-[#64748B] transition-colors duration-200 group-hover:border-[#D78B51]/60 group-hover:text-[#D78B51]">
                      <Icon className="h-4 w-4 stroke-[1.7]" aria-hidden="true" />
                    </span>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* SINGLE CLIENT MARQUEE — Rail-free strip between Who We Are and Services */}
      <section className="overflow-x-clip border-t border-[var(--tc-line-color)] bg-white">
        <div
          data-rail="none"
          className="tc-band px-5 py-3.5 md:px-7 md:py-4 lg:px-9"
        >
          <Reveal className="grid grid-cols-1 items-center gap-4 lg:grid-cols-12 lg:gap-6">
            <div className="lg:col-span-5">
              <p className="text-sm font-semibold leading-snug text-[#1D394B] md:text-[15px]">
                Join <span className="text-[#366684]">100+</span> engineering, infrastructure, and
                spatial teams worldwide.
              </p>
            </div>

            <div className="overflow-hidden lg:col-span-7">
              <div className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_14%,black_86%,transparent)]">
                <div className="animate-tc-marquee flex w-max items-center gap-12 py-0.5">
                  {[...CLIENT_LOGOS, ...CLIENT_LOGOS].map((client, idx) => (
                    <div
                      key={`${client.name}-${idx}`}
                      aria-hidden={idx >= CLIENT_LOGOS.length}
                      className="flex shrink-0 items-center gap-2.5 text-[#1D394B]/70 transition-colors hover:text-[#1D394B]"
                    >
                      <span className="font-display text-lg font-semibold tracking-tight whitespace-nowrap">
                        {client.name}
                      </span>
                      <span className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-0.5 font-mono text-[10px] text-[#64748B]">
                        {client.sector}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* WHAT WE DO — Pinned Full-Screen Steel-Blue Rail -> Cards Reveal -> Fade Out */}
      <ServicesScrollySection services={HOME_SERVICES} />

      {/* Production Pipeline Interactive Comparison */}
      <ProductionPipelineSection />

      {/* Raw Aerial to Classified Cadastral Comparison */}
      <RawClassifiedSliderSection />

      {/* SURVEY, BIM, TELECOM & DATA ANNOTATION — Mirrored Scroll-Driven Showcase */}
      <CapabilitiesScrollShowcase />

      {/* OUR PRODUCTS — Scroll-Driven Accordion Showcase */}
      <ProductsScrollShowcase />

      {/* PRECISION IN PRACTICE */}
      <section id="selected-work" className="overflow-x-clip border-t border-[#E2E8F0] bg-white">
        <div
          data-rail="all"
          data-line="inset"
          className="tc-band tc-section-header"
        >
          <Reveal className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <div>
              <h2 className="tc-hash-heading font-display text-[#1D394B]">
                Precision in practice.
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#475569] md:text-[15px]">
                Three examples of how our teams turn complex spatial data into useful information.
              </p>
            </div>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-[4px] border border-[#1D394B]/30 bg-white px-5 py-3 text-sm font-medium text-[#1D394B] transition-colors hover:border-[#1D394B] hover:bg-[#1D394B] hover:text-white"
            >
              <span>View products &amp; work</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Reveal>
        </div>

        <div data-rail="all" className="tc-band px-5 py-10 md:px-7 md:py-12 lg:px-9">
          <div className="grid grid-cols-1 gap-7 md:grid-cols-3">
            {SELECTED_PROJECTS.map((project, idx) => (
              <Reveal key={project.title} delay={idx * 0.08}>
                <Link
                  href={project.to}
                  className="card-tactile group block h-full overflow-hidden"
                >
                  <AbstractVisual
                    motif={project.motif}
                    imageSrc={project.imageSrc}
                    alt={project.title}
                    className="h-56 w-full"
                  />
                  <div className="p-6">
                    <h3 className="font-display text-xl font-bold text-[#1D394B] transition-colors group-hover:text-[#366684]">
                      {project.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                      {project.description}
                    </p>
                    <div className="mt-5 flex items-center justify-between border-t border-[#E2E8F0] pt-4 text-xs font-medium text-[#64748B]">
                      <span>{project.location}</span>
                      <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#366684] group-hover:text-[#DB8D53]">
                        Read more <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CLIENT PERSPECTIVES — Unified Header + Open Infinite Horizontal Marquee */}
      <section id="testimonials" className="overflow-x-clip border-t border-[#E2E8F0] bg-[#F8FAFC]">
        <div
          data-rail="none"
          className="tc-band px-5 py-8 md:px-7 md:py-10 lg:px-9"
        >
          <Reveal className="flex flex-col items-start justify-between gap-3 md:flex-row md:items-end">
            <div>
              <h2 className="tc-hash-heading font-display text-[#1D394B]">
                What clients say.
              </h2>
            </div>
            <Link
              href="/about"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#366684] transition-colors hover:text-[#DB8D53]"
            >
              <span>About Tecnoglance</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Reveal>

          <div className="mt-6 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
            <div className="animate-tc-marquee flex w-max gap-5 py-1">
              {[...TESTIMONIALS, ...TESTIMONIALS].map((t, idx) => (
                <div
                  key={`${t.author}-${idx}`}
                  aria-hidden={idx >= TESTIMONIALS.length}
                  className="card-static flex w-[320px] shrink-0 flex-col justify-between p-5 md:w-[390px] md:p-6"
                >
                  <div>
                    <blockquote className="font-display text-base font-bold leading-snug text-[#1D394B] md:text-[17px]">
                      {t.quote}
                    </blockquote>
                  </div>
                  <p className="mt-4 font-mono text-xs text-[#64748B]">
                    <span className="font-semibold text-[#1D394B]">{t.author}</span> · {t.role}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <ContactBanner />
    </div>
  );
};
