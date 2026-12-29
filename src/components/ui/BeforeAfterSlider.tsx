'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { cn, safeImageSrc } from '../../lib/utils';

interface BeforeAfterSliderProps {
  beforeSrc: string;
  beforeAlt: string;
  beforeLabel: string;
  afterSrc: string;
  afterAlt: string;
  afterLabel: string;
  initialSplit?: number;
  backgroundClassName?: string;
  className?: string;
}

/**
 * Accessible, zero-bleed interactive Before/After comparison slider.
 * - Uses subpixel pointer positioning (clamped cleanly to 0–100%).
 * - Completely hides the covered layer at extremes so zero raw pixels bleed through.
 * - Smoothly fades out each corner label as its side is wiped past.
 * - Supports pointer drag, tap-to-jump, and keyboard arrows / Home / End.
 */
export const BeforeAfterSlider: React.FC<BeforeAfterSliderProps> = ({
  beforeSrc,
  beforeAlt,
  beforeLabel,
  afterSrc,
  afterAlt,
  afterLabel,
  initialSplit = 50,
  backgroundClassName = 'bg-black',
  className,
}) => {
  const [split, setSplit] = useState(initialSplit);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [beforeReady, setBeforeReady] = useState(false);
  const [afterReady, setAfterReady] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  useEffect(() => {
    if (shouldLoad) return;
    const el = frameRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShouldLoad(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: '800px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldLoad]);

  const imagesReady = beforeReady && afterReady;

  const setFromClientX = useCallback((clientX: number) => {
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width) return;
    const raw = ((clientX - rect.left) / rect.width) * 100;
    // Snap cleanly to exact 0 or 100 within 1.5% of edges
    const pct = raw <= 1.5 ? 0 : raw >= 98.5 ? 100 : raw;
    setSplit(Math.max(0, Math.min(100, pct)));
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : 5;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setSplit((prev) => Math.max(0, prev - step));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setSplit((prev) => Math.min(100, prev + step));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setSplit(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setSplit(100);
    }
  };

  const isAfterFull = split <= 0.1;
  const isBeforeFull = split >= 99.9;
  const afterClipPath = isAfterFull
    ? 'none'
    : isBeforeFull
      ? 'inset(0 0 0 100%)'
      : `inset(0 0 0 ${split}%)`;

  const showBeforeLabel = split > 14;
  const showAfterLabel = split < 86;

  return (
    <div
      ref={frameRef}
      role="slider"
      tabIndex={0}
      aria-label={`Compare ${beforeLabel} and ${afterLabel}`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(split)}
      onKeyDown={handleKeyDown}
      onPointerDown={(e) => {
        draggingRef.current = true;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore browsers that reject capture on synthetic events
        }
        setFromClientX(e.clientX);
      }}
      onPointerMove={(e) => {
        if (!draggingRef.current) return;
        setFromClientX(e.clientX);
      }}
      onPointerUp={(e) => {
        draggingRef.current = false;
        try {
          e.currentTarget.releasePointerCapture(e.pointerId);
        } catch {
          // Safe noop
        }
      }}
      onPointerCancel={() => {
        draggingRef.current = false;
      }}
      className={cn(
        'relative aspect-[16/9] w-full cursor-ew-resize select-none overflow-hidden border border-[var(--tc-line-color)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D78B51]',
        backgroundClassName,
        className
      )}
      style={{ touchAction: 'pan-y' }}
    >
      {/* Subtle loading placeholder until both comparison layers are decoded */}
      {!imagesReady && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 animate-pulse bg-gradient-to-br from-[#1b2833] via-[#131a21] to-[#1b2833]"
        />
      )}

      {/* Base Before Layer — fully hidden when After reaches 100% so zero pixels bleed */}
      {shouldLoad && (
        <img
          src={safeImageSrc(beforeSrc)}
          alt={beforeAlt}
          draggable={false}
          decoding="async"
          onLoad={() => setBeforeReady(true)}
          onError={() => setBeforeReady(true)}
          style={{ opacity: !imagesReady ? 0 : isAfterFull ? 0 : 1 }}
          className="pointer-events-none block h-full w-full select-none object-cover object-center transition-opacity duration-300"
        />
      )}

      {/* Clipped After Layer — covers full frame with clip-path: none at 0% */}
      {shouldLoad && (
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            clipPath: afterClipPath,
            opacity: !imagesReady ? 0 : isBeforeFull ? 0 : 1,
          }}
        >
          <img
            src={safeImageSrc(afterSrc)}
            alt={afterAlt}
            draggable={false}
            decoding="async"
            onLoad={() => setAfterReady(true)}
            onError={() => setAfterReady(true)}
            className="pointer-events-none block h-full w-full select-none object-cover object-center"
          />
        </div>
      )}

      {/* Corner Labels — fade out cleanly when their side is wiped past */}
      <span
        aria-hidden={!showBeforeLabel}
        style={{ opacity: showBeforeLabel ? 1 : 0 }}
        className="pointer-events-none absolute left-4 top-4 bg-[#1D394B]/90 px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] text-white uppercase backdrop-blur-xs transition-opacity duration-200"
      >
        {beforeLabel}
      </span>
      <span
        aria-hidden={!showAfterLabel}
        style={{ opacity: showAfterLabel ? 1 : 0 }}
        className="pointer-events-none absolute right-4 top-4 bg-[#34637D]/92 px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] text-white uppercase backdrop-blur-xs transition-opacity duration-200"
      >
        {afterLabel}
      </span>

      {/* Divider Line & Drag Handle */}
      <div
        className="pointer-events-none absolute inset-y-0 z-10 w-[2px] -translate-x-1/2 bg-white/95 shadow-[0_0_12px_rgba(0,0,0,0.45)]"
        style={{ left: `${split}%` }}
      >
        <div
          className={cn(
            'bg-accent-gradient absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center border-2 border-white text-white shadow-lg transition-transform duration-150',
            isAfterFull && 'translate-x-[calc(-50%+20px)]',
            isBeforeFull && 'translate-x-[calc(-50%-20px)]'
          )}
        >
          <MoveHorizontal className="h-4 w-4" />
        </div>
      </div>
    </div>
  );
};
