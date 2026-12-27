'use client';

import React from 'react';
import { Reveal } from './AbstractPageTransition';
import { BeforeAfterSlider, SectionHeader } from './ui';

export const ProductionPipelineSection: React.FC = () => {
  return (
    <section
      id="pipeline"
      className="relative overflow-hidden border-t border-[var(--tc-line-color)] bg-white"
    >
      <SectionHeader
        heading="LiDAR & GIS classification in action."
        description="Drag either slider to compare raw sensor capture and aerial imagery against verified, production-ready spatial layers."
        maxWidth="none"
      />

      <div
        data-rail="all"
        data-line="inset"
        className="tc-band grid grid-cols-1 divide-y divide-[var(--tc-line-color)] lg:grid-cols-12 lg:divide-x lg:divide-y-0"
      >
        {/* Left Clean Editorial Copy */}
        <Reveal className="flex flex-col justify-center px-5 py-10 md:px-7 md:py-12 lg:col-span-5 lg:px-9">
          <div className="mb-2 text-[11px] font-medium tracking-[0.1em] text-[#D78B51] uppercase">
            LiDAR Classification
          </div>
          <h3 className="font-display text-xl font-semibold leading-snug tracking-tight text-[#1D394B] md:text-[23px]">
            Turn raw LiDAR clouds into classified spatial layers.
          </h3>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-[#475569] md:text-base">
            Drag the handle across the scene to compare unclassified point-cloud capture against
            precision-classified ground, vegetation, building, and corridor layers.
          </p>
        </Reveal>

        {/* Right Framed Interactive Before/After Slider */}
        <div className="bg-white p-4 sm:p-5 lg:col-span-7 lg:p-6">
          <BeforeAfterSlider
            beforeSrc="/assets/lidar-unclassified.webp"
            beforeAlt="Unclassified LiDAR point cloud data"
            beforeLabel="Unclassified"
            afterSrc="/assets/lidar-classified.webp"
            afterAlt="Classified LiDAR point cloud data"
            afterLabel="Classified"
            backgroundClassName="bg-black"
          />
        </div>
      </div>
    </section>
  );
};
