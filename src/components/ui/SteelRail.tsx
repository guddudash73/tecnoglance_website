'use client';

import React from 'react';
import { TextArrowLink } from './Button';
import { cn } from '../../lib/utils';

export interface SteelRailAction {
  label: string;
  href?: string;
  onClick?: () => void;
  arrow?: 'upRight' | 'down' | 'right';
}

interface SteelRailProps {
  heading: string;
  description: string;
  action?: SteelRailAction;
  sticky?: boolean;
  className?: string;
}

/**
 * Sticky steel-blue editorial rail shared across About, Service Detail, and Careers pages.
 * Renders heading, indented description, and an identically styled and aligned action link.
 */
export const SteelRail: React.FC<SteelRailProps> = ({
  heading,
  description,
  action,
  sticky = true,
  className,
}) => {
  return (
    <div
      className={cn(
        'rail-steel-depth bg-coord-grid-dark tc-rail-dark px-5 py-10 text-white md:px-7 md:py-12 lg:col-span-4 lg:px-9',
        className
      )}
    >
      <div className={sticky ? 'lg:sticky lg:top-24' : undefined}>
        <h2 className="tc-hash-heading font-display text-white">{heading}</h2>
        <p className="mt-4 text-sm leading-relaxed text-slate-100/90 md:text-[15px]">
          {description}
        </p>
        {action && (
          <div className="mt-7 pl-[calc(0.82*var(--tc-h2-size))]">
            <TextArrowLink
              label={action.label}
              href={action.href}
              onClick={action.onClick}
              arrow={action.arrow ?? 'upRight'}
              tone="dark"
              underline
            />
          </div>
        )}
      </div>
    </div>
  );
};
