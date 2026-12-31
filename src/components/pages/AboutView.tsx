'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Reveal } from '../AbstractPageTransition';
import { InnerPageHero } from '../InnerPageHero';
import dynamic from 'next/dynamic';
const DirectorQuoteScrolly = dynamic(() => import('../DirectorQuoteScrolly').then(m => m.DirectorQuoteScrolly), { ssr: false });
const GlobalReachMap = dynamic(() => import('../GlobalReachMap').then(m => m.GlobalReachMap), { ssr: false });
import { ContactBanner } from '../ContactBanner';
import { SteelRail } from '../ui';
import { getAboutData } from '../../lib/cms';
import { safeImageSrc } from '../../lib/utils';

const ABOUT_DATA = getAboutData();
const WHO_WE_ARE_HEADING =
  ABOUT_DATA.whoWeAreHeading || 'One multidisciplinary team, working worldwide.';
const WHO_WE_ARE_PARAGRAPHS = ABOUT_DATA.whoWeAreParagraphs ?? [];
const MISSION_HEADING =
  ABOUT_DATA.missionHeading || 'Technology that meets real project needs.';
const MISSION_SUBHEADING =
  ABOUT_DATA.missionSubheading ||
  'Our engineering and geospatial teams put complex field and spatial data to work across 11 core services.';
const MISSION_PARAGRAPHS = ABOUT_DATA.missionParagraphs ?? [];
const MISSION_STATS = ABOUT_DATA.missionStats ?? [];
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
        subtitle="Established in 2016. An ISO-certified, NSIC-registered engineering, geospatial, and software company with 200+ professionals serving clients worldwide."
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
                <span>MSME &amp; NSIC</span>
                <span>4× ISO Certified</span>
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
                200+
              </div>
              <div className="mt-1.5 text-sm text-[#475569]">In-house professionals</div>
            </div>

            <div className="border-t border-[var(--tc-line-color)] pt-6 md:border-l md:border-t-0 md:pl-6 md:pt-0">
              <div className="font-display text-4xl font-semibold text-[#366684] tabular-nums">
                50+
              </div>
              <div className="mt-1.5 text-sm text-[#475569]">Active clients worldwide</div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 01 / WHO WE ARE — Text-Only Editorial Split (Heading + 2×2 Facts Left, Paragraphs Right) */}
      <section
        id="who-we-are"
        className="overflow-x-clip border-t border-[var(--tc-line-color)] bg-white"
      >
        <div data-rail="all" className="tc-band">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <Reveal className="flex flex-col justify-between border-b border-[var(--tc-line-color)] lg:col-span-5 lg:border-b-0 lg:border-r">
              <div className="px-5 py-8 md:px-7 md:py-10 lg:px-9">
                <h2 className="tc-hash-heading font-display text-[#1D394B]">{WHO_WE_ARE_HEADING}</h2>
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

            <Reveal
              delay={0.06}
              className="flex flex-col justify-center space-y-4 px-5 py-8 md:px-7 md:py-10 lg:col-span-7 lg:px-9"
            >
              {WHO_WE_ARE_PARAGRAPHS.map((para, idx) => (
                <p
                  key={idx}
                  className="text-sm leading-relaxed text-[#475569] md:text-[15.5px]"
                >
                  {para}
                </p>
              ))}
            </Reveal>
          </div>
        </div>
      </section>

      {/* 02 / OUR MISSION — Unified Header + Single-Column Editorial Narrative & Impact Metrics */}
      <section id="mission" className="overflow-x-clip border-t border-[var(--tc-line-color)] bg-white">
        <div data-rail="all" data-line="inset" className="tc-band tc-section-header">
          <Reveal className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <h2 className="tc-hash-heading font-display text-[#1D394B]">{MISSION_HEADING}</h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#475569] md:text-[15px]">
                {MISSION_SUBHEADING}
              </p>
            </div>
            <Link
              href="/#services"
              className="inline-flex shrink-0 items-center gap-2 bg-[#34637D] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#1D394B]"
            >
              <span>Explore our services</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Reveal>
        </div>

        <div data-rail="all" className="tc-band">
          <Reveal className="max-w-4xl space-y-4 px-5 py-8 md:px-7 md:py-10 lg:px-9">
            {MISSION_PARAGRAPHS.map((para, idx) => (
              <p key={idx} className="text-sm leading-relaxed text-[#475569] md:text-[15.5px]">
                {para}
              </p>
            ))}
          </Reveal>

          {MISSION_STATS.length > 0 && (
            <div className="grid grid-cols-1 border-t border-[var(--tc-line-color)] sm:grid-cols-3">
              {MISSION_STATS.map((stat, idx) => (
                <div
                  key={`${stat.label}-${idx}`}
                  className={`px-5 py-6 md:px-7 lg:px-9 ${
                    idx > 0
                      ? 'border-t border-[var(--tc-line-color)] sm:border-l sm:border-t-0'
                      : ''
                  }`}
                >
                  <div className="font-display text-2xl font-semibold text-[#366684] tabular-nums md:text-[26px]">
                    {stat.value}
                  </div>
                  <div className="mt-1 text-xs font-medium text-[#64748B]">{stat.label}</div>
                </div>
              ))}
            </div>
          )}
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
                        src={safeImageSrc(item.imageSrc)}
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

      {/* 07 / CERTIFICATIONS, TOOLS & REGISTRATION */}
      <section
        id="certifications"
        className="overflow-x-clip border-t border-[var(--tc-line-color)] bg-white"
      >
        <div data-rail="all" data-line="inset" className="tc-band tc-section-header">
          <Reveal>
            <h2 className="tc-hash-heading font-display text-[#1D394B]">
              Certifications &amp; compliance.
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#475569] md:text-[15px]">
              Validated through internationally recognized ISO management frameworks and Government
              of India registrations.
            </p>
          </Reveal>
        </div>

        <div data-rail="all" className="tc-band">
          <Reveal className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { code: 'ISO 9001:2015', title: 'Quality Management System', desc: 'Geospatial, GIS, LiDAR, drone survey, BIM, telecom & software delivery.' },
              { code: 'ISO/IEC 27001:2022', title: 'Information Security (ISMS)', desc: 'Strict confidentiality, access control & secure data handling.' },
              { code: 'ISO/IEC 20000-1:2018', title: 'IT Service Management', desc: 'Repeatable IT-enabled delivery, SLA tracking & service governance.' },
              { code: 'ISO 14001:2015', title: 'Environmental Management', desc: 'Responsible field survey, GIS & infrastructure operations.' },
              { code: 'MSME / Udyam', title: 'UDYAM-OD-19-0014109', desc: 'Government of India Micro, Small & Medium Enterprise registration.' },
              { code: 'NSIC Certified', title: 'National Small Industries Corp.', desc: 'Registered enterprise supporting government & PSU engagements.' },
            ].map((cert, idx) => (
              <div
                key={cert.code}
                className={`px-5 py-7 md:px-7 md:py-8 lg:px-9 ${
                  idx > 0 ? 'border-t border-[var(--tc-line-color)]' : ''
                } ${idx >= 2 ? 'sm:border-t' : 'sm:border-t-0'} ${
                  idx >= 3 ? 'lg:border-t' : 'lg:border-t-0'
                } ${idx % 2 === 1 ? 'sm:border-l sm:border-[var(--tc-line-color)]' : ''} ${
                  idx % 3 !== 0 ? 'lg:border-l lg:border-[var(--tc-line-color)]' : 'lg:border-l-0'
                }`}
              >
                <p className="font-mono text-[11px] font-semibold tracking-[0.06em] text-[#D78B51] uppercase">
                  {cert.code}
                </p>
                <p className="mt-2 font-display text-base font-semibold text-[#1D394B]">
                  {cert.title}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">{cert.desc}</p>
              </div>
            ))}
          </Reveal>
        </div>

        <div data-rail="all" className="tc-band border-t border-[var(--tc-line-color)] px-5 py-8 md:px-7 md:py-10 lg:px-9">
          <Reveal>
            <p className="text-[11px] font-medium tracking-[0.06em] text-[#64748B] uppercase">
              Licensed software &amp; engineering toolchain
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {[
                'TerraScan',
                'Spatix',
                'Bentley MicroStation',
                'PLS-CADD',
                'AutoCAD',
                'Autodesk Civil 3D',
                'OpenRoads Designer',
                'Esri ArcGIS',
                'QGIS',
                'Global Mapper',
                'Agisoft Metashape',
                'Pix4D',
                'O-Calc',
                'PoleForeman',
                'IKE',
                'Katapult',
                '3-GIS',
                'ARAMIS',
                'FROGS',
                'Visio',
              ].map((tool) => (
                <span
                  key={tool}
                  className="border border-[var(--tc-line-color)] bg-[#F8FAFC] px-3 py-1 font-mono text-xs text-[#1D394B]"
                >
                  {tool}
                </span>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 08 / COMPANY REGISTRATION — Unified Header + Flush 3-Col Hairline Table */}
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
