'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { getBlogPosts, getHomeData, getProducts, getServices, getWorkProjects } from '../lib/cms';
import { safeImageSrc } from '../lib/utils';

const MAX_WAIT_MS = 2200;
const FADE_OUT_MS = 220;

const preloadedUrls = new Set<string>();

function buildRouteHeroMap(): Map<string, string[]> {
  const map = new Map<string, string[]>();
  const add = (route: string, src?: string) => {
    const clean = safeImageSrc(src || '');
    if (!clean) return;
    const list = map.get(route) ?? [];
    if (!list.includes(clean)) {
      list.push(clean);
      map.set(route, list);
    }
  };

  const home = getHomeData();
  if (home.heroSlides.length > 0) {
    add('/', home.heroSlides[0].imageSrc);
  }
  add('/about', '/assets/generated/industry-urban.webp');
  add('/blog', '/assets/generated/home-about.webp');
  add('/careers', '/assets/generated/careers-odisha.webp');
  add('/contact', '/assets/generated/contact-hero.webp');
  add('/media', '/assets/generated/workplace-odisha.webp');

  const works = getWorkProjects();
  if (works.length > 0) add('/work', works[0].imageSrc);

  for (const s of getServices()) add(`/services/${s.slug}`, s.imageSrc);
  for (const p of getProducts()) add(`/products/${p.slug}`, p.heroImageSrc);
  for (const w of works) add(`/work/${w.slug}`, w.imageSrc);
  for (const b of getBlogPosts()) add(`/blog/${b.slug}`, b.imageSrc);

  return map;
}

const ROUTE_HERO_MAP = buildRouteHeroMap();

function preloadImageUrl(src: string) {
  if (!src || preloadedUrls.has(src)) return;
  preloadedUrls.add(src);
  const img = new window.Image();
  img.decoding = 'async';
  img.src = src;
  if (typeof img.decode === 'function') {
    img.decode().catch(() => {
      // ignore decode failures — browser will handle normally
    });
  }
}

function collectAboveFoldImages(): HTMLImageElement[] {
  const main = document.querySelector('main');
  if (!main) return [];
  const vh = window.innerHeight || 900;
  const imgs = Array.from(main.querySelectorAll('img'));
  return imgs.filter((img) => {
    if (img.getAttribute('aria-hidden') === 'true') return false;
    const rawSrc = img.getAttribute('src') || '';
    if (!rawSrc) return false;
    const rect = img.getBoundingClientRect();
    // Skip zero-sized hidden images and images well below the first fold
    if (rect.width === 0 && rect.height === 0) return false;
    if (rect.top > vh * 1.15) return false;
    // Always include eager/high-priority hero visuals
    if (img.loading === 'eager' || img.getAttribute('fetchpriority') === 'high') return true;
    return rect.top < vh && rect.bottom > 0;
  });
}

function waitForImageReady(img: HTMLImageElement): Promise<void> {
  const decodeSafely = () =>
    typeof img.decode === 'function' ? img.decode().catch(() => undefined) : Promise.resolve();

  if (img.complete) {
    return img.naturalWidth > 0 ? decodeSafely() : Promise.resolve();
  }

  return new Promise<void>((resolve) => {
    const done = () => {
      img.removeEventListener('load', onLoad);
      img.removeEventListener('error', done);
      resolve();
    };
    const onLoad = () => {
      img.removeEventListener('load', onLoad);
      img.removeEventListener('error', done);
      decodeSafely().finally(resolve);
    };
    img.addEventListener('load', onLoad, { once: true });
    img.addEventListener('error', done, { once: true });
  });
}

/**
 * Atomic Page-Ready Loader + Hover Route Asset Preloader.
 * - Preloads & decodes a destination page's hero image the moment a user hovers/focuses/touches any link.
 * - On route change or cold load, if above-the-fold images are already cached/decoded, reveals in 0ms.
 * - Otherwise holds a clean theme-matched loading curtain until all above-the-fold images finish
 *   downloading AND decoding (capped at MAX_WAIT_MS), then reveals text + images together in one frame.
 */
export const PageReadyLoader: React.FC = () => {
  const pathname = usePathname() || '/';
  const [phase, setPhase] = useState<'idle' | 'holding' | 'fading'>('idle');
  const [isInitial, setIsInitial] = useState(true);
  const runIdRef = useRef(0);
  const firstRunRef = useRef(true);

  // Global delegated preloader: warm hero image on hover/focus/touch for instant 0ms clicks
  useEffect(() => {
    const warmFromEvent = (ev: Event) => {
      const target = ev.target as Element | null;
      const anchor = target?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute('href') || '';
      if (!href.startsWith('/') || href.startsWith('//')) return;
      const cleanPath = href.split(/[?#]/)[0].replace(/\/+$/, '') || '/';
      const assets = ROUTE_HERO_MAP.get(cleanPath);
      if (assets) assets.forEach(preloadImageUrl);
    };

    document.addEventListener('pointerover', warmFromEvent, { passive: true });
    document.addEventListener('focusin', warmFromEvent, { passive: true });
    document.addEventListener('touchstart', warmFromEvent, { passive: true });
    return () => {
      document.removeEventListener('pointerover', warmFromEvent);
      document.removeEventListener('focusin', warmFromEvent);
      document.removeEventListener('touchstart', warmFromEvent);
    };
  }, []);

  // Atomic above-the-fold image readiness barrier on client-side route changes
  // (Initial cold load is handled instantaneously from byte 1 by #tc-initial-curtain in layout.tsx.)
  useEffect(() => {
    const id = ++runIdRef.current;
    const cold = firstRunRef.current;
    firstRunRef.current = false;
    setIsInitial(cold);
    if (cold) return;

    let fadeTimer: number | undefined;
    let maxTimer: number | undefined;
    let cancelled = false;

    const revealNow = () => {
      if (cancelled || id !== runIdRef.current) return;
      if (maxTimer) window.clearTimeout(maxTimer);
      window.requestAnimationFrame(() => {
        if (cancelled || id !== runIdRef.current) return;
        setPhase((prev) => {
          if (prev === 'idle') return 'idle';
          fadeTimer = window.setTimeout(() => {
            if (!cancelled && id === runIdRef.current) setPhase('idle');
          }, FADE_OUT_MS);
          return 'fading';
        });
      });
    };

    // Wait one tick so the new route's DOM & <img> nodes are mounted
    const raf = window.requestAnimationFrame(() => {
      if (cancelled || id !== runIdRef.current) return;

      const imgs = collectAboveFoldImages();
      const pending = imgs.filter((img) => !(img.complete && img.naturalWidth > 0));

      // Fast path: everything above the fold is already loaded & ready (0ms flash-free!)
      if (pending.length === 0) {
        setPhase('idle');
        return;
      }

      // Hold the clean brand curtain until all above-the-fold images finish download + decode
      setPhase('holding');
      maxTimer = window.setTimeout(revealNow, MAX_WAIT_MS);
      Promise.all(pending.map(waitForImageReady)).finally(revealNow);
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf);
      if (maxTimer) window.clearTimeout(maxTimer);
      if (fadeTimer) window.clearTimeout(fadeTimer);
    };
  }, [pathname]);

  if (phase === 'idle') return null;

  return (
    <div
      aria-hidden="true"
      className={`tc-ready-curtain fixed inset-x-0 bottom-0 flex items-center justify-center transition-opacity duration-200 ease-out ${
        isInitial ? 'top-0 z-[95]' : 'top-16 z-[45]'
      } ${phase === 'fading' ? 'pointer-events-none opacity-0' : 'opacity-100'}`}
    >
      <div className="flex flex-col items-center gap-4">
        <div className="flex items-center gap-2.5">
          <span className="h-2 w-2 rounded-full bg-[#D78B51] animate-pulse" />
          <span className="tc-ready-label font-mono text-[11px] font-medium tracking-[0.2em] uppercase">
            Loading
          </span>
        </div>
        <div className="tc-ready-track relative h-[2px] w-40 overflow-hidden">
          <div className="tc-ready-bar h-full w-1/2" />
        </div>
      </div>
    </div>
  );
};
