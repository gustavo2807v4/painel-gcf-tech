// Gera public/icon-192.png e public/icon-512.png sem dependências (encoder PNG mínimo).
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const CRC = new Uint32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
};

const BG = [10, 10, 11];
const RING = [245, 158, 11];
const BARS = [
  { x: 0.352, w: 0.074, h: 0.121, c: [251, 191, 36] },
  { x: 0.463, w: 0.074, h: 0.203, c: [245, 158, 11] },
  { x: 0.574, w: 0.074, h: 0.289, c: [217, 119, 6] },
];
const BASE = 0.633;

// Cor de um ponto (u, v) em [0,1] — ícone "full bleed" (serve como maskable).
function color(u, v) {
  const d = Math.hypot(u - 0.5, v - 0.5);
  if (d > 0.3 && d < 0.358) return RING;
  for (const b of BARS) if (u >= b.x && u <= b.x + b.w && v <= BASE && v >= BASE - b.h) return b.c;
  return BG;
}

function png(size) {
  const SS = 4;
  const raw = Buffer.alloc(size * (size * 3 + 1));
  let o = 0;
  for (let y = 0; y < size; y++) {
    raw[o++] = 0;
    for (let x = 0; x < size; x++) {
      let r = 0, g = 0, b = 0;
      for (let sy = 0; sy < SS; sy++)
        for (let sx = 0; sx < SS; sx++) {
          const c = color((x + (sx + 0.5) / SS) / size, (y + (sy + 0.5) / SS) / size);
          r += c[0]; g += c[1]; b += c[2];
        }
      const n = SS * SS;
      raw[o++] = Math.round(r / n); raw[o++] = Math.round(g / n); raw[o++] = Math.round(b / n);
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 2; // 8 bits, RGB
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

for (const s of [192, 512]) {
  writeFileSync(new URL(`../public/icon-${s}.png`, import.meta.url), png(s));
  console.log(`public/icon-${s}.png`);
}
