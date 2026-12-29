'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
import { Reveal } from '../AbstractPageTransition';
import { InnerPageHero } from '../InnerPageHero';
import { ContactBanner } from '../ContactBanner';
import { getBlogPosts, getSiteConfig } from '../../lib/cms';
import { safeImageSrc } from '../../lib/utils';

const BLOG_POSTS = getBlogPosts();
const SITE_CONFIG = getSiteConfig();

const CATEGORIES: string[] = [
  'All',
  ...Array.from(new Set(BLOG_POSTS.map((p) => p.category).filter(Boolean))),
];

const LINKEDIN_URL =
  SITE_CONFIG.socialLinks.find((s) => s.id === 'linkedin')?.href ||
  'https://www.linkedin.com/company/tecnoglance-consulting-pvt-ltd/';

export const BlogView: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const featuredPost = BLOG_POSTS.find((p) => p.featured) || BLOG_POSTS[0];
  const filteredPosts = !featuredPost
    ? []
    : selectedCategory === 'All'
      ? BLOG_POSTS.filter((p) => p.id !== featuredPost.id)
      : BLOG_POSTS.filter((p) => p.category === selectedCategory);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => window.cancelAnimationFrame(id);
  }, [selectedCategory]);

  const count = filteredPosts.length;
  const closingMdSpan = count % 2 === 0 ? 'md:col-span-2' : 'md:col-span-1';
  const closingLgSpan = count % 3 === 1 ? 'lg:col-span-2' : 'lg:col-span-1';

  return (
    <div className="bg-white">
      <InnerPageHero
        breadcrumb={
          <>
            <Link href="/" className="transition-colors hover:text-[#D78B51]">
              HOME
            </Link>
            <span>/</span>
            <span className="text-[#1D394B]">BLOG</span>
          </>
        }
        title="Insights, field notes & LinkedIn updates."
        subtitle="Articles, project learnings, and LinkedIn highlights from Tecnoglance’s geospatial, AI, and software engineering teams."
        primaryCta={{ label: 'Explore articles', scrollTo: 'blog-feed' }}
        secondaryCta={{ label: 'Talk to our team', to: '/contact' }}
        imageSrc="/assets/generated/home-about.webp"
        imageAlt="Tecnoglance Blog and Insights"
        imageLabel="BLOG / LINKEDIN HIGHLIGHTS"
      />

      {/* FEATURED STORY — Always visible above the filterable archive */}
      {featuredPost && (
      <section className="overflow-x-clip bg-white">
        <div data-rail="all" data-line="inset" className="tc-band tc-section-header">
          <Reveal className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h2 className="tc-hash-heading font-display text-[#1D394B]">
                Featured insight.
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#475569] md:text-[15px]">
                Latest technical highlight from our geospatial and LiDAR engineering teams.
              </p>
            </div>
            <span className="text-xs font-medium tracking-[0.06em] text-[#D78B51] uppercase">
              {featuredPost.category} · {featuredPost.date}
            </span>
          </Reveal>
        </div>

        <div data-rail="all" data-line="inset" className="tc-band">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <Reveal className="lg:col-span-6">
              <Link
                href={`/blog/${featuredPost.slug}`}
                className="tc-media-frame group aspect-square"
              >
                <img
                  src={safeImageSrc(featuredPost.imageSrc)}
                  alt={featuredPost.title}
                  className="transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                />
              </Link>
            </Reveal>

            <Reveal
              delay={0.06}
              className="flex flex-col justify-between px-5 py-10 md:px-7 md:py-12 lg:col-span-6 lg:px-9"
            >
              <div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#64748B]">
                  <span className="font-semibold text-[#D78B51]">{featuredPost.category}</span>
                  <span>·</span>
                  <span>{featuredPost.date}</span>
                  <span>·</span>
                  <span>{featuredPost.readTime}</span>
                </div>

                <h3 className="mt-4 font-display !text-2xl font-semibold leading-snug text-[#1D394B] md:!text-[28px]">
                  <Link
                    href={`/blog/${featuredPost.slug}`}
                    className="transition-colors hover:text-[#366684]"
                  >
                    {featuredPost.title}
                  </Link>
                </h3>

                <p className="mt-4 text-sm leading-relaxed text-[#475569] md:text-[15px]">
                  {featuredPost.excerpt}
                </p>

                <p className="mt-4 border-l-2 border-[#D78B51] pl-4 text-sm leading-relaxed text-[#64748B]">
                  {featuredPost.content[0]}
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-5 border-t border-[var(--tc-line-color)] pt-6">
                <Link
                  href={`/blog/${featuredPost.slug}`}
                  className="inline-flex items-center gap-2 bg-[#34637D] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#1D394B]"
                >
                  <span>Read article</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <a
                  href={featuredPost.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#366684] transition-colors hover:text-[#D78B51]"
                >
                  <span>View on LinkedIn</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
      )}

      {/* ALL ARTICLES & UPDATES — Header + Integrated Filter Bar + Balanced 3-Column Grid */}
      <section id="blog-feed" className="overflow-x-clip bg-white">
        <div data-rail="all" data-line="inset" className="tc-band tc-section-header">
          <Reveal className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h2 className="tc-hash-heading font-display text-[#1D394B]">
                All articles &amp; updates.
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#475569] md:text-[15px]">
                {selectedCategory === 'All'
                  ? 'Technical breakdowns, mapping case studies, and engineering notes from the field.'
                  : `Showing ${filteredPosts.length} published ${
                      filteredPosts.length === 1 ? 'post' : 'posts'
                    } in ${selectedCategory}.`}
              </p>
            </div>
            <span className="text-xs font-medium tracking-[0.06em] text-[#64748B] uppercase tabular-nums">
              {selectedCategory === 'All'
                ? `${BLOG_POSTS.length} total posts`
                : `${filteredPosts.length} of ${BLOG_POSTS.length}`}
            </span>
          </Reveal>
        </div>

        {/* Integrated Category Filter Bar directly beneath section header */}
        <div
          data-rail="all"
          data-line="inset"
          className="tc-band flex flex-col justify-between gap-4 px-5 py-4 md:flex-row md:items-center md:px-7 lg:px-9"
        >
          <div
            role="group"
            aria-label="Filter articles by category"
            className="flex flex-wrap items-center gap-2"
          >
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              const categoryCount =
                category === 'All'
                  ? BLOG_POSTS.length
                  : BLOG_POSTS.filter((p) => p.category === category).length;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`inline-flex cursor-pointer items-center gap-2 border px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-[#D78B51] focus-visible:outline-offset-2 ${
                    active
                      ? 'border-[#34637D] bg-[#34637D] text-white'
                      : 'border-[var(--tc-line-color)] bg-white text-[#475569] hover:border-[#34637D] hover:text-[#1D394B]'
                  }`}
                >
                  <span>{category}</span>
                  <span className={`tabular-nums ${active ? 'text-white/75' : 'text-[#94A3B8]'}`}>
                    {categoryCount}
                  </span>
                </button>
              );
            })}
          </div>

          <a
            href={LINKEDIN_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center gap-2 self-start border border-[var(--tc-line-color)] bg-white px-4 py-2 text-xs font-semibold text-[#1D394B] transition-colors hover:border-[#34637D] hover:bg-[#34637D] hover:text-white focus-visible:outline-2 focus-visible:outline-[#D78B51] focus-visible:outline-offset-2 md:self-auto"
          >
            <span>Follow on LinkedIn</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <div data-rail="all" className="tc-band">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {filteredPosts.map((post, idx) => (
              <Reveal
                key={`${selectedCategory}-${post.id}`}
                trigger="mount"
                distance={18}
                delay={idx * 0.04}
                className={`group flex h-full flex-col bg-white transition-colors duration-200 hover:bg-[#F8FAFC] ${
                  idx > 0 ? 'border-t border-[var(--tc-line-color)]' : ''
                } ${idx >= 2 ? 'md:border-t' : 'md:border-t-0'} ${
                  idx >= 3 ? 'lg:border-t' : 'lg:border-t-0'
                }`}
              >
                <article className="flex h-full flex-col">
                  <Link
                    href={`/blog/${post.slug}`}
                    className="tc-media-frame aspect-square"
                  >
                    <img
                      src={safeImageSrc(post.imageSrc)}
                      alt={post.title}
                      loading="lazy"
                      className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </Link>

                  <div
                    className={`tc-media-body flex flex-1 flex-col justify-between p-5 md:p-6 ${
                      idx % 2 === 1 ? 'md:border-l' : 'md:border-l-0'
                    } ${idx % 3 !== 0 ? 'lg:border-l' : 'lg:border-l-0'}`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-[#64748B]">
                        <span className="truncate font-semibold text-[#D78B51]">
                          {post.category}
                        </span>
                        <span className="shrink-0 tabular-nums">{post.date}</span>
                      </div>

                      <h3 className="mt-2.5 font-display !text-[17px] font-semibold leading-snug text-[#1D394B] transition-colors group-hover:text-[#366684]">
                        <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                      </h3>

                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#475569]">
                        {post.excerpt}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-[var(--tc-line-color)] pt-4">
                      <Link
                        href={`/blog/${post.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#366684] transition-colors hover:text-[#D78B51]"
                      >
                        <span>Read article</span>
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </Link>
                      <a
                        href={post.linkedinUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B] transition-colors hover:text-[#1D394B]"
                      >
                        <span>LinkedIn</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}

            {/* Dynamic closing architectural cell — keeps every grid row flush across breakpoints */}
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noreferrer"
              className={`group flex flex-col justify-between border-t border-[var(--tc-line-color)] bg-[#34637D] p-6 text-white transition-colors duration-200 hover:bg-[#1D394B] md:p-8 ${closingMdSpan} ${closingLgSpan} ${
                count >= 2 ? 'md:border-t' : 'md:border-t-0'
              } ${count >= 3 ? 'lg:border-t' : 'lg:border-t-0'}`}
            >
              <div>
                <span className="text-[11px] font-medium tracking-[0.08em] text-[#7DD3FC] uppercase">
                  Stay updated
                </span>
                <h3 className="mt-3 font-display !text-2xl font-semibold leading-snug text-white">
                  Follow Tecnoglance on LinkedIn.
                </h3>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-200">
                  We share weekly LiDAR workflows, drone survey reels, GIS case studies, and
                  engineering updates from our team.
                </p>
              </div>
              <div className="mt-8 inline-flex w-fit items-center gap-2 border-b border-white/40 pb-1 text-sm font-semibold text-white transition-colors group-hover:border-[#D78B51] group-hover:text-[#F8D0A8]">
                <span>Open LinkedIn page</span>
                <ExternalLink className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </a>
          </div>
        </div>
      </section>

      <ContactBanner
        heading="Want to collaborate or feature a project?"
        subheading="Connect with our team or follow our ongoing updates on LinkedIn."
      />
    </div>
  );
};
