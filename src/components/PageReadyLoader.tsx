'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { getBlogPosts, getHomeData, getProducts, getServices, getWorkProjects } from '../lib/cms';
import { safeImageSrc } from '../lib/utils';

const MAX_WAIT_MS = 2200;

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
    img.decode().catch(() => undefined);
  }
}

function collectAboveFoldImages(): HTMLImageElement[] {
  const main = document.querySelector('main');
  if (!main) return [];
  const vh = window.innerHeight || 900;
  return Array.from(main.querySelectorAll('img')).filter((img) => {
    if (img.getAttribute('aria-hidden') === 'true') return false;
    if (img.loading === 'lazy') return false;
    const rawSrc = img.getAttribute('src') || '';
    if (!rawSrc) return false;
    const rect = img.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return false;
    if (img.loading === 'eager' || img.getAttribute('fetchpriority') === 'high') return true;
    return rect.top < vh * 1.1 && rect.bottom > 0;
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
 * React-owned Atomic Page Loader + Hover/Focus/Touch Route Image Preloader.
 * - On cold load: `html.tc-booting` (set safely in <head> with a 2.6s independent failsafe)
 *   keeps `#tc-page-loader` visible via pure CSS from byte 1 until above-the-fold images finish
 *   downloading & decoding — zero DOM mutation, zero React hydration mismatches.
 * - On in-app route changes: if target hero image is already decoded (preloaded on hover),
 *   reveals in 0ms; otherwise holds `#tc-page-loader` below the Navbar until ready (2.2s cap).
 */
export const PageReadyLoader: React.FC = () => {
  const pathname = usePathname() || '/';
  const [visible, setVisible] = useState(false);
  const [animKey, setAnimKey] = useState(0);
  const [isSubRoute, setIsSubRoute] = useState(false);
  const runIdRef = useRef(0);
  const firstRunRef = useRef(true);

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

  useEffect(() => {
    const id = ++runIdRef.current;
    const isCold = firstRunRef.current;
    firstRunRef.current = false;
    setIsSubRoute(!isCold);

    let cancelled = false;
    let capTimer: number | undefined;

    const release = () => {
      if (cancelled || id !== runIdRef.current) return;
      if (capTimer) window.clearTimeout(capTimer);
      window.requestAnimationFrame(() => {
        if (cancelled || id !== runIdRef.current) return;
        document.documentElement.classList.remove('tc-booting');
        setVisible(false);
      });
    };

    const raf = window.requestAnimationFrame(() => {
      if (cancelled || id !== runIdRef.current) return;

      const imgs = collectAboveFoldImages();
      const pending = imgs.filter((img) => !(img.complete && img.naturalWidth > 0));

      // Everything above the fold is already loaded & ready — reveal instantly
      if (pending.length === 0) {
        release();
        return;
      }

      if (!isCold) {
        setAnimKey((k) => k + 1);
        setVisible(true);
      }

      capTimer = window.setTimeout(release, MAX_WAIT_MS);
      Promise.all(pending.map(waitForImageReady)).finally(release);
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf);
      if (capTimer) window.clearTimeout(capTimer);
    };
  }, [pathname]);

  const cls = [
    isSubRoute ? 'tc-sub-route' : '',
    visible ? 'tc-visible' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div id="tc-page-loader" aria-hidden="true" className={cls || undefined}>
      <div key={animKey} className="tc-pl-inner">
        <div className="tc-pl-mark">
          {/* Top-left yellow-to-coral triangle */}
          <svg
            viewBox="0 0 170 215"
            className="tc-pl-svg tc-pl-shard-top"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="tc-pl-grad-top" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#c7ad2f" />
                <stop offset="52%" stopColor="#d88e46" />
                <stop offset="100%" stopColor="#ed607d" />
              </linearGradient>
            </defs>
            <polygon points="0.2,0.1 168.4,0.1 82.3,45.9" fill="url(#tc-pl-grad-top)" />
          </svg>

          {/* Bottom-right slate-blue triangle */}
          <svg
            viewBox="0 0 170 215"
            className="tc-pl-svg tc-pl-shard-bot"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="tc-pl-grad-bot" x1="20%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#254d66" />
                <stop offset="52%" stopColor="#38729c" />
                <stop offset="100%" stopColor="#5593cf" />
              </linearGradient>
            </defs>
            <polygon points="83.6,49.7 169.8,3.8 84.6,214.5" fill="url(#tc-pl-grad-bot)" />
          </svg>

          {/* Clipped specular light sweep running across formed logo if load continues */}
          <svg
            viewBox="0 0 170 215"
            className="tc-pl-svg tc-pl-shine-layer"
            aria-hidden="true"
          >
            <defs>
              <clipPath id="tc-pl-logo-clip">
                <polygon points="0.2,0.1 168.4,0.1 82.3,45.9" />
                <polygon points="83.6,49.7 169.8,3.8 84.6,214.5" />
              </clipPath>
              <linearGradient id="tc-pl-shine-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
                <stop offset="28%" stopColor="#ffffff" stopOpacity="0" />
                <stop offset="46%" stopColor="#ffffff" stopOpacity="0.62" />
                <stop offset="50%" stopColor="#ffffff" stopOpacity="0.92" />
                <stop offset="54%" stopColor="#ffffff" stopOpacity="0.62" />
                <stop offset="72%" stopColor="#ffffff" stopOpacity="0" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
              </linearGradient>
            </defs>
            <g clipPath="url(#tc-pl-logo-clip)">
              <g className="tc-pl-shine-sweep">
                <rect
                  x="-55"
                  y="-60"
                  width="120"
                  height="340"
                  transform="rotate(-24 5 110)"
                  fill="url(#tc-pl-shine-grad)"
                />
              </g>
            </g>
          </svg>
        </div>

        <span className="tc-pl-label">Loading</span>
      </div>
    </div>
  );
};
