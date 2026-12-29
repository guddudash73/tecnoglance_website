import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { addFolderIndexes, addLegacyRedirects } from './static-aliases.mjs';
import { LEGACY_REDIRECTS } from '../aws/edge/redirects.mjs';

let out;
const write = (file, text) => {
  fs.mkdirSync(path.dirname(path.join(out, file)), { recursive: true });
  fs.writeFileSync(path.join(out, file), text);
};
const read = (file) => fs.readFileSync(path.join(out, file), 'utf8');
const exists = (file) => fs.existsSync(path.join(out, file));

beforeEach(() => {
  out = fs.mkdtempSync(path.join(os.tmpdir(), 'aliases-'));
  for (const f of ['index.html', '404.html', '_not-found.html', 'about.html', 'services/bim.html', '_next/static/x.html']) write(f, f);
});

afterEach(() => fs.rmSync(out, { recursive: true, force: true }));

test('every page also exists as folder/index.html, which is where SST looks', () => {
  addFolderIndexes(out);
  assert.equal(read('services/bim/index.html'), 'services/bim.html');
  assert.equal(read('about/index.html'), 'about.html');
});

test('the home page, error pages and build assets get no copy', () => {
  addFolderIndexes(out);
  for (const f of ['index/index.html', '404/index.html', '_not-found/index.html', '_next/static/x/index.html']) {
    assert.equal(exists(f), false, f);
  }
});

test('running twice adds nothing further', () => {
  addFolderIndexes(out);
  addFolderIndexes(out);
  assert.equal(exists('services/bim/index/index.html'), false);
});

test('an old address becomes a page that redirects at once', () => {
  addLegacyRedirects(out, { '/about.php': '/about' }, 'https://www.example.com');
  const html = read('about.php');
  assert.match(html, /<meta http-equiv="refresh" content="0; url=\/about">/);
  assert.match(html, /<link rel="canonical" href="https:\/\/www\.example\.com\/about">/);
});

test('every old-address redirect points at a page that exists', () => {
  const cms = JSON.parse(fs.readFileSync(new URL('../src/data/generated/cms-snapshot.json', import.meta.url), 'utf8'));
  const known = new Set([
    '/', '/about', '/work', '/careers', '/contact',
    ...cms.services.map((s) => `/services/${s.slug}`),
    ...cms.products.map((p) => `/products/${p.slug}`),
  ]);
  const entries = Object.entries(LEGACY_REDIRECTS);
  assert.ok(entries.length >= 15);
  for (const [from, to] of entries) assert.ok(known.has(to), `${from} -> ${to}`);
});
