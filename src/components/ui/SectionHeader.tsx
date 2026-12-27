'use client';

import React from 'react';
import { Reveal } from '../AbstractPageTransition';
import { cn } from '../../lib/utils';

interface SectionHeaderProps {
  heading: string;
  description?: string;
  rightSlot?: React.ReactNode;
  line?: 'inset' | 'bleed' | false;
  className?: string;
  headingAs?: 'h2' | 'h3';
  maxWidth?: 'xl' | '2xl' | 'none';
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  heading,
  description,
  rightSlot,
  line = 'inset',
  className,
  headingAs = 'h2',
  maxWidth = '2xl',
}) => {
  const HeadingTag = headingAs;
  const maxWidthCls =
    maxWidth === 'xl' ? 'max-w-xl' : maxWidth === '2xl' ? 'max-w-2xl' : '';

  return (
    <div
      data-rail="all"
      {...(line ? { 'data-line': line } : {})}
      className={cn('tc-band tc-section-header', className)}
    >
      <Reveal
        className={cn(
          rightSlot
            ? 'flex flex-col items-start justify-between gap-4 md:flex-row md:items-end'
            : maxWidthCls
        )}
      >
        <div className={rightSlot ? maxWidthCls : undefined}>
          <HeadingTag className="tc-hash-heading font-display text-[#1D394B]">
            {heading}
          </HeadingTag>
          {description && (
            <p className="mt-2.5 text-sm leading-relaxed text-[#475569] md:text-[15px]">
              {description}
            </p>
          )}
        </div>
        {rightSlot}
      </Reveal>
    </div>
  );
};
