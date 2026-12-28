'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Reveal } from '../AbstractPageTransition';
import { InnerPageHero } from '../InnerPageHero';
import { ContactBanner } from '../ContactBanner';
import { FilterBar, MediaCard, SectionHeader } from '../ui';
import { getServices } from '../../lib/cms';

const SERVICES_DATA = getServices();

const DISCIPLINES = ['All', 'Geospatial & engineering', 'Data & AI', 'Business software'] as const;
type DisciplineFilter = (typeof DISCIPLINES)[number];

export const ServicesView: React.FC = () => {
  const [activeDiscipline, setActiveDiscipline] = useState<DisciplineFilter>('All');

  const filteredServices = useMemo(
    () =>
      activeDiscipline === 'All'
        ? SERVICES_DATA
        : SERVICES_DATA.filter((s) => s.discipline === activeDiscipline),
    [activeDiscipline]
  );

  const filterOptions = useMemo(
    () =>
      DISCIPLINES.map((disc) => ({
        value: disc,
        label: disc,
        count:
          disc === 'All'
            ? SERVICES_DATA.length
            : SERVICES_DATA.filter((s) => s.discipline === disc).length,
      })),
    []
  );

  const count = filteredServices.length;
  const mdRem = count % 2;
  const lgRem = count % 3;
  const closingMdSpan = mdRem === 0 ? 'md:col-span-2' : 'md:col-span-1';
  const closingLgSpan = lgRem === 1 ? 'lg:col-span-2' : 'lg:col-span-1';
  const lastMdRowStart = Math.floor(count / 2) * 2;
  const lastLgRowStart = Math.floor(count / 3) * 3;

  return (
    <div className="bg-white">
      <InnerPageHero
        breadcrumb={
          <>
            <Link href="/" className="transition-colors hover:text-[#D78B51]">
              HOME
            </Link>
            <span>/</span>
            <span className="text-[#1D394B]">SERVICES</span>
          </>
        }
        title="All services."
        subtitle="Explore our complete directory of data annotation, LiDAR, surveying, GIS, BIM, CAD, telecommunications, AI, and software engineering services."
        primaryCta={{ label: 'Browse all services', scrollTo: 'all-services' }}
        secondaryCta={{ label: 'Discuss your project', to: '/contact' }}
        imageSrc="/assets/generated/home-about.webp"
        imageAlt="Tecnoglance Geospatial and Engineering Services"
        imageLabel="GEOSPATIAL / AI / ENGINEERING"
      />

      <section id="all-services" className="overflow-x-clip bg-white">
        <SectionHeader
          heading={`${SERVICES_DATA.length} specialized services.`}
          description="Filter by practice area or select any service to explore capabilities, delivery stages, and real-world applications."
          rightSlot={
            <span className="shrink-0 text-xs font-medium tracking-[0.06em] text-[#64748B] uppercase tabular-nums">
              {activeDiscipline === 'All'
                ? `${SERVICES_DATA.length} total`
                : `${count} of ${SERVICES_DATA.length}`}
            </span>
          }
        />

        <FilterBar
          options={filterOptions}
          activeValue={activeDiscipline}
          onChange={(val) => setActiveDiscipline(val as DisciplineFilter)}
          ariaLabel="Filter services by practice area"
          rightSlot={
            <Link
              href="/contact"
              className="inline-flex shrink-0 items-center gap-1.5 self-start text-xs font-semibold text-[#366684] transition-colors hover:text-[#D78B51] md:self-auto"
            >
              <span>Need a custom scope?</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          }
        />

        <div data-rail="all" className="tc-band bg-white">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {filteredServices.map((service, idx) => {
              const needsMdLeft = idx % 2 === 1;
              const needsLgLeft = idx % 3 !== 0;
              const needsMdBottom = idx < lastMdRowStart;
              const needsLgBottom = idx < lastLgRowStart;

              return (
                <Reveal
                  key={`${activeDiscipline}-${service.slug}`}
                  trigger="mount"
                  distance={14}
                  delay={(idx % 3) * 0.04}
                  className="h-full"
                >
                  <MediaCard
                    href={`/services/${service.slug}`}
                    imageSrc={service.imageSrc}
                    imageAlt={service.title}
                    eyebrow={service.discipline}
                    title={service.title}
                    description={service.subtitle}
                    ctaLabel="Explore service"
                    bodyClassName={`border-b ${
                      needsMdBottom ? 'md:border-b' : 'md:border-b-0'
                    } ${needsLgBottom ? 'lg:border-b' : 'lg:border-b-0'} ${
                      needsMdLeft ? 'md:border-l' : 'md:border-l-0'
                    } ${needsLgLeft ? 'lg:border-l' : 'lg:border-l-0'}`}
                  />
                </Reveal>
              );
            })}

            <Link
              href="/contact"
              className={`rail-steel-depth bg-coord-grid-dark tc-rail-dark group flex min-h-[280px] flex-col justify-between px-5 py-8 text-white transition-colors duration-200 md:px-6 md:py-9 lg:px-7 ${closingMdSpan} ${closingLgSpan}`}
            >
              <span className="text-[11px] font-semibold tracking-[0.08em] text-[#7DD3FC] uppercase">
                Custom scope
              </span>

              <div className="mt-8">
                <h3 className="font-display !text-[20px] font-semibold leading-snug tracking-tight text-white">
                  Need a combined or custom workflow?
                </h3>
                <p className="mt-2.5 max-w-md text-sm leading-relaxed text-slate-200/85">
                  Tell us about your dataset, timeline, and QA requirements and we will propose the
                  right team.
                </p>
                <span className="mt-6 inline-flex items-center gap-1.5 border-b border-white/40 pb-0.5 text-xs font-semibold text-white transition-colors group-hover:border-[#D78B51] group-hover:text-[#F8D0A8]">
                  <span>Start a conversation</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      <ContactBanner />
    </div>
  );
};
