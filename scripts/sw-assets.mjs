import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export function readAssets(swText) {
  const m = swText.match(/const ASSETS = \[([\s\S]*?)\];/);
  if (!m) throw new Error('sw.js: không thấy khối ASSETS');
  return [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]);
}

export function readVersion(swText) {
  const m = swText.match(/const VERSION = '([0-9a-f]+)';/);
  if (!m) throw new Error('sw.js: không thấy VERSION');
  return m[1];
}

export function assetHash(rootDir, assets) {
  const h = createHash('sha256');
  const files = assets.filter((a) => a !== './').sort();
  for (const a of files) {
    h.update(a + '\n');
    h.update(readFileSync(join(rootDir, a.replace(/^\.\//, ''))));
  }
  return h.digest('hex');
}

// Bỏ qua file/thư mục ẩn (vd. .DS_Store của Finder): chúng không được đưa lên GitHub Pages
// (.gitignore), nên nếu nằm trong ASSETS thì service worker cài lỗi (404).
function walk(rootDir, rel, out, filter) {
  for (const e of readdirSync(join(rootDir, rel), { withFileTypes: true })) {
    if (e.name.startsWith('.')) continue;
    const r = rel + '/' + e.name;
    if (e.isDirectory()) walk(rootDir, r, out, filter);
    else if (filter(e.name)) out.push('./' + r);
  }
}

export function listAppFiles(rootDir) {
  const out = ['./index.html', './manifest.webmanifest'];
  walk(rootDir, 'css', out, () => true);
  walk(rootDir, 'js', out, () => true);
  walk(rootDir, 'data', out, () => true);
  walk(rootDir, 'icons', out, (n) => n.endsWith('.png'));
  return out.sort();
}
