'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface BurstGift {
  id: number;
  gx: string;
  gy: string;
  gr: string;
  kind: 'gift' | 'star';
  color: 'red' | 'gold' | 'green';
  size: number;
}

const HOLIDAY_QUOTES = [
  'Precision in every layer, warmth in every milestone. Wishing you a joyful holiday season.',
  'Mapping new horizons together. May your year ahead be bright, steady, and inspired.',
  'Built with craft, delivered with care. Season greetings from everyone at Tecnoglance.',
];

const GiftIconSvg: React.FC<{
  boxColor: string;
  ribbonColor: string;
  className?: string;
}> = ({ boxColor, ribbonColor, className = 'h-6 w-6' }) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
    <path
      d="M16,9 C13,5 9.5,5.5 10,8 C10.3,9.5 13,9.5 16,9 Z"
      fill="none"
      stroke={ribbonColor}
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M16,9 C19,5 22.5,5.5 22,8 C21.7,9.5 19,9.5 16,9 Z"
      fill="none"
      stroke={ribbonColor}
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <rect x="4.5" y="9" width="23" height="5" rx="1.4" fill={boxColor} />
    <rect x="6" y="14.5" width="20" height="13" rx="1.6" fill={boxColor} opacity="0.94" />
    <rect x="14.2" y="9" width="3.6" height="18.5" fill={ribbonColor} />
    <rect x="6" y="19.2" width="20" height="3" fill={ribbonColor} opacity="0.9" />
  </svg>
);

const SparkleStarSvg: React.FC<{ fill: string; className?: string }> = ({
  fill,
  className = 'h-4 w-4',
}) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      d="M12,1 L14.4,9.6 L23,12 L14.4,14.4 L12,23 L9.6,14.4 L1,12 L9.6,9.6 Z"
      fill={fill}
    />
  </svg>
);

export const ChristmasHeroGreeting: React.FC<{ isDark: boolean }> = ({ isDark }) => {
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [bursts, setBursts] = useState<BurstGift[]>([]);
  const [sparkPulse, setSparkPulse] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setQuoteIdx((prev) => (prev + 1) % HOLIDAY_QUOTES.length);
    }, 6400);
    return () => window.clearInterval(id);
  }, []);

  const triggerGiftSparkle = () => {
    const seed = Date.now();
    setSparkPulse((c) => c + 1);
    const vectors: [number, number, number, 'gift' | 'star'][] = [
      [-155, -24, -22, 'gift'],
      [-115, 26, 16, 'star'],
      [-82, -48, -12, 'gift'],
      [-36, 38, 19, 'star'],
      [12, -44, -18, 'gift'],
      [38, 28, 24, 'star'],
      [-132, 6, -26, 'star'],
      [-60, -14, 28, 'gift'],
      [-20, -64, 12, 'star'],
      [-98, 42, -16, 'gift'],
    ];
    const palette: ('red' | 'gold' | 'green')[] = ['red', 'gold', 'green'];
    setBursts(
      vectors.map(([gx, gy, gr, kind], i) => ({
        id: seed + i,
        gx: `${gx}px`,
        gy: `${gy}px`,
        gr: `${gr}deg`,
        kind,
        color: palette[i % palette.length],
        size: kind === 'gift' ? 18 + (i % 3) * 3 : 12 + (i % 2) * 4,
      })),
    );
  };

  return (
    <div className="relative z-20 flex flex-col items-start lg:items-end lg:text-right">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        className="group relative max-w-[440px]"
      >
        {/* Bursting sparkling gifts layer */}
        <div className="pointer-events-none relative h-0 w-full overflow-visible">
          {bursts.map((b) => {
            const box =
              b.color === 'red' ? '#dc2626' : b.color === 'green' ? '#15803d' : '#d97706';
            const rib = b.color === 'gold' ? '#fef3c7' : '#fbbf24';
            return (
              <span
                key={b.id}
                className="tc-gift-particle absolute left-10 top-5 inline-block lg:left-auto lg:right-8 lg:top-5"
                style={
                  {
                    '--gx': b.gx,
                    '--gy': b.gy,
                    '--gr': b.gr,
                    width: `${b.size}px`,
                    height: `${b.size}px`,
                  } as React.CSSProperties
                }
              >
                {b.kind === 'gift' ? (
                  <GiftIconSvg boxColor={box} ribbonColor={rib} className="h-full w-full drop-shadow-sm" />
                ) : (
                  <SparkleStarSvg fill={b.color === 'red' ? '#ef4444' : '#fbbf24'} className="h-full w-full" />
                )}
              </span>
            );
          })}
        </div>

        <div
          onClick={triggerGiftSparkle}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              triggerGiftSparkle();
            }
          }}
          aria-label="Merry Christmas wish, click to sparkle gifts"
          className="cursor-pointer select-none px-1 py-1 transition-transform duration-300 hover:-translate-y-0.5 focus:outline-none"
        >
          <div className="flex items-center gap-2.5 lg:justify-end">
            <h2
              className="!text-[1.95rem] !leading-[1.08] !tracking-[-0.03em] !font-semibold sm:!text-[2.15rem] xl:!text-[2.4rem] tc-xmas-title-gradient"
              style={{ margin: 0 }}
            >
              Merry Christmas
            </h2>
            <motion.span
              key={sparkPulse}
              animate={{
                rotate: [0, -8, 8, -4, 0],
                y: [0, -2.5, 0],
                scale: sparkPulse > 0 ? [1, 1.24, 1] : 1,
              }}
              transition={{
                duration: sparkPulse > 0 ? 0.55 : 3.4,
                repeat: sparkPulse > 0 ? 0 : Infinity,
                repeatDelay: 2.2,
                ease: 'easeInOut',
              }}
              className="inline-flex shrink-0 items-center justify-center"
            >
              <GiftIconSvg
                boxColor={isDark ? '#ef4444' : '#dc2626'}
                ribbonColor={isDark ? '#fde68a' : '#fbbf24'}
                className="h-7 w-7 drop-shadow-sm"
              />
            </motion.span>
          </div>

          <div className="mt-2 min-h-[2.6rem] lg:ml-auto lg:max-w-[390px]">
            <AnimatePresence mode="wait">
              <motion.p
                key={quoteIdx}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="tc-xmas-quote text-[13.5px] font-normal leading-[1.52]"
              >
                &ldquo;{HOLIDAY_QUOTES[quoteIdx]}&rdquo;
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
