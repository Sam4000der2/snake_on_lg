import { crc32, deflateSync } from 'node:zlib';

// Original 16-cell pixel drawing, rendered directly to an 80px PNG at build time.
export function makeIcon() {
  const size = 80;
  const pixels = Buffer.alloc((size * 3 + 1) * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const gx = Math.floor(x / 5);
      const gy = Math.floor(y / 5);
      const snake = (gy >= 3 && gy <= 5 && gx >= 3 && gx <= 12) ||
        (gx >= 10 && gx <= 12 && gy >= 5 && gy <= 9) ||
        (gy >= 8 && gy <= 10 && gx >= 4 && gx <= 12) ||
        (gx >= 3 && gx <= 5 && gy >= 9 && gy <= 12);
      const eye = gx === 4 && gy === 4;
      const color = snake && !eye ? [192, 226, 140] : [16, 39, 31];
      const offset = y * (size * 3 + 1) + 1 + x * 3;
      pixels.set(color, offset);
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8;
  header[9] = 2;
  const chunk = (name, data) => {
    const type = Buffer.from(name);
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length);
    const checksum = Buffer.alloc(4);
    checksum.writeUInt32BE(crc32(Buffer.concat([type, data])));
    return Buffer.concat([length, type, data, checksum]);
  };
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header), chunk('IDAT', deflateSync(pixels)), chunk('IEND', Buffer.alloc(0)),
  ]);
}
