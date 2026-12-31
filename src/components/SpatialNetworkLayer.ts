/**
 * Minimal architectural spatial mesh network overlay synced 1:1 to Topography's
 * live 3D WebGL2 terrain & camera projection.
 * Satellite lives cleanly inside the top bar (NavbarSatellite.tsx) with zero
 * permanent ground links; clicking it dispatches `tc:satellite-ping` to trigger
 * a sleek momentary telemetry scan wave across the terrain mesh.
 */

export interface TopographyFrame {
  ctx: CanvasRenderingContext2D;
  width: number;       // CSS pixels
  height: number;      // CSS pixels
  ratio: number;       // DPR
  time: number;        // Continuous animation clock (seconds)
  reveal: number;      // Intro reveal [0..1]
  lightMode: boolean;
  scanElapsed: number; // Seconds since last navbar satellite click (Infinity when idle)
  scanOriginX: number; // Horizontal X coordinate of the satellite inside the top bar
  scanOriginY?: number; // Vertical Y coordinate of the satellite on the top bar bottom border
  travelX: number;
  travelZ: number;
  frequency: number;
  morphX: number;
  morphZ: number;
  terrainHeight: number;
  eye: number[];
  forward: number[];
  near: number[];      // [nearStart, nearEnd, foregroundScale]
  fadeStart: number;
  fadeEnd: number;
  matrix: Float32Array;
  box: { minX: number; maxX: number; minZ: number; maxZ: number };
  relief: (tx: number, tz: number, frequency: number, morphX: number, morphZ: number) => number;
  lattice: (x: number, y: number) => number;
  smoother: (x: number) => number;
}

interface ProjectedNode {
  wx: number;
  wz: number;
  sx: number;
  sy: number;
  depth: number;
  alpha: number;
  seed: number;
  labelIdx: number;
  isHub: boolean;
  inTerrainArea: boolean;
}

// Balanced domain-level labels across Survey, GIS, LiDAR, Software, AI, BIM & Telecom
const TELEMETRY_LABELS = [
  'LIDAR SURVEY',
  'GIS SURVEY',
  'API · SYNC',
  'DGPS SURVEY',
  'CLOUD · PLATFORM',
  'DRONE SURVEY',
  'CUSTOM SOFTWARE',
  'DATA ANNOTATION',
  'GPR SURVEY',
  'WEB & MOBILE APPS',
  'CADASTRAL MAPPING',
  'AI · AUTOMATION',
  '3D POINT CLOUD',
  'BIM & CAD',
  'SPATIAL DATABASE',
  'QA · 99.5% ACCURACY',
  'TOPO · ELEVATION',
  'TELECOM · NETWORK',
  'WORKFLOW AUTOMATION',
  '20.296°N · 85.824°E',
];

const NODE_CELL = 1.15;
const SCAN_DURATION = 2.6;

const hash01 = (h: number, shift: number) => ((h >>> shift) & 1023) / 1023;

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
  if (cw <= 0.15) return null;
  return {
    sx: ((cx / cw) * 0.5 + 0.5) * w,
    sy: (0.5 - (cy / cw) * 0.5) * h,
    cw,
  };
};

export const drawSpatialNetwork = (f: TopographyFrame) => {
  const { ctx, width, height, ratio, time, reveal, lightMode, scanElapsed, scanOriginX } = f;
  ctx.save();
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, width, height);

  if (reveal <= 0.01 || width < 100 || height < 100) {
    ctx.restore();
    return;
  }

  const isDesktop = width >= 1024;
  // Click-triggered telemetry wave progress [0..1] (ONLY active briefly after clicking top-bar satellite)
  const scanning = scanElapsed >= 0 && scanElapsed < SCAN_DURATION;
  const scanP = scanning ? scanElapsed / SCAN_DURATION : 0;
  const scanBoost = scanning
    ? Math.sin(Math.min(1, scanP / 0.16) * (Math.PI / 2)) * (1 - scanP)
    : 0;

  // Theme-matched hairline palettes
  const primaryRgb = lightMode ? '52, 99, 125' : '125, 211, 252';
  const accentRgb = lightMode ? '215, 139, 81' : '253, 186, 116';
  const mutedRgb = lightMode ? '71, 85, 105' : '148, 163, 184';
  const globalAlpha = reveal;

  // Keep hero headline & photo frame clean
  const inHeadlineZone = (x: number, y: number) =>
    isDesktop
      ? x > width * 0.08 && x < width * 0.43 && y > height * 0.14 && y < height * 0.54
      : x < width * 0.90 && y > height * 0.12 && y < height * 0.45;

  const inPhotoZone = (x: number, y: number) =>
    isDesktop
      ? x > width * 0.465 && y > height * 0.375
      : x > width * 0.20 && y > height * 0.60;

  // 1) Sample visible world-space terrain nodes directly around camera footprint
  const rangeX = Math.max(4.8, (f.box.maxX - f.box.minX) * 0.55);
  const kMin = Math.floor((f.travelX - rangeX) / NODE_CELL);
  const kMax = Math.ceil((f.travelX + rangeX) / NODE_CELL);
  const mMin = Math.floor((f.travelZ + Math.max(f.box.minZ, -10)) / NODE_CELL);
  const mMax = Math.ceil((f.travelZ + Math.min(f.box.maxZ, 8)) / NODE_CELL);

  const nodes: ProjectedNode[] = [];

  for (let iz = mMin; iz <= mMax && nodes.length < 160; iz++) {
    for (let ix = kMin; ix <= kMax && nodes.length < 160; ix++) {
      const seed = f.lattice(ix * 5 + 17, iz * 5 + 31);
      if ((seed & 255) > 118) continue;

      const jx = (hash01(seed, 8) - 0.5) * 0.72;
      const jz = (hash01(seed, 18) - 0.5) * 0.72;
      const wx = (ix + jx) * NODE_CELL;
      const wz = (iz + jz) * NODE_CELL;

      const rx = wx - f.travelX;
      const rz = wz - f.travelZ;
      const depth =
        (rx - f.eye[0]) * f.forward[0] -
        f.eye[1] * f.forward[1] +
        (rz - f.eye[2]) * f.forward[2];
      if (depth <= 0.6 || depth >= f.fadeEnd * 1.15) continue;

      const fogAlpha =
        1 - f.smoother((depth - f.fadeStart) / Math.max(f.fadeEnd - f.fadeStart, 0.5));
      if (fogAlpha <= 0.08) continue;

      const settleT = f.smoother((depth - f.near[0]) / Math.max(f.near[1] - f.near[0], 1e-3));
      const settleScale = f.near[2] + (1 - f.near[2]) * settleT;
      const ground = f.relief(wx, wz, f.frequency, f.morphX, f.morphZ);
      const wy = ground * f.terrainHeight * settleScale;

      const p = projectPoint(rx, wy, rz, f.matrix, width, height);
      if (!p) continue;
      if (p.sx < -24 || p.sx > width + 24 || p.sy < height * 0.25 || p.sy > height + 16) continue;

      const isHub = (seed & 3) === 0;
      nodes.push({
        wx,
        wz,
        sx: p.sx,
        sy: p.sy,
        depth: p.cw,
        alpha: fogAlpha * globalAlpha,
        seed,
        labelIdx: seed % TELEMETRY_LABELS.length,
        isHub,
        inTerrainArea: !inPhotoZone(p.sx, p.sy) && p.sy > height * 0.44 && p.sy < height - 10,
      });
    }
  }

  // 2) Build minimal single-line links (at most 1 connecting line per point)
  const degree = new Uint8Array(nodes.length);
  const links: { a: ProjectedNode; b: ProjectedNode; key: number; alpha: number }[] = [];

  for (let i = 0; i < nodes.length; i++) {
    if (degree[i] >= 1) continue;
    const a = nodes[i];

    let bestJ = -1;
    let bestDistSq = (NODE_CELL * 2.35) ** 2;
    let bestAlpha = 0;

    for (let j = i + 1; j < nodes.length; j++) {
      if (degree[j] >= 1) continue;
      const b = nodes[j];
      const dx = a.wx - b.wx;
      const dz = a.wz - b.wz;
      const distSq = dx * dx + dz * dz;
      if (distSq >= bestDistSq || distSq < 0.35) continue;

      const midX = (a.sx + b.sx) * 0.5;
      const midY = (a.sy + b.sy) * 0.5;
      const mask =
        inPhotoZone(a.sx, a.sy) && inPhotoZone(b.sx, b.sy)
          ? 0.0
          : inHeadlineZone(midX, midY)
            ? 0.28
            : 1.0;
      const linkAlpha = Math.min(a.alpha, b.alpha) * mask;
      if (linkAlpha <= 0.05) continue;

      bestJ = j;
      bestDistSq = distSq;
      bestAlpha = linkAlpha;
    }

    if (bestJ !== -1) {
      const b = nodes[bestJ];
      degree[i]++;
      degree[bestJ]++;
      links.push({ a, b, key: (a.seed ^ b.seed) >>> 0, alpha: bestAlpha });
    }
  }

  // Render crisp curved geodesic arcs + flowing data packets across terrain
  ctx.lineCap = 'round';
  for (let i = 0; i < links.length; i++) {
    const { a, b, key, alpha } = links[i];
    const span = Math.hypot(b.sx - a.sx, b.sy - a.sy);
    const arch = Math.min(36, Math.max(8, span * 0.16));
    const cx = (a.sx + b.sx) * 0.5;
    const cy = (a.sy + b.sy) * 0.5 - arch;

    const arcRgb = scanBoost > 0.2 ? accentRgb : primaryRgb;
    ctx.strokeStyle = `rgba(${arcRgb}, ${alpha * ((lightMode ? 0.32 : 0.36) + scanBoost * 0.42)})`;
    ctx.lineWidth = 0.85 + scanBoost * 0.5;
    ctx.beginPath();
    ctx.moveTo(a.sx, a.sy);
    ctx.quadraticCurveTo(cx, cy, b.sx, b.sy);
    ctx.stroke();

    // Animated telemetry signal packet (every link cascades during satellite ping!)
    if ((key & 7) < 4 || scanning) {
      const baseSpeed = 0.19 + ((key >>> 4) & 7) * 0.025;
      const speed = scanning ? baseSpeed * 2.4 : baseSpeed;
      const phase = ((key >>> 8) & 255) / 255;
      const reverse = (key & 4) !== 0;
      const rawT = (time * speed + phase) % 1;
      const t = reverse ? 1 - rawT : rawT;
      const inv = 1 - t;
      const px = inv * inv * a.sx + 2 * inv * t * cx + t * t * b.sx;
      const py = inv * inv * a.sy + 2 * inv * t * cy + t * t * b.sy;

      const tPrev = reverse ? Math.min(1, t + 0.1) : Math.max(0, t - 0.1);
      const ip = 1 - tPrev;
      const tx = ip * ip * a.sx + 2 * ip * tPrev * cx + tPrev * tPrev * b.sx;
      const ty = ip * ip * a.sy + 2 * ip * tPrev * cy + tPrev * tPrev * b.sy;

      const edgeFade = Math.sin(rawT * Math.PI);
      const isAmber = scanning || (key & 8) !== 0;
      const pRgb = isAmber ? accentRgb : primaryRgb;

      const grad = ctx.createLinearGradient(tx, ty, px, py);
      grad.addColorStop(0, `rgba(${pRgb}, 0)`);
      grad.addColorStop(1, `rgba(${pRgb}, ${Math.min(1, alpha * edgeFade * (0.92 + scanBoost * 0.45))})`);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.4 + scanBoost * 0.8;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(px, py);
      ctx.stroke();

      ctx.fillStyle = `rgba(${pRgb}, ${Math.min(1, alpha * edgeFade * (1 + scanBoost * 0.35))})`;
      ctx.beginPath();
      ctx.arc(px, py, 1.9 + scanBoost * 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 3) Transient click reaction ONLY — expanding sweep wave + pulse rings down from top bar
  if (scanning) {
    const waveR = scanP * Math.hypot(width, height) * 0.95;
    const waveAlpha = (1 - scanP) * (1 - scanP) * 0.38 * globalAlpha;
    const originX = Math.max(0, Math.min(width, scanOriginX));
    const originY = Math.max(0, Math.min(height, f.scanOriginY ?? 64));

    ctx.save();
    ctx.strokeStyle = `rgba(${accentRgb}, ${waveAlpha})`;
    ctx.lineWidth = 1.25;
    ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.arc(originX, originY, waveR, 0, Math.PI);
    ctx.stroke();
    ctx.restore();

    // Expanding ground-ping ellipses across all visible terrain stations
    const terrainNodes = nodes.filter((n) => n.inTerrainArea && !inHeadlineZone(n.sx, n.sy));
    terrainNodes.forEach((node, idx) => {
      const dist = Math.hypot(node.sx - originX, node.sy - originY);
      const hitTime = Math.min(0.65, dist / (Math.hypot(width, height) * 1.1));
      if (scanP >= hitTime) {
        const localP = Math.min(1, (scanP - hitTime) / (1 - hitTime));
        const rx = 4 + localP * 34;
        const ry = rx * 0.34;
        ctx.strokeStyle = `rgba(${idx % 2 === 0 ? accentRgb : primaryRgb}, ${(1 - localP) * 0.72 * node.alpha})`;
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.ellipse(node.sx, node.sy, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    });
  }

  // 4) Crisp survey node markers + whisper-quiet software micro-telemetry labels
  let labelsDrawn = 0;
  const labelPositions: { x: number; y: number }[] = [];

  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    if (inPhotoZone(n.sx, n.sy)) continue;

    const mask = inHeadlineZone(n.sx, n.sy) ? 0.25 : 1.0;
    const na = n.alpha * mask;
    if (na <= 0.06) continue;

    const isLit = scanning && n.inTerrainArea && !inHeadlineZone(n.sx, n.sy);
    const r = (n.isHub ? 2.1 : 1.5) + (isLit ? scanBoost * 1.6 : 0);
    const nodeRgb = isLit || (n.seed & 8) !== 0 ? accentRgb : primaryRgb;

    if (n.isHub || isLit) {
      const tick = (n.isHub ? 4.8 : 3.6) + (isLit ? scanBoost * 4.5 : 0);
      ctx.strokeStyle = `rgba(${nodeRgb}, ${Math.min(1, na * ((n.isHub ? 0.44 : 0.32) + scanBoost * 0.42))})`;
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(n.sx - tick, n.sy);
      ctx.lineTo(n.sx - r - 1.5, n.sy);
      ctx.moveTo(n.sx + r + 1.5, n.sy);
      ctx.lineTo(n.sx + tick, n.sy);
      ctx.moveTo(n.sx, n.sy - tick);
      ctx.lineTo(n.sx, n.sy - r - 1.5);
      ctx.moveTo(n.sx, n.sy + r + 1.5);
      ctx.lineTo(n.sx, n.sy + tick);
      ctx.stroke();
    }

    ctx.fillStyle = `rgba(${nodeRgb}, ${Math.min(1, na * (0.78 + scanBoost * 0.22))})`;
    ctx.beginPath();
    ctx.arc(n.sx, n.sy, r, 0, Math.PI * 2);
    ctx.fill();

    // Show balanced non-overlapping blueprint labels across visible terrain (up to 6 desktop, 2 mobile)
    const maxLabels = isDesktop ? 6 : 2;
    if (
      labelsDrawn < maxLabels &&
      n.inTerrainArea &&
      !inHeadlineZone(n.sx, n.sy) &&
      n.sx > 24 &&
      n.sx < (isDesktop ? width * 0.45 : width * 0.76) &&
      n.sy > height * 0.45 &&
      n.sy < height - 18
    ) {
      const tooClose = labelPositions.some((lp) => Math.hypot(lp.x - n.sx, lp.y - n.sy) < 88);
      if (!tooClose) {
        const text = TELEMETRY_LABELS[n.labelIdx];
        ctx.font = '500 9.5px "Inter", system-ui, -apple-system, sans-serif';
        const tx = n.sx + 9;
        const ty = n.sy - 9;

        ctx.strokeStyle = `rgba(${primaryRgb}, ${Math.min(1, na * 0.44)})`;
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.moveTo(n.sx + 2.5, n.sy - 2.5);
        ctx.lineTo(tx - 2, ty + 1);
        ctx.stroke();

        ctx.fillStyle = `rgba(${isLit ? accentRgb : n.isHub ? primaryRgb : mutedRgb}, ${Math.min(
          1,
          na * (0.68 + scanBoost * 0.28)
        )})`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, tx, ty);

        labelPositions.push({ x: n.sx, y: n.sy });
        labelsDrawn++;
      }
    }
  }

  ctx.restore();
};
