#!/usr/bin/env node
/**
 * Build-time CMS snapshot sync script for Cloudflare Pages & local builds.
 * - Reads CMS_API_URL and CMS_API_KEY from environment (or .env.local if present).
 * - Never exposes CMS_API_KEY to browser bundles (no NEXT_PUBLIC_ prefix!).
 * - Validates schema, array types, and safe URL schemes before atomically writing
 *   src/data/generated/cms-snapshot.json.
 * - Set CMS_SYNC_STRICT=1 in production Cloudflare Pages builds so failed syncs
 *   abort cleanly (Cloudflare keeps the previous working deployment live).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outPath = path.join(rootDir, 'src', 'data', 'generated', 'cms-snapshot.json');
const cmsAssetsDir = path.join(rootDir, 'public', 'assets', 'cms');
const ALLOWED_IMG_EXTS = new Set(['.webp', '.jpg', '.jpeg', '.png']);
const ALLOWED_IMG_MIMES = new Set(['image/webp', 'image/jpeg', 'image/png']);
const MAX_IMG_BYTES = 10 * 1024 * 1024; // 10 MB per image
const IMG_TIMEOUT_MS = 15000;

function loadEnvLocal() {
  const envFile = path.join(rootDir, '.env.local');
  if (!fs.existsSync(envFile)) return;
  const lines = fs.readFileSync(envFile, 'utf8').split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq <= 0) continue;
    const k = line.slice(0, eq).trim();
    const v = line.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
    if (!(k in process.env)) {
      process.env[k] = v;
    }
  }
}

function isSafeUrl(val) {
  if (typeof val !== 'string' || val.trim() === '') return true;
  const s = val.trim();
  if (s.startsWith('/') && !s.startsWith('//')) return true;
  if (s.startsWith('#')) return true;
  try {
    const u = new URL(s);
    return ['https:', 'http:', 'mailto:', 'tel:'].includes(u.protocol);
  } catch {
    return false;
  }
}

function validateUrlsDeep(node, pathLabel = 'root') {
  if (Array.isArray(node)) {
    node.forEach((item, i) => validateUrlsDeep(item, `${pathLabel}[${i}]`));
    return;
  }
  if (node && typeof node === 'object') {
    for (const [k, v] of Object.entries(node)) {
      if (
        typeof v === 'string' &&
        /url$|href$|src$|image|logo/i.test(k) &&
        !isSafeUrl(v)
      ) {
        throw new Error(`Unsafe URL scheme rejected at ${pathLabel}.${k}`);
      }
      validateUrlsDeep(v, `${pathLabel}.${k}`);
    }
  }
}

function validateSnapshot(data) {
  if (!data || typeof data !== 'object') {
    throw new Error('Response is not a JSON object.');
  }
  if (data.schemaVersion !== 1 || data.source !== 'cms') {
    throw new Error('Invalid schemaVersion or source.');
  }
  const requiredArrays = ['services', 'products', 'blogPosts', 'mediaItems', 'careers'];
  for (const key of requiredArrays) {
    if (!Array.isArray(data[key])) {
      throw new Error(`Expected array for "${key}".`);
    }
  }
  if (!data.siteConfig || typeof data.siteConfig !== 'object') {
    throw new Error('Missing siteConfig object.');
  }
  validateUrlsDeep(data);
}

/**
 * Derive Trace base URL (origin + optional subdirectory, e.g. /perfex_crm) from CMS_API_URL.
 * Ensures image mirroring only fetches from the exact configured Trace server (SSRF-safe).
 */
function deriveTraceUploadsPrefix(apiUrl) {
  try {
    const parsed = new URL(apiUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    const marker = '/website_cms_api/';
    const idx = parsed.pathname.indexOf(marker);
    const basePath = idx >= 0 ? parsed.pathname.slice(0, idx) : '';
    return `${parsed.origin}${basePath}/uploads/website_cms/`;
  } catch {
    return null;
  }
}

function sanitizeRelAssetPath(relRaw) {
  let decoded;
  try {
    decoded = decodeURIComponent(relRaw);
  } catch {
    return null;
  }
  const clean = decoded.replace(/^\/+/, '');
  if (!clean || clean.includes('..') || clean.includes('\\') || /[\x00-\x1f]/.test(clean)) {
    return null;
  }
  const segments = clean.split('/').filter(Boolean);
  if (segments.length === 0) return null;
  const safeSegments = [];
  for (const seg of segments) {
    if (seg === '.' || seg === '..' || !/^[a-zA-Z0-9._ -]+$/.test(seg)) {
      return null;
    }
    const normalized = seg.trim().replace(/\s+/g, '-');
    if (!normalized || normalized === '.' || normalized === '..') return null;
    safeSegments.push(normalized);
  }
  const safeRel = safeSegments.join('/');
  const ext = path.extname(safeRel).toLowerCase();
  if (!ALLOWED_IMG_EXTS.has(ext)) return null;
  return safeRel;
}

async function downloadTraceImage(remoteUrl, destPath) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), IMG_TIMEOUT_MS);
  try {
    const res = await fetch(remoteUrl, {
      method: 'GET',
      redirect: 'error',
      headers: { Accept: 'image/webp,image/png,image/jpeg,*/*;q=0.1' },
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const ctype = (res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    if (ctype && !ALLOWED_IMG_MIMES.has(ctype)) {
      throw new Error(`Unexpected content-type "${ctype}"`);
    }

    const clen = Number(res.headers.get('content-length') || '0');
    if (clen > MAX_IMG_BYTES) {
      throw new Error(`Image exceeds 10 MB limit (${clen} bytes)`);
    }

    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length === 0 || buf.length > MAX_IMG_BYTES) {
      throw new Error(`Invalid downloaded size (${buf.length} bytes)`);
    }

    // Verify real image magic bytes (safer than trusting HTTP headers alone)
    if (!isValidImageBytes(buf, path.extname(destPath).toLowerCase())) {
      throw new Error(`File signature does not match valid image format`);
    }

    fs.mkdirSync(path.dirname(destPath), { recursive: true });
    const tmp = `${destPath}.tmp`;
    fs.writeFileSync(tmp, buf);
    fs.renameSync(tmp, destPath);
  } finally {
    clearTimeout(timer);
  }
}

function isValidImageBytes(buf, ext) {
  if (buf.length < 12) return false;
  if (ext === '.webp') {
    return (
      buf.toString('ascii', 0, 4) === 'RIFF' &&
      buf.toString('ascii', 8, 12) === 'WEBP'
    );
  }
  if (ext === '.png') {
    return (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47
    );
  }
  if (ext === '.jpg' || ext === '.jpeg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  return false;
}

function pruneStaleFiles(dir, keepAbsPaths) {
  if (!fs.existsSync(dir)) return 0;
  let removed = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      removed += pruneStaleFiles(full, keepAbsPaths);
      if (fs.readdirSync(full).length === 0) {
        fs.rmdirSync(full);
      }
    } else if (!keepAbsPaths.has(path.resolve(full))) {
      fs.unlinkSync(full);
      removed++;
    }
  }
  return removed;
}

/**
 * Mirrors all Trace Local Disk uploads (<trace>/uploads/website_cms/...) into
 * public/assets/cms/... so Cloudflare Workers serves every image straight from
 * the edge CDN with zero runtime hits to AWS Lightsail (no R2 or card needed!).
 * External/R2 URLs are left untouched.
 */
async function mirrorTraceImages(data, apiUrl, strict) {
  const uploadsPrefix = deriveTraceUploadsPrefix(apiUrl);
  if (!uploadsPrefix) return { downloaded: 0, cached: 0, pruned: 0 };

  const urlMap = new Map(); // remoteUrl -> { localUrl, safeRel, destPath }

  function collect(node) {
    if (Array.isArray(node)) {
      node.forEach(collect);
      return;
    }
    if (node && typeof node === 'object') {
      for (const v of Object.values(node)) collect(v);
      return;
    }
    if (typeof node === 'string' && node.startsWith(uploadsPrefix)) {
      const noQuery = node.split(/[?#]/)[0];
      const relRaw = noQuery.slice(uploadsPrefix.length);
      const safeRel = sanitizeRelAssetPath(relRaw);
      if (!safeRel) {
        if (strict) {
          throw new Error(`Invalid or unsupported Trace image path: ${node}`);
        }
        return;
      }
      const destPath = path.resolve(cmsAssetsDir, safeRel);
      const dirPrefix = path.resolve(cmsAssetsDir) + path.sep;
      if (!destPath.startsWith(dirPrefix)) return;
      urlMap.set(node, {
        localUrl: `/assets/cms/${safeRel}`,
        safeRel,
        destPath,
      });
    }
  }

  collect(data);

  const keepAbsPaths = new Set();
  const succeeded = new Map();
  let downloaded = 0;
  let cached = 0;

  for (const [remoteUrl, info] of urlMap.entries()) {
    keepAbsPaths.add(info.destPath);
    if (fs.existsSync(info.destPath) && fs.statSync(info.destPath).size > 0) {
      cached++;
      succeeded.set(remoteUrl, info.localUrl);
      continue;
    }
    try {
      await downloadTraceImage(remoteUrl, info.destPath);
      downloaded++;
      succeeded.set(remoteUrl, info.localUrl);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (strict) {
        throw new Error(`Failed to mirror Trace image ${info.safeRel}: ${msg}`);
      }
      console.warn(`[cms-sync] Warning: could not mirror ${info.safeRel} (${msg}); keeping remote URL.`);
    }
  }

  function rewrite(node) {
    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i++) {
        node[i] = rewrite(node[i]);
      }
      return node;
    }
    if (node && typeof node === 'object') {
      for (const [k, v] of Object.entries(node)) {
        node[k] = rewrite(v);
      }
      return node;
    }
    if (typeof node === 'string' && succeeded.has(node)) {
      return succeeded.get(node);
    }
    return node;
  }

  rewrite(data);
  const pruned = pruneStaleFiles(cmsAssetsDir, keepAbsPaths);
  return { downloaded, cached, pruned };
}

async function main() {
  loadEnvLocal();
  const apiUrl = (process.env.CMS_API_URL || '').trim();
  const apiKey = (process.env.CMS_API_KEY || '').trim();
  const strict = process.env.CMS_SYNC_STRICT === '1';

  if (!apiUrl || !apiKey) {
    console.log('[cms-sync] Skipped (CMS_API_URL or CMS_API_KEY not set). Using existing snapshot.');
    return;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    const res = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        'X-CRM-API-Key': apiKey,
      },
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const data = await res.json();
    validateSnapshot(data);

    const imgStats = await mirrorTraceImages(data, apiUrl, strict);

    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    const tmpPath = `${outPath}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2) + '\n', 'utf8');
    fs.renameSync(tmpPath, outPath);

    console.log(
      `[cms-sync] Synced OK: ${data.services.length} services, ${data.products.length} products, ${data.blogPosts.length} posts, ${data.mediaItems.length} media, ${data.careers.length} jobs (images: ${imgStats.downloaded} downloaded, ${imgStats.cached} cached, ${imgStats.pruned} pruned).`
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(`[cms-sync] Failed: ${msg}`);
    if (strict) {
      process.exit(1);
    }
    console.warn('[cms-sync] Continuing build with existing snapshot (CMS_SYNC_STRICT!=1).');
  }
}

main();
