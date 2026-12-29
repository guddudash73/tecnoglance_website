#!/usr/bin/env node
/**
 * Next.js 16 static export (output: 'export') emits nested RSC segment payloads
 * such as:
 *   out/about/__next.about/__PAGE__.txt
 *   out/services/lidar-services/__next.services/$d$slug/__PAGE__.txt
 * while client-side <Link> prefetch requests dot-delimited filenames:
 *   /about/__next.about.__PAGE__.txt
 *   /services/lidar-services/__next.services.$d$slug.__PAGE__.txt
 *
 * This post-build step copies every nested __next.* payload to its flat
 * dot-delimited alias so Cloudflare serves 200 OK for every prefetch.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(__dirname, '..', 'out');

let created = 0;

function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (!entry.isDirectory()) continue;

    if (entry.name.startsWith('__next.')) {
      aliasTree(dir, full, [entry.name]);
    } else {
      walk(full);
    }
  }
}

function aliasTree(routeDir, currentDir, prefixParts) {
  for (const entry of fs.readdirSync(currentDir, { withFileTypes: true })) {
    const full = path.join(currentDir, entry.name);
    if (entry.isDirectory()) {
      aliasTree(routeDir, full, [...prefixParts, entry.name]);
    } else if (entry.name.endsWith('.txt')) {
      const flatName = [...prefixParts, entry.name].join('.');
      const target = path.join(routeDir, flatName);
      if (!fs.existsSync(target)) {
        fs.copyFileSync(full, target);
        created++;
      }
    }
  }
}

walk(outDir);
console.log(`[alias-rsc] Created ${created} dot-delimited RSC prefetch aliases in out/.`);
