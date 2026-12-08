// Sinh icon PNG (không chữ) bằng Node thuần: nền xanh accent phủ kín (không điểm ảnh
// trong suốt vì iOS tô đen), hai "thẻ" trắng bo góc lệch nhau. Nghệ thuật nằm gọn trong
// 66% giữa nên dùng chung được cho icon maskable (vùng an toàn 80%).
import { deflateSync } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ACCENT = [0x2c, 0x3f, 0xd1];
const WHITE = [255, 255, 255];
const SS = 4; // siêu lấy mẫu SS x SS để mép mịn

// Thẻ theo toạ độ 0..1: [x, y, w, h, bán kính, độ đục]
const CARDS = [
  [0.22, 0.20, 0.40, 0.46, 0.06, 0.55], // thẻ sau
  [0.38, 0.34, 0.40, 0.46, 0.06, 1.0], // thẻ trước
];

function inRoundRect(px, py, x, y, w, h, r) {
  if (px < x || px > x + w || py < y || py > y + h) return false;
  const cx = px < x + r ? x + r : px > x + w - r ? x + w - r : px;
  const cy = py < y + r ? y + r : py > y + h - r ? y + h - r : py;
  return (px - cx) ** 2 + (py - cy) ** 2 <= r * r;
}

function render(size) {
  const raw = Buffer.alloc(size * (size * 3 + 1));
  for (let j = 0; j < size; j++) {
    const row = j * (size * 3 + 1);
    raw[row] = 0;
    for (let i = 0; i < size; i++) {
      const acc = [0, 0, 0];
      for (let sy = 0; sy < SS; sy++) {
        for (let sx = 0; sx < SS; sx++) {
          const u = (i + (sx + 0.5) / SS) / size;
          const v = (j + (sy + 0.5) / SS) / size;
          const c = ACCENT.slice();
          for (const [x, y, w, h, r, a] of CARDS) {
            if (inRoundRect(u, v, x, y, w, h, r)) {
              for (let k = 0; k < 3; k++) c[k] = c[k] * (1 - a) + WHITE[k] * a;
            }
          }
          for (let k = 0; k < 3; k++) acc[k] += c[k];
        }
      }
      for (let k = 0; k < 3; k++) raw[row + 1 + i * 3 + k] = Math.round(acc[k] / (SS * SS));
    }
  }
  return raw;
}

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const t = Buffer.from(type, 'ascii');
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([t, data])));
  return Buffer.concat([len, t, data, crc]);
}
function png(size) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 2; // 8 bit, RGB (không kênh alpha: luôn đục)
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(render(size), { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const dir = fileURLToPath(new URL('../icons/', import.meta.url));
mkdirSync(dir, { recursive: true });
for (const [name, size] of [['icon-180.png', 180], ['icon-192.png', 192], ['icon-512.png', 512], ['icon-maskable-512.png', 512]]) {
  writeFileSync(dir + name, png(size));
  console.log('icons/' + name);
}
