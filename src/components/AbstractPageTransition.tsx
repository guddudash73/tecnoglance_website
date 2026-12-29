'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePathname } from 'next/navigation';
import AnimatedContent from './AnimatedContent';
import { safeImageSrc } from '../lib/utils';

export const PageOpeningCurtain: React.FC = () => {
  const pathname = usePathname();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={`loader-${pathname}`}
        className="pointer-events-none fixed inset-0 z-[100] flex items-center justify-center bg-white/85 backdrop-blur-sm"
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.48, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.div
          className="flex flex-col items-center gap-3"
          initial={{ opacity: 0.9, scale: 0.96 }}
          animate={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="h-[2px] w-16 overflow-hidden bg-[#E2E8F0]">
            <motion.div
              className="bg-accent-gradient h-full w-full origin-left"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.32, ease: 'easeOut' }}
            />
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export const PageTransitionShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathname = usePathname();

  return (
    <AnimatePresence initial={false}>
      <motion.div
        key={pathname}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  stagger?: number;
  distance?: number;
  direction?: 'vertical' | 'horizontal';
  blur?: number;
  trigger?: 'scroll' | 'mount';
}

export const Reveal: React.FC<RevealProps> = ({
  children,
  className = '',
  delay = 0,
  y = 28,
  stagger = 0,
  distance,
  direction = 'vertical',
  blur = 0,
  trigger = 'scroll',
}) => (
  <AnimatedContent
    className={className}
    distance={distance ?? y}
    direction={direction}
    duration={0.72}
    ease="power3.out"
    delay={delay}
    stagger={stagger}
    blur={blur}
    trigger={trigger}
    threshold={0.1}
    once
  >
    {children}
  </AnimatedContent>
);

export type VisualMotif =
  | 'aerial'
  | 'vision'
  | 'lidar'
  | 'ai'
  | 'telecom'
  | 'mapping'
  | 'land'
  | 'gis'
  | 'cad'
  | 'software'
  | 'urban'
  | 'about'
  | 'careers'
  | 'contact';

export const AbstractVisual: React.FC<{
  motif: VisualMotif;
  className?: string;
  label?: string;
  imageSrc?: string;
  alt?: string;
  objectPosition?: string;
  kenBurns?: boolean;
}> = ({
  className = '',
  label,
  imageSrc,
  alt,
  objectPosition = 'object-center',
  kenBurns = false,
}) => {
  const resolvedSrc = imageSrc ? safeImageSrc(imageSrc) : '';
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loadedSrc, setLoadedSrc] = useState<string>('');
  const isLoaded = loadedSrc === resolvedSrc;

  useEffect(() => {
    const el = imgRef.current;
    if (resolvedSrc && el && el.complete && el.naturalWidth > 0) {
      setLoadedSrc(resolvedSrc);
    }
  }, [resolvedSrc]);

  return (
    <div className={`group relative overflow-hidden bg-[#1D394B] ${className}`}>
      {imageSrc ? (
        kenBurns ? (
          <motion.img
            src={resolvedSrc}
            alt={alt || label || 'Tecnoglance visual'}
            initial={{ scale: 1.04, x: '-1.5%', y: '0%' }}
            animate={{
              scale: [1.04, 1.13, 1.04],
              x: ['-1.5%', '2%', '-1.5%'],
              y: ['0%', '-1.2%', '0%'],
            }}
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className={`h-full w-full object-cover ${objectPosition} will-change-transform`}
          />
        ) : (
          <img
            ref={imgRef}
            src={resolvedSrc}
            alt={alt || label || 'Tecnoglance visual'}
            loading="lazy"
            decoding="async"
            onLoad={() => setLoadedSrc(resolvedSrc)}
            onError={() => setLoadedSrc(resolvedSrc)}
            className={`block h-full w-full object-cover ${objectPosition} transition-[transform,opacity] duration-500 ease-out group-hover:scale-[1.03] ${
              isLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )
      ) : (
        <div className="bg-coord-grid-dark h-full w-full" />
      )}
    </div>
  );
};
