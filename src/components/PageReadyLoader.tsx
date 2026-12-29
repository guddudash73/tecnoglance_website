'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { getBlogPosts, getHomeData, getProducts, getServices, getWorkProjects } from '../lib/cms';
import { safeImageSrc } from '../lib/utils';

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
 * Non-blocking route progress bar + hover/focus/touch hero image preloader.
 * - Preloads and decodes the destination page's hero image on pointer hover/focus/touch.
 * - Never blocks the screen with a full-page loading curtain (zero stuck-loader risk, optimal LCP).
 * - Shows a crisp 2px top progress hairline only when navigating to a page whose hero image is still downloading.
 */
export const PageReadyLoader: React.FC = () => {
  const pathname = usePathname() || '/';
  const [active, setActive] = useState(false);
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
    if (firstRunRef.current) {
      firstRunRef.current = false;
      return;
    }

    let cancelled = false;
    let capTimer: number | undefined;
    const finish = () => {
      if (cancelled || id !== runIdRef.current) return;
      if (capTimer) window.clearTimeout(capTimer);
      setActive(false);
    };

    const raf = window.requestAnimationFrame(() => {
      if (cancelled || id !== runIdRef.current) return;
      const main = document.querySelector('main');
      if (!main) return;
      const pending = Array.from(main.querySelectorAll('img')).filter(
        (img) =>
          (img.loading === 'eager' || img.getAttribute('fetchpriority') === 'high') &&
          !(img.complete && img.naturalWidth > 0)
      );
      if (pending.length === 0) {
        setActive(false);
        return;
      }
      setActive(true);
      capTimer = window.setTimeout(finish, 1800);
      Promise.all(pending.map(waitForImageReady)).finally(finish);
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf);
      if (capTimer) window.clearTimeout(capTimer);
    };
  }, [pathname]);

  if (!active) return null;

  return (
    <div aria-hidden="true" className="tc-top-progress pointer-events-none fixed inset-x-0 top-0 z-[100] h-[2px] overflow-hidden">
      <div className="tc-top-progress-bar h-full w-1/2" />
    </div>
  );
};
