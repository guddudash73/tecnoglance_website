'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface BurstSpark {
  id: number;
  originX: number;
  originY: number;
  dx: number;
  dy: number;
  rotate: number;
  color: string;
  scale: number;
  variant: 'star' | 'spark' | 'diamond';
}

const NEW_YEAR_QUOTES: [string, string][] = [
  ['“Charting sharper horizons and precision', 'engineering across 2027.”'],
  ['“New coordinates, cleaner intelligence,', 'and bold systems built to last.”'],
  ['“Wishing our clients, partners, and teams', 'a bright & prosperous 2027.”'],
  ['“Turning real-world spatial data into', 'clarity for the year ahead.”'],
  ['“From every survey milestone to', 'tomorrow’s breakthroughs — Happy 2027.”'],
];

const SPARK_PALETTE_LIGHT = ['#b45309', '#c2410c', '#0369a1', '#b91c1c', '#d97706'];
const SPARK_PALETTE_DARK = ['#fde68a', '#fbbf24', '#38bdf8', '#fb7185', '#fb923c'];

interface NewYearHeroGreetingProps {
  isDark?: boolean;
}

export const NewYearHeroGreeting: React.FC<NewYearHeroGreetingProps> = ({ isDark = false }) => {
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [sparks, setSparks] = useState<BurstSpark[]>([]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setQuoteIdx((prev) => (prev + 1) % NEW_YEAR_QUOTES.length);
    }, 6400);
    return () => window.clearInterval(id);
  }, []);

  const triggerFireworkBurst = (e: React.MouseEvent<HTMLButtonElement>) => {
    setQuoteIdx((prev) => (prev + 1) % NEW_YEAR_QUOTES.length);

    // Synchronize an extra sky firework volley above the Hero right wing
    window.dispatchEvent(new CustomEvent('tc:firework-volley'));

    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX ? e.clientX - rect.left : rect.width * 0.65;
    const clickY = e.clientY ? e.clientY - rect.top : rect.height * 0.45;
    const now = Date.now();
    const palette = isDark ? SPARK_PALETTE_DARK : SPARK_PALETTE_LIGHT;
    const variants: BurstSpark['variant'][] = ['star', 'spark', 'diamond'];

    const batch: BurstSpark[] = Array.from({ length: 12 }, (_, idx) => {
      const ang = (idx / 12) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
      const dist = 46 + Math.random() * 68;
      return {
        id: now + idx,
        originX: clickX + (Math.random() - 0.5) * 26,
        originY: clickY + (Math.random() - 0.5) * 16,
        dx: Math.cos(ang) * dist,
        dy: Math.sin(ang) * dist - 22,
        rotate: (Math.random() - 0.5) * 75,
        color: palette[idx % palette.length],
        scale: 0.78 + Math.random() * 0.5,
        variant: variants[idx % variants.length],
      };
    });

    setSparks((prev) => [...prev.slice(-20), ...batch]);
    window.setTimeout(() => {
      const batchIds = new Set(batch.map((b) => b.id));
      setSparks((prev) => prev.filter((item) => !batchIds.has(item.id)));
    }, 1300);
  };

  return (
    <div className="relative flex w-full max-w-[540px] flex-col items-start text-left select-none lg:items-end lg:text-right">
      {/* Celebratory firework starburst & sparkler burst on click */}
      <div className="pointer-events-none absolute inset-0 overflow-visible">
        {sparks.map((s) => (
          <span
            key={s.id}
            aria-hidden="true"
            style={
              {
                left: `${s.originX}px`,
                top: `${s.originY}px`,
                '--gx': `${s.dx}px`,
                '--gy': `${s.dy}px`,
                '--gr': `${s.rotate}deg`,
              } as React.CSSProperties
            }
            className="tc-gift-particle pointer-events-none absolute z-30"
          >
            {s.variant === 'star' ? (
              <svg
                width={18 * s.scale}
                height={18 * s.scale}
                viewBox="0 0 24 24"
                fill="none"
              >
                <path
                  d="M12 2 L14.1 9.9 L22 12 L14.1 14.1 L12 22 L9.9 14.1 L2 12 L9.9 9.9 Z"
                  fill={s.color}
                />
              </svg>
            ) : s.variant === 'diamond' ? (
              <svg
                width={14 * s.scale}
                height={14 * s.scale}
                viewBox="0 0 18 18"
                fill="none"
              >
                <path d="M9 1 L17 9 L9 17 L1 9 Z" fill={s.color} />
              </svg>
            ) : (
              <svg
                width={16 * s.scale}
                height={16 * s.scale}
                viewBox="0 0 20 20"
                fill="none"
              >
                <circle cx="10" cy="10" r="2.6" fill={s.color} />
                <path
                  d="M10 1.5 V5 M10 15 V18.5 M1.5 10 H5 M15 10 H18.5"
                  stroke={s.color}
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            )}
          </span>
        ))}
      </div>

      {/* Interactive cardless New Year greeting */}
      <button
        type="button"
        data-no-snow="true"
        onClick={triggerFireworkBurst}
        aria-label="Happy New Year 2027 greeting — click for celebratory fireworks"
        className="group relative flex w-full cursor-pointer flex-col items-start bg-transparent px-0 py-0 text-left focus:outline-none lg:items-end lg:text-right"
      >
        <div className="flex flex-wrap items-baseline justify-start gap-x-2.5 gap-y-0.5 lg:justify-end lg:gap-x-3">
          <span className="tc-ny-title-gradient pr-1 text-[29px] font-bold leading-[1.15] tracking-[-0.01em] sm:text-[40px] xl:text-[46px]">
            Happy New Year
          </span>
          <span
            className="tc-ny-year-font text-[21px] font-bold tracking-[0.01em] text-[#b45309] sm:text-[27px] xl:text-[31px]"
            style={{ color: isDark ? '#fbbf24' : '#b45309' }}
          >
            2027
          </span>
        </div>

        <div className="mt-1.5 min-h-[2.4em] max-w-[500px] sm:mt-2 sm:min-h-[2.6em]">
          <AnimatePresence mode="wait">
            <motion.p
              key={quoteIdx}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.42, ease: 'easeOut' }}
              className="tc-ny-quote text-[12.5px] font-normal leading-relaxed sm:text-[14.5px]"
            >
              <span className="block lg:whitespace-nowrap">{NEW_YEAR_QUOTES[quoteIdx][0]}</span>
              <span className="block lg:whitespace-nowrap">{NEW_YEAR_QUOTES[quoteIdx][1]}</span>
            </motion.p>
          </AnimatePresence>
        </div>
      </button>
    </div>
  );
};
