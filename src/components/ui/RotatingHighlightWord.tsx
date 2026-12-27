'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '../../lib/utils';

interface RotatingHighlightWordProps {
  words: string[];
  intervalMs?: number;
  className?: string;
}

/**
 * Smooth bottom-to-top masked swipe rotator for brand-gradient hero keywords.
 * Respects reduced-motion preferences and pauses when the tab is hidden.
 * Avoids duplicate sr-only text nodes so selection/copy stays clean.
 */
export const RotatingHighlightWord: React.FC<RotatingHighlightWordProps> = ({
  words,
  intervalMs = 3000,
  className,
}) => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (words.length <= 1) return;

    const prefersReduced =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.documentElement.classList.contains('a11y-reduce-motion');

    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      if (document.hidden) return;
      if (document.documentElement.classList.contains('a11y-reduce-motion')) return;
      setIndex((prev) => (prev + 1) % words.length);
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [words.length, intervalMs]);

  const currentWord = words[index] ?? words[0];

  return (
    <span
      className={cn(
        'relative inline-block overflow-hidden align-bottom pt-[0.06em] pb-[0.28em] -mt-[0.06em] -mb-[0.28em]',
        className
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={currentWord}
          initial={{ y: '108%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={{ y: '-108%', opacity: 0 }}
          transition={{ duration: 0.46, ease: [0.22, 1, 0.36, 1] }}
          className="text-hero-gradient inline-block pb-[0.24em] -mb-[0.24em] will-change-transform"
        >
          {currentWord}
        </motion.span>
      </AnimatePresence>
    </span>
  );
};
