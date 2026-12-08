import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readAssets, readVersion, assetHash, listAppFiles } from '../scripts/sw-assets.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const swText = readFileSync(`${root}sw.js`, 'utf8');
const onDisk = (p) => existsSync(`${root}${p.replace(/^\.\//, '')}`);

test('every ASSETS entry exists on disk', () => {
  const assets = readAssets(swText);
  assert.ok(assets.length > 10);
  for (const a of assets) {
    if (a === './') continue;
    assert.ok(onDisk(a), `thiếu file: ${a}`);
  }
});

test('every app file is listed in ASSETS', () => {
  const assets = new Set(readAssets(swText));
  for (const f of listAppFiles(root)) assert.ok(assets.has(f), `ASSETS thiếu: ${f}`);
  assert.ok(assets.has('./data/words.json'));
});

test('listAppFiles ignores dotfiles and dot-folders (e.g. .DS_Store from Finder)', () => {
  const dir = mkdtempSync(join(tmpdir(), 'tuvung-sw-'));
  try {
    for (const d of ['css', 'js/screens', 'js/.cache', 'data', 'icons']) mkdirSync(join(dir, d), { recursive: true });
    for (const f of ['css/style.css', 'js/app.js', 'js/screens/home.js', 'js/.cache/x.js', 'data/words.json',
      'data/.DS_Store', 'js/.DS_Store', 'icons/icon-192.png', 'icons/.icon.png']) writeFileSync(join(dir, f), '');
    assert.deepEqual(listAppFiles(dir), [
      './css/style.css', './data/words.json', './icons/icon-192.png', './index.html',
      './js/app.js', './js/screens/home.js', './manifest.webmanifest',
    ]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('VERSION matches the asset hash', () => {
  const expected = assetHash(root, readAssets(swText)).slice(0, 12);
  assert.equal(readVersion(swText), expected, 'sw.js đã cũ: chạy npm run bump');
});

test('manifest: required fields and icon files exist', () => {
  const m = JSON.parse(readFileSync(`${root}manifest.webmanifest`, 'utf8'));
  assert.equal(m.name, 'Từ vựng TOEIC');
  assert.equal(m.short_name, 'Từ vựng');
  assert.equal(m.lang, 'vi');
  assert.equal(m.start_url, './');
  assert.equal(m.scope, './');
  assert.equal(m.display, 'standalone');
  assert.equal(m.background_color, '#eef1f7');
  assert.equal(m.theme_color, '#eef1f7');
  const by = (size, purpose) => m.icons.find((i) => i.sizes === size && i.purpose === purpose);
  assert.ok(by('192x192', 'any'));
  assert.ok(by('512x512', 'any'));
  assert.equal(by('512x512', 'maskable').src, './icons/icon-maskable-512.png');
  for (const i of m.icons) {
    assert.equal(i.type, 'image/png');
    assert.ok(onDisk(i.src), `thiếu icon: ${i.src}`);
  }
});

test('index.html links the manifest and apple-touch-icon to existing files', () => {
  const html = readFileSync(`${root}index.html`, 'utf8');
  const manifest = html.match(/<link rel="manifest" href="([^"]+)"/);
  const touch = html.match(/<link rel="apple-touch-icon" href="([^"]+)"/);
  assert.ok(manifest && onDisk(manifest[1]));
  assert.ok(touch && onDisk(touch[1]));
});
