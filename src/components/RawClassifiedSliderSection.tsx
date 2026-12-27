'use client';

import React from 'react';
import { Reveal } from './AbstractPageTransition';
import { BeforeAfterSlider } from './ui';

export const RawClassifiedSliderSection: React.FC = () => {
  return (
    <section id="raw-classified" className="relative overflow-hidden bg-white">
      <div data-rail="all" className="tc-band grid grid-cols-1 lg:grid-cols-12">
        {/* Left Framed Interactive Before/After Slider (below copy on mobile) */}
        <div className="order-2 border-t border-[var(--tc-line-color)] bg-white p-4 sm:p-5 lg:order-1 lg:col-span-7 lg:border-r lg:border-t-0 lg:p-6">
          <BeforeAfterSlider
            beforeSrc="/assets/raw-aerial.webp"
            beforeAlt="Raw aerial drone imagery"
            beforeLabel="Raw"
            afterSrc="/assets/raw-classified.webp"
            afterAlt="Classified parcel boundaries and land-use map"
            afterLabel="Classified"
            backgroundClassName="bg-[#141416]"
          />
        </div>

        {/* Right Clean Editorial Copy (above slider on mobile) */}
        <Reveal className="order-1 flex flex-col justify-center px-5 py-10 md:px-7 md:py-12 lg:order-2 lg:col-span-5 lg:px-9">
          <div className="mb-2 text-[11px] font-medium tracking-[0.1em] text-[#D78B51] uppercase">
            GIS &amp; Cadastral Mapping
          </div>
          <h3 className="font-display text-xl font-semibold leading-snug tracking-tight text-[#1D394B] md:text-[23px]">
            From raw aerial imagery to cadastral intelligence.
          </h3>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-[#475569] md:text-base">
            Slide to compare raw drone orthophotos against digitized parcel boundaries, building
            footprints, road corridors, and verified land-use classifications ready for municipal
            and utility GIS workflows.
          </p>
        </Reveal>
      </div>
    </section>
  );
};
