import React from 'react';
import { SplitButton, OutlineButton } from '../components/ui';

export default function NotFound() {
  return (
    <section className="overflow-x-clip bg-white pt-16">
      <div data-rail="all" className="tc-band flex min-h-[560px] flex-col items-start justify-center px-5 py-16 md:px-7 lg:px-9">
        <span className="font-mono text-xs font-semibold tracking-[0.12em] text-[#D78B51] uppercase">
          Error 404
        </span>
        <h1 className="mt-4 font-display font-semibold text-[#1D394B]">
          Page not found.
        </h1>
        <p className="mt-3.5 max-w-lg text-base leading-relaxed text-[#475569]">
          The page you are looking for may have moved or no longer exists. Explore our services or
          return to the homepage.
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <SplitButton href="/" label="Back to home" arrow="right" />
          <OutlineButton href="/#services" label="Explore services" arrow="right" />
        </div>
      </div>
    </section>
  );
}
