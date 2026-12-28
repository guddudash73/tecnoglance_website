'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { AbstractVisual, Reveal } from '../AbstractPageTransition';
import { InnerPageHero } from '../InnerPageHero';
import dynamic from 'next/dynamic';
const DirectorQuoteScrolly = dynamic(() => import('../DirectorQuoteScrolly').then(m => m.DirectorQuoteScrolly), { ssr: false });
const GlobalReachMap = dynamic(() => import('../GlobalReachMap').then(m => m.GlobalReachMap), { ssr: false });
import { ContactBanner } from '../ContactBanner';
import { SteelRail } from '../ui';
import { getAboutData, getServices } from '../../lib/cms';

const ABOUT_DATA = getAboutData();
const EXPERTISE_LINKS = getServices().map((s) => ({
  label: s.title,
  to: `/services/${s.slug}`,
}));
const COMPANY_FACTS = ABOUT_DATA.companyFacts;
const PRINCIPLES = ABOUT_DATA.principles;
const PROJECT_STEPS = ABOUT_DATA.projectSteps;
const REGISTRATION_ITEMS = ABOUT_DATA.registrations;

export const AboutView: React.FC = () => {
  return (
    <div className="bg-white">
      <InnerPageHero
        breadcrumb={
          <>
            <Link href="/" className="transition-colors hover:text-[#D78B51]">
              HOME
            </Link>
            <span>/</span>
            <span className="text-[#1D394B]">ABOUT</span>
          </>
        }
        title="Technical expertise, lasting partnerships."
        subtitle="Based in Bhubaneswar, Odisha, Tecnoglance Consulting Pvt. Ltd. builds tailored GIS, LiDAR, and software solutions for clients worldwide."
        primaryCta={{ label: 'Explore our mission', scrollTo: 'mission' }}
        imageSrc="/assets/generated/industry-urban.webp"
        imageAlt="Urban mapping imagery"
        imageLabel="URBAN MAPPING / LOCATION INTELLIGENCE"
      />

      {/* AT A GLANCE — Matches HomePage #at-a-glance rail & metric rhythm */}
      <section id="at-a-glance" className="overflow-x-clip bg-white">
        <div
          data-rail="all"
          data-line="inset"
          className="tc-band px-5 py-10 md:px-7 md:py-12 lg:px-9"
        >
          <Reveal className="grid grid-cols-1 items-center gap-8 md:grid-cols-4">
            <div>
              <h2 className="font-display text-[#1D394B]">Built on experience.</h2>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium text-[#64748B]">
                <span>Est. 2016</span>
                <span>Bhubaneswar</span>
                <span>Global delivery</span>
              </div>
            </div>

            <div className="border-t border-[var(--tc-line-color)] pt-6 md:border-l md:border-t-0 md:pl-6 md:pt-0">
              <div className="font-display text-4xl font-semibold text-[#366684] tabular-nums">
                10+
              </div>
              <div className="mt-1.5 text-sm text-[#475569]">Years of experience</div>
            </div>

            <div className="border-t border-[var(--tc-line-color)] pt-6 md:border-l md:border-t-0 md:pl-6 md:pt-0">
              <div className="font-display text-4xl font-semibold text-[#366684] tabular-nums">
                100+
              </div>
              <div className="mt-1.5 text-sm text-[#475569]">Clients served</div>
            </div>

            <div className="border-t border-[var(--tc-line-color)] pt-6 md:border-l md:border-t-0 md:pl-6 md:pt-0">
              <div className="font-display text-4xl font-semibold text-[#366684] tabular-nums">
                8+
              </div>
              <div className="mt-1.5 text-sm text-[#475569]">Industry domains</div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 01 / WHO WE ARE — Flush 7/5 Architectural Split inside Vertical Rails */}
      <section id="who-we-are" className="overflow-x-clip bg-white">
        <div data-rail="all" className="tc-band">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Full-Bleed Office Visual */}
            <Reveal className="lg:col-span-7">
              <AbstractVisual
                motif="about"
                imageSrc="/assets/generated/workplace-odisha.webp"
                alt="Tecnoglance office in Bhubaneswar, Odisha"
                label="COLLABORATION / PROJECT DELIVERY"
                className="aspect-[16/10] w-full lg:h-full lg:min-h-[420px]"
              />
            </Reveal>

            {/* Right Editorial Intro + Flush 2×2 Facts Table */}
            <Reveal delay={0.08} className="flex flex-col justify-between lg:col-span-5">
              <div className="px-5 py-10 md:px-7 md:py-12 lg:px-9 lg:py-12">
                <h2 className="tc-hash-heading font-display text-[#1D394B]">
                  A Bhubaneswar team working worldwide.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#475569] md:text-[15px]">
                  Tecnoglance Consulting Pvt. Ltd. is a privately held IT and geospatial services
                  company based in Bhubaneswar, Odisha.
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#475569] md:text-[15px]">
                  Our specialists work across mapping, LiDAR, engineering design, and software
                  development, tailoring the work to the data and decisions each client needs.
                </p>
              </div>

              <div className="grid grid-cols-2 border-t border-[var(--tc-line-color)]">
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
                    <div className="mt-1 text-sm font-semibold text-[#1D394B]">{fact.value}</div>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 02 / OUR MISSION & AREAS OF EXPERTISE — Unified Header + Balanced Hairline Matrix */}
      <section id="mission" className="overflow-x-clip border-t border-[var(--tc-line-color)] bg-white">
        <div data-rail="all" data-line="inset" className="tc-band tc-section-header">
          <Reveal className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <h2 className="tc-hash-heading font-display text-[#1D394B]">
                Technology that meets real project needs.
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#475569] md:text-[15px]">
                Our IT and geospatial teams help clients put complex data to work across 11 core
                services.
              </p>
            </div>
            <Link
              href="/services"
              className="inline-flex shrink-0 items-center gap-2 bg-[#34637D] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#1D394B]"
            >
              <span>Explore our services</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Reveal>
        </div>

        <div data-rail="all" className="tc-band">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <Reveal className="flex flex-col justify-between border-b border-[var(--tc-line-color)] lg:col-span-5 lg:border-b-0 lg:border-r">
              <div className="px-5 py-10 md:px-7 md:py-12 lg:px-9">
                <p className="text-sm leading-relaxed text-[#475569] md:text-[15px]">
                  We build precise, scalable solutions and adapt them as project needs evolve —
                  from first survey capture through automated workflows and final delivery.
                </p>
                <p className="mt-4 text-sm leading-relaxed text-[#475569] md:text-[15px]">
                  From our office in Infocity, Bhubaneswar, civil engineers, GIS analysts, drone
                  surveyors, and software builders work side-by-side — ensuring clean topology,
                  clear communication, and dependable handovers.
                </p>
              </div>

              <div className="grid grid-cols-3 border-t border-[var(--tc-line-color)]">
                <div className="px-4 py-5 md:px-6 lg:px-7">
                  <div className="font-display text-2xl font-semibold text-[#366684] tabular-nums">
                    11
                  </div>
                  <div className="mt-1 text-xs text-[#64748B]">Service areas</div>
                </div>
                <div className="border-l border-[var(--tc-line-color)] px-4 py-5 md:px-6 lg:px-7">
                  <div className="font-display text-2xl font-semibold text-[#366684] tabular-nums">
                    24/7
                  </div>
                  <div className="mt-1 text-xs text-[#64748B]">Client support</div>
                </div>
                <div className="border-l border-[var(--tc-line-color)] px-4 py-5 md:px-6 lg:px-7">
                  <div className="font-display text-2xl font-semibold text-[#366684] tabular-nums">
                    99.5%
                  </div>
                  <div className="mt-1 text-xs text-[#64748B]">QA benchmark</div>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.08} className="flex flex-col bg-white lg:col-span-7">
              <div className="flex items-center border-b border-[var(--tc-line-color)] px-5 py-4 md:px-7 lg:px-8">
                <h3 className="!text-base font-semibold text-[#1D394B]">Areas of expertise</h3>
              </div>
              <div className="grid flex-1 grid-cols-1 sm:grid-cols-2">
                {EXPERTISE_LINKS.map((item, idx) => (
                  <Link
                    key={item.label}
                    href={item.to}
                    className={`group flex items-center justify-between bg-white px-5 py-4 text-sm font-medium text-[#1D394B] transition-colors hover:bg-[#F8FAFC] hover:text-[#366684] md:px-7 lg:px-8 ${
                      idx > 0 ? 'border-t border-[var(--tc-line-color)]' : ''
                    } ${idx >= 2 ? 'sm:border-t' : 'sm:border-t-0'} ${
                      idx % 2 === 1 ? 'sm:border-l sm:border-[var(--tc-line-color)]' : 'sm:border-l-0'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#94A3B8] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#D78B51]" />
                  </Link>
                ))}
                {/* Balanced 12th cell closing the 2×6 matrix cleanly */}
                <Link
                  href="/services"
                  className="group flex items-center justify-between border-t border-[var(--tc-line-color)] bg-[#34637D] px-5 py-4 text-sm font-semibold text-white transition-colors hover:bg-[#1D394B] sm:border-l sm:border-[var(--tc-line-color)] md:px-7 lg:px-8"
                >
                  <span>View all services</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 03 / HOW WE WORK WITH YOU — Sticky Steel-Blue Left Rail + Flush 2×3 Hairline Grid */}
      <section
        id="principles"
        className="overflow-x-clip border-t border-[var(--tc-line-color)] bg-white"
      >
        <div data-rail="all" className="tc-band">
          <div className="relative z-[1] -mt-px grid grid-cols-1 lg:grid-cols-12">
            {/* Left Primary Steel-Blue Sticky Rail (shared component) */}
            <SteelRail
              heading="How we work with you."
              description="Dedicated engineering, geospatial, and QA specialists aligned around clear scope and dependable delivery."
              action={{ label: 'Work with us', href: '/contact', arrow: 'upRight' }}
            />

            {/* Right Flush 2-Column Principle Cards */}
            <div className="lg:col-span-8">
              <div className="grid grid-cols-1 md:grid-cols-2">
                {PRINCIPLES.map((item, idx) => (
                  <Reveal
                    key={item.title}
                    delay={idx * 0.04}
                    className={`group flex h-full flex-col bg-white transition-colors duration-200 hover:bg-[#F8FAFC] ${
                      idx > 0 ? 'border-t border-[var(--tc-line-color)]' : ''
                    } ${idx >= 2 ? 'md:border-t' : 'md:border-t-0'}`}
                  >
                    <div className="tc-media-frame aspect-[16/10]">
                      <img
                        src={encodeURI(item.imageSrc)}
                        alt={item.title}
                        loading="lazy"
                        className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                    </div>
                    <div
                      className={`tc-media-body flex flex-1 flex-col p-5 md:p-6 lg:p-7 ${
                        idx % 2 === 1 ? 'md:border-l' : ''
                      }`}
                    >
                      <h3 className="font-display !text-[17px] font-semibold text-[#1D394B] transition-colors group-hover:text-[#366684]">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                        {item.description}
                      </p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 04 / FROM OUR MANAGING DIRECTOR — Pinned Full-Screen Quote Reveal */}
      <DirectorQuoteScrolly />

      {/* 05 / VISION & TYPICAL PROJECT — Unified Header + Flush 3-Col Hairline Workflow */}
      <section
        id="vision"
        className="overflow-x-clip border-t border-[var(--tc-line-color)] bg-white"
      >
        <div data-rail="all" data-line="inset" className="tc-band tc-section-header">
          <Reveal className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <h2 className="tc-hash-heading font-display text-[#1D394B]">
                Build for the long term.
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#475569] md:text-[15px]">
                Our vision combines deep domain expertise and reliable engineering around quality,
                transparency, and trust.
              </p>
            </div>
            <span className="text-xs font-medium tracking-[0.06em] text-[#64748B] uppercase">
              How a typical project runs
            </span>
          </Reveal>
        </div>

        <div data-rail="all" className="tc-band">
          <div className="grid grid-cols-1 md:grid-cols-3">
            {PROJECT_STEPS.map((step, idx) => (
              <Reveal
                key={step.num}
                delay={idx * 0.06}
                className={`group relative px-5 py-8 transition-colors duration-200 hover:bg-[#F8FAFC] md:px-7 md:py-10 lg:px-9 ${
                  idx > 0
                    ? 'border-t border-[var(--tc-line-color)] md:border-l md:border-t-0'
                    : ''
                }`}
              >
                <h3 className="font-display !text-[18px] font-semibold text-[#1D394B] transition-colors group-hover:text-[#366684]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#475569]">{step.desc}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 06 / HEAD OFFICE & PROJECT REACH — Pinned Full-Screen Map -> Extreme Left */}
      <GlobalReachMap />

      {/* 07 / COMPANY REGISTRATION — Unified Header + Flush 3-Col Hairline Table */}
      <section
        id="registration"
        className="overflow-x-clip border-t border-[var(--tc-line-color)] bg-white"
      >
        <div data-rail="all" data-line="inset" className="tc-band tc-section-header">
          <Reveal>
            <h2 className="tc-hash-heading font-display text-[#1D394B]">Company registration.</h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#475569] md:text-[15px]">
              Verified statutory and corporate details for Tecnoglance Consulting Pvt. Ltd.
            </p>
          </Reveal>
        </div>

        <div data-rail="all" className="tc-band">
          <Reveal className="grid grid-cols-1 md:grid-cols-3">
            {REGISTRATION_ITEMS.map((item, idx) => (
              <div
                key={item.label}
                className={`px-5 py-8 md:px-7 md:py-10 lg:px-9 ${
                  idx > 0
                    ? 'border-t border-[var(--tc-line-color)] md:border-l md:border-t-0'
                    : ''
                }`}
              >
                <p className="text-[11px] font-medium tracking-[0.06em] text-[#64748B] uppercase">
                  {item.label}
                </p>
                <p
                  className={`mt-2 font-display font-semibold text-[#1D394B] ${
                    item.isCode ? 'text-base tabular-nums tracking-[0.02em]' : 'text-lg'
                  }`}
                >
                  {item.value}
                </p>
                <p className="mt-1 text-sm text-[#475569]">{item.note}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      <ContactBanner />
    </div>
  );
};
