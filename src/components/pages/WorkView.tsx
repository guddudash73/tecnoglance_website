'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { InnerPageHero } from '../InnerPageHero';
import { AbstractVisual, Reveal } from '../AbstractPageTransition';
import { ContactBanner } from '../ContactBanner';
import { getWorkProjects } from '../../lib/cms';

const ALL_PROJECTS = getWorkProjects();

export const WorkView: React.FC = () => {
  const categories = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = ['All'];
    for (const p of ALL_PROJECTS) {
      const cat = (p.category || '').trim();
      if (cat && !seen.has(cat)) {
        seen.add(cat);
        list.push(cat);
      }
    }
    return list;
  }, []);

  const [activeCategory, setActiveCategory] = useState<string>('All');

  const filtered = useMemo(
    () =>
      activeCategory === 'All'
        ? ALL_PROJECTS
        : ALL_PROJECTS.filter((p) => p.category === activeCategory),
    [activeCategory]
  );

  return (
    <div className="bg-white">
      <InnerPageHero
        breadcrumb={
          <>
            <Link href="/" className="transition-colors hover:text-[#D78B51]">
              HOME
            </Link>
            <span>/</span>
            <Link href="/about" className="transition-colors hover:text-[#D78B51]">
              ABOUT
            </Link>
            <span>/</span>
            <span className="text-[#1D394B]">OUR WORK</span>
          </>
        }
        title="Precision in practice."
        subtitle="Delivered projects across LiDAR, municipal GIS, drone photogrammetry, ETS stockpile audits, and infrastructure inspections."
        primaryCta={{ label: 'Explore projects', scrollTo: 'projects' }}
        secondaryCta={{ label: 'Discuss a project', to: '/contact' }}
        imageSrc={ALL_PROJECTS[0]?.imageSrc || '/assets/generated/industry-infra.webp'}
        imageAlt="Tecnoglance delivered geospatial and engineering projects"
        imageLabel="OUR WORK / DELIVERED PROJECTS"
      />

      <section
        id="projects"
        className="overflow-x-clip border-t border-[var(--tc-line-color)] bg-white"
      >
        <div data-rail="all" data-line="inset" className="tc-band tc-section-header">
          <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-end">
            <div>
              <h2 className="tc-hash-heading font-display text-[#1D394B]">Delivered projects.</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#475569] md:text-[15px]">
                Select any project to review its objective, approach, outcome, and key deliverables.
              </p>
            </div>
            {categories.length > 2 && (
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => {
                  const active = cat === activeCategory;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setActiveCategory(cat)}
                      className={`cursor-pointer border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        active
                          ? 'border-[#34637D] bg-[#34637D] text-white'
                          : 'border-[var(--tc-line-color)] bg-white text-[#475569] hover:border-[#34637D] hover:text-[#1D394B]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div data-rail="all" className="tc-band px-5 py-10 md:px-7 md:py-12 lg:px-9">
          {filtered.length === 0 ? (
            <div className="border border-[var(--tc-line-color)] bg-[#F8FAFC] px-6 py-12 text-center text-sm text-[#475569]">
              No projects published in this category yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((project, idx) => (
                <Reveal key={project.slug} delay={idx * 0.05}>
                  <Link
                    href={`/work/${project.slug}`}
                    className="card-tactile group flex h-full flex-col overflow-hidden"
                  >
                    <AbstractVisual
                      motif="lidar"
                      imageSrc={project.imageSrc}
                      alt={project.title}
                      className="h-56 w-full shrink-0"
                    />
                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <p className="text-[11px] font-semibold tracking-[0.08em] text-[#D78B51] uppercase">
                          {project.category}
                        </p>
                        <h3 className="mt-2 font-display text-xl font-bold text-[#1D394B] transition-colors group-hover:text-[#366684]">
                          {project.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                          {project.summary}
                        </p>
                      </div>
                      <div className="mt-5 flex items-center justify-between border-t border-[#E2E8F0] pt-4 text-xs font-medium text-[#64748B]">
                        <span>{project.location}</span>
                        <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#366684] group-hover:text-[#DB8D53]">
                          View project <ArrowUpRight className="h-4 w-4" />
                        </span>
                      </div>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <ContactBanner
        heading="Planning a similar project?"
        subheading="Share your area of interest, timeline, and required deliverables with our team."
        buttonText="Contact us"
      />
    </div>
  );
};
