'use client';

import React, { useEffect, useRef } from 'react';

interface FireworksCanvasProps {
  variant: 'hero' | 'footer';
  isDark?: boolean;
  className?: string;
}

type BurstStyle = 'chrysanthemum' | 'ring' | 'willow' | 'peony';

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  secondaryColor: string;
  style: BurstStyle;
  scale: number;
  trail: { x: number; y: number }[];
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  size: number;
  color: string;
  drag: number;
  gravity: number;
  twinkle: boolean;
  crackle: boolean;
  phase: number;
  history: { x: number; y: number }[];
}

interface BurstFlash {
  x: number;
  y: number;
  age: number;
  life: number;
  radius: number;
  color: string;
}

const DARK_PALETTES: [string, string][] = [
  ['#fde68a', '#fbbf24'], // Champagne gold
  ['#67e8f9', '#38bdf8'], // Sky cyan
  ['#fb923c', '#f59e0b'], // Amber copper
  ['#fda4af', '#fb7185'], // Ruby rose
  ['#a7f3d0', '#34d399'], // Emerald aurora
];

const LIGHT_PALETTES: [string, string][] = [
  ['#b45309', '#d97706'], // Burnished amber gold
  ['#0369a1', '#0284c7'], // Deep cerulean
  ['#c2410c', '#ea580c'], // Rich copper vermilion
  ['#b91c1c', '#dc2626'], // Crisp crimson
  ['#1d394b', '#34637d'], // Deep slate blue
];

const BURST_STYLES: BurstStyle[] = ['chrysanthemum', 'willow', 'ring', 'peony'];

export const FireworksCanvas: React.FC<FireworksCanvasProps> = ({
  variant,
  isDark: isDarkProp,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDarkRef = useRef<boolean>(Boolean(isDarkProp));

  useEffect(() => {
    if (typeof isDarkProp === 'boolean') {
      isDarkRef.current = isDarkProp;
      return;
    }
    const sync = () => {
      isDarkRef.current = document.documentElement.classList.contains('dark');
    };
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => obs.disconnect();
  }, [isDarkProp]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;

    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];
    const flashes: BurstFlash[] = [];

    let width = 1200;
    let height = variant === 'hero' ? 760 : 164;
    let dpr = 1;
    let rafId = 0;
    let lastTs = 0;
    let nextLaunchIn = variant === 'hero' ? 0.35 : 0.45;
    let inViewport = true;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const nextWidth = Math.max(120, Math.round(rect.width || window.innerWidth || 1200));
      const nextHeight = Math.max(80, Math.round(rect.height || (variant === 'hero' ? 760 : 164)));
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextCanvasW = Math.round(nextWidth * nextDpr);
      const nextCanvasH = Math.round(nextHeight * nextDpr);
      if (
        width === nextWidth &&
        height === nextHeight &&
        dpr === nextDpr &&
        canvas.width === nextCanvasW &&
        canvas.height === nextCanvasH
      ) {
        return;
      }
      width = nextWidth;
      height = nextHeight;
      dpr = nextDpr;
      canvas.width = nextCanvasW;
      canvas.height = nextCanvasH;
    };
    resize();

    const pickPalette = () => {
      const pool = isDarkRef.current ? DARK_PALETTES : LIGHT_PALETTES;
      return pool[Math.floor(Math.random() * pool.length)];
    };

    const pickSpot = (biasRight = false) => {
      const isDesktop = width >= 1024;
      if (variant === 'hero') {
        let bx: number;
        if (biasRight) {
          bx = width * (0.54 + Math.random() * 0.38);
        } else if (isDesktop) {
          bx =
            Math.random() < 0.76
              ? width * (0.48 + Math.random() * 0.45)
              : width * (0.14 + Math.random() * 0.28);
        } else {
          bx = width * (0.12 + Math.random() * 0.76);
        }
        const by =
          bx > width * 0.46 && isDesktop
            ? height * (0.1 + Math.random() * 0.24)
            : height * (0.07 + Math.random() * 0.12);
        return { bx, by };
      }

      // Footer sky zone: spreads evenly left/center/right across the wordmark skyline
      const bx = width * (0.08 + Math.random() * 0.84);
      const by = height * (0.16 + Math.random() * 0.42);
      return { bx, by };
    };

    const explodeAt = (
      x: number,
      y: number,
      color: string,
      secondaryColor: string,
      style: BurstStyle,
      scale: number,
    ) => {
      const heroMode = variant === 'hero';
      flashes.push({
        x,
        y,
        age: 0,
        life: 0.42,
        radius: (heroMode ? 76 : 44) * scale,
        color,
      });

      const addSpark = (
        vx: number,
        vy: number,
        life: number,
        size: number,
        c: string,
        drag: number,
        gravity: number,
        twinkle: boolean,
        crackle = false,
      ) => {
        sparks.push({
          x,
          y,
          vx,
          vy,
          age: 0,
          life,
          size,
          color: c,
          drag,
          gravity,
          twinkle,
          crackle,
          phase: Math.random() * 6.28,
          history: [{ x, y }],
        });
      };

      if (style === 'ring') {
        const outerCount = heroMode ? 40 : 28;
        const outerSpeed = (heroMode ? 154 : 84) * scale;
        for (let i = 0; i < outerCount; i++) {
          const ang = (i / outerCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.05;
          const spd = outerSpeed * (0.95 + Math.random() * 0.1);
          addSpark(
            Math.cos(ang) * spd,
            Math.sin(ang) * spd,
            (heroMode ? 1.35 : 1.08) + Math.random() * 0.25,
            heroMode ? 2.1 : 1.65,
            i % 3 === 0 ? secondaryColor : color,
            2.15,
            heroMode ? 72 : 52,
            false,
          );
        }
        const innerCount = heroMode ? 20 : 14;
        for (let i = 0; i < innerCount; i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = outerSpeed * (0.36 + Math.random() * 0.22);
          addSpark(
            Math.cos(ang) * spd,
            Math.sin(ang) * spd,
            0.95 + Math.random() * 0.25,
            heroMode ? 1.65 : 1.3,
            secondaryColor,
            2.5,
            56,
            true,
          );
        }
        return;
      }

      if (style === 'willow') {
        const count = heroMode ? 44 : 30;
        const maxSpd = (heroMode ? 136 : 78) * scale;
        for (let i = 0; i < count; i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = maxSpd * (0.38 + Math.random() * 0.62);
          addSpark(
            Math.cos(ang) * spd,
            Math.sin(ang) * spd - 16,
            (heroMode ? 1.65 : 1.25) + Math.random() * 0.35,
            heroMode ? 1.9 : 1.45,
            i % 4 === 0 ? secondaryColor : color,
            1.75,
            heroMode ? 105 : 72,
            true,
            i % 5 === 0,
          );
        }
        return;
      }

      if (style === 'peony') {
        const count = heroMode ? 46 : 30;
        const baseSpd = (heroMode ? 142 : 82) * scale;
        for (let i = 0; i < count; i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = baseSpd * (0.28 + Math.random() * 0.72);
          addSpark(
            Math.cos(ang) * spd,
            Math.sin(ang) * spd,
            (heroMode ? 1.25 : 1.0) + Math.random() * 0.35,
            heroMode ? 2.15 : 1.6,
            i % 2 === 0 ? color : secondaryColor,
            2.35,
            heroMode ? 68 : 48,
            true,
            i % 6 === 0,
          );
        }
        return;
      }

      // Chrysanthemum dual-layer burst
      const count = heroMode ? 54 : 34;
      const baseSpd = (heroMode ? 158 : 88) * scale;
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.12;
        const shellLayer = i % 2 === 0 ? 1 : 0.6;
        const spd = baseSpd * shellLayer * (0.85 + Math.random() * 0.28);
        addSpark(
          Math.cos(ang) * spd,
          Math.sin(ang) * spd,
          (heroMode ? 1.38 : 1.05) + Math.random() * 0.3,
          heroMode ? (shellLayer > 0.8 ? 2.15 : 1.55) : 1.55,
          shellLayer > 0.8 ? color : secondaryColor,
          2.05,
          heroMode ? 78 : 56,
          Math.random() < 0.4,
        );
      }
    };

    const spawnRocket = (biasRight = false) => {
      const [color, secondaryColor] = pickPalette();
      const style = BURST_STYLES[Math.floor(Math.random() * BURST_STYLES.length)];
      const { bx, by } = pickSpot(biasRight);

      if (variant === 'hero') {
        const startY = Math.min(height * 0.54, by + 150 + Math.random() * 90);
        const riseDist = Math.max(70, startY - by);
        const travelTime = 0.42 + Math.random() * 0.24;
        rockets.push({
          x: bx + (Math.random() - 0.5) * 20,
          y: startY,
          vx: (Math.random() - 0.5) * 38,
          vy: -(riseDist / travelTime + 105 * travelTime * 0.5),
          targetY: by,
          color,
          secondaryColor,
          style,
          scale: 0.92 + Math.random() * 0.38,
          trail: [{ x: bx, y: startY }],
        });
      } else {
        const startY = height * 0.96;
        const riseDist = Math.max(28, startY - by);
        const travelTime = 0.34 + Math.random() * 0.18;
        rockets.push({
          x: bx,
          y: startY,
          vx: (Math.random() - 0.5) * 28,
          vy: -(riseDist / travelTime + 90 * travelTime * 0.5),
          targetY: by,
          color,
          secondaryColor,
          style,
          scale: 0.72 + Math.random() * 0.32,
          trail: [{ x: bx, y: startY }],
        });
      }
    };

    const seedOpeningBursts = () => {
      // Seed active burst + rising rocket immediately so sky is celebratory right away
      const [c1, s1] = pickPalette();
      const spot1 = pickSpot(true);
      explodeAt(spot1.bx, spot1.by, c1, s1, 'chrysanthemum', variant === 'hero' ? 1.05 : 0.85);
      spawnRocket(true);
      if (variant === 'hero') {
        window.setTimeout(() => spawnRocket(false), 240);
      } else {
        const [c2, s2] = pickPalette();
        const spot2 = pickSpot(false);
        explodeAt(spot2.bx, spot2.by, c2, s2, 'peony', 0.8);
      }
    };

    const handleVolley = () => {
      if (variant !== 'hero') return;
      spawnRocket(true);
      window.setTimeout(() => spawnRocket(true), 140);
      window.setTimeout(() => spawnRocket(false), 280);
    };

    if (variant === 'hero') {
      window.addEventListener('tc:firework-volley', handleVolley);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const wasVisible = inViewport;
        inViewport = entries[0]?.isIntersecting ?? true;
        if (!wasVisible && inViewport && sparks.length < 10 && rockets.length === 0) {
          spawnRocket(false);
          spawnRocket(true);
        }
      },
      { threshold: 0.02 },
    );
    observer.observe(canvas);

    seedOpeningBursts();

    const step = (ts: number) => {
      if (!lastTs) lastTs = ts;
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;

      if (!document.hidden && inViewport) {
        nextLaunchIn -= dt;
        if (nextLaunchIn <= 0) {
          spawnRocket(false);
          if (Math.random() < (variant === 'hero' ? 0.42 : 0.36)) {
            spawnRocket(true);
          }
          nextLaunchIn =
            variant === 'hero' ? 0.62 + Math.random() * 0.72 : 0.68 + Math.random() * 0.78;
        }

        const dark = isDarkRef.current;

        for (let i = rockets.length - 1; i >= 0; i--) {
          const r = rockets[i];
          r.vy += 105 * dt;
          r.x += r.vx * dt;
          r.y += r.vy * dt;
          r.trail.push({ x: r.x, y: r.y });
          if (r.trail.length > 10) r.trail.shift();

          if (r.y <= r.targetY || r.vy >= -12) {
            explodeAt(r.x, r.y, r.color, r.secondaryColor, r.style, r.scale);
            rockets.splice(i, 1);
          }
        }

        for (let i = flashes.length - 1; i >= 0; i--) {
          flashes[i].age += dt;
          if (flashes[i].age >= flashes[i].life) {
            flashes.splice(i, 1);
          }
        }

        for (let i = sparks.length - 1; i >= 0; i--) {
          const s = sparks[i];
          s.age += dt;
          if (s.age >= s.life) {
            sparks.splice(i, 1);
            continue;
          }
          const dragFactor = Math.exp(-s.drag * dt);
          s.vx *= dragFactor;
          s.vy = s.vy * dragFactor + s.gravity * dt;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.history.push({ x: s.x, y: s.y });
          if (s.history.length > 6) s.history.shift();
        }

        if (sparks.length > 560) {
          sparks.splice(0, sparks.length - 560);
        }

        ctx.save();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);

        // Soft sky glow around explosions
        for (let i = 0; i < flashes.length; i++) {
          const f = flashes[i];
          const k = 1 - f.age / f.life;
          const rad = f.radius * (0.45 + 0.55 * (1 - k));
          const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, rad);
          grad.addColorStop(0, f.color);
          grad.addColorStop(1, 'transparent');
          ctx.globalAlpha = (dark ? 0.28 : 0.14) * k;
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(f.x, f.y, rad, 0, Math.PI * 2);
          ctx.fill();
        }

        // Ascending firecracker rockets
        ctx.lineCap = 'round';
        for (let i = 0; i < rockets.length; i++) {
          const r = rockets[i];
          if (r.trail.length > 1) {
            for (let j = 1; j < r.trail.length; j++) {
              ctx.globalAlpha = (j / r.trail.length) * (dark ? 0.8 : 0.68);
              ctx.strokeStyle = r.color;
              ctx.lineWidth = 1.6;
              ctx.beginPath();
              ctx.moveTo(r.trail[j - 1].x, r.trail[j - 1].y);
              ctx.lineTo(r.trail[j].x, r.trail[j].y);
              ctx.stroke();
            }
          }
          ctx.globalAlpha = dark ? 0.98 : 0.92;
          ctx.fillStyle = dark ? '#ffffff' : r.color;
          ctx.beginPath();
          ctx.arc(r.x, r.y, 1.85, 0, Math.PI * 2);
          ctx.fill();
        }

        // Multi-segment trailing sparkler comets
        for (let i = 0; i < sparks.length; i++) {
          const s = sparks[i];
          const t = s.age / s.life;
          let alpha = Math.pow(1 - t, 1.2) * (dark ? 0.95 : 0.88);
          if (s.twinkle && t > 0.35) {
            alpha *= 0.4 + 0.6 * Math.abs(Math.sin(s.age * 26 + s.phase));
          }
          if (alpha <= 0.03) continue;

          if (s.history.length > 1) {
            ctx.strokeStyle = s.color;
            for (let j = 1; j < s.history.length; j++) {
              ctx.globalAlpha = alpha * (j / s.history.length) * 0.85;
              ctx.lineWidth = s.size * (0.45 + 0.55 * (j / s.history.length)) * (1 - t * 0.35);
              ctx.beginPath();
              ctx.moveTo(s.history[j - 1].x, s.history[j - 1].y);
              ctx.lineTo(s.history[j].x, s.history[j].y);
              ctx.stroke();
            }
          }

          ctx.globalAlpha = alpha;
          ctx.fillStyle = dark ? '#fffbeb' : s.color;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size * 0.66 * (1 - t * 0.35), 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    window.addEventListener('resize', resize, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      if (variant === 'hero') {
        window.removeEventListener('tc:firework-volley', handleVolley);
      }
      observer.disconnect();
    };
  }, [variant]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`.trim()}
    />
  );
};
