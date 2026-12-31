'use client';

import React, { useEffect, useRef } from 'react';

const hash1D = (i: number): number => {
  let n = Math.imul(i ^ 0x9e3779b9, 0x85ebca6b);
  n = Math.imul(n ^ (n >>> 13), 0xc2b2ae35);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
};

const smoothNoise = (x: number): number => {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return hash1D(i) * (1 - u) + hash1D(i + 1) * u;
};

const sampleDriftOffset = (xPx: number, width: number, seed: number): number => {
  const t = xPx / Math.max(1, width);
  // Subtle natural piling around center wordmark area [0.15..0.85]
  const centerBias = Math.exp(-Math.pow((t - 0.5) / 0.34, 2)) * 0.28;
  const o1 = smoothNoise(xPx / 260 + seed);
  const o2 = smoothNoise(xPx / 105 + seed * 3.1);
  const o3 = smoothNoise(xPx / 42 + seed * 7.4);
  const o4 = smoothNoise(xPx / 17 + seed * 11.7);
  const raw = o1 * 0.46 + o2 * 0.3 + o3 * 0.16 + o4 * 0.08 + centerBias;
  return Math.max(0, Math.min(1.25, raw));
};

/**
 * Crisp 2x-DPI opaque foreground snowbank anchored across the footer floor so
 * the "Tecnoglance" wordmark physically stands buried in real wind-sculpted ground snow.
 */
export const FooterWordmarkSnowFront: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const draw = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const w = Math.max(1, parent.clientWidth);
      const h = Math.max(1, parent.clientHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const isDark = document.documentElement.classList.contains('dark');
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Calibrated snowbank depth (~24–33px on desktop) so the lower tip of "g" dips into the snow while keeping "g" clearly readable
      const baseDepth = Math.max(16, h * 0.192);
      const crestY = (px: number): number => {
        const n = sampleDriftOffset(px, w, 3.7);
        return h - (baseDepth * 0.78 + n * (baseDepth * 0.34));
      };
      const subRidgeY = (px: number): number => {
        const n = sampleDriftOffset(px + 95, w, 9.2);
        return h - (baseDepth * 0.45 + n * (baseDepth * 0.28));
      };

      const step = 3;

      // 1) Main solid opaque snowbank covering submerged letter stems cleanly
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w + step; x += step) {
        const cx = Math.min(w, x);
        ctx.lineTo(cx, crestY(cx));
      }
      ctx.lineTo(w, h);
      ctx.closePath();

      const mainGrad = ctx.createLinearGradient(0, h - baseDepth * 1.25, 0, h);
      if (isDark) {
        mainGrad.addColorStop(0, '#ffffff');
        mainGrad.addColorStop(0.28, '#f1f5f9');
        mainGrad.addColorStop(0.75, '#e2e8f0');
        mainGrad.addColorStop(1, '#cbd5e1');
      } else {
        // Real crisp white sunlit top slope transitioning into cool snow-shadowed hollows
        mainGrad.addColorStop(0, '#ffffff');
        mainGrad.addColorStop(0.24, '#f8fafc');
        mainGrad.addColorStop(0.72, '#e8eff7');
        mainGrad.addColorStop(1, '#dbe5f0');
      }
      ctx.fillStyle = mainGrad;
      ctx.fill();

      // 2) Crisp sunlit snow-crest rim separating main snow ridge from background cleanly
      ctx.beginPath();
      for (let x = 0; x <= w + step; x += step) {
        const cx = Math.min(w, x);
        const cy = crestY(cx);
        if (x === 0) ctx.moveTo(cx, cy);
        else ctx.lineTo(cx, cy);
      }
      ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.92)' : 'rgba(186, 204, 224, 0.82)';
      ctx.lineWidth = isDark ? 1.1 : 1.05;
      ctx.stroke();

      // 3) Secondary sculpted foreground snow-drift shadow dune for crisp 3D volume
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w + step; x += step) {
        const cx = Math.min(w, x);
        ctx.lineTo(cx, subRidgeY(cx));
      }
      ctx.lineTo(w, h);
      ctx.closePath();

      const subGrad = ctx.createLinearGradient(0, h - baseDepth * 0.85, 0, h);
      if (isDark) {
        subGrad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
        subGrad.addColorStop(0.45, 'rgba(226, 232, 240, 0.88)');
        subGrad.addColorStop(1, 'rgba(203, 213, 225, 0.96)');
      } else {
        subGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
        subGrad.addColorStop(0.35, 'rgba(241, 246, 252, 0.96)');
        subGrad.addColorStop(1, 'rgba(218, 229, 242, 0.98)');
      }
      ctx.fillStyle = subGrad;
      ctx.fill();

      // Subtle shaded wind-edge along secondary drift crest
      ctx.beginPath();
      for (let x = 0; x <= w + step; x += step) {
        const cx = Math.min(w, x);
        const sy = subRidgeY(cx);
        if (x === 0) ctx.moveTo(cx, sy);
        else ctx.lineTo(cx, sy);
      }
      ctx.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.42)' : 'rgba(180, 198, 219, 0.55)';
      ctx.lineWidth = 0.85;
      ctx.stroke();

      // 4) Fine powdery snow crystal flecks across the snowbank surface
      const grainCount = Math.min(180, Math.round(w * 0.11));
      for (let i = 0; i < grainCount; i++) {
        const gx = hash1D(i * 13 + 7) * w;
        const gyMin = crestY(gx) + 2;
        if (gyMin >= h - 2) continue;
        const gy = gyMin + hash1D(i * 29 + 19) * (h - gyMin - 1);
        const gr = 0.55 + hash1D(i * 41 + 3) * 1.15;
        const isHighlight = hash1D(i * 53 + 11) > 0.35;
        ctx.fillStyle = isHighlight
          ? isDark
            ? 'rgba(255, 255, 255, 0.78)'
            : 'rgba(255, 255, 255, 0.9)'
          : isDark
            ? 'rgba(148, 163, 184, 0.38)'
            : 'rgba(162, 184, 209, 0.48)';
        ctx.beginPath();
        ctx.arc(gx, gy, gr, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    draw();

    const ro = new ResizeObserver(draw);
    if (canvas.parentElement) ro.observe(canvas.parentElement);
    const mo = new MutationObserver(draw);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('resize', draw, { passive: true });

    return () => {
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener('resize', draw);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 h-full w-full"
    />
  );
};
