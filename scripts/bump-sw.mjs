// Chạy sau mỗi lần sửa file của app: npm run bump
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { readAssets, readVersion, assetHash } from './sw-assets.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const swPath = root + 'sw.js';
const text = readFileSync(swPath, 'utf8');
const old = readVersion(text);
const next = assetHash(root, readAssets(text)).slice(0, 12);
writeFileSync(swPath, text.replace(/const VERSION = '[0-9a-f]+';/, `const VERSION = '${next}';`));
console.log(`VERSION ${old} → ${next}`);
