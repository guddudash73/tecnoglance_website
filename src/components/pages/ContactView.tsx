'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Globe, Mail, MapPin, Phone } from 'lucide-react';
import { Reveal } from '../AbstractPageTransition';
import { InnerPageHero } from '../InnerPageHero';
import { FormInput, FormTextarea, JumpBar, OutlineButton, SectionHeader, SplitButton } from '../ui';
import { getSiteConfig, sanitizeHref } from '../../lib/cms';

const SITE_CONFIG = getSiteConfig();
const CONTACT_ENDPOINT = process.env.NEXT_PUBLIC_CONTACT_ENDPOINT || '/api/contact';

const SECTION_LINKS = [
  { label: 'Send a message', target: 'enquiries' },
  { label: 'Call or email', target: 'direct' },
  { label: 'Find our office', target: 'office' },
];

export const ContactView: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [message, setMessage] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState(''); // anti-bot honeypot
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!name.trim() || !email.trim()) {
      setErrorMsg('Please enter your full name and email address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(CONTACT_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: mobile.trim(),
          message: message.trim(),
          website: companyWebsite,
          sourcePage: '/contact',
        }),
      });

      let payload: { success?: boolean; message?: string } = {};
      try {
        payload = (await res.json()) as { success?: boolean; message?: string };
      } catch {
        payload = {};
      }

      if (!res.ok || payload.success === false) {
        throw new Error(
          payload.message || 'We could not send your message right now. Please try again or email us directly.'
        );
      }

      setSent(true);
    } catch (err) {
      setErrorMsg(
        err instanceof Error && err.message
          ? err.message
          : 'We could not send your message right now. Please try again or email us directly.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setName('');
    setEmail('');
    setMobile('');
    setMessage('');
    setCompanyWebsite('');
    setErrorMsg(null);
    setSent(false);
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
            <span className="text-[#1D394B]">CONTACT</span>
          </>
        }
        title="Contact us"
        subtitle="Tell us what you’re working on. With 10+ years of GIS, CAD, and software experience, we can help you find the right next step."
        primaryCta={{ label: 'Send an enquiry', scrollTo: 'enquiries' }}
        imageSrc="/assets/generated/contact-hero.webp"
        imageAlt="Tecnoglance Head Office, Bhubaneswar"
        imageLabel="HEAD OFFICE / BHUBANESWAR, ODISHA"
      />

      <JumpBar links={SECTION_LINKS} />

      <section
        id="enquiries"
        className="overflow-x-clip border-t border-[var(--tc-line-color)] bg-white"
      >
        <SectionHeader
          heading="Send us a message."
          description="Tell us about your project or ask a question about our services."
        />

        <div data-rail="all" className="tc-band">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="bg-white px-5 py-10 md:px-7 md:py-12 lg:col-span-7 lg:px-9">
              {sent ? (
                <div className="border border-[var(--tc-line-color)] bg-[#F8FAFC] p-7 md:p-9">
                  <div className="flex items-center gap-3 text-[#366684]">
                    <CheckCircle2 className="h-6 w-6 shrink-0" />
                    <h3 className="font-display !text-xl font-semibold text-[#1D394B]">
                      Message sent
                    </h3>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                    Thank you, <span className="font-semibold text-[#1D394B]">{name}</span>. Our
                    team in Bhubaneswar will respond to{' '}
                    <span className="font-semibold text-[#1D394B]">{email}</span> shortly.
                  </p>
                  <div className="mt-7">
                    <SplitButton label="Send another message" onClick={handleReset} />
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <FormInput
                    id="contact-name"
                    label="Full name *"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                  />

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <FormInput
                      id="contact-email"
                      label="Email address *"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email"
                    />
                    <FormInput
                      id="contact-mobile"
                      label="Mobile number"
                      type="tel"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="Enter your mobile number"
                    />
                  </div>

                  <FormTextarea
                    id="contact-message"
                    label="Message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="How can we help?"
                  />

                  {/* Hidden anti-spam honeypot field */}
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="contact-company-website">Website</label>
                    <input
                      id="contact-company-website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={companyWebsite}
                      onChange={(e) => setCompanyWebsite(e.target.value)}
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

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <SplitButton
                      type="submit"
                      label={submitting ? 'Sending...' : 'Send message'}
                      disabled={submitting}
                    />
                    <OutlineButton label="Reset" onClick={handleReset} disabled={submitting} />
                  </div>
                </form>
              )}
            </div>

            <div
              id="direct"
              className="rail-steel-depth bg-coord-grid-dark tc-rail-dark relative flex flex-col justify-center px-5 py-10 text-white md:px-7 md:py-12 lg:col-span-5 lg:px-9"
            >
              <span className="text-[11px] font-semibold tracking-[0.12em] text-[#7DD3FC] uppercase">
                Direct contact
              </span>
              <h3 className="mt-2 font-display !text-2xl font-semibold text-white">
                Call or email us
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-200/85">
                Our team typically replies within one business day (
                {SITE_CONFIG.businessHours || 'Monday – Saturday, 9:30 AM – 6:30 PM IST'}).
              </p>

              <div className="mt-7 divide-y divide-white/15 border-t border-white/15">
                <div className="py-5">
                  <p className="flex items-center gap-2 font-mono text-[11px] tracking-[0.08em] text-slate-200/80 uppercase">
                    <Phone className="h-3.5 w-3.5 text-[#D78B51]" /> Phone
                  </p>
                  <a
                    href={SITE_CONFIG.phoneHref}
                    className="mt-1.5 block font-display text-lg font-semibold text-white transition-colors hover:text-[#F8D0A8]"
                  >
                    {SITE_CONFIG.phone}
                  </a>
                  <span className="text-xs text-slate-300/80">Mobile</span>
                  {SITE_CONFIG.landline && (
                    <>
                      <a
                        href={sanitizeHref(SITE_CONFIG.landlineHref, '#')}
                        className="mt-3 block font-display text-lg font-semibold text-white transition-colors hover:text-[#F8D0A8]"
                      >
                        {SITE_CONFIG.landline}
                      </a>
                      <span className="text-xs text-slate-300/80">Landline</span>
                    </>
                  )}
                </div>

                <div className="py-5">
                  <p className="flex items-center gap-2 font-mono text-[11px] tracking-[0.08em] text-slate-200/80 uppercase">
                    <Mail className="h-3.5 w-3.5 text-[#D78B51]" /> Email
                  </p>
                  <a
                    href={SITE_CONFIG.emailHref}
                    className="mt-1.5 block font-display text-lg font-semibold text-white transition-colors hover:text-[#F8D0A8]"
                  >
                    {SITE_CONFIG.email}
                  </a>
                </div>

                <div className="pt-5">
                  <p className="flex items-center gap-2 font-mono text-[11px] tracking-[0.08em] text-slate-200/80 uppercase">
                    <Globe className="h-3.5 w-3.5 text-[#D78B51]" /> Website
                  </p>
                  <span className="mt-1.5 block font-display text-lg font-semibold text-white">
                    {SITE_CONFIG.url.replace(/^https?:\/\//, '')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="office"
        className="overflow-x-clip border-t border-[var(--tc-line-color)] bg-white"
      >
        <div data-rail="all" className="tc-band">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <Reveal className="lg:col-span-7">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#E2E8F0] lg:h-full lg:min-h-[380px] dark:bg-[#1E293B]">
                <iframe
                  title={`Google Map — ${SITE_CONFIG.address.street}, ${SITE_CONFIG.address.city}`}
                  src={
                    SITE_CONFIG.mapsEmbedUrl ||
                    'https://www.google.com/maps?q=Tecnoglance+Consulting+Pvt.+Ltd.,+E-51,+Infocity,+Patia,+Bhubaneswar,+Odisha+751024&z=16&output=embed'
                  }
                  className="block h-full w-full border-0"
                  loading="lazy"
                  allowFullScreen
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </Reveal>

            <Reveal
              delay={0.08}
              className="flex flex-col justify-center border-t border-[var(--tc-line-color)] px-5 py-10 md:px-7 md:py-12 lg:col-span-5 lg:border-l lg:border-t-0 lg:px-9"
            >
              <span className="text-[11px] font-semibold tracking-[0.12em] text-[#D78B51] uppercase">
                Head office
              </span>
              <h2 className="mt-2 font-display !text-2xl font-semibold text-[#1D394B] md:!text-3xl">
                Find us in {SITE_CONFIG.address.city}
              </h2>
              <p className="mt-4 text-sm font-semibold text-[#1D394B]">{SITE_CONFIG.legalName}</p>
              <p className="mt-1.5 flex items-start gap-2 text-sm leading-relaxed text-[#475569]">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D78B51]" />
                <span>{SITE_CONFIG.address.full}, India</span>
              </p>

              <div className="mt-7">
                <SplitButton
                  href={sanitizeHref(
                    SITE_CONFIG.mapsUrl,
                    'https://maps.google.com/?q=E-51+Infocity+Patia+Bhubaneswar+Odisha+751024'
                  )}
                  label="Get directions"
                  arrow="upRight"
                  external
                />
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
};
