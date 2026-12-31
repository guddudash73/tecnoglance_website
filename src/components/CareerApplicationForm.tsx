'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Check, CheckCircle2 } from 'lucide-react';
import {
  ALLOWED_CV_EXTS,
  APPLY_ENDPOINT,
  MAX_CV_BYTES,
  type HrmsJob,
} from '../lib/careers';
import { FileUploadField, FormInput, FormTextarea, SectionHeader, SplitButton } from './ui';

interface CareerApplicationFormProps {
  jobs: HrmsJob[];
  selectedJobId: number;
  selectedRoleLabel: string;
  onSelectJob: (jobId: number, roleLabel: string) => void;
  lockPosition?: boolean;
}

export const CareerApplicationForm: React.FC<CareerApplicationFormProps> = ({
  jobs,
  selectedJobId,
  selectedRoleLabel,
  onSelectJob,
  lockPosition = false,
}) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [experience, setExperience] = useState('');
  const [message, setMessage] = useState('');
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [cvNames, setCvNames] = useState<string[]>([]);
  const [honeypot, setHoneypot] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedForJobId, setSubmittedForJobId] = useState<number | null>(null);
  const submitted = submittedForJobId === selectedJobId;

  const handleRoleDropdownChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setErrorMsg(null);
    const nextId = Number(e.target.value) || 0;
    if (nextId === 0) {
      onSelectJob(0, 'General Application');
      return;
    }
    const found = jobs.find((j) => j.id === nextId);
    onSelectJob(nextId, found ? found.role : 'General Application');
  };

  const handleCvObjects = (list: File[]) => {
    const picked = list[0] ?? null;
    if (!picked) {
      setCvFile(null);
      setCvNames([]);
      return;
    }
    const dotIdx = picked.name.lastIndexOf('.');
    const ext = dotIdx >= 0 ? picked.name.slice(dotIdx + 1).toLowerCase() : '';
    if (!ALLOWED_CV_EXTS.includes(ext)) {
      setCvFile(null);
      setCvNames([]);
      setErrorMsg('Only PDF, DOC, and DOCX files are accepted for your CV.');
      return;
    }
    if (picked.size > MAX_CV_BYTES) {
      setCvFile(null);
      setCvNames([]);
      setErrorMsg('CV file must be under 4 MB.');
      return;
    }
    setErrorMsg(null);
    setCvFile(picked);
    setCvNames([picked.name]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!fullName.trim() || !email.trim() || !phone.trim()) {
      setErrorMsg('Please fill in your full name, email address, and phone number.');
      return;
    }
    if (!cvFile) {
      setErrorMsg('Please attach your CV (PDF, DOC, or DOCX) before submitting.');
      return;
    }

    const formData = new FormData();
    formData.set('full_name', fullName.trim());
    formData.set('email', email.trim());
    formData.set('phone', phone.trim());
    formData.set('job_id', String(selectedJobId));
    formData.set('experience', experience.trim());
    formData.set('message', message.trim());
    formData.set('website', honeypot);
    formData.set('resume', cvFile, cvFile.name);

    setSubmitting(true);
    try {
      const res = await fetch(APPLY_ENDPOINT, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: formData,
      });

      let payload: { success?: boolean; message?: string } = {};
      try {
        payload = (await res.json()) as { success?: boolean; message?: string };
      } catch {
        payload = {};
      }

      if (!res.ok || payload.success === false) {
        throw new Error(
          payload.message || 'We could not submit your application right now. Please try again shortly.'
        );
      }

      setSubmittedForJobId(selectedJobId);
    } catch (err) {
      setErrorMsg(
        err instanceof Error && err.message
          ? err.message
          : 'We could not submit your application right now. Please try again shortly.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmittedForJobId(null);
    setErrorMsg(null);
    setFullName('');
    setEmail('');
    setPhone('');
    setExperience('');
    setMessage('');
    setCvFile(null);
    setCvNames([]);
    setHoneypot('');
    if (!lockPosition) {
      onSelectJob(0, 'General Application');
    }
  };

  if (submitted) {
    return (
      <div className="border border-[var(--tc-line-color)] bg-[#F8FAFC] p-7 md:p-9">
        <div className="flex items-center gap-3 text-[#366684]">
          <CheckCircle2 className="h-6 w-6 shrink-0" />
          <h3 className="font-display !text-xl font-semibold text-[#1D394B]">
            Application received
          </h3>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-[#475569]">
          Thank you, <span className="font-semibold text-[#1D394B]">{fullName}</span>. Your
          application for{' '}
          <span className="font-semibold text-[#1D394B]">{selectedRoleLabel}</span> has been
          submitted directly to our HR team. If your profile matches, we will contact you at{' '}
          <span className="font-semibold text-[#1D394B]">{email}</span> or{' '}
          <span className="font-semibold text-[#1D394B]">{phone}</span>.
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <SplitButton label="Submit another application" onClick={handleReset} />
        </div>
      </div>
    );
  }

  return (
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

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <FormInput
          id="career-phone"
          label="Phone number *"
          type="tel"
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="+91 98765 43210"
        />
        <div>
          <label
            htmlFor="career-role"
            className="block text-xs font-semibold tracking-[0.04em] text-[#1D394B] uppercase"
          >
            Position *
          </label>
          <select
            id="career-role"
            value={selectedJobId}
            disabled={lockPosition}
            onChange={handleRoleDropdownChange}
            className="mt-2 h-11 w-full border border-[var(--tc-line-color)] bg-[#F8FAFC] px-3.5 text-sm text-[#1D394B] transition-colors outline-none focus:border-[#34637D] focus:bg-white disabled:cursor-default disabled:opacity-90"
          >
            <option value={0}>General Application</option>
            {selectedJobId > 0 && !jobs.some((j) => j.id === selectedJobId) && (
              <option value={selectedJobId}>{selectedRoleLabel}</option>
            )}
            {jobs.map((job) => (
              <option key={job.id} value={job.id}>
                {job.role}
              </option>
            ))}
          </select>
        </div>
      </div>

      <FormInput
        id="career-experience"
        label="Experience / Core skills"
        type="text"
        value={experience}
        onChange={(e) => setExperience(e.target.value)}
        placeholder="e.g. Fresher, or 2 years in LiDAR & GIS"
      />

      <FormTextarea
        id="career-message"
        label="Cover note (optional)"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Briefly share your background, tools, or availability"
      />

      <FileUploadField
        label="Upload your CV *"
        files={cvNames}
        onFilesChange={setCvNames}
        onFileObjectsChange={handleCvObjects}
        multiple={false}
        accept=".pdf,.doc,.docx"
        buttonLabel="Choose CV"
        hint="Accepted: PDF, DOC, or DOCX (max 4 MB)."
      />

      {/* Hidden anti-spam honeypot field */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="career-company-website">Website</label>
        <input
          id="career-company-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {errorMsg}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <SplitButton
          type="submit"
          label={submitting ? 'Submitting…' : 'Submit application'}
          disabled={submitting}
        />
        <span className="text-xs text-[#64748B]">* Required fields</span>
      </div>
    </form>
  );
};

const CHECKLIST_ITEMS = [
  {
    title: 'Check your contact details',
    desc: 'Enter your full name, active email, and phone number so our HR team can schedule your interview.',
  },
  {
    title: 'Select your target role',
    desc: 'Apply on any live opening to link your application and CV directly to that position, or send a general application.',
  },
  {
    title: 'Attach your latest CV',
    desc: 'Upload a PDF, DOC, or DOCX resume (max 4 MB). Your profile goes straight to our HR team.',
  },
];

interface CareerApplicationSectionProps extends CareerApplicationFormProps {
  heading?: string;
  description?: string;
}

export const CareerApplicationSection: React.FC<CareerApplicationSectionProps> = ({
  heading = 'Submit your application.',
  description = 'Your details and CV are sent directly to our HR team. Required fields are marked with an asterisk.',
  ...formProps
}) => {
  return (
    <section
      id="apply"
      className="overflow-x-clip border-t border-[var(--tc-line-color)] bg-white"
    >
      <SectionHeader heading={heading} description={description} />

      <div data-rail="all" className="tc-band">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="bg-white px-5 py-10 md:px-7 md:py-12 lg:col-span-7 lg:px-9">
            <CareerApplicationForm {...formProps} />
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
  );
};
