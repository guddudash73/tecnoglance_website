'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { cn, safeImageSrc } from '../../lib/utils';

interface MediaCardProps {
  href?: string;
  imageSrc: string;
  imageAlt: string;
  aspectClass?: string;
  objectPosition?: string;
  eyebrow?: string;
  meta?: string;
  title: string;
  description: string;
  ctaLabel?: string;
  bodyClassName?: string;
  className?: string;
  external?: boolean;
  priority?: boolean;
}

/**
 * Unified photo + hairline body card (.tc-media-frame + .tc-media-body)
 * ensuring zero bright border seams between adjacent images.
 */
export const MediaCard: React.FC<MediaCardProps> = ({
  href,
  imageSrc,
  imageAlt,
  aspectClass = 'aspect-[16/10]',
  objectPosition = 'object-center',
  eyebrow,
  meta,
  title,
  description,
  ctaLabel,
  bodyClassName,
  className,
  external = false,
  priority = false,
}) => {
  const classes = cn(
    'group flex h-full flex-col bg-white transition-colors duration-200 hover:bg-[#F8FAFC]',
    className
  );

  const content = (
    <>
      <div className={cn('tc-media-frame', aspectClass)}>
        <img
          src={safeImageSrc(imageSrc)}
          alt={imageAlt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : undefined}
          className={cn(
            'transition-transform duration-500 ease-out group-hover:scale-[1.03]',
            objectPosition
          )}
        />
      </div>

      <div
        className={cn('tc-media-body flex flex-1 flex-col justify-between p-5 md:p-6', bodyClassName)}
      >
        <div>
          {(eyebrow || meta) && (
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px]">
              {eyebrow && (
                <span className="font-semibold tracking-[0.06em] text-[#D78B51] uppercase">
                  {eyebrow}
                </span>
              )}
              {eyebrow && meta && (
                <span aria-hidden="true" className="text-[#94A3B8]">
                  ·
                </span>
              )}
              {meta && <span className="font-medium text-[#64748B]">{meta}</span>}
            </div>
          )}

          <h3 className="mt-2 font-display !text-[18px] font-semibold leading-snug tracking-tight text-[#1D394B] transition-colors group-hover:text-[#366684]">
            {title}
          </h3>

          <p className="mt-2 text-sm leading-relaxed text-[#475569]">{description}</p>
        </div>

        {ctaLabel && (
          <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-[#366684] transition-colors group-hover:text-[#D78B51]">
            <span>{ctaLabel}</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        )}
      </div>
    </>
  );

  if (href) {
    if (external) {
      return (
        <a href={href} target="_blank" rel="noreferrer" className={classes}>
          {content}
        </a>
      );
    }
    return (
      <Link href={href} className={classes}>
        {content}
      </Link>
    );
  }

  return <div className={classes}>{content}</div>;
};
