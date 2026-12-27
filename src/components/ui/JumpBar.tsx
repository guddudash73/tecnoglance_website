'use client';

import React from 'react';
import { ArrowDown } from 'lucide-react';
import { useSmoothScroll } from '../SmoothScrollProvider';

export interface JumpLink {
  label: string;
  target: string;
}

interface JumpBarProps {
  links: JumpLink[];
  ariaLabel?: string;
}

export const JumpBar: React.FC<JumpBarProps> = ({
  links,
  ariaLabel = 'Page sections',
}) => {
  const { scrollToId } = useSmoothScroll();

  return (
    <section className="overflow-x-clip bg-white">
      <div
        data-rail="all"
        className="tc-band flex flex-col justify-between gap-3 px-5 py-3.5 md:flex-row md:items-center md:px-7 lg:px-9"
      >
        <nav aria-label={ariaLabel} className="flex flex-wrap items-center gap-x-6 gap-y-2">
          {links.map((item) => (
            <button
              key={item.target}
              type="button"
              onClick={() => scrollToId(item.target)}
              className="group inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#475569] transition-colors hover:text-[#1D394B]"
            >
              <span>{item.label}</span>
              <ArrowDown className="h-3 w-3 text-[#94A3B8] transition-transform duration-200 group-hover:translate-y-0.5 group-hover:text-[#D78B51]" />
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
};
