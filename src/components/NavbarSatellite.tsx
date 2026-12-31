'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { SeasonalTheme } from '../data/siteConfig';

interface NavbarSatelliteProps {
  isDark: boolean;
  seasonalTheme?: SeasonalTheme;
}

const ORBIT_DURATION_MS = 52000;
const SPRAY_CANVAS_H = 88;
const SPRAY_BASELINE_Y = 66; // Exact y of top-bar bottom hairline inside overlay canvas
const MAX_DUST = 160;
const NY_CANVAS_H = 56;
const NY_BASELINE_Y = 38; // Exact y of bottom hairline when canvas sits at bottom-[-18px]
const NY_CAR_H = 22;
const NY_CAR_W = 73;
const NY_BANNER_LEN = 66;
const NY_BANNER_H = 16;
const NY_WARP_PAD_Y = 7;

const createNewYearBannerBuffer = (logicalW: number, logicalH: number): HTMLCanvasElement => {
  const s = 2;
  const buf = document.createElement('canvas');
  buf.width = logicalW * s;
  buf.height = logicalH * s;
  const bctx = buf.getContext('2d');
  if (!bctx) return buf;
  bctx.scale(s, s);

  const xTailTip = 5;
  bctx.beginPath();
  bctx.moveTo(xTailTip, 1.2);
  bctx.lineTo(logicalW - 1.2, 1.2);
  bctx.lineTo(logicalW - 1.2, logicalH - 1.2);
  bctx.lineTo(xTailTip, logicalH - 1.2);
  bctx.lineTo(xTailTip + 5.5, logicalH * 0.5);
  bctx.closePath();

  const fill = bctx.createLinearGradient(0, 0, 0, logicalH);
  fill.addColorStop(0, '#fffdf7');
  fill.addColorStop(0.5, '#fef3c7');
  fill.addColorStop(1, '#fde68a');
  bctx.fillStyle = fill;
  bctx.fill();

  bctx.lineWidth = 1.1;
  bctx.strokeStyle = '#d97706';
  bctx.stroke();

  bctx.strokeStyle = 'rgba(180, 83, 9, 0.35)';
  bctx.lineWidth = 0.65;
  bctx.beginPath();
  bctx.moveTo(xTailTip + 3.5, 3);
  bctx.lineTo(logicalW - 3, 3);
  bctx.moveTo(xTailTip + 3.5, logicalH - 3);
  bctx.lineTo(logicalW - 3, logicalH - 3);
  bctx.stroke();

  bctx.fillStyle = '#b45309';
  bctx.beginPath();
  bctx.arc(logicalW - 3.6, 3.8, 0.9, 0, Math.PI * 2);
  bctx.arc(logicalW - 3.6, logicalH - 3.8, 0.9, 0, Math.PI * 2);
  bctx.fill();

  bctx.fillStyle = '#92400e';
  bctx.font = "700 10.5px Georgia, 'Times New Roman', serif";
  bctx.textAlign = 'center';
  bctx.textBaseline = 'middle';
  bctx.fillText('2027', (logicalW + xTailTip + 2) * 0.5, logicalH * 0.5 + 0.5);

  return buf;
};

interface SnowDustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  size: number;
  kind: 'vapor' | 'flake' | 'clump';
  phase: number;
}

// Deterministic 1D smooth value noise for natural non-repeating wind-blown snow drifts
const hash1D = (i: number): number => {
  let n = Math.imul(i ^ 0x9e3779b9, 0x85ebca6b);
  n = Math.imul(n ^ (n >>> 13), 0xc2b2ae35);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
};

const smoothNoise1D = (x: number): number => {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return hash1D(i) * (1 - u) + hash1D(i + 1) * u;
};

/**
 * Multi-octave organic wind-sculpted snow height [px] along the top bar bottom border.
 * Mixes wide wind-scoured patches with irregular asymmetrical snow mounds so it never repeats.
 */
const sampleSnowDriftHeight = (xPx: number): number => {
  const o1 = smoothNoise1D(xPx / 340 + 4.1); // Broad macro drifts
  const o2 = smoothNoise1D(xPx / 145 + 17.3); // Secondary dunes
  const o3 = smoothNoise1D(xPx / 58 + 41.7); // Medium wind ripples
  const o4 = smoothNoise1D(xPx / 21 + 83.2); // Fine powder texture
  const raw = o1 * 0.48 + o2 * 0.28 + o3 * 0.16 + o4 * 0.08;
  // Wind-carved contrast: low bare spots + soft peaks up to ~9.5px
  const shaped = Math.pow(Math.max(0, raw - 0.14) / 0.86, 1.55);
  return 0.9 + shaped * 8.6;
};

interface NavCircleRippleProps {
  pulseCount: number;
  color: string;
  sizePx?: number;
  durationMs?: number;
  className?: string;
}

/** Circular SVG telemetry ripple unaffected by global border-radius: 0 rules. */
export const NavCircleRipple: React.FC<NavCircleRippleProps> = ({
  pulseCount,
  color,
  sizePx = 76,
  durationMs = 820,
  className = '',
}) => {
  if (pulseCount <= 0) return null;
  return (
    <svg
      key={pulseCount}
      viewBox="0 0 80 80"
      aria-hidden="true"
      style={{ width: `${sizePx}px`, height: `${sizePx}px` }}
      className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 overflow-visible ${className}`.trim()}
    >
      <circle
        cx="40"
        cy="40"
        r="7"
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        style={{
          transformOrigin: '40px 40px',
          animation: `tc-sat-ring ${durationMs}ms cubic-bezier(0.16, 1, 0.3, 1) forwards`,
        }}
      />
    </svg>
  );
};

export const NavbarSatellite: React.FC<NavbarSatelliteProps> = ({
  isDark,
  seasonalTheme = 'default',
}) => {
  const isChristmas = seasonalTheme === 'christmas';
  const isNewYear = seasonalTheme === 'new_year';
  const trackRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const sprayCanvasRef = useRef<HTMLCanvasElement>(null);
  const dustRef = useRef<SnowDustParticle[]>([]);
  const driftHeightsRef = useRef<Float32Array>(new Float32Array(0));
  const isDarkRef = useRef(isDark);
  useEffect(() => {
    isDarkRef.current = isDark;
  }, [isDark]);

  const orbitRef = useRef({
    progress: 0.16,
    lastTs: 0,
    paused: false,
    rafId: 0,
    trackWidth: 1200,
    startX: 192,
    spawnAcc: 0,
    stepDx: 4,
  });
  const [pulseCount, setPulseCount] = useState(0);

  useEffect(() => {
    const o = orbitRef.current;
    const padX = isChristmas ? 72 : isNewYear ? 92 : 42;
    const canvas = sprayCanvasRef.current;
    let dpr = 1;
    let nyImg: HTMLImageElement | null = null;
    let nyImgLoaded = false;
    let nySpriteW = NY_CAR_W;
    let nyBannerBuf: HTMLCanvasElement | null = null;
    let nyWarpCanvas: HTMLCanvasElement | null = null;

    if (isNewYear && canvas) {
      nyBannerBuf = createNewYearBannerBuffer(NY_BANNER_LEN, NY_BANNER_H);
      nyWarpCanvas = document.createElement('canvas');
      nyWarpCanvas.width = (NY_BANNER_LEN + 2) * 2;
      nyWarpCanvas.height = (NY_BANNER_H + NY_WARP_PAD_Y * 2) * 2;
      nyImg = new window.Image();
      nyImg.decoding = 'async';
      nyImg.src = '/assets/seasonal/new-year-convertible.webp';
      nyImg.onload = () => {
        nyImgLoaded = true;
        if (nyImg && nyImg.naturalHeight > 0) {
          nySpriteW = Math.round(NY_CAR_H * (nyImg.naturalWidth / nyImg.naturalHeight));
        }
      };
    }

    const rebuildDriftCache = (w: number) => {
      const stepDx = 4;
      o.stepDx = stepDx;
      const count = Math.ceil(w / stepDx) + 2;
      const arr = new Float32Array(count);
      for (let i = 0; i < count; i++) {
        arr[i] = sampleSnowDriftHeight(i * stepDx);
      }
      driftHeightsRef.current = arr;
    };

    const updateWidth = () => {
      if (trackRef.current) {
        o.trackWidth = trackRef.current.clientWidth || window.innerWidth || 1200;
      }
      if (isChristmas && canvas) {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.max(1, Math.round(o.trackWidth * dpr));
        canvas.height = Math.round(SPRAY_CANVAS_H * dpr);
        rebuildDriftCache(o.trackWidth);
      } else if (isNewYear && canvas) {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.max(1, Math.round(o.trackWidth * dpr));
        canvas.height = Math.round(NY_CANVAS_H * dpr);
      }
    };
    updateWidth();
    o.startX = o.trackWidth * 0.16;

    const btn = btnRef.current;
    const snowHeightAt = (xPx: number): number => {
      const arr = driftHeightsRef.current;
      if (arr.length === 0) return 3;
      const idx = Math.max(0, Math.min(arr.length - 1, Math.round(xPx / o.stepDx)));
      return arr[idx];
    };

    const applyTransform = (x: number) => {
      if (!btn) return;
      if (isChristmas) {
        const surfLift = Math.min(4.5, snowHeightAt(x) * 0.48);
        btn.style.transform = `translate3d(${x}px, ${1 - surfLift}px, 0) translate(-50%, 0%)`;
      } else if (isNewYear) {
        btn.style.transform = `translate3d(${x}px, 0px, 0) translate(-50%, 0%)`;
      } else {
        btn.style.transform = `translate3d(${x}px, 0px, 0) translate(-50%, 50%)`;
      }
    };
    applyTransform(o.startX);

    const drawNewYearCarAndCloth = (x: number, ts: number) => {
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dark = isDarkRef.current;
      const w = o.trackWidth;
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, NY_CANVAS_H);

      if (nyImgLoaded && nyImg && nyBannerBuf && nyWarpCanvas) {
        const carLeft = x - nySpriteW * 0.5;
        const spriteTop = NY_BASELINE_Y - NY_CAR_H;

        // Subtle headlight cone in Dark Mode
        if (dark) {
          const noseX = carLeft + nySpriteW - 2;
          const beamY = spriteTop + NY_CAR_H * 0.56;
          const grad = ctx.createLinearGradient(noseX, beamY, noseX + 46, beamY + 4);
          grad.addColorStop(0, 'rgba(254, 243, 199, 0.36)');
          grad.addColorStop(1, 'rgba(254, 243, 199, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(noseX, beamY);
          ctx.lineTo(noseX + 46, beamY - 6);
          ctx.lineTo(noseX + 46, beamY + 9);
          ctx.closePath();
          ctx.fill();
        }

        // Photorealistic convertible resting tires cleanly on navbar hairline
        ctx.drawImage(nyImg, carLeft, spriteTop, nySpriteW, NY_CAR_H);

        // Two taut bridle cords to cloth leading edge
        const mastX = carLeft - 9;
        const mastYMid = spriteTop + NY_CAR_H * 0.44;
        const rearX = carLeft + 2.5;
        ctx.strokeStyle = dark ? 'rgba(203, 213, 225, 0.72)' : 'rgba(100, 116, 139, 0.78)';
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.moveTo(rearX, mastYMid + 0.5);
        ctx.lineTo(mastX, mastYMid - NY_BANNER_H * 0.32);
        ctx.moveTo(rearX, mastYMid + 2);
        ctx.lineTo(mastX, mastYMid + NY_BANNER_H * 0.32);
        ctx.stroke();

        // Pixel-synced cloth wave + source-atop fold lighting inside offscreen warpCanvas
        // (Guarantees ZERO grayish tint inside the transparent swallowtail tail notch!)
        const wctx = nyWarpCanvas.getContext('2d');
        if (wctx) {
          const s = 2;
          const warpW = NY_BANNER_LEN + 2;
          const warpH = NY_BANNER_H + NY_WARP_PAD_Y * 2;
          wctx.save();
          wctx.setTransform(s, 0, 0, s, 0, 0);
          wctx.globalCompositeOperation = 'source-over';
          wctx.clearRect(0, 0, warpW, warpH);

          const phase = (ts / 1000) * 6.4;
          const stepPx = 0.5;
          for (let px = 0; px < NY_BANNER_LEN; px += stepPx) {
            const u = (NY_BANNER_LEN - 1 - px) / (NY_BANNER_LEN - 1);
            const env = Math.pow(u, 0.88);
            const dy =
              Math.sin(u * 4.8 - phase) * (0.3 + env * 3.1) +
              Math.sin(u * 9.5 - phase * 1.4) * (0.42 * env);

            wctx.drawImage(
              nyBannerBuf,
              px * s,
              0,
              stepPx * s,
              NY_BANNER_H * s,
              1 + px,
              NY_WARP_PAD_Y + dy,
              stepPx + 0.35,
              NY_BANNER_H,
            );
          }

          // Clip highlights/fold creases strictly onto opaque cloth silhouette
          wctx.globalCompositeOperation = 'source-atop';
          for (let px = 0; px < NY_BANNER_LEN; px += 1) {
            const u = (NY_BANNER_LEN - 1 - px) / (NY_BANNER_LEN - 1);
            const env = Math.pow(u, 0.88);
            const slope = Math.cos(u * 4.8 - phase) * env;
            if (slope > 0.08) {
              wctx.fillStyle = `rgba(255, 255, 255, ${(slope * 0.22).toFixed(3)})`;
              wctx.fillRect(1 + px, 0, 1, warpH);
            } else if (slope < -0.08) {
              wctx.fillStyle = `rgba(120, 53, 15, ${(Math.abs(slope) * 0.1).toFixed(3)})`;
              wctx.fillRect(1 + px, 0, 1, warpH);
            }
          }
          wctx.restore();

          ctx.drawImage(
            nyWarpCanvas,
            mastX - NY_BANNER_LEN - 1,
            mastYMid - NY_BANNER_H * 0.5 - NY_WARP_PAD_Y,
            warpW,
            warpH,
          );
        }
      }

      ctx.restore();
    };

    const drawSnowBankAndSpray = (x: number, dtSec: number) => {
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dark = isDarkRef.current;
      const w = o.trackWidth;
      const arr = driftHeightsRef.current;
      const stepDx = o.stepDx;
      const dust = dustRef.current;

      // Spawn multi-layered realistic vehicle/sleigh snow wake while moving
      if (!o.paused && x > -40 && x < w + 40) {
        const driftHere = snowHeightAt(x);
        const intensity = 0.65 + (driftHere / 9) * 0.85;
        o.spawnAcc += dtSec * 72 * intensity;

        while (o.spawnAcc >= 1) {
          o.spawnAcc -= 1;
          if (dust.length >= MAX_DUST) dust.shift();

          const roll = Math.random();
          const runnerTailX = x - 20 + (Math.random() - 0.5) * 14;
          const hoofX = x + 6 + Math.random() * 28;
          const baseDrift = snowHeightAt(roll < 0.7 ? runnerTailX : hoofX);
          const emitY = SPRAY_BASELINE_Y - Math.min(5, baseDrift * 0.5);

          if (roll < 0.34) {
            // 1. Swirling rooster-tail cold vapor cloud billowing behind sleigh
            dust.push({
              x: runnerTailX,
              y: emitY - Math.random() * 2,
              vx: -(24 + Math.random() * 44),
              vy: -(12 + Math.random() * 34),
              age: 0,
              life: 0.75 + Math.random() * 0.55,
              size: 4.5 + Math.random() * 6.5,
              kind: 'vapor',
              phase: Math.random() * Math.PI * 2,
            });
          } else if (roll < 0.82) {
            // 2. Crisp fine kicked-up powder flakes fanning backward & upward
            const fromHoof = Math.random() < 0.42;
            dust.push({
              x: fromHoof ? hoofX : runnerTailX,
              y: emitY - Math.random() * 2.5,
              vx: -(fromHoof ? 14 + Math.random() * 32 : 34 + Math.random() * 58),
              vy: -(fromHoof ? 16 + Math.random() * 28 : 26 + Math.random() * 52),
              age: 0,
              life: 0.52 + Math.random() * 0.56,
              size: 0.9 + Math.random() * 1.45,
              kind: 'flake',
              phase: Math.random() * Math.PI * 2,
            });
          } else {
            // 3. Slightly heavier snow clumps kicked off hooves arching down cleanly
            dust.push({
              x: hoofX - 4,
              y: emitY,
              vx: -(8 + Math.random() * 22),
              vy: -(22 + Math.random() * 22),
              age: 0,
              life: 0.42 + Math.random() * 0.28,
              size: 1.8 + Math.random() * 1.4,
              kind: 'clump',
              phase: Math.random() * Math.PI * 2,
            });
          }
        }
      }

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, SPRAY_CANVAS_H);

      // 1) Render non-repeating organic accumulated snow bank along top-bar bottom hairline
      if (arr.length > 1) {
        ctx.beginPath();
        ctx.moveTo(0, SPRAY_BASELINE_Y + 1);
        for (let i = 0; i < arr.length; i++) {
          const px = i * stepDx;
          // Slightly compress snow depth in fresh carved track directly behind Santa runners
          const distBehind = x - px;
          const trackCarve =
            distBehind > -6 && distBehind < 95
              ? (1 - Math.min(1, Math.max(0, (distBehind + 6) / 95))) * 0.45
              : 0;
          const h = arr[i] * (1 - trackCarve);
          ctx.lineTo(px, SPRAY_BASELINE_Y - h);
        }
        ctx.lineTo(w, SPRAY_BASELINE_Y + 1);
        ctx.closePath();

        const bankGrad = ctx.createLinearGradient(0, SPRAY_BASELINE_Y - 10, 0, SPRAY_BASELINE_Y + 1);
        if (dark) {
          bankGrad.addColorStop(0, 'rgba(248, 250, 252, 0.96)');
          bankGrad.addColorStop(0.55, 'rgba(226, 232, 240, 0.92)');
          bankGrad.addColorStop(1, 'rgba(148, 163, 184, 0.78)');
        } else {
          // Real bright winter snow with delicate cool alpine slate underside shadow
          bankGrad.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
          bankGrad.addColorStop(0.58, 'rgba(241, 245, 249, 0.96)');
          bankGrad.addColorStop(1, 'rgba(203, 213, 225, 0.88)');
        }
        ctx.fillStyle = bankGrad;
        if (!dark) {
          ctx.shadowColor = 'rgba(29, 57, 75, 0.14)';
          ctx.shadowBlur = 4;
          ctx.shadowOffsetY = -1;
        }
        ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetY = 0;

        // Crisp crest rim so light-mode white drift stands out cleanly in 3D relief
        ctx.beginPath();
        for (let i = 0; i < arr.length; i++) {
          const px = i * stepDx;
          const distBehind = x - px;
          const trackCarve =
            distBehind > -6 && distBehind < 95
              ? (1 - Math.min(1, Math.max(0, (distBehind + 6) / 95))) * 0.45
              : 0;
          const h = arr[i] * (1 - trackCarve);
          if (i === 0) ctx.moveTo(px, SPRAY_BASELINE_Y - h);
          else ctx.lineTo(px, SPRAY_BASELINE_Y - h);
        }
        ctx.strokeStyle = dark ? 'rgba(255, 255, 255, 0.85)' : 'rgba(148, 163, 184, 0.55)';
        ctx.lineWidth = dark ? 0.85 : 0.75;
        ctx.stroke();
      }

      // 2) Simulate & render swirling air-borne snow dust plume
      for (let i = dust.length - 1; i >= 0; i--) {
        const p = dust[i];
        p.age += dtSec;
        if (p.age >= p.life) {
          dust.splice(i, 1);
          continue;
        }
        const t = p.age / p.life;
        const drag = p.kind === 'vapor' ? Math.exp(-3.4 * dtSec) : Math.exp(-2.3 * dtSec);
        const grav = p.kind === 'clump' ? 115 : p.kind === 'flake' ? 58 : 16;

        p.vx = p.vx * drag + Math.sin(p.age * 9 + p.phase) * 16 * dtSec;
        p.vy = p.vy * Math.exp(-1.5 * dtSec) + grav * dtSec;
        p.x += p.vx * dtSec;
        p.y += p.vy * dtSec;

        if (p.y > SPRAY_BASELINE_Y + 12) continue;

        const env = Math.sin(Math.min(1, t / 0.12) * (Math.PI / 2)) * Math.pow(1 - t, 1.7);

        if (p.kind === 'vapor') {
          const r = p.size * (0.75 + t * 1.45);
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
          if (dark) {
            grad.addColorStop(0, `rgba(241, 245, 249, ${env * 0.26})`);
            grad.addColorStop(0.6, `rgba(226, 232, 240, ${env * 0.1})`);
            grad.addColorStop(1, 'rgba(226, 232, 240, 0)');
          } else {
            grad.addColorStop(0, `rgba(148, 163, 184, ${env * 0.24})`);
            grad.addColorStop(0.55, `rgba(203, 213, 225, ${env * 0.14})`);
            grad.addColorStop(1, 'rgba(241, 245, 249, 0)');
          }
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'flake') {
          if (dark) {
            ctx.fillStyle = `rgba(248, 250, 252, ${env * 0.9})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = `rgba(255, 255, 255, ${env * 0.96})`;
            ctx.strokeStyle = `rgba(100, 116, 139, ${env * 0.55})`;
            ctx.lineWidth = 0.65;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        } else {
          ctx.fillStyle = dark
            ? `rgba(255, 255, 255, ${env * 0.85})`
            : `rgba(203, 213, 225, ${env * 0.92})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (1 - t * 0.4), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    };

    const step = (ts: number) => {
      if (!o.lastTs) o.lastTs = ts;
      const dt = Math.min(ts - o.lastTs, 80);
      const dtSec = dt / 1000;
      o.lastTs = ts;

      if (!o.paused) {
        o.progress = (o.progress + dt / ORBIT_DURATION_MS) % 1;
      }

      const travel = o.trackWidth + padX * 2;
      const x = -padX + o.progress * travel;
      applyTransform(x);

      if (isChristmas) {
        drawSnowBankAndSpray(x, dtSec);
      } else if (isNewYear) {
        drawNewYearCarAndCloth(x, ts);
      }

      o.rafId = window.requestAnimationFrame(step);
    };

    o.rafId = window.requestAnimationFrame(step);
    window.addEventListener('resize', updateWidth, { passive: true });
    return () => {
      window.cancelAnimationFrame(o.rafId);
      window.removeEventListener('resize', updateWidth);
      dustRef.current = [];
      nyImg = null;
    };
  }, [isChristmas, isNewYear]);

  const handleClick = () => {
    setPulseCount((c) => c + 1);
    const btn = btnRef.current;
    if (btn) {
      const btnRect = btn.getBoundingClientRect();
      const cx = btnRect.left + btnRect.width / 2;
      const cy = btnRect.top + btnRect.height / 2;
      window.dispatchEvent(
        new CustomEvent('tc:satellite-ping', {
          detail: {
            x: cx,
            y: cy,
            clientX: cx,
            clientY: cy,
          },
        }),
      );
    }
  };

  const setHovered = (paused: boolean) => {
    orbitRef.current.paused = paused;
  };

  const panelBorder = isDark ? 'rgba(148, 163, 184, 0.55)' : 'rgba(15, 23, 42, 0.45)';
  const busFill = isDark ? '#e2e8f0' : '#0f172a';
  const rippleColor = isDark ? '#7dd3fc' : '#0284c7';

  if (isChristmas) {
    const furMain = isDark ? '#9c6b43' : '#5b3a22';
    const furShadow = isDark ? '#784e2d' : '#3d2514';
    const furBelly = isDark ? '#d2a87c' : '#8a5d3b';
    const antlerStroke = isDark ? '#e5c9a6' : '#3e2715';
    const sleighRedTop = isDark ? '#ef4444' : '#dc2626';
    const sleighRedBot = isDark ? '#b91c1c' : '#881337';
    const goldTrim = isDark ? '#fbbf24' : '#d78b51';
    const runnerStroke = isDark ? '#f0a36a' : '#78350f';
    const beardFill = '#f8fafc';
    const beardStroke = isDark ? '#cbd5e1' : '#94a3b8';
    const skinFill = isDark ? '#fed7aa' : '#fdba74';

    return (
      <div
        ref={trackRef}
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[60] h-0 overflow-x-clip overflow-y-visible"
        aria-hidden="true"
      >
        {/* Procedural non-repeating wind-sculpted snow bank + 60fps vehicle snow plume canvas */}
        <canvas
          ref={sprayCanvasRef}
          className="pointer-events-none absolute inset-x-0 bottom-[-22px] h-[88px] w-full"
        />

        <button
          ref={btnRef}
          type="button"
          data-no-snow="true"
          onClick={handleClick}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          aria-label="Santa sleigh greeting pulse"
          title="Santa sleigh · click to send telemetry ping"
          style={{
            left: 0,
            bottom: 0,
            willChange: 'transform',
            transform: 'translate3d(192px, 0px, 0) translate(-50%, 0%)',
          }}
          className="pointer-events-auto group absolute flex h-[19px] w-[78px] cursor-pointer items-end justify-center bg-transparent focus:outline-none"
        >
          <NavCircleRipple
            pulseCount={pulseCount}
            color={rippleColor}
            sizePx={76}
            durationMs={820}
          />

          <svg
            key={`sleigh-${pulseCount}`}
            viewBox="0 0 144 40"
            className="h-full w-full overflow-visible transition-transform duration-300 group-hover:scale-[1.06]"
            style={
              pulseCount > 0
                ? { animation: 'tc-sat-pop 420ms cubic-bezier(0.34, 1.56, 0.64, 1)' }
                : undefined
            }
          >
            <defs>
              <linearGradient id="tcSleighBodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={sleighRedTop} />
                <stop offset="100%" stopColor={sleighRedBot} />
              </linearGradient>
              <radialGradient id="tcRudolphGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ef4444" stopOpacity="0.95" />
                <stop offset="55%" stopColor="#dc2626" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#dc2626" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Sleigh + Santa + gifts with subtle suspension glide */}
            <g className="tc-sleigh-glide" style={{ transformOrigin: '38px 34px' }}>
              <g>
                <rect x="26.5" y="18.5" width="7.2" height="6.8" rx="1" fill="#15803d" stroke={goldTrim} strokeWidth="0.7" />
                <path d="M30.1,18.5 L30.1,25.3 M26.5,21.9 L33.7,21.9" stroke={goldTrim} strokeWidth="0.85" />
                <rect x="31.5" y="16" width="6.2" height="6.2" rx="1" fill={goldTrim} stroke="#92400e" strokeWidth="0.55" />
                <path d="M34.6,16 L34.6,22.2" stroke={sleighRedBot} strokeWidth="0.9" />
              </g>

              <g>
                <path d="M38.5,14.5 C39,10 43.2,8.8 46.5,12.2 L42.8,15.6 Z" fill={sleighRedTop} />
                <path d="M37.5,12 C36.2,11.6 35.3,12.2 35.2,12.9 L38.8,14 Z" fill={sleighRedBot} />
                <circle cx="34.6" cy="12.7" r="1.45" fill={beardFill} stroke={beardStroke} strokeWidth="0.4" />
                <rect x="38.2" y="13.9" width="7.8" height="2.2" rx="1.1" fill={beardFill} stroke={beardStroke} strokeWidth="0.4" />
                <circle cx="43.1" cy="17.2" r="2.35" fill={skinFill} />
                <circle cx="44.2" cy="17.4" r="0.6" fill="#f87171" opacity="0.65" />
                <path d="M37.4,19.2 C37.2,24.6 39,26.8 45.2,26.6 L46.2,21.2 C45.2,19.2 42.5,18.4 39.2,18.8 Z" fill={sleighRedTop} />
                <rect x="37.5" y="22.8" width="7.8" height="1.4" rx="0.5" fill="#1e293b" />
                <rect x="42.4" y="22.6" width="1.9" height="1.8" rx="0.4" fill={goldTrim} />
                <path d="M40.7,18.1 C40.5,21.2 42.6,23 44.8,21.8 C45.9,20.8 46.1,18.8 44.9,17.8 Z" fill={beardFill} stroke={beardStroke} strokeWidth="0.4" />
                <path d="M42.2,20.4 L48.2,21.6" stroke={sleighRedTop} strokeWidth="2.5" strokeLinecap="round" />
                <circle cx="48.8" cy="21.7" r="1.2" fill={beardFill} stroke={beardStroke} strokeWidth="0.4" />
              </g>

              <path
                d="M21,21 C22.5,20.2 24.5,21 25.5,22.8 L41,23.2 C44.2,23.2 46.5,21 48.2,19.4 C50.2,18 52.8,18.8 53,21.2 C53.2,26.8 49.4,32.5 41.2,33.2 L28.2,33.2 C23.8,33.2 20.5,29.8 19.6,25 C19.2,23 19.8,21.6 21,21 Z"
                fill="url(#tcSleighBodyGrad)"
                stroke={goldTrim}
                strokeWidth="0.85"
              />
              <path
                d="M26.5,27.8 C30,25.6 34.5,29.5 39.2,27.5 C42.8,26 45.8,26.8 47.8,24.6"
                fill="none"
                stroke={goldTrim}
                strokeWidth="1.05"
                strokeLinecap="round"
              />

              <g stroke={runnerStroke} strokeLinecap="round" fill="none">
                <path d="M27.8,33.2 L26.2,39 M37.5,33.2 L36.6,39 M46.4,32.2 L47,39" strokeWidth="1.25" />
                <path
                  d="M19.5,39.1 L49.5,39.1 C54.2,39.1 57.6,36.8 57.8,33.8 C57.9,32.5 56.8,31.9 55.8,32.6"
                  strokeWidth="1.7"
                />
              </g>

              <path
                d="M49.2,21.8 C60,24.2 72,22 83.2,20.8 C94.5,19.8 106.5,20 116.5,18.2"
                fill="none"
                stroke={goldTrim}
                strokeWidth="0.95"
                opacity="0.92"
              />
              <path
                d="M49.2,22.4 C62,25.2 74,23.8 85,22.4"
                fill="none"
                stroke={goldTrim}
                strokeWidth="0.7"
                opacity="0.68"
              />
            </g>

            {/* Companion Reindeer with articulated natural walking gait */}
            <g transform="translate(72, 11.5)">
              <g className="tc-deer-trot" style={{ animationDelay: '-0.24s' }}>
                <g className="tc-deer-leg-b" style={{ transformOrigin: '6.2px 17px', animationDelay: '-0.24s' }}>
                  <path d="M6.2,17 L3.6,23 L2.6,27.2" fill="none" stroke={furShadow} strokeWidth="1.65" strokeLinecap="round" />
                </g>
                <g className="tc-deer-leg-a" style={{ transformOrigin: '8.8px 17.4px', animationDelay: '-0.24s' }}>
                  <path d="M8.8,17.4 L8.4,23.4 L9.6,27.2" fill="none" stroke={furShadow} strokeWidth="1.5" strokeLinecap="round" />
                </g>
                <g className="tc-deer-leg-a" style={{ transformOrigin: '18.6px 17px', animationDelay: '-0.24s' }}>
                  <path d="M18.6,17 L21.4,22.6 L23,26.8" fill="none" stroke={furShadow} strokeWidth="1.6" strokeLinecap="round" />
                </g>
                <g className="tc-deer-leg-b" style={{ transformOrigin: '19.8px 16.8px', animationDelay: '-0.24s' }}>
                  <path d="M19.8,16.8 L22.8,21.6 L24.2,25.6" fill="none" stroke={furShadow} strokeWidth="1.45" strokeLinecap="round" />
                </g>
                <path d="M3.2,13.5 L1.5,12.2" stroke={furShadow} strokeWidth="1.3" strokeLinecap="round" />
                <path
                  d="M4.2,14.8 C4.2,11.6 10.5,11.4 16.5,12 C18.8,12.2 21,9.5 22.8,5.6 L25.6,4.6 L28.4,6.4 C28.8,7.2 28.2,8.1 27.1,8.2 L24.4,8.6 C23.6,12.8 22.4,17 18.8,17.8 L7.2,17.6 C5.2,17.5 4.2,16.4 4.2,14.8 Z"
                  fill={furShadow}
                />
                <path
                  d="M23.6,5 C23.2,2.4 21.8,0.6 20,-0.4 M22.3,2.3 L24.1,1.2 M24.4,4.8 C25.2,2.6 26.2,1.2 27.4,0.4"
                  fill="none"
                  stroke={antlerStroke}
                  strokeWidth="0.95"
                  strokeLinecap="round"
                />
                <path d="M20.2,11 L23.5,12.6" stroke={sleighRedTop} strokeWidth="1.35" strokeLinecap="round" />
              </g>
            </g>

            {/* Lead Reindeer (Rudolph) with natural alternating walking gait */}
            <g transform="translate(103, 10.2)">
              <g className="tc-deer-trot">
                <g className="tc-deer-leg-b" style={{ transformOrigin: '9.4px 18px' }}>
                  <path d="M9.4,18 L8.4,24.4 L10.2,28.8" fill="none" stroke={furShadow} strokeWidth="1.65" strokeLinecap="round" />
                </g>
                <g className="tc-deer-leg-a" style={{ transformOrigin: '21.2px 17.4px' }}>
                  <path d="M21.2,17.4 L24.6,23.2 L26.2,27.8" fill="none" stroke={furShadow} strokeWidth="1.55" strokeLinecap="round" />
                </g>
                <g className="tc-deer-leg-a" style={{ transformOrigin: '6.8px 18px' }}>
                  <path d="M6.8,18 L4.2,24.6 L2.8,28.8" fill="none" stroke={furMain} strokeWidth="1.85" strokeLinecap="round" />
                </g>
                <g className="tc-deer-leg-b" style={{ transformOrigin: '20.2px 17.8px' }}>
                  <path d="M20.2,17.8 L22.4,23.8 L24.8,28.4" fill="none" stroke={furMain} strokeWidth="1.75" strokeLinecap="round" />
                </g>

                <path d="M3.5,14.2 L1.4,12.6" stroke={furMain} strokeWidth="1.5" strokeLinecap="round" />
                <path
                  d="M4.4,15.5 C4.5,12 11.2,11.6 17.8,12.2 C20.4,12.4 22.8,9.2 24.5,4.8 L27.6,3.8 L31.2,5.8 C31.7,6.7 31,7.8 29.6,8 L26.6,8.4 C25.6,13.2 24.2,17.6 20.2,18.4 L7.6,18.2 C5.4,18.1 4.4,17 4.4,15.5 Z"
                  fill={furMain}
                />
                <path
                  d="M21.2,16.6 C23.2,15.4 24.6,12.5 25.2,9.8"
                  fill="none"
                  stroke={furBelly}
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  opacity="0.7"
                />
                <path
                  d="M25.4,4.2 C24.8,1.5 23,-0.6 20.8,-1.8 M23.8,1.2 L25.9,0 M26.4,4 C27.4,1.6 28.8,-0.2 30.2,-1 M28,1.2 L29.8,1.4"
                  fill="none"
                  stroke={antlerStroke}
                  strokeWidth="1.05"
                  strokeLinecap="round"
                />
                <ellipse cx="26.5" cy="5.1" rx="1.2" ry="0.65" transform="rotate(-24 26.5 5.1)" fill={furShadow} />
                <circle cx="28" cy="5.7" r="0.55" fill={isDark ? '#f8fafc' : '#0f172a'} />
                <path d="M21.4,11.1 L25,13" stroke={sleighRedTop} strokeWidth="1.6" strokeLinecap="round" />
                <circle cx="23.4" cy="12.7" r="1.15" fill={goldTrim} />
                <circle cx="31.3" cy="6.1" r="3.4" fill="url(#tcRudolphGlow)" />
                <circle cx="31.3" cy="6.1" r="1.2" fill="#ef4444" />
              </g>
            </g>
          </svg>
        </button>
      </div>
    );
  }

  if (isNewYear) {
    const nyRippleColor = isDark ? '#fbbf24' : '#d97706';

    return (
      <div
        ref={trackRef}
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[60] h-0 overflow-x-clip overflow-y-visible"
        aria-hidden="true"
      >
        <canvas
          ref={sprayCanvasRef}
          className="pointer-events-none absolute inset-x-0 bottom-[-18px] h-[56px] w-full"
        />

        <button
          ref={btnRef}
          type="button"
          data-no-snow="true"
          onClick={handleClick}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          aria-label="New Year 2027 vintage convertible pulse"
          title="Happy New Year 2027 · click to send celebratory ping"
          style={{
            left: 0,
            bottom: 0,
            willChange: 'transform',
            transform: 'translate3d(192px, 0px, 0) translate(-50%, 0%)',
          }}
          className="pointer-events-auto group absolute flex h-[24px] w-[76px] cursor-pointer items-center justify-center bg-transparent focus:outline-none"
        >
          <NavCircleRipple
            pulseCount={pulseCount}
            color={nyRippleColor}
            sizePx={76}
            durationMs={820}
          />
        </button>
      </div>
    );
  }

  return (
    <div
      ref={trackRef}
      className="pointer-events-none absolute inset-x-0 -bottom-[0.5px] z-[60] h-0 overflow-x-clip overflow-y-visible"
      aria-hidden="true"
    >
      <button
        ref={btnRef}
        type="button"
        data-no-snow="true"
        onClick={handleClick}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        aria-label="Orbital telemetry satellite"
        title="Orbital telemetry node · click to send ping"
        style={{
          left: 0,
          bottom: 0,
          willChange: 'transform',
          transform: 'translate3d(192px, 0px, 0) translate(-50%, 50%)',
        }}
        className="pointer-events-auto group absolute flex h-[20px] w-[62px] cursor-pointer items-center justify-center bg-transparent focus:outline-none"
      >
        <NavCircleRipple
          pulseCount={pulseCount}
          color={rippleColor}
          sizePx={76}
          durationMs={820}
        />

        <svg
          key={`sat-${pulseCount}`}
          viewBox="0 0 42 14"
          className="h-3.5 w-10 transition-transform duration-300 group-hover:scale-110"
          style={
            pulseCount > 0
              ? { animation: 'tc-sat-pop 420ms cubic-bezier(0.34, 1.56, 0.64, 1)' }
              : undefined
          }
        >
          {/* Left solar array */}
          <rect
            x="1.5"
            y="4"
            width="12"
            height="6"
            rx="0.8"
            fill="none"
            stroke={panelBorder}
            strokeWidth="0.9"
          />
          <line x1="5.5" y1="4" x2="5.5" y2="10" stroke={panelBorder} strokeWidth="0.6" />
          <line x1="9.5" y1="4" x2="9.5" y2="10" stroke={panelBorder} strokeWidth="0.6" />
          <line x1="1.5" y1="7" x2="13.5" y2="7" stroke={panelBorder} strokeWidth="0.6" />
          <line x1="13.5" y1="7" x2="17" y2="7" stroke={panelBorder} strokeWidth="0.9" />

          {/* Central spacecraft bus */}
          <rect x="17" y="4.5" width="8" height="5" rx="1.2" fill={busFill} />
          <line x1="21" y1="4.5" x2="21" y2="2" stroke={busFill} strokeWidth="0.8" />
          <circle cx="21" cy="1.8" r="0.9" fill="#d78b51" />
          <line x1="21" y1="9.5" x2="21" y2="12" stroke={busFill} strokeWidth="0.8" />
          <path d="M 19.2 12.1 Q 21 13.6 22.8 12.1" fill="none" stroke="#d78b51" strokeWidth="1" />

          {/* Right solar array */}
          <line x1="25" y1="7" x2="28.5" y2="7" stroke={panelBorder} strokeWidth="0.9" />
          <rect
            x="28.5"
            y="4"
            width="12"
            height="6"
            rx="0.8"
            fill="none"
            stroke={panelBorder}
            strokeWidth="0.9"
          />
          <line x1="32.5" y1="4" x2="32.5" y2="10" stroke={panelBorder} strokeWidth="0.6" />
          <line x1="36.5" y1="4" x2="36.5" y2="10" stroke={panelBorder} strokeWidth="0.6" />
          <line x1="28.5" y1="7" x2="40.5" y2="7" stroke={panelBorder} strokeWidth="0.6" />
        </svg>
      </button>
    </div>
  );
};
