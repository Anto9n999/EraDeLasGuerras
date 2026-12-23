// Vista previa del mundo procedural en PNG (no forma parte de los tests normales).
// Uso: MAPA=1 npx vitest run scripts/mapa.test.ts  → e2e-out/mapa-mundo.png y mapa-zona.png
import { it } from 'vitest';
import { writeFileSync, mkdirSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import * as M from '../src/mundo/mundo';
import { T } from '../src/mundo/mundo';

const COL = [
  '#1d4a85', '#3577bd', '#3a86c4', '#4592cf', '#e6d28e', '#67a845', '#3f7f34', '#2f6c2c', '#8fb05a',
  '#8d8070', '#eef2f6', '#e2c172', '#b9b25a', '#aebcaa', '#4f6a42', '#54413b', '#d8ecf5', '#5fb7c9', '#8a5a3a', '#c9c2b4', '#bfe6ff',
].map((h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);

function png(w: number, h: number, rgb: Uint8Array) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 3 + 1)] = 0; rgb.copy ? 0 : 0; Buffer.from(rgb.buffer, y * w * 3, w * 3).copy(raw, y * (w * 3 + 1) + 1); }
  const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
  const crc = (b: Buffer) => { let c = -1; for (const v of b) c = crcT[(c ^ v) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const chunk = (t: string, d: Buffer) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

it.skipIf(!process.env.MAPA)('vista previa del mundo', () => {
  mkdirSync('e2e-out', { recursive: true });
  const P = Number(process.env.PASO ?? 32), w = M.ANCHO / P, h = M.ALTO / P;
  const img = new Uint8Array(w * h * 3);
  const t0 = performance.now();
  const hist = new Array(M.NIVEL_MAX + 1).fill(0), tipos = new Array(M.NUM_TIPOS).fill(0);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const m = M.muestra(x * P + P / 2, y * P + P / 2);
      tipos[m.tipo]++;
      if (!M.esAgua(m.tipo)) hist[m.nivel]++;
      const k = M.esAgua(m.tipo) ? 1 : 0.82 + m.nivel * 0.05;
      const c = COL[m.tipo] ?? [150, 110, 150];
      img.set([Math.min(255, c[0] * k), Math.min(255, c[1] * k), Math.min(255, c[2] * k)], (y * w + x) * 3);
    }
  const ms = performance.now() - t0;
  writeFileSync('e2e-out/mapa-mundo.png', png(w, h, img));
  // los ríos encima (azul oscuro, más claro cuanto más alto va el agua) y los lagos en rojo
  const rios = Uint8Array.from(img);
  for (const sg of M.tramosDeRio()) {
    const L = sg.lv.length - 1;
    for (let s = 0; s <= L; s++) {
      const x = Math.floor((sg.ax + ((sg.bx - sg.ax) * s) / L) / P), y = Math.floor((sg.ay + ((sg.by - sg.ay) * s) / L) / P);
      if (x >= 0 && y >= 0 && x < w && y < h) rios.set([0, 20 + sg.lv[s] * 20, 120 + sg.lv[s] * 13], (y * w + x) * 3);
    }
  }
  for (const l of M.lagosDelMundo()) rios.set([230, 30, 30], (Math.floor(l.y / P) * w + Math.floor(l.x / P)) * 3);
  writeFileSync('e2e-out/mapa-rios.png', png(w, h, rios));
  const cs = M.caucesDelMundo();
  console.log(`ríos: ${cs.length} cauces · nacen en monte ${cs.filter((c) => c.fuente === 'monte').length}, en lago ${cs.filter((c) => c.fuente === 'lago').length} · lagos ${M.lagosDelMundo().length}`);
  console.log(`muestra(): ${((ms * 1000) / (w * h)).toFixed(2)} µs`);
  const tierra = hist.reduce((a, b) => a + b, 0);
  console.log('tierra', (tierra / (w * h) * 100).toFixed(1) + '%', 'niveles', hist.map((v) => (v / tierra * 100).toFixed(1)).join(' / '));
  console.log('tipos', tipos.map((v, i) => `${M.NOMBRE_TIPO[i]} ${(v / (w * h) * 100).toFixed(1)}`).join(', '));
  // zona de detalle alrededor del inicio (1 px = 1 casilla, con acantilados)
  const t1 = performance.now();
  const [ix, iy] = M.inicio();
  console.log('inicio', ix, iy, `${(performance.now() - t1).toFixed(0)} ms`);
  const Z = 512, zi = new Uint8Array(Z * Z * 3);
  const t2 = performance.now();
  let esc = 0, ac = 0;
  for (let y = 0; y < Z; y++)
    for (let x = 0; x < Z; x++) {
      const X = ix - Z / 2 + x, Y = iy - Z / 2 + y;
      const t = M.tipoEn(X, Y), n = M.nivelEn(X, Y);
      if (t === T.ESCALERA) esc++;
      if (t === T.ACANTILADO) ac++;
      const c = t === T.ACANTILADO || t === T.ESCALERA || t === T.CASCADA ? COL[t] : COL[M.sueloEn(X, Y)];
      const k = M.esAgua(t) ? 1 : 0.82 + n * 0.05;
      zi.set([Math.min(255, c[0] * k), Math.min(255, c[1] * k), Math.min(255, c[2] * k)], (y * Z + x) * 3);
      if (Math.abs(X - ix) < 2 && Math.abs(Y - iy) < 2) zi.set([255, 0, 0], (y * Z + x) * 3);
    }
  console.log(`trozos: ${((performance.now() - t2) / (Z * Z / 1024)).toFixed(2)} ms/trozo · escaleras ${esc} · acantilado ${ac}`);
  writeFileSync('e2e-out/mapa-zona.png', png(Z, Z, zi));
  const alc = M.alcanzables(ix, iy, 250);
  let pis = 0;
  for (let y = -250; y <= 250; y++) for (let x = -250; x <= 250; x++) if (M.VELOCIDAD[M.tipoEn(ix + x, iy + y)] > 0) pis++;
  console.log(`alcanzables desde el inicio (radio 250): ${alc} de ${pis} pisables (${(alc / pis * 100).toFixed(1)}%)`);
}, 600000);
