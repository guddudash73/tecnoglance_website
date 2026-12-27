'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const DirectorQuoteScrolly: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const quotePanelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const slot = slotRef.current;
    const panel = quotePanelRef.current;
    if (!section || !slot || !panel) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      let tl: gsap.core.Timeline | null = null;

      const buildTimeline = () => {
        if (tl) {
          tl.scrollTrigger?.kill();
          tl.kill();
          tl = null;
        }

        const sRect = section.getBoundingClientRect();
        const tRect = slot.getBoundingClientRect();
        const target = {
          x: tRect.left - sRect.left,
          y: tRect.top - sRect.top,
          width: section.clientWidth - (tRect.left - sRect.left),
          height: tRect.height,
        };

        const leftItems = section.querySelectorAll('.md-stagger');

        // Start: Full-screen steel-blue quote panel, portrait/info hidden on left
        gsap.set(panel, {
          x: 0,
          y: 0,
          width: section.clientWidth,
          height: window.innerHeight,
          borderTopLeftRadius: '0px',
          borderBottomLeftRadius: '0px',
          boxShadow: '0 0 0 rgba(15, 23, 42, 0)',
        });
        gsap.set(leftItems, { opacity: 0, x: -50 });

        tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: '+=150%',
            pin: true,
            scrub: 1,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        // Smoothly shrink quote panel to flush-right slot (mirrors GlobalReachMap)
        tl.to(
          panel,
          {
            x: target.x,
            y: target.y,
            width: target.width,
            height: target.height,
            borderTopLeftRadius: '0px',
            borderBottomLeftRadius: '0px',
            boxShadow: '0 24px 60px -24px rgba(15, 23, 42, 0.34)',
            duration: 1,
            ease: 'power2.inOut',
          },
          0
        );

        // Reveal MD portrait, name, and role once the quote panel clears the left edge
        tl.to(
          leftItems,
          {
            opacity: 1,
            x: 0,
            duration: 0.36,
            stagger: 0.06,
            ease: 'power2.out',
          },
          0.58
        );
      };

      buildTimeline();

      let resizeTimer: number | undefined;
      const onResize = () => {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(() => {
          buildTimeline();
          ScrollTrigger.refresh();
        }, 160);
      };
      window.addEventListener('resize', onResize, { passive: true });

      return () => {
        window.clearTimeout(resizeTimer);
        window.removeEventListener('resize', onResize);
        if (tl) {
          tl.scrollTrigger?.kill();
          tl.kill();
        }
      };
    });

    mm.add('(max-width: 1023px)', () => {
      gsap.set([panel, ...section.querySelectorAll('.md-stagger')], { clearProps: 'all' });
    });

    const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 250);

    return () => {
      window.clearTimeout(refreshTimer);
      mm.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative flex flex-col-reverse overflow-x-clip bg-white py-16 lg:block lg:h-screen lg:py-0"
    >
      {/* Left White Column — MD Portrait & Details aligned to site vertical rails, centered below navbar */}
      <div className="tc-container-aligned relative z-10 flex h-full items-center pt-10 lg:pt-16">
        <div className="w-full lg:w-[42%]">
          <div className="md-stagger h-44 w-44 overflow-hidden border border-[var(--tc-line-color)] bg-white p-1 will-change-transform sm:h-48 sm:w-48">
            <img
              src={encodeURI('/assets/About/Mr. Dipti Ranjan Nayak portrait.webp')}
              alt="Mr. Dipti Ranjan Nayak"
              className="h-full w-full object-cover object-top"
            />
          </div>
          <h3 className="md-stagger mt-6 font-display !text-2xl font-semibold text-[#1D394B] will-change-transform">
            Mr. Dipti Ranjan Nayak
          </h3>
          <p className="md-stagger mt-1.5 text-sm text-[#526475] will-change-transform">
            Managing Director, Tecnoglance Consulting Pvt. Ltd.
          </p>
        </div>
      </div>

      {/* Invisible Right Slot — flush-right panel centered below 64px navbar (mirrors GlobalReachMap) */}
      <div
        ref={slotRef}
        aria-hidden="true"
        className="pointer-events-none hidden lg:absolute lg:right-0 lg:top-[calc(50%+32px)] lg:block lg:h-[72vh] lg:w-[51%] lg:max-w-[calc(50vw+20px)] lg:-translate-y-1/2"
      />

      {/* Full-Screen -> Extreme-Right Steel-Blue Quote Panel */}
      <div
        ref={quotePanelRef}
        className="rail-steel-depth bg-coord-grid-dark relative flex flex-col justify-center px-8 py-16 text-white md:px-14 lg:absolute lg:left-0 lg:top-0 lg:z-20 lg:h-screen lg:w-full lg:px-16 xl:px-24 will-change-transform"
      >
        <div className="mx-auto w-full max-w-3xl">
          <blockquote className="mt-7 font-display text-2xl font-semibold leading-[1.24] tracking-[-0.025em] text-white md:text-4xl lg:text-[42px]">
            “Our success is measured not only by the projects we deliver, but by the confidence our
            clients place in us.”
          </blockquote>
          <p className="mt-7 font-mono text-xs tracking-[0.08em] text-slate-200/90">
            Mr. Dipti Ranjan Nayak · Managing Director
          </p>
        </div>
      </div>
    </section>
  );
};
