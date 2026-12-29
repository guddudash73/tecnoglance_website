'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, Calendar, Clock, ExternalLink, User } from 'lucide-react';
import type { BlogPost } from '../../data/blogData';
import { Reveal } from '../AbstractPageTransition';
import { ContactBanner } from '../ContactBanner';
import { safeImageSrc } from '../../lib/utils';

interface BlogDetailViewProps {
  post: BlogPost;
  relatedPosts: BlogPost[];
}

export const BlogDetailView: React.FC<BlogDetailViewProps> = ({ post, relatedPosts }) => {

  return (
    <div className="bg-white">
      {/* Top Breadcrumb Bar flush under 64px Navbar */}
      <section className="overflow-x-clip border-b border-[var(--tc-line-color)] bg-white pt-16">
        <div
          data-rail="all"
          className="tc-band flex flex-wrap items-center justify-between gap-4 px-5 py-4 md:px-7 lg:px-9"
        >
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#475569] transition-colors hover:text-[#1D394B]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to blog</span>
          </Link>
          <div className="flex items-center gap-2 text-[11px] font-medium tracking-[0.06em] text-[#64748B] uppercase">
            <span>{post.category}</span>
            <span>·</span>
            <span>{post.date}</span>
          </div>
        </div>
      </section>

      {/* Split Editorial Article Header */}
      <article className="overflow-x-clip bg-white">
        <div data-rail="all" data-line="inset" className="tc-band">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <Reveal
              trigger="mount"
              className="flex flex-col justify-between border-b border-[var(--tc-line-color)] px-5 py-8 md:px-7 md:py-10 lg:col-span-6 lg:min-h-[496px] lg:border-b-0 lg:px-9 lg:py-8"
            >
              <div className="flex flex-1 flex-col justify-center">
                <span className="text-xs font-semibold tracking-[0.06em] text-[#D78B51] uppercase">
                  {post.category}
                </span>
                <h1 className="mt-4 font-display font-semibold text-[#1D394B]">{post.title}</h1>
                <p className="mt-5 text-base leading-relaxed text-[#475569] md:text-lg">
                  {post.excerpt}
                </p>
              </div>

              <div className="mt-7 flex shrink-0 flex-wrap items-center gap-x-5 gap-y-2 border-t border-[var(--tc-line-color)] pt-5 text-xs font-medium text-[#64748B]">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  {post.date}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  {post.readTime}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5" />
                  {post.author}
                </span>
              </div>
            </Reveal>

            <Reveal
              trigger="mount"
              delay={0.06}
              className="tc-media-frame h-[220px] sm:h-[300px] lg:col-span-6 lg:h-full lg:min-h-[496px]"
            >
              <img
                src={safeImageSrc(post.imageSrc)}
                alt={post.title}
                loading="eager"
                decoding="sync"
                fetchPriority="high"
              />
            </Reveal>
          </div>
        </div>

        {/* Article Body Content */}
        <div data-rail="all" className="tc-band px-5 py-10 md:px-7 md:py-12 lg:px-9">
          <Reveal delay={0.08} className="mx-auto max-w-3xl">
            <div className="space-y-6 text-base leading-[1.85] text-[#475569]">
              {post.content.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-12 flex flex-wrap items-center gap-4 border-t border-[var(--tc-line-color)] pt-8">
              <a
                href={post.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 bg-[#34637D] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#1D394B]"
              >
                <span>View on LinkedIn</span>
                <ExternalLink className="h-4 w-4" />
              </a>
              <Link
                href="/blog"
                className="inline-flex items-center gap-2 border border-[#1D394B]/30 bg-white px-5 py-3 text-sm font-medium text-[#1D394B] transition-colors hover:border-[#1D394B] hover:bg-[#1D394B] hover:text-white"
              >
                <span>Browse all posts</span>
              </Link>
            </div>
          </Reveal>
        </div>
      </article>

      {/* Related Articles — Unified Header + Flush 3-Col Single-Hairline Grid */}
      <section className="overflow-x-clip border-t border-[var(--tc-line-color)] bg-white">
        <div data-rail="all" data-line="inset" className="tc-band tc-section-header">
          <Reveal className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h2 className="tc-hash-heading font-display text-[#1D394B]">
                More from Tecnoglance.
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#475569] md:text-[15px]">
                Continue exploring technical notes and project stories from our team.
              </p>
            </div>
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#366684] transition-colors hover:text-[#D78B51]"
            >
              <span>View all posts</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Reveal>
        </div>

        <div data-rail="all" className="tc-band">
          <div className="grid grid-cols-1 md:grid-cols-3">
            {relatedPosts.map((item, idx) => (
              <Reveal
                key={item.id}
                delay={idx * 0.05}
                className={`group flex h-full flex-col bg-white transition-colors duration-200 hover:bg-[#F8FAFC] ${
                  idx > 0 ? 'border-t border-[var(--tc-line-color)] md:border-t-0' : ''
                }`}
              >
                <Link href={`/blog/${item.slug}`} className="flex h-full flex-col">
                  <div className="tc-media-frame aspect-square">
                    <img
                      src={safeImageSrc(item.imageSrc)}
                      alt={item.title}
                      loading="lazy"
                      className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                  <div
                    className={`tc-media-body flex flex-1 flex-col justify-between p-5 md:p-6 ${
                      idx > 0 ? 'md:border-l' : ''
                    }`}
                  >
                    <div>
                      <span className="text-[11px] font-semibold text-[#D78B51]">
                        {item.category} · {item.date}
                      </span>
                      <h3 className="mt-2 font-display !text-[17px] font-semibold leading-snug text-[#1D394B] transition-colors group-hover:text-[#366684]">
                        {item.title}
                      </h3>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#366684] group-hover:text-[#D78B51]">
                      Read article <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <ContactBanner />
    </div>
  );
};
