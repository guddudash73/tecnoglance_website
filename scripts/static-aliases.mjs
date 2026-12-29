#!/usr/bin/env node
/**
 * Post-build step for hosting the static export on S3 + CloudFront with SST 3.
 *
 * 1. Next.js writes /services/bim as services/bim.html, but SST looks for
 *    services/bim/index.html below a folder. Each page is copied there as well.
 * 2. Addresses of the old PHP website become small pages that redirect at once.
 *    Search engines treat an instant meta refresh as a permanent redirect.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { LEGACY_REDIRECTS } from '../aws/edge/redirects.mjs';

const NO_COPY = new Set(['index.html', '404.html', '_not-found.html']);

export function addFolderIndexes(outDir) {
  const pages = fs
    .readdirSync(outDir, { recursive: true })
    .map((file) => String(file).split(path.sep).join('/'))
    .filter((file) => file.endsWith('.html') && !NO_COPY.has(file))
    .filter((file) => !file.startsWith('_next/') && !file.startsWith('assets/'))
    .filter((file) => path.posix.basename(file) !== 'index.html');

  for (const file of pages) {
    const folder = path.join(outDir, file.slice(0, -'.html'.length));
    fs.mkdirSync(folder, { recursive: true });
    fs.copyFileSync(path.join(outDir, file), path.join(folder, 'index.html'));
  }
  return pages.length;
}

export function addLegacyRedirects(outDir, redirects, siteUrl) {
  for (const [from, to] of Object.entries(redirects)) {
    fs.writeFileSync(
      path.join(outDir, from.slice(1)),
      `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Page moved</title>
<meta http-equiv="refresh" content="0; url=${to}">
<link rel="canonical" href="${siteUrl}${to}">
</head>
<body><p>This page has moved to <a href="${to}">${siteUrl}${to}</a>.</p></body>
</html>
`,
    );
  }
  return Object.keys(redirects).length;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const outDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'out');
  // The sitemap already carries the site's public address.
  const sitemap = fs.readFileSync(path.join(outDir, 'sitemap.xml'), 'utf8');
  const siteUrl = new URL(sitemap.match(/<loc>(.*?)<\/loc>/)[1]).origin;
  const copies = addFolderIndexes(outDir);
  const redirects = addLegacyRedirects(outDir, LEGACY_REDIRECTS, siteUrl);
  console.log(`[static-aliases] ${copies} folder indexes and ${redirects} old-address redirects written to out/.`);
}
