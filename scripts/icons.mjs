// Icons from the E of the signature: npm run icons (writes to public/, commit the results).
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const PUB = path.resolve(import.meta.dirname, '..', 'public');
const page = fs.readFileSync(path.resolve(import.meta.dirname, '..', 'src', 'home', 'page.html'), 'utf8');
const E = /<g id="ink"[^>]*>\s*<path[^>]*\sd="([^"]+)"/.exec(page)[1];
// The E sits in a box about 122 by 145 units, centred on 121, 99. thick: the smaller the icon, the heavier the pen.
const tile = (size, radius, thick = 15, fill = .62) => {
  const k = size * fill / 145;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" rx="${radius}" fill="#a7d4e4"/><path transform="translate(${size / 2} ${size / 2}) scale(${k.toFixed(4)}) translate(-119 -99)" d="${E}" fill="none" stroke="#11354d" stroke-width="${thick}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
};
const png = (size, radius = size * .24, thick, fill) => sharp(Buffer.from(tile(size, radius, thick, fill))).png().toBuffer();
fs.writeFileSync(path.join(PUB, 'favicon.svg'), tile(64, 16, 16, .7));
fs.writeFileSync(path.join(PUB, 'apple-touch-icon.png'), await png(180, 0, 13)); // iOS rounds the corners itself
fs.writeFileSync(path.join(PUB, 'icon-192.png'), await png(192, undefined, 13));
fs.writeFileSync(path.join(PUB, 'icon-512.png'), await png(512, undefined, 12));

// favicon.ico: a single 32x32 PNG wrapped in the ICO container (valid in every browser that asks for /favicon.ico).
const p32 = await png(32, 8, 17, .72);
const head = Buffer.alloc(22);
head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(1, 4);
head.writeUInt8(32, 6); head.writeUInt8(32, 7); head.writeUInt8(0, 8); head.writeUInt8(0, 9);
head.writeUInt16LE(1, 10); head.writeUInt16LE(32, 12); head.writeUInt32LE(p32.length, 14); head.writeUInt32LE(22, 18);
fs.writeFileSync(path.join(PUB, 'favicon.ico'), Buffer.concat([head, p32]));
console.log('favicon.svg, favicon.ico, apple-touch-icon.png, icon-192.png, icon-512.png written');
