'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react';
import { cn } from '../../lib/utils';

type ArrowType = 'right' | 'down' | 'upRight' | 'none';

const ARROW_ICONS: Record<Exclude<ArrowType, 'none'>, React.FC<{ className?: string }>> = {
  right: ArrowRight,
  down: ArrowDown,
  upRight: ArrowUpRight,
};

interface SharedButtonProps {
  label: string;
  arrow?: ArrowType;
  href?: string;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
  size?: 'sm' | 'md';
  external?: boolean;
  disabled?: boolean;
}

/**
 * Primary split CTA button (#34637D -> #1D394B) matching Tecnoglance's design language.
 */
export const SplitButton: React.FC<SharedButtonProps> = ({
  label,
  arrow = 'right',
  href,
  onClick,
  type = 'button',
  className,
  size = 'md',
  external = false,
  disabled = false,
}) => {
  const Icon = arrow !== 'none' ? ARROW_ICONS[arrow] : null;
  const heightCls = size === 'sm' ? 'h-10' : 'h-11';
  const classes = cn(
    'group inline-flex shrink-0 cursor-pointer items-stretch overflow-hidden border border-[#34637D] bg-[#34637D] text-sm font-medium text-white transition-colors hover:border-[#1D394B] hover:bg-[#1D394B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D78B51] disabled:cursor-not-allowed disabled:opacity-60',
    heightCls,
    className
  );

  const inner = (
    <>
      <span className={cn('flex items-center', size === 'sm' ? 'px-4' : 'px-5')}>{label}</span>
      {Icon && (
        <span
          className={cn(
            'tc-nav-cta-arrow flex items-center justify-center border-l border-[#34637D] transition-colors group-hover:border-[#1D394B]',
            size === 'sm' ? 'w-9' : 'w-10'
          )}
        >
          <Icon className="h-4 w-4" />
        </span>
      )}
    </>
  );

  if (href) {
    if (external) {
      return (
        <a href={href} target="_blank" rel="noreferrer" className={classes}>
          {inner}
        </a>
      );
    }
    return (
      <Link href={href} className={classes}>
        {inner}
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} disabled={disabled} className={classes}>
      {inner}
    </button>
  );
};

/**
 * Secondary outlined button (#1D394B/30 -> solid #1D394B on hover).
 */
export const OutlineButton: React.FC<SharedButtonProps> = ({
  label,
  arrow = 'none',
  href,
  onClick,
  type = 'button',
  className,
  size = 'md',
  external = false,
  disabled = false,
}) => {
  const Icon = arrow !== 'none' ? ARROW_ICONS[arrow] : null;
  const heightCls = size === 'sm' ? 'h-10 px-4' : 'h-11 px-5';
  const classes = cn(
    'inline-flex shrink-0 cursor-pointer items-center gap-2 border border-[#1D394B]/30 bg-white text-sm font-medium text-[#1D394B] transition-colors hover:border-[#1D394B] hover:bg-[#1D394B] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D78B51] disabled:cursor-not-allowed disabled:opacity-60',
    heightCls,
    className
  );

  const inner = (
    <>
      <span>{label}</span>
      {Icon && <Icon className="h-3.5 w-3.5" />}
    </>
  );

  if (href) {
    if (external) {
      return (
        <a href={href} target="_blank" rel="noreferrer" className={classes}>
          {inner}
        </a>
      );
    }
    return (
      <Link href={href} className={classes}>
        {inner}
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} disabled={disabled} className={classes}>
      {inner}
    </button>
  );
};

interface TextArrowLinkProps {
  label: string;
  href?: string;
  onClick?: () => void;
  arrow?: 'upRight' | 'down' | 'right';
  tone?: 'light' | 'dark';
  underline?: boolean;
  className?: string;
  external?: boolean;
}

/**
 * Compact inline arrow link used on cards, section headers, and steel-blue rails.
 */
export const TextArrowLink: React.FC<TextArrowLinkProps> = ({
  label,
  href,
  onClick,
  arrow = 'upRight',
  tone = 'light',
  underline = false,
  className,
  external = false,
}) => {
  const Icon = ARROW_ICONS[arrow];
  const colorCls =
    tone === 'dark'
      ? cn(
          'text-white hover:text-[#F8D0A8]',
          underline && 'border-b border-white/40 pb-1 hover:border-[#D78B51]'
        )
      : cn(
          'text-[#366684] hover:text-[#D78B51]',
          underline && 'border-b border-[#1D394B]/30 pb-0.5 hover:border-[#D78B51]'
        );

  const classes = cn(
    'group inline-flex w-fit cursor-pointer items-center gap-1.5 text-sm font-medium transition-colors',
    colorCls,
    className
  );

  const iconHover =
    arrow === 'down'
      ? 'group-hover:translate-y-0.5'
      : arrow === 'right'
        ? 'group-hover:translate-x-0.5'
        : 'group-hover:translate-x-0.5 group-hover:-translate-y-0.5';

  const inner = (
    <>
      <span>{label}</span>
      <Icon className={cn('h-3.5 w-3.5 shrink-0 transition-transform duration-200', iconHover)} />
    </>
  );

  if (href) {
    if (external) {
      return (
        <a href={href} target="_blank" rel="noreferrer" data-no-snow="true" className={classes}>
          {inner}
        </a>
      );
    }
    return (
      <Link href={href} data-no-snow="true" className={classes}>
        {inner}
      </Link>
    );
  }

  return (
    <button type="button" data-no-snow="true" onClick={onClick} className={classes}>
      {inner}
    </button>
  );
};
