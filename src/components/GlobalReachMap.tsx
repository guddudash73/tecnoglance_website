'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MapPin } from 'lucide-react';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import worldData from 'world-atlas/countries-110m.json';

gsap.registerPlugin(ScrollTrigger);

interface ReachNode {
  id: string;
  tag: string;
  label: string;
  title: string;
  desc: string;
  coords: string;
  lonLat: [number, number];
  labelOffset: [number, number];
  labelAnchor?: 'start' | 'end';
  countryId?: string;
  isHQ?: boolean;
}

const REACH_NODES: ReachNode[] = [
  {
    id: 'hq',
    tag: 'HEAD OFFICE',
    label: 'Bhubaneswar (HQ)',
    title: 'Bhubaneswar, Odisha',
    desc: 'E-51 Infocity, Patia 751024 — Global delivery & engineering center.',
    coords: '20.3492° N, 85.8077° E',
    lonLat: [85.8077, 20.3492],
    labelOffset: [12, 16],
    labelAnchor: 'start',
    countryId: '356',
    isHQ: true,
  },
  {
    id: 'india',
    tag: 'INDIA',
    label: 'India (LiDAR)',
    title: 'Power line classification',
    desc: '3D LiDAR point clouds for utility corridor clearance & sag analysis.',
    coords: '23.2599° N, 77.4126° E',
    lonLat: [77.4126, 23.2599],
    labelOffset: [0, -18],
    labelAnchor: 'start',
    countryId: '356',
  },
  {
    id: 'romania',
    tag: 'ROMANIA',
    label: 'Romania',
    title: 'Building interpretation',
    desc: '2D building footprints, heights, and roof attributes in ArcMap.',
    coords: '45.9432° N, 24.9668° E',
    lonLat: [24.9668, 45.9432],
    labelOffset: [12, -6],
    labelAnchor: 'start',
    countryId: '642',
  },
  {
    id: 'australia',
    tag: 'AUSTRALIA',
    label: 'New South Wales',
    title: 'New South Wales',
    desc: 'Satellite-derived orthogonal building footprints across NSW.',
    coords: '32.9000° S, 147.0000° E',
    lonLat: [147.0, -32.9],
    labelOffset: [-12, -6],
    labelAnchor: 'end',
    countryId: '036',
  },
  {
    id: 'usa',
    tag: 'UNITED STATES',
    label: 'United States',
    title: 'Corridor & urban GIS',
    desc: 'Roadway networks, parcel updates, and AI training annotation datasets.',
    coords: '39.8283° N, 98.5795° W',
    lonLat: [-98.5795, 39.8283],
    labelOffset: [0, -12],
    labelAnchor: 'start',
    countryId: '840',
  },
  {
    id: 'uk',
    tag: 'UNITED KINGDOM',
    label: 'United Kingdom',
    title: 'Utility digitization',
    desc: 'Telecom network planning, fiber routing, and cadastral vector QA.',
    coords: '52.8000° N, 1.5000° W',
    lonLat: [-1.5, 52.8],
    labelOffset: [-12, -8],
    labelAnchor: 'end',
    countryId: '826',
  },
  {
    id: 'uae',
    tag: 'UAE',
    label: 'UAE',
    title: 'BIM & smart cities',
    desc: '3D BIM modeling, MEP coordination, and digital twin assets.',
    coords: '24.4539° N, 54.3773° E',
    lonLat: [54.3773, 24.4539],
    labelOffset: [-12, 18],
    labelAnchor: 'end',
    countryId: '784',
  },
  {
    id: 'japan',
    tag: 'JAPAN',
    label: 'Japan',
    title: 'High-density mapping',
    desc: 'Precision LiDAR classification and automated feature extraction QA.',
    coords: '36.2048° N, 138.2529° E',
    lonLat: [138.2529, 36.2048],
    labelOffset: [10, 4],
    labelAnchor: 'start',
    countryId: '392',
  },
];

const HIGHLIGHT_COUNTRIES = new Set(['356', '642', '036', '840', '826', '784', '392']);

export const GlobalReachMap: React.FC = () => {
  const [activeId, setActiveId] = useState<string>('hq');
  const activeNode = REACH_NODES.find((n) => n.id === activeId) || REACH_NODES[0];

  const sectionRef = useRef<HTMLElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const mapCardRef = useRef<HTMLDivElement>(null);

  const { countryPaths, projectedNodes } = useMemo(() => {
    const topo = worldData as unknown as Topology<{
      countries: GeometryCollection;
    }>;
    const countriesGeo = feature(topo, topo.objects.countries);

    const filteredFeatures = countriesGeo.features.filter((f) => String(f.id) !== '010');
    const projection = geoNaturalEarth1().fitExtent(
      [
        [24, 24],
        [976, 456],
      ],
      { type: 'FeatureCollection', features: filteredFeatures }
    );
    const pathGenerator = geoPath(projection);

    const paths = filteredFeatures.map((f, idx) => ({
      id: f.id != null ? `${String(f.id)}-${idx}` : `region-${idx}`,
      d: pathGenerator(f) || '',
      highlighted: f.id != null && HIGHLIGHT_COUNTRIES.has(String(f.id)),
    }));

    const nodes = REACH_NODES.map((node) => {
      const pt = projection(node.lonLat) || [0, 0];
      return { ...node, x: pt[0], y: pt[1] };
    });

    return { countryPaths: paths, projectedNodes: nodes };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const slot = slotRef.current;
    const mapCard = mapCardRef.current;
    if (!section || !slot || !mapCard) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      let tl: gsap.core.Timeline | null = null;

      const buildTimeline = () => {
        if (tl) {
          tl.scrollTrigger?.kill();
          tl.kill();
          tl = null;
        }

        const sectionRect = section.getBoundingClientRect();
        const slotRect = slot.getBoundingClientRect();
        const target = {
          x: 0,
          y: slotRect.top - sectionRect.top,
          width: slotRect.width,
          height: slotRect.height,
        };

        const staggerItems = section.querySelectorAll('.reach-stagger');

        // Start: Map fills the entire viewport (100% x 100vh), right-side text hidden
        gsap.set(mapCard, {
          x: 0,
          y: 0,
          width: section.clientWidth,
          height: window.innerHeight,
          borderTopRightRadius: '0px',
          borderBottomRightRadius: '0px',
          boxShadow: '0 0 0 rgba(15, 23, 42, 0)',
        });
        gsap.set(staggerItems, { opacity: 0, x: 60 });

        tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: '+=150%',
            pin: true,
            scrub: 1,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        // Smoothly shrink map to extreme-left flush slot (sharp architectural corners)
        tl.to(
          mapCard,
          {
            x: target.x,
            y: target.y,
            width: target.width,
            height: target.height,
            borderTopRightRadius: '0px',
            borderBottomRightRadius: '0px',
            boxShadow: '0 24px 60px -24px rgba(15, 23, 42, 0.34)',
            duration: 1,
            ease: 'power2.inOut',
          },
          0
        );

        // Reveal right-side heading & region cards once the map panel clears the slot
        tl.to(
          staggerItems,
          {
            opacity: 1,
            x: 0,
            duration: 0.36,
            stagger: 0.06,
            ease: 'power2.out',
          },
          0.58
        );
      };

      buildTimeline();

      let resizeTimer: number | undefined;
      const onResize = () => {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(() => {
          buildTimeline();
          ScrollTrigger.refresh();
        }, 160);
      };
      window.addEventListener('resize', onResize, { passive: true });

      return () => {
        window.clearTimeout(resizeTimer);
        window.removeEventListener('resize', onResize);
        if (tl) {
          tl.scrollTrigger?.kill();
          tl.kill();
        }
      };
    });

    mm.add('(max-width: 1023px)', () => {
      gsap.set([mapCard, ...section.querySelectorAll('.reach-stagger')], { clearProps: 'all' });
    });

    const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 250);

    return () => {
      window.clearTimeout(refreshTimer);
      mm.revert();
    };
  }, []);

  const hq = projectedNodes[0];

  return (
    <section
      ref={sectionRef}
      className="relative flex flex-col overflow-x-clip border-t border-[var(--tc-line-color)] bg-white py-16 lg:block lg:h-screen lg:py-0"
    >
      {/* Invisible Left Slot — flush-left map centered below 64px navbar with clear gutter */}
      <div
        ref={slotRef}
        aria-hidden="true"
        className="pointer-events-none hidden lg:absolute lg:left-0 lg:top-[calc(50%+32px)] lg:block lg:h-[72vh] lg:w-[51%] lg:max-w-[calc(50vw+20px)] lg:-translate-y-1/2"
      />

      {/* Solid Real-Geography World Map (starts full-screen -> glides to extreme left) */}
      <div
        ref={mapCardRef}
        className="relative flex flex-col justify-center overflow-hidden bg-[#1D394B] p-5 sm:p-8 lg:absolute lg:left-0 lg:top-0 lg:z-20 lg:h-screen lg:w-full lg:p-10 will-change-transform"
      >
        <div className="relative mx-auto w-full max-w-[1280px]">
          <div className="relative flex items-center justify-between pb-3 font-mono text-[11px] text-slate-300">
            <span>GLOBAL PROJECT REACH</span>
            <span className="text-[#DB8D53]">{activeNode.coords}</span>
          </div>

          <svg viewBox="0 0 1000 470" className="relative w-full" fill="none">
            <g>
              {countryPaths.map((c) => (
                <path
                  key={c.id}
                  d={c.d}
                  fill={c.highlighted ? '#467D9E' : '#2E5973'}
                  stroke="#1D394B"
                  strokeWidth="0.6"
                />
              ))}
            </g>

            {projectedNodes
              .filter((n) => !n.isHQ)
              .map((node) => {
                const mx = (hq.x + node.x) / 2;
                const my = Math.min(hq.y, node.y) - 42;
                const isSelected = activeId === node.id || activeId === 'hq';
                return (
                  <motion.path
                    key={node.id}
                    d={`M ${hq.x},${hq.y} Q ${mx},${my} ${node.x},${node.y}`}
                    stroke={isSelected ? '#DB8D53' : '#7DD3FC'}
                    strokeOpacity={isSelected ? 0.92 : 0.35}
                    strokeWidth={isSelected ? 2 : 1.2}
                    strokeDasharray="5 4"
                    animate={{ strokeDashoffset: [0, -36] }}
                    transition={{ duration: 3.2, repeat: Infinity, ease: 'linear' }}
                  />
                );
              })}

            {projectedNodes.map((node) => {
              const isSelected = activeId === node.id;
              return (
                <g
                  key={node.id}
                  onClick={() => setActiveId(node.id)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={node.isHQ ? 6.5 : 5.5}
                    fill={isSelected || node.isHQ ? '#DB8D53' : '#7DD3FC'}
                    stroke="#FFFFFF"
                    strokeWidth="1.8"
                  />
                  <text
                    x={node.x + node.labelOffset[0]}
                    y={node.y + node.labelOffset[1]}
                    textAnchor={node.labelAnchor || 'start'}
                    fill="#FFFFFF"
                    fontSize="11"
                    fontWeight={isSelected ? '600' : '500'}
                    fontFamily="Geist Mono, monospace"
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Right Column Heading + Region Selector Cards (aligned to site vertical rails, centered below navbar) */}
      <div className="tc-container-aligned relative z-10 flex h-full items-center justify-end pt-10 lg:pt-16">
        <div className="w-full lg:w-[42%]">
          <div className="reach-stagger mb-5 will-change-transform">
            <h2 className="tc-hash-heading font-display text-[#1D394B]">
              Based in Odisha, with work across regions.
            </h2>
          </div>

          {/* Vertically Auto-Scrolling Region Cards with Top & Bottom White Dissolve */}
          <div className="reach-stagger relative h-[380px] overflow-hidden will-change-transform lg:h-[430px]">
            <div className="animate-tc-vertical-marquee flex flex-col gap-3 pb-3">
              {[...REACH_NODES, ...REACH_NODES].map((node, idx) => {
                const active = activeId === node.id;
                return (
                  <button
                    key={`${node.id}-${idx}`}
                    type="button"
                    aria-hidden={idx >= REACH_NODES.length}
                    onClick={() => setActiveId(node.id)}
                    className={`card-tactile w-full shrink-0 p-4 text-left ${
                      active
                        ? 'border-[#34637D] ring-1 ring-[#34637D]/25'
                        : 'opacity-90 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <MapPin
                          className={`h-4 w-4 ${active ? 'text-[#D78B51]' : 'text-[#34637D]'}`}
                        />
                        <h3 className="!text-base font-semibold text-[#1D394B]">
                          {node.title}
                        </h3>
                      </div>
                      <span
                        className={`font-mono text-[10px] tracking-[0.12em] uppercase ${
                          active ? 'text-[#D78B51]' : 'text-[#64748B]'
                        }`}
                      >
                        {node.tag}
                      </span>
                    </div>
                    <p className="mt-1 pl-6.5 text-xs leading-relaxed text-[#475569]">{node.desc}</p>
                  </button>
                );
              })}
            </div>

            {/* Soft Top & Bottom Dissolve Masks */}
            <div
              aria-hidden="true"
              className="map-cards-dissolve-top pointer-events-none absolute inset-x-0 top-0 z-10 h-14"
            />
            <div
              aria-hidden="true"
              className="map-cards-dissolve-bottom pointer-events-none absolute inset-x-0 bottom-0 z-10 h-16"
            />
          </div>
        </div>
      </div>
    </section>
  );
};
