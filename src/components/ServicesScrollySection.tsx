'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

export interface HomeServiceItem {
  title: string;
  description: string;
  to: string;
  imageSrc: string;
}

interface ServicesScrollySectionProps {
  services: HomeServiceItem[];
}

/**
 * Minimal geometric service marks rendered on the deep steel-blue grid.
 */
export const ServiceGlyph: React.FC<{ index: number }> = ({ index }) => {
  const variant = index % 8;

  if (variant === 0) {
    return (
      <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden="true">
        <circle cx="12" cy="12" r="7" className="fill-white/25 transition-colors group-hover:fill-white/40" />
        <circle cx="28" cy="12" r="7" className="fill-white/25 transition-colors group-hover:fill-white/40" />
        <circle cx="12" cy="28" r="7" className="fill-[#7DD3FC] transition-colors group-hover:fill-[#D78B51]" />
        <circle cx="28" cy="28" r="7" className="fill-white/25 transition-colors group-hover:fill-white/40" />
      </svg>
    );
  }

  if (variant === 1) {
    return (
      <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden="true">
        {[4, 10, 16, 22, 28, 34].map((x, i) => (
          <rect
            key={x}
            x={x}
            y="8"
            width="3"
            height="24"
            rx="1"
            className={
              i < 3
                ? 'fill-[#7DD3FC] transition-colors group-hover:fill-[#D78B51]'
                : 'fill-white/25 transition-colors group-hover:fill-white/40'
            }
          />
        ))}
      </svg>
    );
  }

  if (variant === 2) {
    return (
      <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden="true">
        <circle cx="20" cy="20" r="12" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2.5" />
        <circle
          cx="20"
          cy="20"
          r="5"
          className="fill-[#7DD3FC] transition-colors group-hover:fill-[#D78B51]"
        />
        <path d="M20 4v6M20 30v6M4 20h6M30 20h6" stroke="rgba(255,255,255,0.5)" strokeWidth="2" />
      </svg>
    );
  }

  if (variant === 3) {
    return (
      <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden="true">
        <rect x="5" y="5" width="12" height="12" rx="2" className="fill-[#7DD3FC] transition-colors group-hover:fill-[#D78B51]" />
        <rect x="21" y="5" width="14" height="12" rx="2" className="fill-white/25 transition-colors group-hover:fill-white/40" />
        <rect x="5" y="21" width="18" height="14" rx="2" className="fill-white/25 transition-colors group-hover:fill-white/40" />
        <rect x="27" y="21" width="8" height="14" rx="2" className="fill-white/40" />
      </svg>
    );
  }

  if (variant === 4) {
    return (
      <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden="true">
        <rect x="6" y="7" width="28" height="6" rx="1.5" className="fill-[#7DD3FC] transition-colors group-hover:fill-[#D78B51]" />
        <rect x="6" y="17" width="22" height="6" rx="1.5" className="fill-white/40" />
        <rect x="6" y="27" width="14" height="6" rx="1.5" className="fill-white/25" />
      </svg>
    );
  }

  if (variant === 5) {
    return (
      <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden="true">
        <path d="M8 28 A16 16 0 0 1 32 28" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="3" strokeLinecap="round" />
        <path
          d="M13 28 A10 10 0 0 1 27 28"
          fill="none"
          className="stroke-[#7DD3FC] transition-colors group-hover:stroke-[#D78B51]"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="20" cy="29" r="3.5" className="fill-[#7DD3FC] transition-colors group-hover:fill-[#D78B51]" />
      </svg>
    );
  }

  if (variant === 6) {
    return (
      <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden="true">
        <path d="M10 12 L28 12 L20 28 Z" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2.5" />
        <circle cx="10" cy="12" r="4.5" className="fill-[#7DD3FC] transition-colors group-hover:fill-[#D78B51]" />
        <circle cx="28" cy="12" r="4.5" className="fill-white/45" />
        <circle cx="20" cy="28" r="4.5" className="fill-white/25" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden="true">
      {[8, 16, 24, 32].map((x) =>
        [10, 20, 30].map((y, yi) => (
          <circle
            key={`${x}-${y}`}
            cx={x}
            cy={y}
            r="2.5"
            className={
              yi === 1 && (x === 16 || x === 24)
                ? 'fill-[#7DD3FC] transition-colors group-hover:fill-[#D78B51]'
                : 'fill-white/25 transition-colors group-hover:fill-white/40'
            }
          />
        ))
      )}
    </svg>
  );
};

// Asymmetric disruptive bento layout across 3 columns (4 balanced rows: 2+1, 1+2, 1+1+1, 2+1)
const WIDE_INDICES = new Set([0, 3, 7]);
const HAS_LG_RIGHT = new Set([0, 2, 4, 5, 7]);
const HAS_MD_RIGHT = new Set([0, 2, 4, 6]);

export const ServicesScrollySection: React.FC<ServicesScrollySectionProps> = ({ services }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const headerContentRef = useRef<HTMLDivElement>(null);
  const headerLineRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduce) return;

    const ctx = gsap.context(() => {
      const cells = Array.from(section.querySelectorAll<HTMLElement>('.svc-box'));
      const topRails = section.querySelectorAll<HTMLElement>('.svc-rail-top');
      const gridRails = section.querySelectorAll<HTMLElement>('.svc-rail-grid');

      // Initial state: header hidden, lines retracted to start points, contents hidden
      gsap.set(topRails, { scaleY: 0, transformOrigin: 'top center' });
      gsap.set(gridRails, { scaleY: 0, transformOrigin: 'top center' });
      if (headerContentRef.current) {
        gsap.set(headerContentRef.current, { opacity: 0, y: 20 });
      }
      if (headerLineRef.current) {
        gsap.set(headerLineRef.current, { scaleX: 0, transformOrigin: 'left center' });
      }

      cells.forEach((cell) => {
        const hLine = cell.querySelector('.svc-line-h');
        const vLine = cell.querySelector('.svc-line-v');
        const content = cell.querySelector('.svc-content');
        if (hLine) gsap.set(hLine, { scaleX: 0, transformOrigin: 'left center' });
        if (vLine) gsap.set(vLine, { scaleY: 0, transformOrigin: 'top center' });
        if (content) gsap.set(content, { opacity: 0, y: 14 });
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 76%',
          end: 'bottom 88%',
          scrub: 0.55,
        },
      });

      // Step 1: Header outer rails draw down + Header reveals first
      tl.to(topRails, { scaleY: 1, duration: 0.14, ease: 'none' }, 0);

      if (headerContentRef.current) {
        tl.to(
          headerContentRef.current,
          { opacity: 1, y: 0, duration: 0.14, ease: 'power2.out' },
          0.02
        );
      }

      // Step 2: Inset header divider draws left -> right; grid outer rails continue downward seamlessly
      if (headerLineRef.current) {
        tl.to(
          headerLineRef.current,
          { scaleX: 1, duration: 0.14, ease: 'power2.inOut' },
          0.11
        );
      }
      tl.to(gridRails, { scaleY: 1, duration: 0.72, ease: 'none' }, 0.14);

      // Step 3: Each box draws its lines first, THEN reveals its inner content once complete
      const stepStart = 0.16;
      const stepGap = 0.085;

      cells.forEach((cell, i) => {
        const t = stepStart + i * stepGap;
        const hLine = cell.querySelector('.svc-line-h');
        const vLine = cell.querySelector('.svc-line-v');
        const content = cell.querySelector('.svc-content');

        if (vLine) {
          tl.to(vLine, { scaleY: 1, duration: 0.11, ease: 'power2.inOut' }, t);
        }
        if (hLine) {
          tl.to(hLine, { scaleX: 1, duration: 0.12, ease: 'power2.inOut' }, t + 0.02);
        }
        if (content) {
          // Content appears only after its box lines finish drawing
          tl.to(
            content,
            { opacity: 1, y: 0, duration: 0.12, ease: 'power2.out' },
            t + 0.1
          );
        }
      });
    }, section);

    const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 220);

    return () => {
      window.clearTimeout(refreshTimer);
      ctx.revert();
    };
  }, [services.length]);

  return (
    <section
      id="services"
      ref={sectionRef}
      className="tc-rail-dark relative overflow-hidden border-t border-[#E2E8F0] bg-[#1D394B] text-white"
    >
      {/* Top Heading Band (rail lines drawn smoothly by scroll) */}
      <div className="tc-band tc-rail-dark tc-section-header relative z-10">
        <span
          aria-hidden="true"
          className="svc-rail-top pointer-events-none absolute inset-y-0 left-0 w-px bg-[var(--tc-line-color)] will-change-transform"
        />
        <span
          aria-hidden="true"
          className="svc-rail-top pointer-events-none absolute inset-y-0 right-0 w-px bg-[var(--tc-line-color)] will-change-transform"
        />
        <span
          ref={headerLineRef}
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 right-0 h-px bg-[var(--tc-line-color)] will-change-transform"
        />

        <div ref={headerContentRef} className="max-w-3xl will-change-transform">
          <h2 className="tc-hash-heading font-display text-white">
            Services built for real-world scale.
          </h2>
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-200/85 md:text-[15px]">
            Geospatial, survey, BIM, telecom, AI, and software services for every stage of your
            project, handled by dedicated analysts and engineers under one roof.
          </p>
        </div>
      </div>

      {/* Disruptive Asymmetric Bento Grid (4 balanced rows: 2+1, 1+2, 1+1+1, 2+1) */}
      <div className="tc-band tc-rail-dark relative z-10">
        <span
          aria-hidden="true"
          className="svc-rail-grid pointer-events-none absolute inset-y-0 left-0 z-20 w-px bg-[var(--tc-line-color)] will-change-transform"
        />
        <span
          aria-hidden="true"
          className="svc-rail-grid pointer-events-none absolute inset-y-0 right-0 z-20 w-px bg-[var(--tc-line-color)] will-change-transform"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {services
            .map((service, origIdx) => ({ service, origIdx }))
            .map((item, idx, arr) => {
              // Place LiDAR services (left, wide) before Data annotation (right, compact) while keeping original glyphs
              if (idx === 0 && arr.length > 1) return arr[1];
              if (idx === 1 && arr.length > 1) return arr[0];
              return item;
            })
            .map(({ service, origIdx }, idx) => {
            const isWide = WIDE_INDICES.has(idx);
            const hasLgRight = HAS_LG_RIGHT.has(idx);
            const hasMdRight = HAS_MD_RIGHT.has(idx);
            const isLastLgRow = idx >= 7;

            return (
              <div
                key={service.title}
                className={`svc-box relative ${isWide ? 'lg:col-span-2' : 'lg:col-span-1'}`}
              >
                {/* Animated right vertical hairline */}
                <span
                  aria-hidden="true"
                  className={`svc-line-v pointer-events-none absolute inset-y-0 right-0 z-10 hidden w-px bg-[var(--tc-line-color)] will-change-transform ${
                    hasMdRight ? 'md:block' : 'md:hidden'
                  } ${hasLgRight ? 'lg:block' : 'lg:hidden'}`}
                />

                {/* Animated bottom horizontal hairline (omitted on final lg row to avoid doubling) */}
                <span
                  aria-hidden="true"
                  className={`svc-line-h pointer-events-none absolute bottom-0 left-0 right-0 z-10 h-px bg-[var(--tc-line-color)] will-change-transform ${
                    isLastLgRow ? 'lg:hidden' : ''
                  }`}
                />

                <Link
                  href={service.to}
                  className={`svc-content group relative flex h-full flex-col justify-between px-5 py-9 transition-colors duration-250 hover:bg-white/[0.04] md:px-7 md:py-10 lg:px-8 ${
                    isWide ? 'min-h-[260px] lg:min-h-[270px]' : 'min-h-[250px] lg:min-h-[270px]'
                  }`}
                >
                  {/* Subtle coordinate texture solely on wide showcase cards */}
                  {isWide && (
                    <span
                      aria-hidden="true"
                      className="bg-coord-grid-dark pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    />
                  )}

                  <div className="relative z-10 flex items-start">
                    <ServiceGlyph index={origIdx} />
                  </div>

                  <div
                    className={`relative z-10 mt-10 ${
                      isWide
                        ? 'lg:flex lg:items-end lg:justify-between lg:gap-8'
                        : ''
                    }`}
                  >
                    <div className={isWide ? 'max-w-md' : ''}>
                      <h3
                        className={`font-display font-semibold tracking-tight text-white ${
                          isWide ? '!text-[24px] lg:!text-[26px]' : '!text-[21px]'
                        }`}
                      >
                        {service.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-slate-200/80">
                        {service.description}
                      </p>
                    </div>

                    <span className="mt-6 inline-flex shrink-0 items-center gap-1.5 border-b border-white/40 pb-0.5 text-xs font-medium text-white transition-colors group-hover:border-[#D78B51] group-hover:text-[#FDBA74] lg:mt-0">
                      <span>Read more</span>
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </Link>
              </div>
            );
          })}

          {/* 9th Balancing CTA Cell (Row 4, Col 3) */}
          <div className="svc-box relative md:col-span-2 lg:col-span-1">
            <Link
              href="/contact"
              className="svc-content group flex h-full min-h-[250px] flex-col justify-between bg-[#34637D]/28 px-5 py-9 transition-colors duration-250 hover:bg-[#34637D]/48 md:px-7 md:py-10 lg:min-h-[270px] lg:px-8"
            >
              <div className="flex items-start">
                <div className="flex h-9 w-9 items-center justify-center border border-white/25 text-white transition-colors group-hover:border-[#D78B51] group-hover:text-[#FDBA74]">
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </div>

              <div className="mt-10">
                <h3 className="font-display !text-[21px] font-semibold tracking-tight text-white">
                  Need a custom scope?
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-200/80">
                  Tell us about your dataset, timeline, and QA requirements and we will propose
                  the right team.
                </p>
                <span className="mt-6 inline-flex items-center gap-1.5 border-b border-white/40 pb-0.5 text-xs font-medium text-white transition-colors group-hover:border-[#D78B51] group-hover:text-[#FDBA74]">
                  <span>Discuss your project</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
