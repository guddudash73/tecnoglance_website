'use client';

import React from 'react';
import { Reveal } from './AbstractPageTransition';
import { SplitButton } from './ui/Button';

interface ContactBannerProps {
  heading?: string;
  subheading?: string;
  buttonText?: string;
}

export const ContactBanner: React.FC<ContactBannerProps> = ({
  heading = 'Have a project in mind?',
  subheading = 'Tell us what you need. We’ll help you find the right approach.',
  buttonText = 'Start a conversation',
}) => {
  return (
    <section className="relative border-t border-[var(--tc-line-color)] bg-white">
      <div data-rail="all" className="tc-band px-5 md:px-7 lg:px-9">
        <Reveal className="flex flex-col items-start justify-between gap-8 py-12 md:flex-row md:items-center md:py-14 lg:py-16">
          <div className="max-w-2xl">
            <h2 className="tc-hash-heading font-display text-[#1D394B]">{heading}</h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#475569] md:text-[15px]">
              {subheading}
            </p>
          </div>
          <SplitButton href="/contact" label={buttonText} arrow="upRight" />
        </Reveal>
      </div>
    </section>
  );
};
