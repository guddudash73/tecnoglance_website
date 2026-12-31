'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Briefcase, Calendar, MapPin } from 'lucide-react';
import { InnerPageHero } from '../InnerPageHero';
import { JumpBar, OutlineButton, SplitButton, SteelRail } from '../ui';
import { CareerApplicationSection } from '../CareerApplicationForm';
import { formatClosingDate, JOBS_ENDPOINT, type HrmsJob } from '../../lib/careers';
import { useSmoothScroll } from '../SmoothScrollProvider';

const SECTION_LINKS = [
  { label: 'Current openings', target: 'openings' },
  { label: 'Apply now', target: 'apply' },
];

export const CareersView: React.FC = () => {
  const { scrollToId } = useSmoothScroll();

  const [jobs, setJobs] = useState<HrmsJob[]>([]);
  const [jobsLoading, setJobsLoading] = useState(true);
  const [jobsError, setJobsError] = useState<string | null>(null);

  const [selectedJobId, setSelectedJobId] = useState<number>(0);
  const [selectedRoleLabel, setSelectedRoleLabel] = useState<string>('General Application');

  useEffect(() => {
    const controller = new AbortController();

    async function loadJobs() {
      setJobsLoading(true);
      setJobsError(null);
      try {
        const res = await fetch(JOBS_ENDPOINT, {
          method: 'GET',
          headers: { Accept: 'application/json' },
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error('Unable to load live openings right now.');
        }
        const data = (await res.json()) as { success?: boolean; jobs?: HrmsJob[] };
        setJobs(Array.isArray(data.jobs) ? data.jobs : []);
      } catch (err) {
        if ((err as { name?: string }).name === 'AbortError') return;
        setJobs([]);
        setJobsError(
          'Live job openings could not be loaded right now. You can still submit a general application below.'
        );
      } finally {
        setJobsLoading(false);
      }
    }

    loadJobs();
    return () => controller.abort();
  }, []);

  const handleApplyForRole = (jobId: number, roleTitle: string) => {
    setSelectedJobId(jobId);
    setSelectedRoleLabel(roleTitle);
    scrollToId('apply');
  };

  return (
    <div className="bg-white">
      <InnerPageHero
        breadcrumb={
          <>
            <Link href="/" className="transition-colors hover:text-[#D78B51]">
              HOME
            </Link>
            <span>/</span>
            <span className="text-[#1D394B]">CAREERS</span>
          </>
        }
        title="Start your future with Tecnoglance."
        subtitle="Energetic, self-motivated, and passionate about service? We look for the right people for the right roles."
        primaryCta={{ label: 'View current openings', scrollTo: 'openings' }}
        secondaryCta={{ label: 'Apply now', scrollTo: 'apply' }}
        imageSrc="/assets/generated/careers-odisha.webp"
        imageAlt="Tecnoglance team collaborating in Bhubaneswar"
        imageLabel="CAREERS / BHUBANESWAR OFFICE"
        objectPosition="object-top"
      />

      <JumpBar links={SECTION_LINKS} />

      <section
        id="openings"
        className="overflow-x-clip border-t border-[var(--tc-line-color)] bg-white"
      >
        <div data-rail="all" className="tc-band">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <SteelRail
              heading="Current openings."
              description="Open positions are synced directly from our HR system. Click any role title to view the full job description, or apply directly."
              action={{
                label: 'Submit your CV',
                arrow: 'down',
                onClick: () => scrollToId('apply'),
              }}
            />

            <div className="flex flex-col border-t border-[var(--tc-line-color)] lg:col-span-8 lg:border-t-0">
              {jobsLoading ? (
                <div className="bg-white px-5 py-10 text-sm text-[#64748B] md:px-7 lg:px-9">
                  Loading current openings…
                </div>
              ) : jobsError ? (
                <div className="bg-white px-5 py-10 text-sm leading-relaxed text-[#475569] md:px-7 lg:px-9">
                  {jobsError}
                </div>
              ) : jobs.length === 0 ? (
                <div className="bg-white px-5 py-10 text-sm leading-relaxed text-[#475569] md:px-7 lg:px-9">
                  We don&apos;t have specific openings listed right now, but we are always glad to
                  hear from talented GIS, LiDAR, AI, and software engineers. Send a general
                  application below.
                </div>
              ) : (
                jobs.map((item, idx) => (
                  <div
                    key={item.id}
                    className={`group flex flex-1 flex-col justify-between gap-6 bg-white px-5 py-8 transition-colors duration-200 hover:bg-[#F8FAFC] sm:flex-row sm:items-center md:px-7 md:py-10 lg:px-9 ${
                      idx > 0 ? 'border-t border-[var(--tc-line-color)]' : ''
                    }`}
                  >
                    <div className="max-w-xl">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#64748B]">
                        <span className="font-semibold tracking-[0.06em] text-[#D78B51] uppercase">
                          {item.team}
                        </span>
                        {item.jobType && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1">
                              <Briefcase className="h-3.5 w-3.5" />
                              {item.jobType}
                            </span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" />
                          {item.location}
                        </span>
                        {item.closingDate && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5" />
                              Closes {formatClosingDate(item.closingDate)}
                            </span>
                          </>
                        )}
                      </div>

                      <h3 className="mt-2.5 font-display !text-xl font-semibold md:!text-[22px]">
                        <Link
                          href={`/careers/position?id=${item.id}`}
                          className="inline-flex items-center gap-2 text-[#1D394B] transition-colors hover:text-[#366684]"
                        >
                          <span>{item.role}</span>
                          <ArrowRight className="h-4 w-4 shrink-0 text-[#94A3B8] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[#D78B51]" />
                        </Link>
                      </h3>

                      {item.summary && (
                        <p className="mt-2 text-sm leading-relaxed text-[#475569]">{item.summary}</p>
                      )}

                      <div className="mt-3">
                        <Link
                          href={`/careers/position?id=${item.id}`}
                          className="inline-flex items-center gap-1.5 border-b border-[var(--tc-line-color)] pb-0.5 text-xs font-semibold text-[#366684] transition-colors hover:border-[#D78B51] hover:text-[#D78B51]"
                        >
                          <span>View full description</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>

                    <SplitButton
                      label="Apply"
                      arrow="down"
                      onClick={() => handleApplyForRole(item.id, item.role)}
                    />
                  </div>
                ))
              )}

              <div className="flex flex-col justify-between gap-5 border-t border-[var(--tc-line-color)] bg-[#F8FAFC] px-5 py-7 sm:flex-row sm:items-center md:px-7 md:py-8 lg:px-9">
                <div className="max-w-xl">
                  <h3 className="font-display !text-[17px] font-semibold text-[#1D394B]">
                    Don’t see your exact role?
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#475569]">
                    We review strong profiles across GIS, CAD, survey, AI, and software engineering
                    year-round.
                  </p>
                </div>

                <OutlineButton
                  label="Send general CV"
                  arrow="down"
                  size="sm"
                  onClick={() => handleApplyForRole(0, 'General Application')}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <CareerApplicationSection
        jobs={jobs}
        selectedJobId={selectedJobId}
        selectedRoleLabel={selectedRoleLabel}
        onSelectJob={(jobId, roleLabel) => {
          setSelectedJobId(jobId);
          setSelectedRoleLabel(roleLabel);
        }}
      />
    </div>
  );
};
