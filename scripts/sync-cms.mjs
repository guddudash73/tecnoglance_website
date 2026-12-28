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

    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    const tmpPath = `${outPath}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2) + '\n', 'utf8');
    fs.renameSync(tmpPath, outPath);

    console.log(
      `[cms-sync] Synced OK: ${data.services.length} services, ${data.products.length} products, ${data.blogPosts.length} posts, ${data.mediaItems.length} media, ${data.careers.length} jobs.`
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
