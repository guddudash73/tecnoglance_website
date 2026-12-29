'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown } from 'lucide-react';
import { Reveal } from '../AbstractPageTransition';
import { ContactBanner } from '../ContactBanner';
import { useSmoothScroll } from '../SmoothScrollProvider';
import { MediaCard, OutlineButton, SectionHeader, SplitButton, TextArrowLink } from '../ui';
import { safeImageSrc } from '../../lib/utils';
import type { ProductDetail } from '../../data/productsData';

interface ProductDetailViewProps {
  product: ProductDetail;
  otherProducts: ProductDetail[];
}

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({
  product,
  otherProducts,
}) => {
  const { scrollToId } = useSmoothScroll();
  const [selection, setSelection] = useState<{ slug: string; idx: number }>({
    slug: product.slug,
    idx: 0,
  });

  const activeIdx = selection.slug === product.slug ? selection.idx : 0;
  const safeIdx = activeIdx < product.features.length ? activeIdx : 0;
  const setActiveIdx = (idx: number) => setSelection({ slug: product.slug, idx });

  const specRows = [
    { label: 'Category', value: product.category },
    { label: 'Platform', value: product.brand },
    { label: 'Deployment', value: 'Cloud / On-Premise' },
    { label: 'Support', value: 'Dedicated Engineering' },
  ];

  return (
    <div className="bg-white">
      {/* 01 / 7/5 SOFTWARE PRODUCT HERO — Copy & KPI Strip Left + Fixed Visual Right */}
      <section className="overflow-x-clip border-b border-[var(--tc-line-color)] bg-white pt-16">
        <div data-rail="all" className="tc-band">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <Reveal
              trigger="mount"
              className="flex flex-col justify-between lg:col-span-7 lg:min-h-[496px]"
            >
              <div className="flex flex-1 flex-col justify-center px-5 py-8 md:px-7 md:py-10 lg:px-9 lg:py-8">
                <nav
                  aria-label="Breadcrumb"
                  className="flex flex-wrap items-center gap-2 text-[11px] font-medium tracking-[0.12em] text-[#64748B] uppercase"
                >
                  <Link href="/" className="transition-colors hover:text-[#D78B51]">
                    HOME
                  </Link>
                  <span>/</span>
                  <Link href="/#products" className="transition-colors hover:text-[#D78B51]">
                    PRODUCTS
                  </Link>
                  <span>/</span>
                  <span className="text-[#1D394B]">{product.category}</span>
                </nav>

                <h1 className="mt-4 font-display font-semibold text-[#1D394B]">{product.name}</h1>

                <p className="mt-3.5 max-w-xl text-base leading-relaxed text-[#475569]">
                  {product.summary}
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <SplitButton href="/contact" label="Request a demo" arrow="right" />
                  <OutlineButton
                    label="Explore modules"
                    arrow="down"
                    onClick={() => scrollToId('modules')}
                  />
                </div>
              </div>

              <div className="grid shrink-0 grid-cols-3 border-t border-[var(--tc-line-color)]">
                {product.stats.map((stat, idx) => (
                  <div
                    key={stat.label}
                    className={`px-4 py-4 md:px-6 lg:px-8 lg:py-5 ${
                      idx > 0 ? 'border-l border-[var(--tc-line-color)]' : ''
                    }`}
                  >
                    <div className="font-display text-2xl font-semibold tracking-tight text-[#366684] tabular-nums md:text-3xl">
                      {stat.value}
                    </div>
                    <p className="mt-1 text-xs leading-snug text-[#64748B]">{stat.label}</p>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal
              trigger="mount"
              delay={0.05}
              className="tc-media-frame h-[220px] w-full sm:h-[300px] lg:col-span-5 lg:h-[496px]"
            >
              <img
                src={safeImageSrc(product.heroImageSrc)}
                alt={product.name}
                loading="eager"
                decoding="sync"
                fetchPriority="high"
                className="object-center"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] bg-gradient-to-t from-[#0F172A]/80 via-[#0F172A]/30 to-transparent p-5">
                <span className="text-[10px] font-semibold tracking-[0.14em] text-white/90 uppercase">
                  {product.brand} · {product.category}
                </span>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 02 / INTERACTIVE MODULE EXPLORER */}
      <section id="modules" className="overflow-x-clip bg-white">
        <SectionHeader
          heading="Inside the platform."
          description={`Select any module to explore what ${product.brand} automates across your daily workflow.`}
        />

        <div data-rail="all" className="tc-band">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="flex items-center bg-[#1D394B] lg:col-span-7">
              <div className="tc-media-frame aspect-[16/9]">
                <img src={safeImageSrc(product.imageSrc)} alt={product.name} loading="lazy" decoding="async" />
              </div>
            </div>

            <div
              role="tablist"
              aria-label={`${product.name} modules`}
              className="flex flex-col divide-y divide-[var(--tc-line-color)] border-t border-[var(--tc-line-color)] bg-white lg:col-span-5 lg:border-l lg:border-t-0"
            >
              {product.features.map((feat, idx) => {
                const isActive = idx === safeIdx;
                return (
                  <div
                    key={feat.title}
                    className={`relative flex flex-col transition-colors duration-200 ${
                      isActive ? 'bg-[#F8FAFC] lg:flex-1' : 'bg-white hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <button
                      type="button"
                      role="tab"
                      id={`module-tab-${idx}`}
                      aria-selected={isActive}
                      aria-expanded={isActive}
                      aria-controls={`module-panel-${idx}`}
                      onClick={() => setActiveIdx(idx)}
                      className={`group flex w-full cursor-pointer items-center justify-between gap-4 px-5 text-left transition-colors md:px-6 ${
                        isActive ? 'pt-5 pb-2' : 'py-3.5 md:py-4'
                      }`}
                    >
                      <span
                        className={`font-display text-[15px] font-semibold leading-snug transition-colors ${
                          isActive
                            ? 'text-[#1D394B]'
                            : 'text-[#475569] group-hover:text-[#1D394B]'
                        }`}
                      >
                        {feat.title}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                          isActive
                            ? 'rotate-180 text-[#D78B51]'
                            : 'text-[#64748B] group-hover:text-[#1D394B]'
                        }`}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isActive && (
                        <motion.div
                          id={`module-panel-${idx}`}
                          role="tabpanel"
                          aria-labelledby={`module-tab-${idx}`}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="flex flex-col justify-between px-5 pb-5 md:px-6">
                            <p className="text-sm leading-relaxed text-[#475569]">
                              {feat.description}
                            </p>
                            <div className="mt-4">
                              <TextArrowLink
                                href="/contact"
                                label="Book a walkthrough"
                                underline
                                className="text-xs font-semibold"
                              />
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 03 / PLATFORM SPEC SHEET & HIGHLIGHTS */}
      <section
        id="overview"
        className="overflow-x-clip border-t border-[var(--tc-line-color)] bg-white"
      >
        <div data-rail="all" className="tc-band">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="rail-steel-depth bg-coord-grid-dark tc-rail-dark relative z-[1] px-5 py-10 text-white md:px-7 md:py-12 lg:col-span-4 lg:-mt-px lg:px-9 lg:pt-[calc(3rem+1px)]">
              <span className="text-[11px] font-semibold tracking-[0.12em] text-[#7DD3FC] uppercase">
                Platform specifications
              </span>
              <dl className="mt-6 divide-y divide-white/12 border-y border-white/12">
                {specRows.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between gap-4 py-3.5 text-sm"
                  >
                    <dt className="text-slate-200/75">{row.label}</dt>
                    <dd className="text-right font-semibold text-white">{row.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-5 text-xs leading-relaxed text-slate-200/80">
                Custom workflows, branding, and integrations can be tailored during onboarding.
              </p>
            </div>

            <div className="flex flex-col justify-between lg:col-span-8">
              <div className="px-5 py-10 md:px-7 md:py-12 lg:px-9">
                <h2 className="tc-hash-heading font-display text-[#1D394B]">{product.headline}</h2>
                <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#475569] md:text-[15px]">
                  {product.overview.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 border-t border-[var(--tc-line-color)] sm:grid-cols-2">
                {product.highlights.map((item, idx) => (
                  <div
                    key={item}
                    className={`flex items-start gap-3 px-5 py-5 text-sm leading-snug text-[#475569] md:px-7 lg:px-9 ${
                      idx > 0 ? 'border-t border-[var(--tc-line-color)]' : ''
                    } ${idx >= 2 ? 'sm:border-t' : 'sm:border-t-0'} ${
                      idx % 2 === 1 ? 'sm:border-l sm:border-[var(--tc-line-color)]' : 'sm:border-l-0'
                    }`}
                  >
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#D78B51]" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 04 / MORE PLATFORMS */}
      <section
        id="more-products"
        className="overflow-x-clip border-t border-[var(--tc-line-color)] bg-white"
      >
        <SectionHeader
          heading="Explore more platforms."
          description="Purpose-built software suites across geospatial AI, GIS QA, healthcare, and commerce."
          rightSlot={<TextArrowLink href="/#products" label="All products" />}
        />

        <div data-rail="all" className="tc-band">
          <div className="grid grid-cols-1 md:grid-cols-3">
            {otherProducts.map((other, idx) => (
              <MediaCard
                key={other.slug}
                href={`/products/${other.slug}`}
                imageSrc={other.heroImageSrc}
                imageAlt={other.name}
                eyebrow={other.category}
                title={other.name}
                description={other.tagline}
                ctaLabel="Explore platform"
                className={
                  idx > 0 ? 'border-t border-[var(--tc-line-color)] md:border-t-0' : ''
                }
                bodyClassName={idx > 0 ? 'md:border-l' : ''}
              />
            ))}
          </div>
        </div>
      </section>

      <ContactBanner />
    </div>
  );
};
