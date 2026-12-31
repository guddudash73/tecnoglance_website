'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Reveal } from '../AbstractPageTransition';
import { InnerPageHero } from '../InnerPageHero';
import { ContactBanner } from '../ContactBanner';
import { JumpBar, SectionHeader, SteelRail } from '../ui';
import type { ServiceDetail } from '../../data/servicesData';

const DEFAULT_DELIVERY_HEADING = 'How we deliver.';
const DEFAULT_DELIVERY_SUBHEADING =
  'A straightforward four-stage workflow from sample validation to verified production handover.';

const DEFAULT_DELIVERY_STEPS = [
  {
    phase: 'Scoping & Baseline',
    description:
      'Review sample datasets, tolerances, output schemas, and turnaround before assigning a team.',
  },
  {
    phase: 'Pilot Validation',
    description:
      'Process a sample batch against your acceptance criteria so quality is confirmed before scale-up.',
  },
  {
    phase: 'Production & Peer QA',
    description:
      'Dedicated analysts execute batches with automated rule checks and two-stage manual review.',
  },
  {
    phase: 'Handover & Support',
    description:
      'Deliver clean, documented outputs in your exact format with ongoing engineering support.',
  },
];

export const ServiceDetailView: React.FC<{ service: ServiceDetail }> = ({ service }) => {
  const isOddCaps = service.capabilities.length % 2 === 1;
  const deliveryHeading = service.deliveryHeading?.trim() || DEFAULT_DELIVERY_HEADING;
  const deliverySubheading = service.deliverySubheading?.trim() || DEFAULT_DELIVERY_SUBHEADING;
  const deliverySteps =
    service.deliverySteps && service.deliverySteps.length > 0
      ? service.deliverySteps
      : DEFAULT_DELIVERY_STEPS;
  const sectionLinks = [
    { label: 'Capabilities', target: 'capabilities' },
    { label: deliveryHeading.replace(/\.$/, '') || 'How we deliver', target: 'process' },
    { label: 'Related services', target: 'related' },
  ];
  const deliveryColsClass =
    deliverySteps.length === 1
      ? 'lg:grid-cols-1'
      : deliverySteps.length === 2
        ? 'lg:grid-cols-2'
        : deliverySteps.length === 3
          ? 'lg:grid-cols-3'
          : 'lg:grid-cols-4';
  const deliveryColsCount = Math.min(Math.max(deliverySteps.length, 1), 4);

  return (
    <div className="bg-white">
      <InnerPageHero
        breadcrumb={
          <>
            <Link href="/" className="transition-colors hover:text-[#D78B51]">
              HOME
            </Link>
            <span>/</span>
            <Link href="/#services" className="transition-colors hover:text-[#D78B51]">
              SERVICES
            </Link>
            <span>/</span>
            <span className="text-[#1D394B]">{service.discipline}</span>
          </>
        }
        title={service.title}
        subtitle={service.subtitle}
        primaryCta={{ label: 'Discuss your project', to: '/contact' }}
        secondaryCta={{ label: 'Explore capabilities', scrollTo: 'capabilities' }}
        imageSrc={service.imageSrc}
        imageAlt={service.title}
        imageLabel={service.caption}
      />

      <JumpBar links={sectionLinks} />

      <section
        id="capabilities"
        className="overflow-x-clip border-t border-[var(--tc-line-color)] bg-white"
      >
        <div data-rail="all" className="tc-band">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <SteelRail
              heading={service.capabilitiesHeading}
              description={service.capabilitiesSubheading}
              action={{ label: 'Discuss your project', href: '/contact', arrow: 'upRight' }}
            />

            <div className="flex flex-col lg:col-span-8">
              <div className="grid flex-1 auto-rows-fr grid-cols-1 md:grid-cols-2">
                {service.capabilities.map((cap, idx) => {
                  const isSpanFull = isOddCaps && idx === service.capabilities.length - 1;
                  return (
                    <div
                      key={cap.index}
                      className={`group relative flex h-full flex-col justify-center bg-white px-5 py-8 transition-colors duration-200 hover:bg-[#F8FAFC] md:px-7 md:py-10 lg:px-9 ${
                        isSpanFull ? 'md:col-span-2' : ''
                      } ${idx > 0 ? 'border-t border-[var(--tc-line-color)]' : ''} ${
                        idx >= 2 ? 'md:border-t' : 'md:border-t-0'
                      } ${
                        !isSpanFull && idx % 2 === 1
                          ? 'md:border-l md:border-[var(--tc-line-color)]'
                          : 'md:border-l-0'
                      }`}
                    >
                      <h3 className="font-display !text-[19px] font-semibold leading-snug tracking-tight text-[#1D394B] transition-colors group-hover:text-[#366684]">
                        {cap.title}
                      </h3>
                      <p className="mt-2.5 max-w-prose text-[15px] leading-[1.65] text-[#475569]">
                        {cap.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="process"
        className="overflow-x-clip border-t border-[var(--tc-line-color)] bg-white"
      >
        <SectionHeader heading={deliveryHeading} description={deliverySubheading} />

        <div data-rail="all" className="tc-band">
          <div className={`grid grid-cols-1 sm:grid-cols-2 ${deliveryColsClass}`}>
            {deliverySteps.map((item, idx) => (
              <Reveal
                key={`${item.phase}-${idx}`}
                delay={idx * 0.04}
                className={`px-5 py-8 md:px-7 md:py-10 lg:px-9 ${
                  idx > 0 ? 'border-t border-[var(--tc-line-color)]' : ''
                } ${idx >= 2 ? 'sm:border-t' : 'sm:border-t-0'} ${
                  idx % 2 === 1 ? 'sm:border-l sm:border-[var(--tc-line-color)]' : 'sm:border-l-0'
                } ${idx >= deliveryColsCount ? 'lg:border-t' : 'lg:border-t-0'} ${
                  idx % deliveryColsCount !== 0
                    ? 'lg:border-l lg:border-[var(--tc-line-color)]'
                    : 'lg:border-l-0'
                }`}
              >
                <h3 className="font-display !text-[17px] font-semibold text-[#1D394B]">
                  {item.phase}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#475569]">{item.description}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section
        id="related"
        className="overflow-x-clip border-t border-[var(--tc-line-color)] bg-white"
      >
        <div data-rail="all" className="tc-band">
          <div className="flex flex-col lg:flex-row lg:items-center">
            <div className="shrink-0 border-b border-[var(--tc-line-color)] px-5 py-4 md:px-7 lg:border-b-0 lg:border-r lg:px-8 lg:py-5">
              <span className="text-xs font-semibold tracking-[0.06em] text-[#64748B] uppercase">
                Related services
              </span>
            </div>

            <div className="grid flex-1 grid-cols-1 sm:grid-cols-3">
              {service.related.map((rel, idx) => (
                <Link
                  key={rel.slug}
                  href={`/services/${rel.slug}`}
                  className={`group flex items-center justify-between gap-3 px-5 py-4 text-sm font-medium text-[#1D394B] transition-colors duration-200 hover:bg-[#F8FAFC] hover:text-[#366684] md:px-6 lg:py-5 ${
                    idx > 0
                      ? 'border-t border-[var(--tc-line-color)] sm:border-l sm:border-t-0'
                      : ''
                  }`}
                >
                  <span className="truncate">{rel.title}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#94A3B8] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#D78B51]" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <ContactBanner
        heading="Let’s talk about your project."
        subheading={service.ctaPrompt}
        buttonText="Contact us"
      />
    </div>
  );
};
