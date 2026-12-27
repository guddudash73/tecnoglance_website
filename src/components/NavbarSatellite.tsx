'use client';

import React, { useEffect, useRef, useState } from 'react';

interface NavbarSatelliteProps {
  isDark: boolean;
}

const ORBIT_DURATION_MS = 52000; // ~52s calm continuous left -> right crossing

/**
 * Minimal architectural satellite drifting slowly left-to-right INSIDE the 64px top bar.
 * Zero React re-renders per frame; clicking dispatches `tc:satellite-ping` to trigger
 * a synced orbital radar wave + temporary ground-mesh pulse on the hero terrain.
 */
export const NavbarSatellite: React.FC<NavbarSatelliteProps> = ({ isDark }) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const xRef = useRef(-40);
  const [pingKey, setPingKey] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    const btn = btnRef.current;
    if (!track || !btn) return;

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    let raf = 0;
    let start = performance.now();
    // Start nicely visible on the left-center wing right on initial load
    const initialOffset = 0.24;

    const place = (now: number) => {
      const w = track.clientWidth || window.innerWidth;
      const elapsed = reduce ? 0 : now - start;
      const u = ((elapsed / ORBIT_DURATION_MS) + initialOffset) % 1;
      const x = -48 + u * (w + 96);
      xRef.current = x;
      // Ride strictly along the navbar's bottom border axis (vertically center-aligned)
      btn.style.transform = `translate3d(${x}px, 0px, 0) translate(-50%, 50%)`;
      if (!reduce) {
        raf = requestAnimationFrame(place);
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else if (!reduce && !raf) {
        start = performance.now() - ((xRef.current + 48) / Math.max(1, (track.clientWidth || 1) + 96) - initialOffset) * ORBIT_DURATION_MS;
        raf = requestAnimationFrame(place);
      }
    };

    raf = requestAnimationFrame(place);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setPingKey((k) => k + 1);
    window.dispatchEvent(
      new CustomEvent('tc:satellite-ping', {
        detail: { x: xRef.current },
      })
    );
  };

  const primary = isDark ? '#7DD3FC' : '#34637d';
  const accent = isDark ? '#FDBA74' : '#D78B51';
  const bodyBg = isDark ? '#1e1e22' : '#ffffff';

  return (
    <div
      ref={trackRef}
      className="pointer-events-none absolute inset-x-0 -bottom-[0.5px] z-[60] h-0 overflow-x-clip overflow-y-visible"
    >
      {/* Interactive Satellite Button aligned dead-center on the top bar's bottom hairline */}
      <button
        ref={btnRef}
        type="button"
        onClick={handleClick}
        aria-label="Ping orbital satellite"
        title="Ping satellite"
        style={{ transform: 'translate3d(-100px, 0px, 0) translate(-50%, 50%)' }}
        className="group pointer-events-auto absolute bottom-0 left-0 flex h-8 w-12 cursor-pointer items-center justify-center bg-transparent focus:outline-none"
      >
        {/* Minimal Aerospace Vector Satellite + circular SVG radar ping rings */}
        <svg
          key={`sat-${pingKey}`}
          viewBox="-24 -12 48 24"
          className="h-6 w-11 overflow-visible opacity-85 transition-opacity duration-200 group-hover:opacity-100"
          style={
            pingKey > 0
              ? { animation: 'tc-sat-pop 0.55s cubic-bezier(0.22, 1, 0.36, 1)' }
              : undefined
          }
          aria-hidden="true"
        >
          {pingKey > 0 && (
            <>
              <circle
                cx="0"
                cy="0"
                r="6"
                fill="none"
                stroke={accent}
                strokeWidth="1.2"
                style={{
                  transformOrigin: '0px 0px',
                  animation: 'tc-sat-ring 1.1s cubic-bezier(0.22, 1, 0.36, 1) forwards',
                }}
              />
              <circle
                cx="0"
                cy="0"
                r="6"
                fill="none"
                stroke={primary}
                strokeWidth="1"
                style={{
                  transformOrigin: '0px 0px',
                  animation: 'tc-sat-ring 1.35s cubic-bezier(0.22, 1, 0.36, 1) 0.14s forwards',
                }}
              />
            </>
          )}
          {/* Left & Right Solar Panel Wings (opaque backing cleanly meets the border axis) */}
          <rect x="-20" y="-3.5" width="13.5" height="7" fill={bodyBg} />
          <rect
            x="-20"
            y="-3.5"
            width="13.5"
            height="7"
            fill={primary}
            fillOpacity="0.14"
            stroke={primary}
            strokeWidth="1"
          />
          <rect x="6.5" y="-3.5" width="13.5" height="7" fill={bodyBg} />
          <rect
            x="6.5"
            y="-3.5"
            width="13.5"
            height="7"
            fill={primary}
            fillOpacity="0.14"
            stroke={primary}
            strokeWidth="1"
          />
          {/* Panel struts */}
          <line x1="-6.5" y1="0" x2="-4" y2="0" stroke={primary} strokeWidth="1" />
          <line x1="4" y1="0" x2="6.5" y2="0" stroke={primary} strokeWidth="1" />
          {/* Internal cell hairlines */}
          <path
            d="M-15.5 -3.5V3.5M-11 -3.5V3.5M-20 0H-6.5M11 -3.5V3.5M15.5 -3.5V3.5M6.5 0H20"
            stroke={primary}
            strokeOpacity="0.45"
            strokeWidth="0.7"
          />
          {/* Central satellite bus */}
          <rect x="-4" y="-4.2" width="8" height="8.4" fill={bodyBg} />
          <rect
            x="-4"
            y="-4.2"
            width="8"
            height="8.4"
            fill={primary}
            fillOpacity="0.24"
            stroke={primary}
            strokeWidth="1.05"
          />
          {/* Nadir parabolic dish */}
          <line x1="0" y1="4.2" x2="0" y2="7" stroke={primary} strokeWidth="1" />
          <path
            d="M-3.5 8.5 Q0 11.2 3.5 8.5"
            fill="none"
            stroke={primary}
            strokeWidth="1"
          />
          {/* Warm amber beacon dot */}
          <circle cx="0" cy="0" r="1.6" fill={accent} />
        </svg>
      </button>
    </div>
  );
};
