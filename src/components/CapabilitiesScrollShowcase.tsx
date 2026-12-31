'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { debounce } from '../lib/utils';
import { getServices } from '../lib/cms';

gsap.registerPlugin(ScrollTrigger);

interface CapabilityChapter {
  number: string;
  slug: string;
  name: string;
  category: string;
  metric: string;
  metricLabel: string;
  summary: string;
  deliverables: string;
  imageSrc: string;
  imageAlt: string;
  ctaLabel: string;
  to: string;
}

const DEFAULT_CAPABILITY_CHAPTERS: CapabilityChapter[] = [
  {
    number: '01',
    slug: 'survey',
    name: 'Survey Services',
    category: 'FIELD SURVEY',
    metric: '2–5 cm',
    metricLabel: 'Drone GSD accuracy',
    summary:
      'UAV/Drone Survey, CORS-enabled DGPS, ETS, 3D Laser Scanning, mines, bridges, solar, and corridor surveys.',
    deliverables: 'Drone · DGPS · ETS · Laser Scan',
    imageSrc: '/assets/generated/hero-survey.webp',
    imageAlt: 'Drone LiDAR and DGPS field surveying across terrain corridor',
    ctaLabel: 'Explore',
    to: '/services/survey',
  },
  {
    number: '02',
    slug: 'bim',
    name: 'BIM Services',
    category: 'DIGITAL TWINS',
    metric: 'LOD 200–400',
    metricLabel: '12-stage BIM workflow',
    summary:
      'Coordinated Architectural, Structural & MEP Revit models, Scan-to-BIM, clash detection, and 4D/5D digital twins.',
    deliverables: 'Arch · STR · MEP · Scan-to-BIM',
    imageSrc: '/assets/generated/hero-bim.webp',
    imageAlt: '3D Building Information Modeling structural digital twin',
    ctaLabel: 'Explore',
    to: '/services/bim',
  },
  {
    number: '03',
    slug: 'telecommunications',
    name: 'Telecommunications',
    category: 'NETWORK INFRASTRUCTURE',
    metric: 'OSP / FTTH',
    metricLabel: 'Design to GIS as-built',
    summary:
      'FTTH/HLD/LLD design, conduit & DOT permit drawings, O-Calc/PoleForeman PLA, make-ready, and GIS posting.',
    deliverables: 'FTTH · PLA · Make-Ready · As-Built',
    imageSrc: '/assets/generated/service-telecom.webp',
    imageAlt: 'Telecommunications fiber and wireless network infrastructure mapping',
    ctaLabel: 'Explore',
    to: '/services/telecommunications',
  },
  {
    number: '04',
    slug: 'data-annotation',
    name: 'Data Annotation',
    category: 'AI & COMPUTER VISION',
    metric: '8,000+ mi',
    metricLabel: 'Powerline & LiDAR annotated',
    summary:
      '3D point clouds, LiDAR sequences, ADAS, aerial imagery, video, and multilingual text with multi-stage QA/QC.',
    deliverables: '3D Clouds · ADAS · Powerline · Text',
    imageSrc: '/assets/generated/industry-mobility.webp',
    imageAlt: 'Autonomous driving street scene with 3D bounding box annotations',
    ctaLabel: 'Explore',
    to: '/services/data-annotation',
  },
];

const CMS_CAPABILITIES = getServices()
  .filter((s) => s.showInCapabilities === true)
  .map((s, idx) => ({
    number: String(idx + 1).padStart(2, '0'),
    slug: s.slug,
    name: s.title,
    category: s.capabilityCategory || s.discipline.toUpperCase(),
    metric: s.capabilityMetric || s.caption.split('/')[0].trim(),
    metricLabel: s.capabilityMetricLabel || s.discipline,
    summary: s.homeDescription || s.subtitle,
    deliverables:
      s.capabilityDeliverables ||
      s.capabilities
        .slice(0, 3)
        .map((c) => c.title)
        .join(' · '),
    imageSrc: s.capabilityImageSrc || s.imageSrc,
    imageAlt: s.title,
    ctaLabel: 'Explore',
    to: `/services/${s.slug}`,
  }));

const CAPABILITY_CHAPTERS: CapabilityChapter[] =
  CMS_CAPABILITIES.length > 0 ? CMS_CAPABILITIES : DEFAULT_CAPABILITY_CHAPTERS;

interface CardEdgeRefs {
  right: HTMLSpanElement | null;
  bottom: HTMLSpanElement | null;
  left: HTMLSpanElement | null;
  top: HTMLSpanElement | null;
  boxWrap: HTMLDivElement | null;
}

const segProgress = (t: number, start: number, end: number) =>
  Math.max(0, Math.min(1, (t - start) / (end - start)));

const MAX_STEP = 0.015;

/**
 * Sticky Split Editorial Showcase for Survey, BIM, Telecom, and Data Annotation.
 * Desktop: Clean image frame on the LEFT (smoothly glides to vertically center with the active item);
 * all 4 editorial items visible on the RIGHT with a smooth sliding left accent bar.
 * Pure GPU opacity/transform cross-fade eliminates all image-switching glitches.
 */
export const CapabilitiesScrollShowcase: React.FC = () => {
  const runwayRef = useRef<HTMLDivElement>(null);
  const stageColRef = useRef<HTMLDivElement>(null);
  const imageWrapRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const edgeRefs = useRef<CardEdgeRefs[]>([]);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const targetProgressRef = useRef(0);
  const smoothProgressRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [imgShiftY, setImgShiftY] = useState(0);

  const measureImageShift = useCallback((idx: number) => {
    if (document.documentElement.dataset.tcAnchorScrolling === '1') return;
    const col = stageColRef.current;
    const imgWrap = imageWrapRef.current;
    const row = itemRefs.current[idx];
    if (!col || !imgWrap || !row || window.innerWidth < 1024) {
      setImgShiftY(0);
      return;
    }
    const colH = col.clientHeight;
    const wrapH = imgWrap.offsetHeight;
    if (!colH || !wrapH) return;
    // Target the exact vertical midpoint of the active right-column row
    const rowCenter = row.offsetTop + row.offsetHeight * 0.5;
    const rawShift = rowCenter - colH * 0.5;
    const maxShift = Math.max(0, (colH - wrapH) * 0.5 - 24);
    setImgShiftY(Math.max(-maxShift, Math.min(maxShift, rawShift)));
  }, []);

  const applyProgress = useCallback((progress: number) => {
    const count = CAPABILITY_CHAPTERS.length;
    const clamped = Math.max(0, Math.min(1, progress));
    const scaled = clamped * count;
    const active = Math.min(count - 1, Math.floor(scaled * 0.9999));

    for (let i = 0; i < count; i++) {
      const edges = edgeRefs.current[i];
      if (!edges) continue;

      if (i < active) {
        // Passed cards keep ONLY their right outer rail lit -> single unbroken trail from top (01)
        if (edges.right) {
          edges.right.style.transform = 'scaleY(1)';
          edges.right.style.opacity = '0.45';
        }
        if (edges.boxWrap) edges.boxWrap.style.opacity = '0';
      } else if (i === active) {
        const local = Math.max(0, Math.min(1, scaled - i));
        // ONE continuous clockwise stroke flowing straight from the right rail above:
        // Right (top->bottom) -> Bottom (right->left) -> Left (bottom->top) -> Top (left->right)
        const pRight = segProgress(local, 0.0, 0.22);
        const pBottom = segProgress(local, 0.22, 0.44);
        const pLeft = segProgress(local, 0.44, 0.66);
        const pTop = segProgress(local, 0.66, 0.88);

        if (edges.right) {
          edges.right.style.transform = `scaleY(${pRight})`;
          edges.right.style.opacity = '1';
        }
        if (edges.boxWrap) edges.boxWrap.style.opacity = '1';
        if (edges.bottom) edges.bottom.style.transform = `scaleX(${pBottom})`;
        if (edges.left) edges.left.style.transform = `scaleY(${pLeft})`;
        if (edges.top) edges.top.style.transform = `scaleX(${pTop})`;
      } else {
        // Upcoming cards stay completely unlit
        if (edges.right) {
          edges.right.style.transform = 'scaleY(0)';
          edges.right.style.opacity = '0';
        }
        if (edges.boxWrap) edges.boxWrap.style.opacity = '0';
      }
    }

    setActiveIdx((prev) => (prev !== active ? active : prev));
  }, []);

  const startSmoothing = useCallback(() => {
    if (rafRef.current !== null) return;
    const step = () => {
      const target = targetProgressRef.current;
      const current = smoothProgressRef.current;
      const diff = target - current;

      if (Math.abs(diff) < 0.0005) {
        smoothProgressRef.current = target;
        applyProgress(target);
        rafRef.current = null;
        return;
      }

      const rawDelta = diff * 0.12;
      const stepDelta = Math.max(-MAX_STEP, Math.min(MAX_STEP, rawDelta));
      const next = current + stepDelta;
      smoothProgressRef.current = next;
      applyProgress(next);
      rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
  }, [applyProgress]);

  useEffect(() => {
    measureImageShift(activeIdx);
  }, [activeIdx, measureImageShift]);

  useEffect(() => {
    const onResize = debounce(() => measureImageShift(activeIdx), 120);
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      onResize.cancel();
      window.removeEventListener('resize', onResize);
    };
  }, [activeIdx, measureImageShift]);

  useEffect(() => {
    const runway = runwayRef.current;
    if (!runway) return;

    const computeLockedProgress = (): number => {
      const rect = runway.getBoundingClientRect();
      const navBottom = 64;
      // Strictly 0 until the sticky runway physically locks flush under the 64px navbar
      if (rect.top > navBottom) return 0;
      const scrollable = Math.max(1, rect.height - (window.innerHeight - navBottom));
      return Math.max(0, Math.min(1, (navBottom - rect.top) / scrollable));
    };

    const syncFromScroll = (immediate = false) => {
      const next = computeLockedProgress();
      targetProgressRef.current = next;
      if (immediate || document.documentElement.dataset.tcAnchorScrolling === '1') {
        smoothProgressRef.current = next;
        applyProgress(next);
      } else {
        startSmoothing();
      }
    };

    const st = ScrollTrigger.create({
      trigger: runway,
      start: 'top 64px',
      end: 'bottom bottom',
      scrub: true,
      invalidateOnRefresh: true,
      onUpdate: () => syncFromScroll(false),
      onRefresh: () => syncFromScroll(true),
    });
    scrollTriggerRef.current = st;
    syncFromScroll(true);

    const onScroll = () => syncFromScroll(false);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
      measureImageShift(0);
      syncFromScroll(true);
    }, 250);

    return () => {
      window.clearTimeout(refreshTimer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      scrollTriggerRef.current = null;
      st.kill();
    };
  }, [applyProgress, startSmoothing, measureImageShift]);

  const handleSelect = (idx: number) => {
    setActiveIdx(idx);
    const runway = runwayRef.current;
    if (runway) {
      const count = CAPABILITY_CHAPTERS.length;
      const targetProgress = (idx + 0.08) / count;
      const rect = runway.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - (window.innerHeight - 64));
      const y = window.scrollY + rect.top - 64 + targetProgress * scrollable;
      targetProgressRef.current = targetProgress;
      startSmoothing();
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  return (
    <section
      id="capabilities"
      className="relative border-t border-[#E2E8F0] bg-white"
    >
      {/* Mobile & Tablet (< lg): Unified header scrolls naturally above the pinned showcase,
          giving the sticky scroll-animated image & cards generous breathing room */}
      <div
        data-rail="all"
        data-line="inset"
        className="tc-band tc-section-header lg:hidden"
      >
        <div className="flex flex-col items-start justify-between gap-3 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <h2 className="tc-hash-heading font-display text-[#1D394B]">
              Utility survey, 3D modeling &amp; AI data.
            </h2>
            <p className="mt-2.5 text-[14px] leading-relaxed text-[#475569] md:text-[15px]">
              Four core capabilities spanning survey capture, 3D modeling, telecom infrastructure,
              and AI training data.
            </p>
          </div>
          <Link
            href="/#services"
            className="group/all inline-flex shrink-0 items-center gap-1.5 pl-[calc(0.82*var(--tc-h2-size))] text-sm font-semibold text-[#366684] transition-colors hover:text-[#D78B51] md:pl-0"
          >
            <span>View all services</span>
            <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover/all:translate-x-0.5 group-hover/all:-translate-y-0.5" />
          </Link>
        </div>
      </div>

      <div
        ref={runwayRef}
        className="relative h-[calc(100svh-64px+240svh)] lg:h-[calc(100vh-64px+300vh)]"
      >
      {/* Unified native CSS sticky scroll-driven showcase across mobile, tablet, and desktop */}
      <div className="sticky top-[64px] flex h-[calc(100svh-64px)] flex-col overflow-hidden bg-white lg:h-[calc(100vh-64px)]">
        {/* Desktop Header Band (lives inside sticky panel on >= lg, unchanged) */}
        <div
          data-rail="all"
          data-line="inset"
          className="tc-band tc-section-header cap-header hidden shrink-0 lg:block"
        >
          <div className="flex flex-row items-end justify-between gap-3">
            <div className="max-w-2xl">
              <h2 className="tc-hash-heading font-display text-[#1D394B]">
                Utility survey, 3D modeling &amp; AI data.
              </h2>
              <p className="mt-2 text-[15px] leading-relaxed text-[#475569]">
                Four core capabilities spanning survey capture, 3D modeling, telecom infrastructure,
                and AI training data.
              </p>
            </div>
            <Link
              href="/#services"
              className="group/all hidden shrink-0 items-center gap-1.5 text-sm font-semibold text-[#366684] transition-colors hover:text-[#D78B51] md:inline-flex"
            >
              <span>View all services</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover/all:translate-x-0.5 group-hover/all:-translate-y-0.5" />
            </Link>
          </div>
        </div>

        {/* Split Showcase: Image LEFT (vertically centered to active item) + Items RIGHT */}
        <div data-rail="all" className="tc-band flex min-h-0 flex-1 flex-col">
          <div className="flex min-h-0 flex-1 flex-col lg:grid lg:grid-cols-12">
            {/* LEFT Column: Clean Framed Image Stage — grows smoothly on tall phones, glides on desktop */}
            <div
              ref={stageColRef}
              className="relative flex min-h-[190px] flex-1 overflow-hidden border-b border-[var(--tc-line-color)] bg-white p-3 sm:p-4 lg:col-span-7 lg:min-h-0 lg:items-center lg:justify-center lg:border-b-0 lg:p-6 xl:p-8"
            >
              <div
                ref={imageWrapRef}
                className="cap-image-wrap flex h-full w-full items-center will-change-transform lg:block lg:h-auto"
                style={{
                  transform: `translate3d(0, ${imgShiftY}px, 0)`,
                  transition: 'transform 0.54s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                {/* Glitch-free GPU opacity cross-fade stack */}
                <div className="cap-image-frame relative isolate h-full max-h-[390px] w-full overflow-hidden border border-[var(--tc-line-color)] bg-[#F8FAFC] sm:max-h-[430px] lg:h-auto lg:aspect-[16/10] lg:max-h-[calc(100vh-240px)]">
                  {CAPABILITY_CHAPTERS.map((item, idx) => {
                    const isActive = idx === activeIdx;
                    return (
                      <img
                        key={item.slug}
                        src={item.imageSrc}
                        alt={item.imageAlt}
                        aria-hidden={!isActive}
                        loading="lazy"
                        decoding="async"
                        style={{
                          zIndex: idx,
                          opacity: isActive ? 1 : 0,
                          transform: isActive ? 'scale(1)' : 'scale(1.028)',
                          transition:
                            'opacity 0.44s cubic-bezier(0.22, 1, 0.36, 1), transform 0.62s cubic-bezier(0.22, 1, 0.36, 1)',
                        }}
                        className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover [backface-visibility:hidden] will-change-[opacity,transform]"
                      />
                    );
                  })}
                </div>

                {/* Minimal Bottom Progress Indicators (moves cleanly with the frame) */}
                <div className="mt-3 hidden items-center justify-end lg:flex">
                  <div className="flex items-center gap-1.5">
                    {CAPABILITY_CHAPTERS.map((item, idx) => (
                      <button
                        key={item.slug}
                        type="button"
                        onClick={() => handleSelect(idx)}
                        aria-label={`Jump to ${item.name}`}
                        className="relative h-4 w-7 cursor-pointer bg-transparent focus:outline-none"
                      >
                        <span
                          className={`absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 transition-colors duration-300 ${
                            idx === activeIdx
                              ? 'bg-accent-gradient'
                              : idx < activeIdx
                                ? 'bg-[#366684]/55'
                                : 'bg-[var(--tc-line-color)] hover:bg-[#64748B]/50'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT Column: Clean Editorial Items Stack (balanced height on tall phones, full stack on desktop) */}
            <div className="relative flex shrink-0 flex-col overflow-hidden lg:col-span-5 lg:min-h-0 lg:shrink lg:flex-none lg:border-l lg:border-[var(--tc-line-color)]">
              {CAPABILITY_CHAPTERS.map((item, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <div
                    key={item.slug}
                    ref={(el) => {
                      itemRefs.current[idx] = el;
                    }}
                    onClick={() => handleSelect(idx)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleSelect(idx);
                      }
                    }}
                    className={`cap-card group relative cursor-pointer px-4 transition-colors duration-300 focus:outline-none sm:px-5 md:px-7 lg:flex lg:flex-col lg:justify-center lg:px-7 xl:px-8 ${
                      idx > 0 ? 'border-t border-[var(--tc-line-color)]' : ''
                    } ${
                      isActive
                        ? 'cap-card-active shrink-0 bg-[#F8FAFC] py-4 sm:py-5 lg:flex-1 lg:py-3.5'
                        : 'cap-card-inactive shrink-0 bg-white py-3.5 hover:bg-[#F8FAFC]/60 sm:py-4 lg:flex-1 lg:py-3'
                    }`}
                  >
                    {/* Single unified line: RIGHT rail stays lit on passed cards; wraps all 4 sides on active card */}
                    <span
                      ref={(el) => {
                        edgeRefs.current[idx] = {
                          ...edgeRefs.current[idx],
                          right: el,
                        };
                      }}
                      aria-hidden="true"
                      style={{
                        transform: 'scaleY(0)',
                        transformOrigin: 'top center',
                        opacity: idx === 0 ? 1 : 0,
                      }}
                      className="bg-accent-gradient-v pointer-events-none absolute -right-px inset-y-0 z-20 w-[1.5px] transition-opacity duration-300 ease-out will-change-transform"
                    />
                    <div
                      ref={(el) => {
                        edgeRefs.current[idx] = {
                          ...edgeRefs.current[idx],
                          boxWrap: el,
                        };
                      }}
                      aria-hidden="true"
                      style={{ opacity: idx === 0 ? 1 : 0 }}
                      className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300 ease-out"
                    >
                      {/* 2. Bottom edge: right -> left */}
                      <span
                        ref={(el) => {
                          edgeRefs.current[idx] = {
                            ...edgeRefs.current[idx],
                            bottom: el,
                          };
                        }}
                        style={{ transform: 'scaleX(0)', transformOrigin: 'right center' }}
                        className="bg-accent-gradient absolute bottom-0 inset-x-0 h-[1.5px] will-change-transform"
                      />
                      {/* 3. Left edge: bottom -> top */}
                      <span
                        ref={(el) => {
                          edgeRefs.current[idx] = {
                            ...edgeRefs.current[idx],
                            left: el,
                          };
                        }}
                        style={{ transform: 'scaleY(0)', transformOrigin: 'bottom center' }}
                        className="bg-accent-gradient-v absolute -left-px inset-y-0 w-[1.5px] will-change-transform"
                      />
                      {/* 4. Top edge: left -> right */}
                      <span
                        ref={(el) => {
                          edgeRefs.current[idx] = {
                            ...edgeRefs.current[idx],
                            top: el,
                          };
                        }}
                        style={{ transform: 'scaleX(0)', transformOrigin: 'left center' }}
                        className="bg-accent-gradient absolute -top-px inset-x-0 h-[1.5px] will-change-transform"
                      />
                    </div>

                    <div
                      className="transition-opacity duration-400"
                      style={{ opacity: isActive ? 1 : 0.42 }}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-[10px] font-medium tracking-[0.09em] text-[#64748B] uppercase">
                          {item.category}
                        </span>
                        {!isActive && (
                          <span className="cap-card-metric-inline text-[11px] font-medium text-[#366684] tabular-nums lg:hidden">
                            {item.metric}
                          </span>
                        )}
                      </div>

                      <h3 className="mt-0.5 font-display text-[14.5px] font-semibold leading-tight tracking-tight text-[#1D394B] sm:mt-1 sm:text-[16px] md:text-[17px] xl:text-[18px]">
                        {item.name}
                      </h3>

                      {/* Expanded on active card; full stack on tall desktops; compact auto-expand on short laptops & mobile */}
                      <div className={isActive ? 'block' : 'cap-card-details hidden lg:block'}>
                        <p className="mt-1.5 text-[13px] leading-relaxed text-[#475569] sm:text-[13.5px] lg:mt-1 lg:text-[13px]">
                          {item.summary}
                        </p>

                        <div className="mt-3 flex items-center justify-between gap-3 border-t border-[var(--tc-line-color)] pt-2.5 sm:mt-3.5 lg:mt-2 lg:pt-2">
                          <div className="flex min-w-0 items-baseline gap-2">
                            <span className="font-display text-sm font-semibold text-[#366684] tabular-nums">
                              {item.metric}
                            </span>
                            <span className="truncate text-[11px] text-[#64748B]">
                              {item.metricLabel}
                            </span>
                          </div>

                          <Link
                            href={item.to}
                            onClick={(e) => e.stopPropagation()}
                            className="group/link inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#1D394B] transition-colors hover:text-[#D78B51]"
                          >
                            <span>{item.ctaLabel}</span>
                            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      </div>
    </section>
  );
};
