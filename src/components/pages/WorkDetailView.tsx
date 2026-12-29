'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, Check } from 'lucide-react';
import { InnerPageHero } from '../InnerPageHero';
import { Reveal } from '../AbstractPageTransition';
import { ContactBanner } from '../ContactBanner';
import { JumpBar, SectionHeader, SteelRail } from '../ui';
import type { WorkProject } from '../../data/workData';

interface WorkDetailViewProps {
  project: WorkProject;
  relatedProjects: WorkProject[];
}

const SECTION_LINKS = [
  { label: 'Overview', target: 'overview' },
  { label: 'Deliverables', target: 'deliverables' },
  { label: 'More work', target: 'more-work' },
];

export const WorkDetailView: React.FC<WorkDetailViewProps> = ({ project, relatedProjects }) => {
  const storyStages = [
    { label: 'Objective', body: project.objective },
    { label: 'Solution', body: project.solution },
    { label: 'Outcome', body: project.outcome },
  ].filter((s) => s.body && s.body.trim() !== '');

  return (
    <div className="bg-white">
      <InnerPageHero
        breadcrumb={
          <>
            <Link href="/" className="transition-colors hover:text-[#D78B51]">
              HOME
            </Link>
            <span>/</span>
            <Link href="/work" className="transition-colors hover:text-[#D78B51]">
              OUR WORK
            </Link>
            <span>/</span>
            <span className="text-[#1D394B]">{project.category}</span>
          </>
        }
        title={project.title}
        subtitle={project.summary}
        primaryCta={{ label: 'Discuss a similar project', to: '/contact' }}
        secondaryCta={{ label: 'Project overview', scrollTo: 'overview' }}
        imageSrc={project.imageSrc}
        imageAlt={project.title}
        imageLabel={project.caption || `${project.category.toUpperCase()} / PROJECT`}
      />

      <JumpBar links={SECTION_LINKS} />

      <section
        id="overview"
        className="overflow-x-clip border-t border-[var(--tc-line-color)] bg-white"
      >
        <div data-rail="all" className="tc-band">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <SteelRail
              heading="Project overview."
              description={`${project.category} engagement delivered at ${project.scale || project.location}.`}
              action={{ label: 'Start a project', href: '/contact', arrow: 'upRight' }}
            />

            <div className="flex flex-col lg:col-span-8">
              <div className="grid grid-cols-1 border-b border-[var(--tc-line-color)] bg-[#F8FAFC] sm:grid-cols-3">
                <div className="px-5 py-5 md:px-7 lg:px-8">
                  <div className="text-[11px] font-medium tracking-[0.06em] text-[#64748B] uppercase">
                    Category
                  </div>
                  <div className="mt-1 text-sm font-semibold text-[#1D394B]">
                    {project.category}
                  </div>
                </div>
                <div className="border-t border-[var(--tc-line-color)] px-5 py-5 sm:border-l sm:border-t-0 md:px-7 lg:px-8">
                  <div className="text-[11px] font-medium tracking-[0.06em] text-[#64748B] uppercase">
                    Scale / Scope
                  </div>
                  <div className="mt-1 text-sm font-semibold text-[#1D394B]">
                    {project.scale || project.location}
                  </div>
                </div>
                <div className="border-t border-[var(--tc-line-color)] px-5 py-5 sm:border-l sm:border-t-0 md:px-7 lg:px-8">
                  <div className="text-[11px] font-medium tracking-[0.06em] text-[#64748B] uppercase">
                    Region / Sector
                  </div>
                  <div className="mt-1 text-sm font-semibold text-[#1D394B]">
                    {project.location}
                  </div>
                </div>
              </div>

              <div className="divide-y divide-[var(--tc-line-color)]">
                {storyStages.map((stage, idx) => (
                  <Reveal
                    key={stage.label}
                    delay={idx * 0.05}
                    className="bg-white px-5 py-8 md:px-7 md:py-10 lg:px-9"
                  >
                    <span className="text-[11px] font-semibold tracking-[0.12em] text-[#D78B51] uppercase">
                      {stage.label}
                    </span>
                    <p className="mt-2.5 max-w-prose text-[15px] leading-[1.7] text-[#334155]">
                      {stage.body}
                    </p>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {project.deliverables.length > 0 && (
        <section
          id="deliverables"
          className="overflow-x-clip border-t border-[var(--tc-line-color)] bg-white"
        >
          <SectionHeader
            heading="Key deliverables."
            description="Verified outputs handed over as part of this engagement."
          />

          <div data-rail="all" className="tc-band">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              {project.deliverables.map((item, idx) => (
                <div
                  key={`${item}-${idx}`}
                  className={`flex items-start gap-3 px-5 py-6 md:px-7 lg:px-9 ${
                    idx > 0 ? 'border-t border-[var(--tc-line-color)]' : ''
                  } ${idx >= 2 ? 'sm:border-t' : 'sm:border-t-0'} ${
                    idx >= 3 ? 'lg:border-t' : 'lg:border-t-0'
                  } ${idx % 2 === 1 ? 'sm:border-l sm:border-[var(--tc-line-color)]' : ''} ${
                    idx % 3 !== 0 ? 'lg:border-l lg:border-[var(--tc-line-color)]' : 'lg:border-l-0'
                  }`}
                >
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#D78B51]" />
                  <span className="text-sm font-medium text-[#1D394B]">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {relatedProjects.length > 0 && (
        <section
          id="more-work"
          className="overflow-x-clip border-t border-[var(--tc-line-color)] bg-white"
        >
          <div data-rail="all" className="tc-band">
            <div className="flex flex-col lg:flex-row lg:items-center">
              <div className="shrink-0 border-b border-[var(--tc-line-color)] px-5 py-4 md:px-7 lg:border-b-0 lg:border-r lg:px-8 lg:py-5">
                <Link
                  href="/work"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.06em] text-[#366684] uppercase hover:text-[#D78B51]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>All work</span>
                </Link>
              </div>
              <div className="grid flex-1 grid-cols-1 sm:grid-cols-3">
                {relatedProjects.map((rel, idx) => (
                  <Link
                    key={rel.slug}
                    href={`/work/${rel.slug}`}
                    className={`group flex items-center justify-between gap-3 px-5 py-4 text-sm font-medium text-[#1D394B] transition-colors hover:bg-[#F8FAFC] hover:text-[#366684] md:px-6 lg:py-5 ${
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
      )}

      <ContactBanner
        heading="Let’s talk about your project."
        subheading="Tell us your inputs, scale, and target format — our team will scope the workflow."
        buttonText="Contact us"
      />
    </div>
  );
};
