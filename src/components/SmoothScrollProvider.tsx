'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { usePathname } from 'next/navigation';

gsap.registerPlugin(ScrollTrigger);

const NAVBAR_OFFSET = -64; // Matches fixed h-16 header height
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

interface SmoothScrollContextValue {
  scrollToId: (id: string, offset?: number) => void;
  scrollToTop: () => void;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  scrollToId: () => {},
  scrollToTop: () => {},
});

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}

export const SmoothScrollProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();

  const scrollToElement = useCallback(
    (el: HTMLElement, { offset, immediate = false }: { offset?: number; immediate?: boolean } = {}) => {
      if (lenisRef.current) {
        document.documentElement.dataset.tcAnchorScrolling = '1';
        lenisRef.current.scrollTo(el, {
          // Lenis automatically subtracts html scroll-padding-top (64px)
          offset: offset ?? 0,
          immediate,
          duration: immediate ? 0 : 0.78,
          easing: easeInOutCubic,
          onComplete: () => {
            delete document.documentElement.dataset.tcAnchorScrolling;
            ScrollTrigger.refresh();
          },
        });
      } else {
        const top = el.getBoundingClientRect().top + window.scrollY + (offset ?? NAVBAR_OFFSET);
        window.scrollTo({ top, behavior: immediate ? 'auto' : 'smooth' });
      }
    },
    []
  );

  const scrollToId = useCallback(
    (id: string, offset?: number) => {
      const el = document.getElementById(id);
      if (!el) return;
      scrollToElement(el, { offset });
    },
    [scrollToElement]
  );

  const scrollToTop = useCallback(() => {
    delete document.documentElement.dataset.tcAnchorScrolling;
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { duration: 0.85, easing: easeInOutCubic });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      (window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        document.documentElement.classList.contains('a11y-reduce-motion'));

    if (prefersReduced) {
      return;
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });

    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    let rafId = 0;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      delete document.documentElement.dataset.tcAnchorScrolling;
      cancelAnimationFrame(rafId);
      lenis.off('scroll', ScrollTrigger.update);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Intercept same-page section links (e.g. /#services, /#products) so scrolling lands cleanly
  // at section start beneath the 64px navbar without polluting URL hash on reload
  useEffect(() => {
    const onDocumentClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const target = e.target as Element | null;
      const anchor = target?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!anchor || anchor.target === '_blank') return;

      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin || !url.hash) return;

      const curNorm = window.location.pathname.replace(/\/+$/, '') || '/';
      const nextNorm = url.pathname.replace(/\/+$/, '') || '/';
      if (curNorm !== nextNorm) return;

      const id = decodeURIComponent(url.hash.slice(1));
      const el = document.getElementById(id);
      if (!el) return;

      e.preventDefault();
      if (window.location.hash) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
      scrollToElement(el, { immediate: false });
    };

    const onHashChange = () => {
      if (!window.location.hash) return;
      const id = decodeURIComponent(window.location.hash.slice(1));
      const el = document.getElementById(id);
      if (!el) return;
      window.requestAnimationFrame(() => scrollToElement(el, { immediate: false }));
    };

    document.addEventListener('click', onDocumentClick, { capture: true });
    window.addEventListener('hashchange', onHashChange);
    return () => {
      document.removeEventListener('click', onDocumentClick, { capture: true });
      window.removeEventListener('hashchange', onHashChange);
    };
  }, [scrollToElement]);

  useEffect(() => {
    const hash = typeof window !== 'undefined' ? window.location.hash : '';

    if (hash) {
      const targetId = decodeURIComponent(hash.replace('#', ''));
      let attempts = 0;
      let timer = 0;
      const tryAlignHash = () => {
        const el = document.getElementById(targetId);
        if (el) {
          ScrollTrigger.refresh();
          scrollToElement(el, { immediate: false });
          // Clear hash cleanly once scroll is dispatched so refreshing after scrolling up stays at top
          window.history.replaceState(null, '', window.location.pathname + window.location.search);
          return;
        }
        attempts += 1;
        if (attempts < 12) {
          timer = window.setTimeout(tryAlignHash, 100);
        }
      };
      timer = window.setTimeout(tryAlignHash, 160);
      return () => window.clearTimeout(timer);
    }

    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
    }

    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 120);
    return () => window.clearTimeout(refreshTimer);
  }, [pathname, scrollToElement]);

  return (
    <SmoothScrollContext.Provider value={{ scrollToId, scrollToTop }}>
      {children}
    </SmoothScrollContext.Provider>
  );
};
