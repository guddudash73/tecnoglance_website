'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Check, CheckCircle2, MapPin } from 'lucide-react';
import { InnerPageHero } from '../InnerPageHero';
import {
  FileUploadField,
  FormInput,
  FormTextarea,
  JumpBar,
  OutlineButton,
  SectionHeader,
  SplitButton,
  SteelRail,
} from '../ui';
import { useSmoothScroll } from '../SmoothScrollProvider';

const SECTION_LINKS = [
  { label: 'Current openings', target: 'openings' },
  { label: 'Apply now', target: 'apply' },
];

const OPEN_ROLES = [
  {
    role: 'LiDAR Engineer',
    team: 'Geospatial & Point Clouds',
    location: 'Bhubaneswar, Odisha',
    summary:
      'Process and classify airborne and mobile LiDAR point clouds for corridor, terrain, and utility mapping programs.',
  },
  {
    role: 'GIS Analyst',
    team: 'Mapping & Data QA',
    location: 'Bhubaneswar, Odisha',
    summary:
      'Execute spatial digitization, topology validation, attribution, and quality checks across ArcGIS and QGIS workflows.',
  },
];

const CHECKLIST_ITEMS = [
  {
    title: 'Check your contact details',
    desc: 'Enter your full name and an email address where our hiring team can reach you.',
  },
  {
    title: 'Name the role',
    desc: 'Use the subject field to tell us which opening interests you, or click Apply above to pre-fill it.',
  },
  {
    title: 'Attach your latest CV',
    desc: 'Upload your resume (PDF or DOC) and any supporting portfolio documents.',
  },
];

export const CareersView: React.FC = () => {
  const { scrollToId } = useSmoothScroll();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [files, setFiles] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);

  const handleApplyForRole = (role: string) => {
    setSubmitted(false);
    setSubject(`Application for ${role}`);
    scrollToId('apply');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !subject.trim()) return;
    setSubmitted(true);
  };

  const handleReset = () => {
    setSubmitted(false);
    setFullName('');
    setEmail('');
    setSubject('');
    setMessage('');
    setFiles([]);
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
              description="Tecnoglance Consulting Pvt. Ltd. values talent and creates opportunities for trained, committed professionals to learn and grow. Select any opening to pre-fill your application subject."
              action={{
                label: 'Submit your CV',
                arrow: 'down',
                onClick: () => scrollToId('apply'),
              }}
            />

            <div className="flex flex-col border-t border-[var(--tc-line-color)] lg:col-span-8 lg:border-t-0">
              {OPEN_ROLES.map((item, idx) => (
                <div
                  key={item.role}
                  className={`group flex flex-1 flex-col justify-between gap-6 bg-white px-5 py-8 transition-colors duration-200 hover:bg-[#F8FAFC] sm:flex-row sm:items-center md:px-7 md:py-10 lg:px-9 ${
                    idx > 0 ? 'border-t border-[var(--tc-line-color)]' : ''
                  }`}
                >
                  <div className="max-w-xl">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#64748B]">
                      <span className="font-semibold tracking-[0.06em] text-[#D78B51] uppercase">
                        {item.team}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {item.location}
                      </span>
                    </div>

                    <h3 className="mt-2.5 font-display !text-xl font-semibold text-[#1D394B] transition-colors group-hover:text-[#366684] md:!text-[22px]">
                      {item.role}
                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-[#475569]">{item.summary}</p>
                  </div>

                  <SplitButton
                    label="Apply"
                    arrow="down"
                    onClick={() => handleApplyForRole(item.role)}
                  />
                </div>
              ))}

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
                  onClick={() => handleApplyForRole('General Application')}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="apply"
        className="overflow-x-clip border-t border-[var(--tc-line-color)] bg-white"
      >
        <SectionHeader
          heading="Submit your application."
          description="Fill in your details and upload your latest CV. Required fields are marked with an asterisk."
        />

        <div data-rail="all" className="tc-band">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="bg-white px-5 py-10 md:px-7 md:py-12 lg:col-span-7 lg:px-9">
              {submitted ? (
                <div className="border border-[var(--tc-line-color)] bg-[#F8FAFC] p-7 md:p-9">
                  <div className="flex items-center gap-3 text-[#366684]">
                    <CheckCircle2 className="h-6 w-6 shrink-0" />
                    <h3 className="font-display !text-xl font-semibold text-[#1D394B]">
                      Application received
                    </h3>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                    Thank you, <span className="font-semibold text-[#1D394B]">{fullName}</span>.
                    Your application for{' '}
                    <span className="font-semibold text-[#1D394B]">{subject}</span> has been
                    recorded. Our HR team will contact you at{' '}
                    <span className="font-semibold text-[#1D394B]">{email}</span>.
                  </p>
                  <div className="mt-7">
                    <SplitButton label="Submit another application" onClick={handleReset} />
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <FormInput
                      id="career-name"
                      label="Full name *"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your name and surname"
                    />
                    <FormInput
                      id="career-email"
                      label="Email address *"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email"
                    />
                  </div>

                  <FormInput
                    id="career-subject"
                    label="Subject / Role *"
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. Application for LiDAR Engineer"
                  />

                  <FormTextarea
                    id="career-message"
                    label="Message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Briefly share your background, tools, or availability"
                  />

                  <FileUploadField
                    label="Upload your CV"
                    files={files}
                    onFilesChange={setFiles}
                    accept=".pdf,.doc,.docx"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <SplitButton type="submit" label="Submit application" />
                    <span className="text-xs text-[#64748B]">* Required fields</span>
                  </div>
                </form>
              )}
            </div>

            <div className="flex flex-col justify-between border-t border-[var(--tc-line-color)] bg-white lg:col-span-5 lg:border-l lg:border-t-0">
              <div className="flex-1 px-5 py-10 md:px-7 md:py-12 lg:px-9">
                <span className="text-[11px] font-semibold tracking-[0.12em] text-[#D78B51] uppercase">
                  Before you apply
                </span>
                <h3 className="mt-2 font-display !text-xl font-semibold text-[#1D394B]">
                  Application checklist
                </h3>

                <ul className="mt-6 divide-y divide-[var(--tc-line-color)] border-y border-[var(--tc-line-color)]">
                  {CHECKLIST_ITEMS.map((item) => (
                    <li key={item.title} className="flex items-start gap-3 py-4">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#D78B51]" />
                      <div>
                        <h4 className="font-display !text-[15px] font-semibold text-[#1D394B]">
                          {item.title}
                        </h4>
                        <p className="mt-1 text-sm leading-relaxed text-[#475569]">{item.desc}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rail-steel-depth bg-coord-grid-dark tc-rail-dark flex flex-col justify-between gap-5 px-5 py-8 text-white sm:flex-row sm:items-center md:px-7 md:py-9 lg:px-9">
                <div>
                  <h4 className="font-display !text-lg font-semibold text-white">
                    Questions about applying?
                  </h4>
                  <p className="mt-1 text-sm text-slate-200/85">
                    Get in touch with the Tecnoglance team.
                  </p>
                </div>
                <Link
                  href="/contact"
                  className="inline-flex h-10 shrink-0 items-center gap-1.5 border border-white/25 bg-[#1D394B] px-4 text-sm font-medium text-white transition-colors hover:border-[#34637D] hover:bg-[#34637D]"
                >
                  <span>Contact us</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
