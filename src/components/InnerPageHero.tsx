'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Reveal } from './AbstractPageTransition';
import { useSmoothScroll } from './SmoothScrollProvider';
import { OutlineButton, SplitButton } from './ui/Button';
import { safeImageSrc } from '../lib/utils';

interface InnerPageHeroProps {
  breadcrumb?: React.ReactNode;
  title: string;
  subtitle: string;
  primaryCta: {
    label: string;
    scrollTo?: string;
    to?: string;
  };
  secondaryCta?: {
    label: string;
    scrollTo?: string;
    to?: string;
  };
  imageSrc: string;
  imageAlt: string;
  imageLabel?: string;
  objectPosition?: string;
}

export const InnerPageHero: React.FC<InnerPageHeroProps> = ({
  breadcrumb,
  title,
  subtitle,
  primaryCta,
  secondaryCta,
  imageSrc,
  imageAlt,
  imageLabel,
  objectPosition = 'object-center',
}) => {
  const { scrollToId } = useSmoothScroll();
  const resolvedSrc = safeImageSrc(imageSrc);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loadedSrc, setLoadedSrc] = useState<string>('');
  const isLoaded = loadedSrc === resolvedSrc;

  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setLoadedSrc(resolvedSrc);
    }
  }, [resolvedSrc]);

  return (
    <section className="overflow-x-clip border-b border-[var(--tc-line-color)] bg-white pt-16">
      <div data-rail="all" className="tc-band">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Copy Column — Unified Hero Height & Vertical Rhythm */}
          <div className="flex flex-col justify-center px-5 py-8 md:px-7 md:py-10 lg:col-span-7 lg:min-h-[496px] lg:px-9 lg:py-8">
            <Reveal trigger="mount">
              <nav
                aria-label="Breadcrumb"
                className="flex flex-wrap items-center gap-2 font-mono text-[11px] tracking-[0.12em] text-[#64748B] uppercase"
              >
                {breadcrumb ?? (
                  <>
                    <Link href="/" className="transition-colors hover:text-[#34637D]">
                      Home
                    </Link>
                    <span>/</span>
                    <span className="text-[#1D394B]">{title}</span>
                  </>
                )}
              </nav>

              <h1 className="mt-4 font-display font-semibold text-[#1D394B]">{title}</h1>

              <p className="mt-3.5 max-w-2xl text-base leading-relaxed text-[#475569] md:text-lg">
                {subtitle}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                {primaryCta.scrollTo ? (
                  <SplitButton
                    label={primaryCta.label}
                    arrow="down"
                    onClick={() => scrollToId(primaryCta.scrollTo!)}
                  />
                ) : (
                  <SplitButton
                    label={primaryCta.label}
                    arrow="right"
                    href={primaryCta.to || '/contact'}
                  />
                )}

                {secondaryCta &&
                  (secondaryCta.scrollTo ? (
                    <OutlineButton
                      label={secondaryCta.label}
                      arrow="down"
                      onClick={() => scrollToId(secondaryCta.scrollTo!)}
                    />
                  ) : (
                    <OutlineButton
                      label={secondaryCta.label}
                      arrow="right"
                      href={secondaryCta.to || '/contact'}
                    />
                  ))}
              </div>
            </Reveal>
          </div>

          {/* Right Framed Visual Column — Fixed Uniform Responsive Height (appears together with copy!) */}
          <div className="p-0 lg:col-span-5">
            <Reveal trigger="mount" className="h-full">
              <div className="relative h-[220px] w-full overflow-hidden bg-[#1D394B] sm:h-[300px] lg:h-[496px]">
                <img
                  ref={imgRef}
                  src={resolvedSrc}
                  alt={imageAlt}
                  loading="eager"
                  decoding="sync"
                  fetchPriority="high"
                  onLoad={() => setLoadedSrc(resolvedSrc)}
                  onError={() => setLoadedSrc(resolvedSrc)}
                  className={`block h-full w-full object-cover ${objectPosition} transition-opacity duration-300 ease-out ${
                    isLoaded ? 'opacity-100' : 'opacity-0'
                  }`}
                />
                {imageLabel && (
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] bg-gradient-to-t from-[#0F172A]/75 via-[#0F172A]/25 to-transparent p-5">
                    <span className="font-mono text-[10px] tracking-[0.14em] text-white/90 uppercase">
                      {imageLabel}
                    </span>
                  </div>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
};
