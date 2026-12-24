// Láminas de los efectos de combate en PNG: node scripts/efectos/banco.mjs carpeta [filtro]. Ver laminas.ts.
import { build } from 'vite';
import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
const [sal = 'laminas', filtro = ''] = process.argv.slice(2);
const r = await build({ configFile: false, logLevel: 'error', build: { write: false, minify: false, ssr: new URL('laminas.ts', import.meta.url).pathname } });
const js = [r].flat()[0].output[0].code;
const m = await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'));
const tabla = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc = (b) => { let c = 0xffffffff; for (const v of b) c = tabla[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const trozo = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), c = Buffer.alloc(4); l.writeUInt32BE(d.length); c.writeUInt32BE(crc(b)); return Buffer.concat([l, b, c]); };
mkdirSync(sal, { recursive: true });
for (const { nombre, W, H, d, ms } of m.laminas(filtro)) {
  const px = Buffer.from(d.buffer), f = Buffer.alloc((W * 4 + 1) * H); for (let y = 0; y < H; y++) px.copy(f, y * (W * 4 + 1) + 1, y * W * 4, (y + 1) * W * 4);
  const h = Buffer.alloc(13); h.writeUInt32BE(W, 0); h.writeUInt32BE(H, 4); h[8] = 8; h[9] = 6;
  writeFileSync(`${sal}/${nombre}.png`, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), trozo('IHDR', h), trozo('IDAT', deflateSync(f)), trozo('IEND', Buffer.alloc(0))]));
  console.log(nombre, W + 'x' + H, ms.toFixed(2) + ' ms por dibujo');
}
