/**
 * 3D Elevation-Aware Weather Simulation Engine synced 1:1 to Topography's WebGL2 terrain.
 * Supports: clear (day/night), cloudy, fog, drizzle, rain (medium), heavy_rain, storm, and
 * snow with progressive elevation-based snow accumulation on terrain peaks.
 * Pure Canvas 2D — zero React re-renders, zero extra RAF loops.
 */

import type { WeatherCondition } from '../services/weatherService';

export interface WeatherFrame {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  ratio: number;
  dt: number; // clamped delta seconds
  time: number;
  reveal: number;
  lightMode: boolean;
  condition: WeatherCondition;
  isDay: boolean;
  windKmh: number;
  travelX: number;
  travelZ: number;
  frequency: number;
  morphX: number;
  morphZ: number;
  terrainHeight: number;
  eye: number[];
  forward: number[];
  near: number[];
  fadeStart: number;
  fadeEnd: number;
  matrix: Float32Array;
  relief: (tx: number, tz: number, frequency: number, morphX: number, morphZ: number) => number;
  lattice: (x: number, y: number) => number;
  smoother: (x: number) => number;
}

type RainTier = 'drizzle' | 'rain' | 'heavy_rain' | 'storm';

interface RainProfile {
  count: number;
  speed: number;
  length: number;
  lineWidth: number;
  angleDeg: number;
  gust: number;
  sway: number;
  alphaBase: number;
  alphaDepth: number;
  alphaCap: number;
  lightAlphaScale: number;
  mistAlpha: number;
  maxSplashes: number;
  splashScale: number;
  splashAlpha: number;
  splashCrown: boolean;
  splashChance: number;
}

const isRainTier = (c: WeatherCondition): c is RainTier =>
  c === 'drizzle' || c === 'rain' || c === 'heavy_rain' || c === 'storm';

// Distinct precipitation profiles scaled accurately to real weather intensity
const RAIN_PROFILES: Record<RainTier, RainProfile> = {
  // Light/moderate drizzle — soft, fine falling mist droplets with gentle breeze & tiny ripples
  drizzle: {
    count: 105,
    speed: 2.35,
    length: 0.085,
    lineWidth: 0.72,
    angleDeg: 2,
    gust: 0.08,
    sway: 0.075,
    alphaBase: 0.16,
    alphaDepth: 0.14,
    alphaCap: 0.34,
    lightAlphaScale: 0.62,
    mistAlpha: 0.07,
    maxSplashes: 28,
    splashScale: 0.52,
    splashAlpha: 0.28,
    splashCrown: false,
    splashChance: 0.45,
  },
  // Medium rain — calm steady diagonal streaks with crisp ripples
  rain: {
    count: 175,
    speed: 4.8,
    length: 0.32,
    lineWidth: 0.92,
    angleDeg: 4.5,
    gust: 0.22,
    sway: 0,
    alphaBase: 0.24,
    alphaDepth: 0.20,
    alphaCap: 0.56,
    lightAlphaScale: 0.70,
    mistAlpha: 0.14,
    maxSplashes: 58,
    splashScale: 0.78,
    splashAlpha: 0.48,
    splashCrown: true,
    splashChance: 0.85,
  },
  // Heavy rain — dense, fast wind-driven downpour with active splashes and haze
  heavy_rain: {
    count: 270,
    speed: 6.9,
    length: 0.56,
    lineWidth: 1.18,
    angleDeg: 8.5,
    gust: 0.45,
    sway: 0,
    alphaBase: 0.34,
    alphaDepth: 0.24,
    alphaCap: 0.74,
    lightAlphaScale: 0.76,
    mistAlpha: 0.22,
    maxSplashes: 90,
    splashScale: 1.0,
    splashAlpha: 0.60,
    splashCrown: true,
    splashChance: 1.0,
  },
  // Thunderstorm — fierce slanted sheets, strong gusts, dense splashes & lightning glow
  storm: {
    count: 320,
    speed: 8.1,
    length: 0.64,
    lineWidth: 1.28,
    angleDeg: 12,
    gust: 0.70,
    sway: 0,
    alphaBase: 0.38,
    alphaDepth: 0.26,
    alphaCap: 0.80,
    lightAlphaScale: 0.80,
    mistAlpha: 0.26,
    maxSplashes: 110,
    splashScale: 1.12,
    splashAlpha: 0.68,
    splashCrown: true,
    splashChance: 1.0,
  },
};

interface Drop3D {
  rx: number; // camera-relative x
  rz: number; // camera-relative z
  y: number;  // world y
  speed: number;
  len: number;
  depthFactor: number;
  phase: number;
  driftX: number;
}

interface Splash3D {
  wx: number; // fixed world x (drifts naturally with terrain!)
  wz: number; // fixed world z
  age: number;
  maxAge: number;
  scale: number;
  isSnow: boolean;
}

interface AmbientMote {
  nx: number;
  ny: number;
  size: number;
  speed: number;
  phase: number;
  alpha: number;
}

const projectPoint = (
  x: number,
  y: number,
  z: number,
  m: Float32Array,
  w: number,
  h: number
): { sx: number; sy: number; cw: number } | null => {
  const cx = m[0] * x + m[4] * y + m[8] * z + m[12];
  const cy = m[1] * x + m[5] * y + m[9] * z + m[13];
  const cw = m[3] * x + m[7] * y + m[11] * z + m[15];
  if (cw <= 0.2) return null;
  return {
    sx: ((cx / cw) * 0.5 + 0.5) * w,
    sy: (0.5 - (cy / cw) * 0.5) * h,
    cw,
  };
};

// Terrain sampling bounds matched to Topography's visible foreground/midground
const WORLD_HALF_X = 6.2;
const WORLD_MIN_Z = -6.0;
const WORLD_MAX_Z = 5.5;
const SPAWN_CEILING = 4.6;

const makePuffSprite = (stops: [number, string][], size = 64): HTMLCanvasElement | null => {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  if (!g) return null;
  const r = size / 2;
  const grad = g.createRadialGradient(r, r, 0, r, r, r);
  for (const [offset, color] of stops) {
    grad.addColorStop(offset, color);
  }
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
};

/**
 * Generates crisp 6-point crystalline snowflake sprites (3 distinct variants),
 * pre-rendered ONCE onto tiny offscreen canvases for zero per-frame allocations.
 */
const makeSnowflakeSprite = (variant: 0 | 1 | 2, strokeRgb: string, size = 48): HTMLCanvasElement | null => {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  if (!g) return null;

  const cx = size / 2;
  const cy = size / 2;
  const arm = size * 0.36;

  g.save();
  g.translate(cx, cy);
  g.strokeStyle = `rgba(${strokeRgb}, 0.96)`;
  g.fillStyle = `rgba(${strokeRgb}, 0.95)`;
  g.lineCap = 'round';
  g.lineWidth = variant === 1 ? 1.7 : 1.9;

  for (let i = 0; i < 6; i++) {
    g.save();
    g.rotate((i * Math.PI) / 3);

    // Primary arm
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0, -arm);
    g.stroke();

    if (variant === 0) {
      // Classic dendrite star with 2 pairs of V-branches
      const b1 = arm * 0.45;
      const b2 = arm * 0.72;
      g.beginPath();
      g.moveTo(-arm * 0.24, -b1 - arm * 0.16);
      g.lineTo(0, -b1);
      g.lineTo(arm * 0.24, -b1 - arm * 0.16);
      g.moveTo(-arm * 0.16, -b2 - arm * 0.12);
      g.lineTo(0, -b2);
      g.lineTo(arm * 0.16, -b2 - arm * 0.12);
      g.stroke();
    } else if (variant === 1) {
      // Slender crystal needle with tip chevron + tiny midpoint diamond
      const tip = arm * 0.74;
      g.beginPath();
      g.moveTo(-arm * 0.2, -tip - arm * 0.12);
      g.lineTo(0, -tip);
      g.lineTo(arm * 0.2, -tip - arm * 0.12);
      g.stroke();
    } else {
      // Delicate geometric snowflake with inner hexagon ring + outer barbs
      const mid = arm * 0.42;
      const tip = arm * 0.78;
      g.beginPath();
      g.moveTo(0, -mid);
      g.lineTo(mid * Math.sin(Math.PI / 3), -mid * Math.cos(Math.PI / 3));
      g.moveTo(-arm * 0.18, -tip - arm * 0.1);
      g.lineTo(0, -tip);
      g.lineTo(arm * 0.18, -tip - arm * 0.1);
      g.stroke();
    }

    g.restore();
  }

  // Tiny crisp center core
  g.beginPath();
  g.arc(0, 0, 1.8, 0, Math.PI * 2);
  g.fill();
  g.restore();
  return c;
};

export class WeatherTerrainEngine {
  private drops: Drop3D[] = [];
  private splashes: Splash3D[] = [];
  private motes: AmbientMote[] = [];
  private activeCondition: WeatherCondition | null = null;
  private nextLightningAt = 6.5;
  private lightningFlash = 0;
  private seeded = false;
  // Pre-rendered radial puff sprites (zero per-frame GPU gradient allocation!)
  private sprites: {
    sunCap: HTMLCanvasElement | null;
    moonCap: HTMLCanvasElement | null;
    cloudLight: HTMLCanvasElement | null;
    cloudLightShade: HTMLCanvasElement | null;
    cloudLightCrown: HTMLCanvasElement | null;
    cloudDark: HTMLCanvasElement | null;
    cloudDarkCrown: HTMLCanvasElement | null;
    flakesLight: (HTMLCanvasElement | null)[];
    flakesDark: (HTMLCanvasElement | null)[];
  } | null = null;

  private ensureSprites() {
    if (this.sprites) return this.sprites;
    this.sprites = {
      sunCap: makePuffSprite([
        [0, 'rgba(255, 212, 146, 1)'],
        [1, 'rgba(255, 212, 146, 0)'],
      ]),
      moonCap: makePuffSprite([
        [0, 'rgba(186, 224, 255, 1)'],
        [1, 'rgba(186, 224, 255, 0)'],
      ]),
      cloudLight: makePuffSprite([
        [0, 'rgba(142, 178, 210, 1)'],
        [0.48, 'rgba(158, 192, 220, 0.50)'],
        [0.78, 'rgba(178, 206, 230, 0.14)'],
        [1, 'rgba(178, 206, 230, 0)'],
      ]),
      cloudLightShade: makePuffSprite([
        [0, 'rgba(108, 144, 176, 1)'],
        [0.46, 'rgba(128, 162, 192, 0.44)'],
        [1, 'rgba(152, 184, 212, 0)'],
      ]),
      cloudLightCrown: makePuffSprite([
        [0, 'rgba(255, 255, 255, 1)'],
        [0.52, 'rgba(244, 249, 255, 0.55)'],
        [1, 'rgba(244, 249, 255, 0)'],
      ]),
      cloudDark: makePuffSprite([
        [0, 'rgba(168, 194, 214, 1)'],
        [0.55, 'rgba(168, 194, 214, 0.36)'],
        [1, 'rgba(168, 194, 214, 0)'],
      ]),
      cloudDarkCrown: makePuffSprite([
        [0, 'rgba(222, 238, 252, 1)'],
        [0.5, 'rgba(196, 218, 238, 0.42)'],
        [1, 'rgba(196, 218, 238, 0)'],
      ]),
      flakesLight: [
        makeSnowflakeSprite(0, '88, 128, 162'),
        makeSnowflakeSprite(1, '96, 138, 172'),
        makeSnowflakeSprite(2, '82, 122, 156'),
      ],
      flakesDark: [
        makeSnowflakeSprite(0, '232, 244, 255'),
        makeSnowflakeSprite(1, '214, 236, 255'),
        makeSnowflakeSprite(2, '240, 248, 255'),
      ],
    };
    return this.sprites;
  }

  private ensureMotes() {
    if (this.seeded) return;
    this.seeded = true;
    for (let i = 0; i < 42; i++) {
      this.motes.push({
        nx: Math.random(),
        ny: Math.random() * 0.72,
        size: 0.7 + Math.random() * 1.5,
        speed: 0.008 + Math.random() * 0.016,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.25 + Math.random() * 0.55,
      });
    }
  }

  private resetParticles(condition: WeatherCondition) {
    this.drops = [];
    this.splashes = [];
    this.activeCondition = condition;

    if (isRainTier(condition)) {
      const count = RAIN_PROFILES[condition].count;
      for (let i = 0; i < count; i++) {
        this.drops.push(this.spawnDrop(condition, true));
      }
    } else if (condition === 'snow') {
      const count = 135;
      for (let i = 0; i < count; i++) {
        this.drops.push(this.spawnDrop(condition, true));
      }
    }
  }

  private spawnDrop(condition: WeatherCondition, randomHeight: boolean): Drop3D {
    const depthFactor = 0.2 + Math.random() * 0.8;
    const isSnow = condition === 'snow';
    const profile = isRainTier(condition) ? RAIN_PROFILES[condition] : null;
    const baseSpeed = isSnow
      ? 0.42 + Math.random() * 0.35
      : (profile ? profile.speed : 4.8) * (0.76 + depthFactor * 0.52);

    return {
      rx: (Math.random() - 0.5) * WORLD_HALF_X * 2.1,
      rz: WORLD_MIN_Z + Math.random() * (WORLD_MAX_Z - WORLD_MIN_Z),
      y: randomHeight ? Math.random() * SPAWN_CEILING : SPAWN_CEILING * (0.85 + Math.random() * 0.25),
      speed: baseSpeed,
      len: isSnow
        ? 1.5 + depthFactor * 2.4
        : (profile ? profile.length : 0.32) * (0.58 + depthFactor * 0.88),
      depthFactor,
      phase: Math.random() * Math.PI * 2,
      driftX: (Math.random() - 0.5) * 0.22,
    };
  }

  private groundAt(f: WeatherFrame, rx: number, rz: number): { wy: number; raw: number; depth: number } {
    const depth =
      (rx - f.eye[0]) * f.forward[0] -
      f.eye[1] * f.forward[1] +
      (rz - f.eye[2]) * f.forward[2];
    const settleT = f.smoother((depth - f.near[0]) / Math.max(f.near[1] - f.near[0], 1e-3));
    const settleScale = f.near[2] + (1 - f.near[2]) * settleT;
    const raw = f.relief(f.travelX + rx, f.travelZ + rz, f.frequency, f.morphX, f.morphZ);
    return { wy: raw * f.terrainHeight * settleScale, raw, depth };
  }

  public render(f: WeatherFrame) {
    this.ensureMotes();
    if (this.activeCondition !== f.condition) {
      this.resetParticles(f.condition);
    }

    const { ctx, width, height, ratio, reveal, dt, time, lightMode, condition } = f;
    if (reveal <= 0.01 || width < 100 || height < 100) return;

    const safeDt = Math.min(0.05, Math.max(0.001, dt));
    ctx.save();
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    if (condition === 'clear') {
      this.renderClear(f);
    } else if (condition === 'cloudy') {
      this.renderMistLayers(f, 0.55);
    } else if (condition === 'fog') {
      this.renderMistLayers(f, 1.0);
    } else if (isRainTier(condition)) {
      this.renderRain(f, safeDt, condition);
    } else if (condition === 'snow') {
      this.renderSnowFlakes(f, safeDt);
    }

    // Subtle lightning sky glow for thunderstorm
    if (condition === 'storm') {
      if (time >= this.nextLightningAt) {
        this.lightningFlash = 0.24 + Math.random() * 0.16;
        this.nextLightningAt = time + 5.5 + Math.random() * 7.5;
      }
      if (this.lightningFlash > 0.004) {
        const flashGrad = ctx.createLinearGradient(0, 0, 0, height * 0.65);
        flashGrad.addColorStop(0, `rgba(215, 232, 255, ${this.lightningFlash * reveal})`);
        flashGrad.addColorStop(1, 'rgba(215, 232, 255, 0)');
        ctx.fillStyle = flashGrad;
        ctx.fillRect(0, 0, width, height);
        this.lightningFlash *= Math.exp(-safeDt * 9);
      }
    }

    // Scale lower horizon atmospheric mist to match precipitation intensity
    if (isRainTier(condition)) {
      const mist = RAIN_PROFILES[condition].mistAlpha;
      if (lightMode) {
        const mGrad = ctx.createLinearGradient(0, height * 0.45, 0, height);
        mGrad.addColorStop(0, 'rgba(226, 236, 244, 0)');
        mGrad.addColorStop(1, `rgba(214, 228, 238, ${mist * reveal})`);
        ctx.fillStyle = mGrad;
        ctx.fillRect(0, height * 0.45, width, height * 0.55);
      } else {
        const mGrad = ctx.createLinearGradient(0, height * 0.42, 0, height);
        mGrad.addColorStop(0, 'rgba(30, 48, 62, 0)');
        mGrad.addColorStop(1, `rgba(42, 68, 88, ${(mist * 1.15) * reveal})`);
        ctx.fillStyle = mGrad;
        ctx.fillRect(0, height * 0.42, width, height * 0.58);
      }
    }

    ctx.restore();
  }

  private renderClear(f: WeatherFrame) {
    const { ctx, width, height, time, reveal, lightMode, isDay } = f;

    if (isDay) {
      // Soft atmospheric solar glow (zero hard-edged polygons or stripes)
      const sway = Math.sin(time * 0.14) * 36;
      const sunX = width * 0.18 + sway;
      const sunY = -height * 0.14;
      const maxR = Math.max(width, height) * 0.78;

      const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, maxR);
      if (lightMode) {
        glow.addColorStop(0, `rgba(255, 214, 152, ${0.30 * reveal})`);
        glow.addColorStop(0.28, `rgba(250, 200, 128, ${0.14 * reveal})`);
        glow.addColorStop(0.58, `rgba(248, 214, 168, ${0.04 * reveal})`);
        glow.addColorStop(1, 'rgba(248, 214, 168, 0)');
      } else {
        glow.addColorStop(0, `rgba(253, 192, 118, ${0.19 * reveal})`);
        glow.addColorStop(0.28, `rgba(215, 139, 81, ${0.08 * reveal})`);
        glow.addColorStop(0.62, `rgba(215, 139, 81, ${0.02 * reveal})`);
        glow.addColorStop(1, 'rgba(215, 139, 81, 0)');
      }
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // True 3D Sunlit Ridge Highlights — warm glow hugs elevated contour crests only
      this.renderTerrainLightCaps(f, true);

      // Gentle drifting sunlit dust motes
      for (const m of this.motes) {
        const x = ((m.nx + time * m.speed * 0.35) % 1) * width;
        const y = m.ny * height + Math.sin(time * 0.65 + m.phase) * 16;
        const twinkle = 0.5 + 0.5 * Math.sin(time * 1.3 + m.phase);
        ctx.fillStyle = lightMode
          ? `rgba(215, 139, 81, ${m.alpha * twinkle * 0.34 * reveal})`
          : `rgba(253, 218, 168, ${m.alpha * twinkle * 0.38 * reveal})`;
        ctx.beginPath();
        ctx.arc(x, y, m.size, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Clear night: soft moonlight veil + crisp high-altitude twinkling stars + silver peak rim
      const moon = ctx.createRadialGradient(
        width * 0.80,
        height * 0.12,
        6,
        width * 0.80,
        height * 0.12,
        width * 0.5
      );
      moon.addColorStop(0, `rgba(186, 220, 250, ${0.14 * reveal})`);
      moon.addColorStop(0.5, `rgba(148, 196, 236, ${0.04 * reveal})`);
      moon.addColorStop(1, 'rgba(186, 220, 250, 0)');
      ctx.fillStyle = moon;
      ctx.fillRect(0, 0, width, height);

      this.renderTerrainLightCaps(f, false);

      for (const m of this.motes) {
        const twinkle = 0.25 + 0.75 * Math.sin(time * 1.5 + m.phase);
        ctx.fillStyle = lightMode
          ? `rgba(52, 99, 125, ${m.alpha * twinkle * 0.22 * reveal})`
          : `rgba(220, 238, 255, ${m.alpha * twinkle * 0.65 * reveal})`;
        ctx.beginPath();
        ctx.arc(m.nx * width, m.ny * height * 0.72, m.size * 0.78, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  /**
   * Soft directional sunlight/moonlight bathing only elevated 3D terrain peaks
   * using pre-rendered sprites (zero per-frame gradient allocations).
   */
  private renderTerrainLightCaps(f: WeatherFrame, isSun: boolean) {
    const { ctx, width, height, reveal, lightMode } = f;
    const sprites = this.ensureSprites();
    const sprite = isSun ? sprites.sunCap : sprites.moonCap;
    if (!sprite) return;

    const cell = 1.05;
    const kMin = Math.floor((f.travelX - WORLD_HALF_X * 0.92) / cell);
    const kMax = Math.ceil((f.travelX + WORLD_HALF_X * 0.92) / cell);
    const mMin = Math.floor((f.travelZ + WORLD_MIN_Z * 0.85) / cell);
    const mMax = Math.ceil((f.travelZ + WORLD_MAX_Z * 0.95) / cell);
    let drawn = 0;

    ctx.save();
    for (let iz = mMin; iz <= mMax && drawn < 36; iz++) {
      for (let ix = kMin; ix <= kMax && drawn < 36; ix++) {
        const wx = ix * cell;
        const wz = iz * cell;
        const rx = wx - f.travelX;
        const rz = wz - f.travelZ;
        const g = this.groundAt(f, rx, rz);
        if (g.raw < 0.42 || g.depth <= 0.8 || g.depth >= f.fadeEnd * 1.05) continue;

        const fogAlpha =
          1 - f.smoother((g.depth - f.fadeStart) / Math.max(f.fadeEnd - f.fadeStart, 0.5));
        if (fogAlpha <= 0.05) continue;

        const p = projectPoint(rx, g.wy, rz, f.matrix, width, height);
        if (!p || p.sx < -40 || p.sx > width + 40 || p.sy < height * 0.3 || p.sy > height + 30) continue;

        const elev = Math.min(1, (g.raw - 0.42) / 0.48);
        const rX = (28 + elev * 38) * Math.min(1.5, 9 / Math.max(p.cw, 2.5));
        const rY = rX * 0.42;
        const a = elev * (lightMode ? 0.16 : 0.13) * fogAlpha * reveal;

        ctx.globalAlpha = a;
        ctx.drawImage(sprite, p.sx - rX, p.sy - rY, rX * 2, rY * 2);
        drawn++;
      }
    }
    ctx.restore();
  }

  /**
   * Unclipped organic cloud puffs (Cloudy) & true 3D elevation-aware valley mist (Fog)
   * using pre-rendered sprites (zero per-frame gradient allocations or clipping bands).
   */
  private renderMistLayers(f: WeatherFrame, strength: number) {
    const { ctx, width, height, time, reveal, lightMode } = f;
    const isFog = strength > 0.75;
    const sprites = this.ensureSprites();
    const sprite = lightMode ? sprites.cloudLight : sprites.cloudDark;
    if (!sprite) return;

    ctx.save();

    // 1) Parallax layered volumetric cloud puffs (far haze -> mid cumulus -> near sculpted puff)
    const shadeSprite = lightMode ? sprites.cloudLightShade : sprite;
    const crownSprite = lightMode ? sprites.cloudLightCrown : sprites.cloudDarkCrown;
    const clouds = isFog
      ? [
          { offset: 0.08, y: 0.16, w: 0.28, depth: 0.2 },
          { offset: 0.52, y: 0.22, w: 0.32, depth: 0.55 },
          { offset: 0.88, y: 0.14, w: 0.26, depth: 0.85 },
        ]
      : [
          { offset: 0.05, y: 0.09, w: 0.25, depth: 0.15 },
          { offset: 0.42, y: 0.18, w: 0.29, depth: 0.25 },
          { offset: 0.78, y: 0.10, w: 0.22, depth: 0.55 },
          { offset: 0.24, y: 0.22, w: 0.24, depth: 0.65 },
          { offset: 0.62, y: 0.13, w: 0.27, depth: 1.0 },
          { offset: 0.96, y: 0.20, w: 0.20, depth: 0.9 },
        ];

    // Asymmetric 4-lobe cumulus profile (gives natural organic silhouette)
    const lobes = [
      { ox: -0.44, oy: 0.14, sx: 0.52, sy: 0.62, w: 0.72 },
      { ox: -0.10, oy: -0.22, sx: 0.68, sy: 0.92, w: 1.0 },
      { ox: 0.22, oy: -0.06, sx: 0.56, sy: 0.76, w: 0.88 },
      { ox: 0.50, oy: 0.18, sx: 0.46, sy: 0.56, w: 0.62 },
    ];

    for (let i = 0; i < clouds.length; i++) {
      const c = clouds[i];
      // Parallax drift speed scaled by depth plane
      const speed = 0.0045 + c.depth * 0.011;
      const cx = (((c.offset + time * speed) % 1.52) - 0.26) * width;
      const cy = height * c.y + Math.sin(time * (0.16 + c.depth * 0.1) + i * 2.1) * (2 + c.depth * 5);
      const rx = width * c.w * (0.88 + c.depth * 0.26);
      const ry = rx * (0.24 + c.depth * 0.05);
      const baseAlpha =
        (lightMode ? (isFog ? 0.11 : 0.14) : isFog ? 0.055 : 0.08) *
        (0.65 + c.depth * 0.6) *
        reveal;

      // a) Subtle shaded underside along lower belly for 3D mass (light & near clouds only)
      if (shadeSprite && c.depth > 0.35) {
        ctx.globalAlpha = baseAlpha * (lightMode ? 0.62 : 0.28) * (0.55 + c.depth * 0.45);
        ctx.drawImage(
          shadeSprite,
          cx - rx * 0.68 + rx * 0.04,
          cy + ry * 0.04,
          rx * 1.44,
          ry * 0.78
        );
      }

      // b) Main soft sculpted cloud body lobes
      for (let l = 0; l < lobes.length; l++) {
        const lb = lobes[l];
        const lx = cx + lb.ox * rx;
        const ly = cy + lb.oy * ry;
        const lrx = rx * lb.sx;
        const lry = ry * lb.sy;

        ctx.globalAlpha = baseAlpha * lb.w;
        ctx.drawImage(sprite, lx - lrx, ly - lry, lrx * 2, lry * 2);
      }

      // c) Sunlit upper-left crown highlights to separate puffs and lift sky brightness
      if (crownSprite) {
        const crownBoost = lightMode ? 0.92 : 0.58;
        for (let l = 0; l < 3; l++) {
          const lb = lobes[l];
          const lx = cx + (lb.ox - 0.06) * rx;
          const ly = cy + (lb.oy - 0.28) * ry;
          const lrx = rx * lb.sx * 0.82;
          const lry = ry * lb.sy * 0.62;

          ctx.globalAlpha = baseAlpha * lb.w * crownBoost * (0.5 + c.depth * 0.5);
          ctx.drawImage(crownSprite, lx - lrx, ly - lry, lrx * 2, lry * 2);
        }
      }
    }

    // 2) True 3D Valley Fog — mist settles strictly into LOW terrain hollows, leaving tall peaks clear
    const cell = 1.05;
    const kMin = Math.floor((f.travelX - WORLD_HALF_X * 0.95) / cell);
    const kMax = Math.ceil((f.travelX + WORLD_HALF_X * 0.95) / cell);
    const mMin = Math.floor((f.travelZ + WORLD_MIN_Z * 0.85) / cell);
    const mMax = Math.ceil((f.travelZ + WORLD_MAX_Z * 0.95) / cell);
    const valleyCeiling = isFog ? 0.44 : 0.24;
    let drawn = 0;

    for (let iz = mMin; iz <= mMax && drawn < 48; iz++) {
      for (let ix = kMin; ix <= kMax && drawn < 48; ix++) {
        const seed = f.lattice(ix * 3 + 5, iz * 3 + 11);
        const wx = (ix + ((seed & 255) / 255 - 0.5) * 0.5) * cell;
        const wz = (iz + (((seed >>> 8) & 255) / 255 - 0.5) * 0.5) * cell;
        const rx = wx - f.travelX;
        const rz = wz - f.travelZ;
        const g = this.groundAt(f, rx, rz);
        if (g.raw >= valleyCeiling || g.depth <= 0.8 || g.depth >= f.fadeEnd * 1.1) continue;

        const fogAlpha =
          1 - f.smoother((g.depth - f.fadeStart) / Math.max(f.fadeEnd - f.fadeStart, 0.5));
        if (fogAlpha <= 0.05) continue;

        const p = projectPoint(rx, g.wy + 0.03, rz, f.matrix, width, height);
        if (!p || p.sx < -60 || p.sx > width + 60 || p.sy < height * 0.34 || p.sy > height + 40) continue;

        const hollowDepth = Math.min(1, (valleyCeiling - g.raw) / valleyCeiling);
        const rX = (isFog ? 56 : 38) * (0.75 + hollowDepth * 0.65) * Math.min(1.5, 9 / Math.max(p.cw, 2.5));
        const rY = rX * 0.38;
        const a = hollowDepth * (isFog ? (lightMode ? 0.20 : 0.17) : (lightMode ? 0.11 : 0.08)) * fogAlpha * reveal;
        const driftX = Math.sin(time * 0.28 + (seed & 63)) * 10;

        ctx.globalAlpha = a;
        ctx.drawImage(sprite, p.sx + driftX - rX, p.sy - rY, rX * 2, rY * 2);
        drawn++;
      }
    }

    ctx.restore();
  }

  private renderRain(f: WeatherFrame, dt: number, tier: RainTier) {
    const { ctx, width, height, time, reveal, lightMode } = f;
    const prof = RAIN_PROFILES[tier];
    const gustWave = Math.sin(time * 0.9) * Math.sin(time * 0.37) * prof.gust;
    const windRad = ((prof.angleDeg + gustWave * 6) * Math.PI) / 180;
    const slopeX = Math.tan(windRad);
    const streakRgb = lightMode ? '52, 99, 125' : '186, 224, 250';
    const splashRgb = lightMode ? '52, 99, 125' : '210, 236, 255';

    ctx.lineCap = 'round';

    for (let i = 0; i < this.drops.length; i++) {
      const d = this.drops[i];
      d.y -= d.speed * dt;
      d.rx += slopeX * d.speed * dt;
      if (prof.sway > 0) {
        d.rx += Math.sin(time * 1.15 + d.phase) * prof.sway * dt;
      }

      // Exact terrain elevation directly underneath this raindrop
      const g = this.groundAt(f, d.rx, d.rz);
      if (d.y <= g.wy) {
        // Spawn true terrain-hugging splash ellipse right on top of the elevated surface
        if (
          this.splashes.length < prof.maxSplashes &&
          g.depth > 1.2 &&
          g.depth < f.fadeEnd * 1.1 &&
          Math.random() <= prof.splashChance
        ) {
          this.splashes.push({
            wx: f.travelX + d.rx,
            wz: f.travelZ + d.rz,
            age: 0,
            maxAge: (tier === 'drizzle' ? 0.28 : 0.34) + Math.random() * 0.2,
            scale: prof.splashScale * (0.65 + d.depthFactor * 0.72),
            isSnow: false,
          });
        }
        this.drops[i] = this.spawnDrop(tier, false);
        continue;
      }

      if (Math.abs(d.rx) > WORLD_HALF_X * 1.2) {
        this.drops[i] = this.spawnDrop(tier, false);
        continue;
      }

      // Fog attenuation matching Topography
      const fogAlpha = 1 - f.smoother((g.depth - f.fadeStart) / Math.max(f.fadeEnd - f.fadeStart, 0.5));
      if (fogAlpha <= 0.05) continue;

      const tailY = d.y + d.len;
      const tailX = d.rx - slopeX * d.len;
      const p0 = projectPoint(d.rx, d.y, d.rz, f.matrix, width, height);
      const p1 = projectPoint(tailX, tailY, d.rz, f.matrix, width, height);
      if (!p0 || !p1) continue;
      if (p0.sx < -20 || p0.sx > width + 20 || p0.sy > height + 20 || p1.sy < -40) continue;

      const alpha =
        Math.min(prof.alphaCap, prof.alphaBase + d.depthFactor * prof.alphaDepth) *
        (0.82 + d.depthFactor * 0.18) *
        fogAlpha *
        reveal;

      ctx.strokeStyle = `rgba(${streakRgb}, ${lightMode ? alpha * prof.lightAlphaScale : alpha})`;
      ctx.lineWidth = prof.lineWidth * (0.72 + d.depthFactor * 0.5);
      ctx.beginPath();
      ctx.moveTo(p1.sx, p1.sy);
      ctx.lineTo(p0.sx, p0.sy);
      ctx.stroke();
    }

    // Update & render 3D terrain splash ripples hugging peaks and valleys
    for (let i = this.splashes.length - 1; i >= 0; i--) {
      const sp = this.splashes[i];
      sp.age += dt;
      if (sp.age >= sp.maxAge) {
        this.splashes.splice(i, 1);
        continue;
      }
      const rx = sp.wx - f.travelX;
      const rz = sp.wz - f.travelZ;
      const g = this.groundAt(f, rx, rz);
      const fogAlpha = 1 - f.smoother((g.depth - f.fadeStart) / Math.max(f.fadeEnd - f.fadeStart, 0.5));
      if (fogAlpha <= 0.05) continue;

      const p = projectPoint(rx, g.wy, rz, f.matrix, width, height);
      if (!p || p.sx < -20 || p.sx > width + 20 || p.sy < 0 || p.sy > height + 10) continue;

      const t = sp.age / sp.maxAge;
      const r = (2 + t * 14) * sp.scale * Math.min(1.4, 9 / Math.max(p.cw, 2));
      const a = (1 - t) * (1 - t) * (lightMode ? prof.splashAlpha * 0.85 : prof.splashAlpha) * fogAlpha * reveal;

      // Perspective ellipse splash ripple
      ctx.strokeStyle = `rgba(${splashRgb}, ${a})`;
      ctx.lineWidth = tier === 'drizzle' ? 0.65 : 0.85;
      ctx.beginPath();
      ctx.ellipse(p.sx, p.sy, r, r * 0.34, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Tiny splash crown droplets (skipped for gentle drizzle)
      if (prof.splashCrown && t < 0.45) {
        const hop = Math.sin((t / 0.45) * Math.PI) * 5.5 * sp.scale;
        ctx.fillStyle = `rgba(${splashRgb}, ${a * 0.9})`;
        ctx.beginPath();
        ctx.arc(p.sx - r * 0.25, p.sy - hop, 0.95, 0, Math.PI * 2);
        ctx.arc(p.sx + r * 0.22, p.sy - hop * 0.8, 0.85, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  private renderSnowFlakes(f: WeatherFrame, dt: number) {
    const { ctx, width, height, time, reveal, lightMode } = f;
    const sprites = this.ensureSprites();
    const flakeSet = lightMode ? sprites.flakesLight : sprites.flakesDark;

    for (let i = 0; i < this.drops.length; i++) {
      const d = this.drops[i];
      d.y -= d.speed * dt;
      d.rx += (Math.sin(time * 0.9 + d.phase) * 0.24 + d.driftX) * dt;

      const g = this.groundAt(f, d.rx, d.rz);
      if (d.y <= g.wy) {
        if (this.splashes.length < 70 && g.depth > 1.2 && g.depth < f.fadeEnd * 1.1) {
          this.splashes.push({
            wx: f.travelX + d.rx,
            wz: f.travelZ + d.rz,
            age: 0,
            maxAge: 2.2 + Math.random() * 1.6, // settled flake lingers visibly on terrain
            scale: 0.7 + d.depthFactor * 0.65,
            isSnow: true,
          });
        }
        this.drops[i] = this.spawnDrop('snow', false);
        continue;
      }

      const fogAlpha = 1 - f.smoother((g.depth - f.fadeStart) / Math.max(f.fadeEnd - f.fadeStart, 0.5));
      if (fogAlpha <= 0.05) continue;

      const p = projectPoint(d.rx, d.y, d.rz, f.matrix, width, height);
      if (!p || p.sx < -24 || p.sx > width + 24 || p.sy < -24 || p.sy > height + 24) continue;

      const sprite = flakeSet[i % flakeSet.length];
      if (!sprite) continue;

      // Crisp tiny crystalline scale (approx 6px..15px) rotating gently as it falls
      const size = (4.6 + d.len * 2.55) * Math.min(1.4, 8 / Math.max(p.cw, 2.2));
      const a = (0.42 + d.depthFactor * 0.48) * fogAlpha * reveal;
      const spin = d.phase + time * (i % 2 === 0 ? 0.55 : -0.45) * (0.65 + d.depthFactor * 0.6);

      ctx.save();
      ctx.translate(p.sx, p.sy);
      ctx.rotate(spin);
      ctx.globalAlpha = lightMode ? a * 0.78 : a;
      ctx.drawImage(sprite, -size / 2, -size / 2, size, size);
      ctx.restore();
    }

    // Lingering settled snowflakes glowing softly on top of peaks & valleys
    for (let i = this.splashes.length - 1; i >= 0; i--) {
      const sp = this.splashes[i];
      if (!sp.isSnow) continue;
      sp.age += dt;
      if (sp.age >= sp.maxAge) {
        this.splashes.splice(i, 1);
        continue;
      }
      const rx = sp.wx - f.travelX;
      const rz = sp.wz - f.travelZ;
      const g = this.groundAt(f, rx, rz);
      const fogAlpha = 1 - f.smoother((g.depth - f.fadeStart) / Math.max(f.fadeEnd - f.fadeStart, 0.5));
      if (fogAlpha <= 0.05) continue;

      const p = projectPoint(rx, g.wy, rz, f.matrix, width, height);
      if (!p || p.sx < -15 || p.sx > width + 15 || p.sy < 0 || p.sy > height + 10) continue;

      const fade = 1 - sp.age / sp.maxAge;
      ctx.fillStyle = lightMode
        ? `rgba(218, 234, 246, ${fade * 0.85 * fogAlpha * reveal})`
        : `rgba(235, 245, 255, ${fade * 0.78 * fogAlpha * reveal})`;
      ctx.beginPath();
      ctx.ellipse(p.sx, p.sy, 2.8 * sp.scale, 1.1 * sp.scale, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
