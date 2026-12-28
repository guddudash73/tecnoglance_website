'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { InnerPageHero } from '../InnerPageHero';
import { ContactBanner } from '../ContactBanner';
import { SectionHeader } from '../ui';
import { getMediaItems } from '../../lib/cms';
import type { MediaItem } from '../../data/mediaData';

const MEDIA_ITEMS = getMediaItems();

interface DynamicGalleryRow {
  key: string;
  gridClass: string;
  aspectClass: string;
  indices: number[];
}

function buildGalleryRows(items: MediaItem[]): DynamicGalleryRow[] {
  const rows: DynamicGalleryRow[] = [];
  let i = 0;

  while (i < items.length) {
    const current = items[i];
    const orientation = current.orientation ?? 'landscape';

    if (orientation === 'panorama') {
      rows.push({
        key: `pano-${current.id}-${i}`,
        gridClass: 'grid-cols-1',
        aspectClass: 'aspect-[16/10] md:aspect-[16/9]',
        indices: [i],
      });
      i += 1;
      continue;
    }

    if (orientation === 'portrait') {
      const group: number[] = [];
      while (
        i < items.length &&
        (items[i].orientation ?? 'landscape') === 'portrait' &&
        group.length < 3
      ) {
        group.push(i);
        i += 1;
      }
      const gridClass =
        group.length === 1
          ? 'grid-cols-1'
          : group.length === 2
            ? 'grid-cols-1 sm:grid-cols-2'
            : 'grid-cols-1 sm:grid-cols-3';
      rows.push({
        key: `portrait-${i}`,
        gridClass,
        aspectClass: 'aspect-[3/4]',
        indices: group,
      });
      continue;
    }

    // Group consecutive landscape photos into balanced duos / trios
    const run: number[] = [];
    while (i < items.length && (items[i].orientation ?? 'landscape') === 'landscape') {
      run.push(i);
      i += 1;
    }
    let j = 0;
    while (j < run.length) {
      const remaining = run.length - j;
      const take = remaining === 3 ? 3 : remaining === 1 ? 1 : 2;
      const chunk = run.slice(j, j + take);
      const gridClass =
        chunk.length === 1
          ? 'grid-cols-1'
          : chunk.length === 2
            ? 'grid-cols-1 md:grid-cols-2'
            : 'grid-cols-1 md:grid-cols-3';
      rows.push({
        key: `land-${i}-${j}`,
        gridClass,
        aspectClass: 'aspect-[16/10]',
        indices: chunk,
      });
      j += take;
    }
  }

  return rows;
}

const GALLERY_ROWS = buildGalleryRows(MEDIA_ITEMS);

export const MediaView: React.FC = () => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  useEffect(() => {
    if (selectedIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowRight') {
        setSelectedIndex((prev) => (prev === null ? null : (prev + 1) % MEDIA_ITEMS.length));
      }
      if (e.key === 'ArrowLeft') {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev - 1 + MEDIA_ITEMS.length) % MEDIA_ITEMS.length
        );
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedIndex]);

  const activeItem = selectedIndex !== null ? MEDIA_ITEMS[selectedIndex] : null;
  const formatIndex = (n: number) => String(n + 1).padStart(2, '0');

  return (
    <div className="bg-white">
      <InnerPageHero
        breadcrumb={
          <>
            <Link href="/" className="transition-colors hover:text-[#D78B51]">
              HOME
            </Link>
            <span>/</span>
            <span className="text-[#1D394B]">MEDIA</span>
          </>
        }
        title="Life, spaces & moments."
        subtitle="A visual look inside our office, team culture, workplaces, and everyday moments at Tecnoglance."
        primaryCta={{ label: 'Explore gallery', scrollTo: 'media-gallery' }}
        secondaryCta={{ label: 'About our team', to: '/about' }}
        imageSrc="/assets/generated/workplace-odisha.webp"
        imageAlt="Tecnoglance office workspace in Bhubaneswar"
        imageLabel="BHUBANESWAR OFFICE / TEAM CULTURE"
      />

      <section id="media-gallery" className="overflow-x-clip bg-white">
        <SectionHeader
          heading="Inside our workplace."
          description="Candid snapshots from our workspaces, celebrations, and everyday collaboration in Bhubaneswar. Select any photograph to view full screen."
          rightSlot={
            <span className="shrink-0 text-xs font-medium tracking-[0.06em] text-[#64748B] uppercase tabular-nums">
              {MEDIA_ITEMS.length} photographs
            </span>
          }
        />

        <div data-rail="all" className="tc-band bg-[#1D394B]">
          {MEDIA_ITEMS.length === 0 ? (
            <div className="bg-white px-5 py-16 text-center text-sm text-[#475569] md:px-7">
              Gallery photographs are being updated. Please check back soon.
            </div>
          ) : (
          GALLERY_ROWS.map((row) => (
            <div key={row.key} className={`grid ${row.gridClass}`}>
              {row.indices.map((idx) => {
                const item = MEDIA_ITEMS[idx];
                if (!item) return null;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedIndex(idx)}
                    aria-label={`View ${item.label}: ${item.alt}`}
                    className={`tc-media-frame group cursor-pointer text-left focus:outline-none focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-[#D78B51] focus-visible:-outline-offset-2 ${row.aspectClass}`}
                  >
                    <img
                      src={item.src}
                      alt={item.alt}
                      loading="lazy"
                      decoding="async"
                      className={`transition-transform duration-700 ease-out group-hover:scale-[1.035] ${
                        item.objectPosition || 'object-center'
                      }`}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-[#0F172A]/70 via-transparent to-transparent p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 md:p-5"
                    >
                      <div className="flex justify-end">
                        <span className="inline-flex h-8 w-8 items-center justify-center border border-white/25 bg-[#0F172A]/55 text-white backdrop-blur-sm">
                          <Maximize2 className="h-3.5 w-3.5" />
                        </span>
                      </div>
                      <div className="flex items-end justify-between gap-3">
                        <span className="text-sm font-medium text-white">{item.label}</span>
                        <span className="text-[11px] font-semibold tracking-[0.08em] text-[#F8D0A8] tabular-nums">
                          {formatIndex(idx)} / {MEDIA_ITEMS.length}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          ))
          )}
        </div>
      </section>

      <ContactBanner
        heading="Want to build with our team?"
        subheading="Explore open opportunities in Bhubaneswar or start a conversation with us."
        buttonText="Get in touch"
      />

      <AnimatePresence>
        {activeItem && selectedIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-label={activeItem.alt}
            className="fixed inset-0 z-[120] flex flex-col justify-between bg-[#0F172A]/95 p-4 backdrop-blur-md md:p-8"
            onClick={() => setSelectedIndex(null)}
          >
            <div
              className="flex items-center justify-between gap-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold tracking-[0.08em] text-[#D78B51] tabular-nums">
                  {formatIndex(selectedIndex)} / {MEDIA_ITEMS.length}
                </span>
                <span className="text-xs text-white/40">·</span>
                <span className="text-sm font-medium text-white">{activeItem.label}</span>
              </div>

              <button
                type="button"
                onClick={() => setSelectedIndex(null)}
                aria-label="Close viewer"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-white/20 bg-white/5 text-white transition-colors hover:border-[#34637D] hover:bg-[#34637D]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative my-4 flex flex-1 items-center justify-center overflow-hidden">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedIndex((selectedIndex - 1 + MEDIA_ITEMS.length) % MEDIA_ITEMS.length);
                }}
                aria-label="Previous photo"
                className="absolute left-0 top-1/2 z-20 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center border border-white/20 bg-[#0F172A]/70 text-white backdrop-blur-sm transition-colors hover:border-[#34637D] hover:bg-[#34637D]"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <motion.img
                key={activeItem.src}
                src={activeItem.src}
                alt={activeItem.alt}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.22 }}
                onClick={(e) => e.stopPropagation()}
                className="max-h-[78vh] max-w-[calc(100%-6rem)] object-contain shadow-2xl"
              />

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedIndex((selectedIndex + 1) % MEDIA_ITEMS.length);
                }}
                aria-label="Next photo"
                className="absolute right-0 top-1/2 z-20 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center border border-white/20 bg-[#0F172A]/70 text-white backdrop-blur-sm transition-colors hover:border-[#34637D] hover:bg-[#34637D]"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            <div
              className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-[11px] tracking-[0.06em] text-slate-400 uppercase"
              onClick={(e) => e.stopPropagation()}
            >
              <span className="truncate">{activeItem.alt}</span>
              <span className="hidden shrink-0 sm:inline">← / → Navigate · Esc Close</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
