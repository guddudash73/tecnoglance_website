'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { getProducts } from '../lib/cms';

const SHOWCASE_PRODUCTS = getProducts();

gsap.registerPlugin(ScrollTrigger);

const CLOSED_ROW_H = 52;
const DWELL_START = 0.14; // Clean lock-in pause at each dot before advancing
const TRAVEL_END = 0.88;  // Crisp symmetric pause on arrival (identical up & down)
const MAX_STEP = 0.015;   // Caps fast wheel/trackpad flicks equally going up & down

const computeLockedProgress = (el: HTMLElement): number => {
  const rect = el.getBoundingClientRect();
  const navBottom = 64;
  // Strictly 0 until the sticky runway physically locks flush under the 64px navbar
  if (rect.top > navBottom) return 0;
  const scrollable = Math.max(1, rect.height - (window.innerHeight - navBottom));
  return Math.max(0, Math.min(1, (navBottom - rect.top) / scrollable));
};

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const computeSegmentFill = (local: number) => {
  if (local <= DWELL_START) return 0;
  if (local >= TRAVEL_END) return 1;
  return easeInOutCubic((local - DWELL_START) / (TRAVEL_END - DWELL_START));
};

export const ProductsScrollShowcase: React.FC = () => {
  const runwayRef = useRef<HTMLDivElement>(null);
  const railSegRefs = useRef<(HTMLDivElement | null)[]>([]);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const targetProgressRef = useRef(0);
  const smoothProgressRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  // Pure GPU-composited per-segment update with dwell at each dot and eased travel
  const applyProgress = useCallback((progress: number) => {
    const count = SHOWCASE_PRODUCTS.length;
    const clamped = Math.max(0, Math.min(1, progress));
    const scaled = clamped * count;
    const active = Math.min(count - 1, Math.floor(scaled * 0.9999));

    for (let i = 0; i < count; i++) {
      const seg = railSegRefs.current[i];
      if (!seg) continue;
      let fill = 0;
      if (i < active) {
        fill = 1;
      } else if (i === active) {
        const local = scaled - i;
        fill = computeSegmentFill(local);
      } else {
        fill = 0;
      }
      seg.style.transform = `scaleY(${fill})`;
    }

    setActiveIdx((prev) => (prev !== active ? active : prev));
  }, []);

  // Velocity-damped rAF loop: stays buttery even on fast trackpad/wheel flicks
  // and stops automatically (0% idle CPU) once converged.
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

      // Smooth symmetric exponential damping with capped step speed for both up & down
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
    const runway = runwayRef.current;
    if (!runway) return;

    const syncFromScroll = (immediate = false) => {
      const next = computeLockedProgress(runway);
      targetProgressRef.current = next;
      if (immediate) {
        smoothProgressRef.current = next;
        applyProgress(next);
      } else {
        startSmoothing();
      }
    };

    // Keep live scroll-locked progress synced alongside ScrollTrigger so dynamic sections
    // or resizing can never trigger the amber rail / card switch before the panel locks.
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
  }, [applyProgress, startSmoothing]);

  const handleSelect = (idx: number) => {
    setActiveIdx(idx);
    const runway = runwayRef.current;
    if (runway) {
      const count = SHOWCASE_PRODUCTS.length;
      // Land cleanly inside the dwell zone so the line rests right on the chosen dot
      const targetProgress = (idx + 0.05) / count;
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
      id="products"
      className="relative border-t border-[#E2E8F0] bg-white"
    >
      {/* Mobile & Tablet (< lg): Unified header scrolls naturally above the pinned showcase,
          giving the sticky scroll-animated cards & 16:9 screenshots the full viewport height */}
      <div
        data-rail="all"
        data-line="inset"
        className="tc-band tc-section-header lg:hidden"
      >
        <div className="max-w-3xl">
          <h2 className="tc-hash-heading font-display text-[#1D394B]">
            Run daily operations on platforms that adapt to your team.
          </h2>
          <p className="mt-2.5 text-[14px] leading-relaxed text-[#475569]">
            Scroll to step through each platform — or click any item to inspect it directly.
          </p>
        </div>
      </div>

      <div
        ref={runwayRef}
        className="relative h-[calc(100svh-64px+260svh)] lg:h-[calc(100vh-64px+340vh)]"
      >
      {/* Unified native CSS sticky scroll-driven showcase across mobile, tablet, and desktop */}
      <div className="sticky top-[64px] flex h-[calc(100svh-64px)] flex-col overflow-hidden bg-white lg:h-[calc(100vh-64px)] lg:min-h-[600px]">
        {/* Desktop Header Band (lives inside sticky panel on >= lg, unchanged) */}
        <div
          data-rail="all"
          data-line="inset"
          className="tc-band tc-section-header hidden shrink-0 lg:block"
        >
          <div className="max-w-3xl">
            <h2 className="tc-hash-heading font-display text-[#1D394B]">
              Run daily operations on platforms that adapt to your team.
            </h2>
            <p className="mt-2 text-[15px] leading-relaxed text-[#475569]">
              Scroll to step through each platform — or click any item to inspect it directly.
            </p>
          </div>
        </div>

      {/* Split Scroll-Driven Accordion Showcase */}
      <div data-rail="all" className="tc-band flex min-h-0 flex-1 flex-col">
        <div className="flex min-h-0 flex-1 flex-col lg:grid lg:grid-cols-12">
          {/* Left Column: Open Typographic Accordion anchored to Left Vertical Rail */}
          <div className="relative flex min-h-0 flex-1 flex-col lg:col-span-5 lg:flex-none lg:border-r lg:border-[var(--tc-line-color)]">
            {SHOWCASE_PRODUCTS.map((product, idx) => {
              const isActive = idx === activeIdx;
              const isReached = idx <= activeIdx;
              const isLast = idx === SHOWCASE_PRODUCTS.length - 1;

              return (
                <div
                  key={product.slug}
                  style={{
                    flexGrow: isActive ? 1 : 0,
                    flexShrink: 0,
                    flexBasis: `${CLOSED_ROW_H}px`,
                  }}
                  className={`relative flex flex-col transition-[flex-grow,background-color] duration-[460ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    !isLast ? 'border-b border-[var(--tc-line-color)]' : ''
                  } ${isActive ? 'bg-[#F8FAFC]' : 'bg-white'}`}
                >
                  {/* Unclipped Left-Rail Segment: dot[i] center -> dot[i+1] center (or bottom border) */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute -left-[1px] top-[26px] z-20 w-[2px] ${
                      isLast ? 'bottom-0' : '-bottom-[26px]'
                    }`}
                  >
                    <div
                      ref={(el) => {
                        railSegRefs.current[idx] = el;
                      }}
                      style={{ transform: 'scaleY(0)', transformOrigin: 'top center' }}
                      className="bg-accent-gradient-v h-full w-full opacity-40 will-change-transform"
                    />
                  </div>

                  {/* Unclipped Full Circular SVG Dot centered strictly on the Left Vertical Rail */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-[7.5px] top-[26px] z-30 flex h-[14px] w-[14px] -translate-y-1/2 items-center justify-center"
                  >
                    <svg viewBox="0 0 14 14" className="h-[14px] w-[14px] overflow-visible">
                      <circle
                        cx="7"
                        cy="7"
                        r="6.2"
                        fill="none"
                        stroke="#D78B51"
                        strokeWidth="1.2"
                        style={{
                          opacity: isActive ? 0.5 : 0,
                          transform: isActive ? 'scale(1.25)' : 'scale(0.55)',
                          transformOrigin: '7px 7px',
                          transition:
                            'opacity 0.36s cubic-bezier(0.22, 1, 0.36, 1), transform 0.42s cubic-bezier(0.22, 1, 0.36, 1)',
                        }}
                      />
                      <circle
                        cx="7"
                        cy="7"
                        r="3.8"
                        style={{
                          fill: isReached ? '#D78B51' : '#CBD5E1',
                          transform: isActive ? 'scale(1.18)' : 'scale(0.9)',
                          transformOrigin: '7px 7px',
                          transition:
                            'fill 0.34s ease, transform 0.38s cubic-bezier(0.22, 1, 0.36, 1)',
                        }}
                      />
                    </svg>
                  </span>

                  {/* Clipped Inner Row Content (keeps dots & rail completely unclipped) */}
                  <div className="relative flex flex-1 flex-col overflow-hidden">
                    {/* Accordion Header Row — Fixed 52px */}
                    <button
                      type="button"
                      onClick={() => handleSelect(idx)}
                      aria-expanded={isActive}
                      className="group relative flex h-[52px] w-full shrink-0 cursor-pointer items-center gap-3 pl-6 pr-5 text-left focus:outline-none md:pl-8 md:pr-7 lg:pl-9 lg:pr-8"
                    >
                      <span
                        className={`min-w-0 truncate font-display font-semibold tracking-[-0.02em] transition-colors duration-300 ${
                          isActive
                            ? 'text-accent-gradient text-[18px] md:text-[20px]'
                            : 'text-[15px] text-[#64748B] group-hover:text-[#1D394B] md:text-[16px]'
                        }`}
                      >
                        {product.name}
                      </span>
                    </button>

                    {/* Pre-mounted Body — Pure GPU opacity + transform on all viewports */}
                    <div
                      aria-hidden={!isActive}
                      className={`absolute inset-x-0 bottom-0 top-[46px] flex flex-col justify-between pt-0.5 pb-5 pl-6 pr-5 sm:pb-6 md:pl-8 md:pr-7 lg:top-[42px] lg:pt-0 lg:pb-8 lg:pl-9 lg:pr-8 ${
                        isActive ? 'pointer-events-auto' : 'pointer-events-none'
                      }`}
                      style={{
                        opacity: isActive ? 1 : 0,
                        transform: isActive ? 'translate3d(0, 0, 0)' : 'translate3d(0, 10px, 0)',
                        transition: isActive
                          ? 'opacity 0.3s cubic-bezier(0.22, 1, 0.36, 1) 0.1s, transform 0.38s cubic-bezier(0.22, 1, 0.36, 1) 0.08s'
                          : 'opacity 0.16s ease, transform 0.2s ease',
                      }}
                    >
                      <div className="flex min-h-0 flex-1 flex-col">
                        <div className="mb-1.5 shrink-0 text-[10px] font-medium tracking-[0.1em] text-[#D78B51] uppercase sm:mb-2 md:mb-2.5 md:text-[11px]">
                          {product.category}
                        </div>
                        <p className="shrink-0 text-[13.5px] leading-relaxed text-[#475569] sm:text-[14.5px] md:text-[15px]">
                          {product.summary}
                        </p>

                        {/* Clean inline metric row */}
                        <div className="mt-4 grid shrink-0 grid-cols-2 gap-4 border-t border-[var(--tc-line-color)] pt-4 sm:mt-5 sm:gap-6 sm:pt-4 md:mt-6 md:pt-5">
                          {product.stats.slice(0, 2).map((stat) => (
                            <div key={stat.label}>
                              <div className="font-display text-[22px] font-semibold tracking-tight text-[#1D394B] tabular-nums sm:text-2xl md:text-[26px]">
                                {stat.value}
                              </div>
                              <p className="mt-0.5 text-[11px] leading-snug text-[#64748B] md:text-xs">
                                {stat.label}
                              </p>
                            </div>
                          ))}
                        </div>

                        {/* Mobile & Tablet Inline 16:9 Screenshot — centered evenly between stats and CTA */}
                        <div className="my-4 flex min-h-0 flex-1 items-center justify-center sm:my-5 lg:hidden">
                          <img
                            src={product.imageSrc}
                            alt={product.name}
                            loading="lazy"
                            decoding="async"
                            className="block aspect-[16/9] h-auto max-h-full w-auto max-w-full border border-[var(--tc-line-color)] object-contain"
                          />
                        </div>
                      </div>

                      <div className="shrink-0 pt-1 md:mt-6 md:pt-0">
                        <Link
                          href={`/products/${product.slug}`}
                          tabIndex={isActive ? 0 : -1}
                          className="group/link inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#D78B51] transition-colors hover:text-[#1D394B] md:text-sm"
                        >
                          <span>Explore {product.brand.toLowerCase()}</span>
                          <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column: Image Only — Vertically Centered to the Active Open Item (Desktop) */}
          <div className="relative hidden min-h-[480px] items-center justify-center overflow-hidden bg-white p-6 lg:col-span-7 lg:flex lg:p-8 xl:p-10">
            <div
              className="relative aspect-[16/10] w-full overflow-hidden border border-[var(--tc-line-color)] bg-white will-change-transform"
              style={{
                transform: `translate3d(0, ${
                  ((activeIdx - (SHOWCASE_PRODUCTS.length - 1) / 2) * CLOSED_ROW_H)
                }px, 0)`,
                transition: 'transform 0.46s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              {SHOWCASE_PRODUCTS.map((product, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <img
                    key={product.slug}
                    src={product.imageSrc}
                    alt={product.name}
                    aria-hidden={!isActive}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover will-change-[opacity,transform]"
                    style={{
                      opacity: isActive ? 1 : 0,
                      transform: isActive ? 'scale(1)' : 'scale(1.03)',
                      transition:
                        'opacity 0.45s cubic-bezier(0.22, 1, 0.36, 1), transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
      </div>
      </div>
    </section>
  );
};
