'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, Briefcase, Calendar, MapPin, Users } from 'lucide-react';
import { JumpBar, OutlineButton, SplitButton } from '../ui';
import { CareerApplicationSection } from '../CareerApplicationForm';
import {
  formatClosingDate,
  formatExperience,
  formatGender,
  formatVacancies,
  JOBS_ENDPOINT,
  sanitizeJobHtml,
  type HrmsJob,
} from '../../lib/careers';
import { useSmoothScroll } from '../SmoothScrollProvider';

const SECTION_LINKS = [
  { label: 'Job description', target: 'job-description' },
  { label: 'Apply now', target: 'apply' },
];

export const CareerDetailView: React.FC = () => {
  const searchParams = useSearchParams();
  const { scrollToId } = useSmoothScroll();
  const targetId = Number(searchParams.get('id') || '0');

  const [jobs, setJobs] = useState<HrmsJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadJobs() {
      setLoading(true);
      setFetchError(null);
      try {
        const res = await fetch(JOBS_ENDPOINT, {
          method: 'GET',
          headers: { Accept: 'application/json' },
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error('Unable to load job details right now.');
        }
        const data = (await res.json()) as { success?: boolean; jobs?: HrmsJob[] };
        setJobs(Array.isArray(data.jobs) ? data.jobs : []);
      } catch (err) {
        if ((err as { name?: string }).name === 'AbortError') return;
        setJobs([]);
        setFetchError('Unable to reach the recruitment server right now. Please try again shortly.');
      } finally {
        setLoading(false);
      }
    }

    loadJobs();
    return () => controller.abort();
  }, []);

  const job = useMemo(
    () => (targetId > 0 ? jobs.find((j) => Number(j.id) === targetId) : undefined),
    [jobs, targetId]
  );

  const sanitizedDescription = useMemo(
    () => sanitizeJobHtml(job?.description || job?.summary || ''),
    [job?.description, job?.summary]
  );

  const expLabel = formatExperience(job?.experience);
  const openingsLabel = formatVacancies(job?.vacancies);
  const genderLabel = formatGender(job?.gender);
  const closingLabel = formatClosingDate(job?.closingDate);

  const specRows: { label: string; value: string }[] = job
    ? [
        ...(job.team ? [{ label: 'Department', value: job.team }] : []),
        ...(job.designation ? [{ label: 'Designation', value: job.designation }] : []),
        ...(job.jobType ? [{ label: 'Employment type', value: job.jobType }] : []),
        ...(job.location ? [{ label: 'Location', value: job.location }] : []),
        ...(openingsLabel ? [{ label: 'Number of positions', value: openingsLabel }] : []),
        ...(expLabel ? [{ label: 'Minimum experience', value: expLabel }] : []),
        ...(genderLabel ? [{ label: 'Gender preference', value: genderLabel }] : []),
        ...(closingLabel ? [{ label: 'Application closes', value: closingLabel }] : []),
      ]
    : [];

  return (
    <div className="bg-white">
      {/* Position Header */}
      <section className="overflow-x-clip border-b border-[var(--tc-line-color)] bg-white pt-28 pb-10 md:pt-32 md:pb-12">
        <div data-rail="all" className="tc-band px-5 md:px-7 lg:px-9">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium tracking-[0.12em] text-[#64748B] uppercase">
            <Link href="/" className="transition-colors hover:text-[#D78B51]">
              HOME
            </Link>
            <span>/</span>
            <Link href="/careers" className="transition-colors hover:text-[#D78B51]">
              CAREERS
            </Link>
            <span>/</span>
            <span className="text-[#1D394B]">{job ? job.role : 'POSITION'}</span>
          </div>

          {loading ? (
            <div className="mt-8 py-6 text-sm text-[#64748B]">Loading position details…</div>
          ) : fetchError ? (
            <div className="mt-8 space-y-5">
              <h1 className="font-display !text-3xl font-semibold text-[#1D394B]">
                Unable to load position
              </h1>
              <p className="max-w-xl text-sm leading-relaxed text-[#475569]">{fetchError}</p>
              <Link
                href="/careers#openings"
                className="inline-flex items-center gap-2 text-sm font-medium text-[#366684] hover:text-[#D78B51]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to all openings</span>
              </Link>
            </div>
          ) : !job ? (
            <div className="mt-8 space-y-5">
              <h1 className="font-display !text-3xl font-semibold text-[#1D394B]">
                Position not found or closed
              </h1>
              <p className="max-w-xl text-sm leading-relaxed text-[#475569]">
                This job opening may have expired or been filled. Browse our live positions or send a
                general application.
              </p>
              <Link
                href="/careers#openings"
                className="inline-flex items-center gap-2 border border-[var(--tc-line-color)] bg-[#F8FAFC] px-4 py-2.5 text-sm font-medium text-[#1D394B] transition-colors hover:border-[#34637D] hover:text-[#34637D]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>View all current openings</span>
              </Link>
            </div>
          ) : (
            <div className="mt-6 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-3xl">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#64748B]">
                  <span className="font-semibold tracking-[0.08em] text-[#D78B51] uppercase">
                    {job.team}
                  </span>
                  {job.jobType && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Briefcase className="h-3.5 w-3.5" />
                        {job.jobType}
                      </span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {job.location}
                  </span>
                  {openingsLabel && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5" />
                        {openingsLabel}
                      </span>
                    </>
                  )}
                  {closingLabel && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        Closes {closingLabel}
                      </span>
                    </>
                  )}
                </div>

                <h1 className="mt-3 font-display !text-3xl font-semibold tracking-tight text-[#1D394B] md:!text-4xl">
                  {job.role}
                </h1>

                {job.summary && (
                  <p className="mt-3 text-base leading-relaxed text-[#475569]">{job.summary}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <SplitButton
                  label="Apply for this role"
                  arrow="down"
                  onClick={() => scrollToId('apply')}
                />
                <OutlineButton label="All openings" href="/careers#openings" />
              </div>
            </div>
          )}
        </div>
      </section>

      {job && (
        <>
          <JumpBar links={SECTION_LINKS} />

          {/* Architectural Overview + Rich Job Description */}
          <section
            id="job-description"
            className="overflow-x-clip border-t border-[var(--tc-line-color)] bg-white"
          >
            <div data-rail="all" className="tc-band">
              <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* Left Spec Sheet */}
                <aside className="border-b border-[var(--tc-line-color)] bg-[#F8FAFC] lg:col-span-4 lg:border-b-0 lg:border-r">
                  <div className="border-b border-[var(--tc-line-color)] px-5 py-5 md:px-7 lg:px-8">
                    <span className="text-[11px] font-semibold tracking-[0.12em] text-[#D78B51] uppercase">
                      Role Summary
                    </span>
                    <h2 className="mt-1 font-display !text-lg font-semibold text-[#1D394B]">
                      Position overview
                    </h2>
                  </div>

                  <dl className="divide-y divide-[var(--tc-line-color)]">
                    {specRows.map((row) => (
                      <div key={row.label} className="px-5 py-4 md:px-7 lg:px-8">
                        <dt className="text-[11px] font-medium tracking-[0.06em] text-[#64748B] uppercase">
                          {row.label}
                        </dt>
                        <dd className="mt-1 text-sm font-semibold text-[#1D394B]">{row.value}</dd>
                      </div>
                    ))}
                  </dl>
                </aside>

                {/* Right Rich Job Description */}
                <div className="bg-white px-5 py-8 md:px-7 md:py-10 lg:col-span-8 lg:px-10 lg:py-12">
                  <h2 className="tc-hash-heading font-display text-[#1D394B]">Job description.</h2>

                  {sanitizedDescription ? (
                    <div
                      className="mt-6 max-w-none text-[15px] leading-[1.75] text-[#475569] [&_blockquote]:border-l-2 [&_blockquote]:border-[#D78B51] [&_blockquote]:pl-4 [&_h1]:mt-6 [&_h1]:mb-2 [&_h1]:font-display [&_h1]:text-xl [&_h1]:font-semibold [&_h1]:text-[#1D394B] [&_h2]:mt-6 [&_h2]:mb-2 [&_h2]:font-display [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-[#1D394B] [&_h3]:mt-5 [&_h3]:mb-2 [&_h3]:font-display [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-[#1D394B] [&_h4]:mt-4 [&_h4]:mb-1.5 [&_h4]:font-semibold [&_h4]:text-[#1D394B] [&_li]:my-1.5 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:space-y-1 [&_ol]:pl-5 [&_p]:mb-4 [&_strong]:font-semibold [&_strong]:text-[#1D394B] [&_b]:font-semibold [&_b]:text-[#1D394B] [&_ul]:my-3 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5"
                      dangerouslySetInnerHTML={{ __html: sanitizedDescription }}
                    />
                  ) : (
                    <p className="mt-6 text-sm text-[#64748B]">
                      Detailed responsibilities will be shared with shortlisted candidates.
                    </p>
                  )}

                  <div className="mt-8 border-t border-[var(--tc-line-color)] pt-6">
                    <Link
                      href="/careers#openings"
                      className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.04em] text-[#366684] uppercase transition-colors hover:text-[#D78B51]"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      <span>Back to all openings</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <CareerApplicationSection
            heading={`Apply for ${job.role}.`}
            description="Your application and CV are linked directly to this opening and sent straight to our HR team."
            jobs={jobs}
            selectedJobId={job.id}
            selectedRoleLabel={job.role}
            onSelectJob={() => {}}
            lockPosition
          />
        </>
      )}
    </div>
  );
};
