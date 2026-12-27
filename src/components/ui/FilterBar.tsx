'use client';

import React from 'react';
import { cn } from '../../lib/utils';

export interface FilterOption {
  value: string;
  label: string;
  count?: number;
}

interface FilterBarProps {
  options: FilterOption[];
  activeValue: string;
  onChange: (value: string) => void;
  ariaLabel?: string;
  rightSlot?: React.ReactNode;
  line?: 'inset' | false;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  options,
  activeValue,
  onChange,
  ariaLabel = 'Filter items',
  rightSlot,
  line = 'inset',
}) => {
  return (
    <div
      data-rail="all"
      {...(line ? { 'data-line': line } : {})}
      className="tc-band flex flex-col justify-between gap-4 px-5 py-4 md:flex-row md:items-center md:px-7 lg:px-9"
    >
      <div role="group" aria-label={ariaLabel} className="flex flex-wrap items-center gap-2">
        {options.map((opt) => {
          const active = activeValue === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(opt.value)}
              className={cn(
                'inline-flex cursor-pointer items-center gap-2 border px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D78B51]',
                active
                  ? 'border-[#34637D] bg-[#34637D] text-white'
                  : 'border-[var(--tc-line-color)] bg-white text-[#475569] hover:border-[#34637D] hover:text-[#1D394B]'
              )}
            >
              <span>{opt.label}</span>
              {opt.count !== undefined && (
                <span className={cn('tabular-nums', active ? 'text-white/75' : 'text-[#94A3B8]')}>
                  {opt.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {rightSlot}
    </div>
  );
};
