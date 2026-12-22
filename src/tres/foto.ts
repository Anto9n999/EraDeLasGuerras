// FOTOS de los edificios para los menús: el mismo modelo de la ciudad, pintado en pequeño a mano (sin la tarjeta gráfica).
type V3 = [number, number, number];
interface CaraF { o: V3; u: V3; v: V3; n: V3; tx: number; ty: number; w: number; h: number }
interface BolaF { c: V3; r: number; tx: number; ty: number; w: number; h: number }
interface CuerpoF { caras: CaraF[]; bolas: BolaF[]; color: (c: CaraF | BolaF, a: number, b: number) => number[] | null }
/** pinta un modelo hecho de varias partes [cuerpo, dx, dy] en un lienzo de an x al */
export function foto(partes: [CuerpoF, number, number][], an = 68, al = 60): HTMLCanvasElement {
  const G = Math.PI / 4, T = 0.62, s = Math.sin(G), c = Math.cos(G), sA = Math.sin(T), cA = Math.cos(T), S: V3 = [0.62, -0.28, 0.73], X = an * 2, Y = al * 2;
  const pr = (p: V3, dx: number, dy: number): V3 => { const x = p[0] + dx, y = p[1] + dy; return [x * s - y * c, (x * c + y * s) * sA - p[2] * cA, (x * c + y * s) * cA + p[2] * sA]; };
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const mete = (p: V3, r = 0) => { x0 = Math.min(x0, p[0] - r); x1 = Math.max(x1, p[0] + r); y0 = Math.min(y0, p[1] - r); y1 = Math.max(y1, p[1] + r); };
  for (const [q, dx, dy] of partes) { for (const f of q.caras) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) mete(pr([0, 1, 2].map((i) => f.o[i] + f.u[i] * a + f.v[i] * b) as V3, dx, dy)); for (const b of q.bolas) mete(pr(b.c, dx, dy), b.r); }
  const k = Math.min((X - 6) / (x1 - x0), (Y - 6) / (y1 - y0)), ox = X / 2 - ((x0 + x1) / 2) * k, oy = Y / 2 - ((y0 + y1) / 2) * k, D = new Float32Array(X * Y).fill(-1e9), P = new Uint8Array(X * Y * 3);
  const pon = (i: number, z: number, r: number[], l: number) => { D[i] = z; P[i * 3] = Math.min(255, r[0] * l); P[i * 3 + 1] = Math.min(255, r[1] * l); P[i * 3 + 2] = Math.min(255, r[2] * (l * 0.92 + 0.08)); };
  for (const [q, dx, dy] of partes) {
    for (const f of q.caras) {
      const o = pr(f.o, dx, dy), u = pr(f.u, 0, 0), v = pr(f.v, 0, 0), a = o[0] * k + ox, b = o[1] * k + oy, ux = u[0] * k, uy = u[1] * k, vx = v[0] * k, vy = v[1] * k, det = ux * vy - uy * vx; if (Math.abs(det) < 0.02) continue;
      const luz = 0.66 + 0.5 * Math.max(0, f.n[0] * S[0] + f.n[1] * S[1] + f.n[2] * S[2]), xs = [a, a + ux, a + vx, a + ux + vx], ys = [b, b + uy, b + vy, b + uy + vy];
      for (let y = Math.max(0, Math.floor(Math.min(...ys))); y <= Math.min(Y - 1, Math.ceil(Math.max(...ys))); y++) for (let x = Math.max(0, Math.floor(Math.min(...xs))); x <= Math.min(X - 1, Math.ceil(Math.max(...xs))); x++) {
        const px = x + 0.5 - a, py = y + 0.5 - b, e = (px * vy - py * vx) / det, g = (ux * py - uy * px) / det; if (e < 0 || e >= 1 || g < 0 || g >= 1) continue;
        const z = o[2] + u[2] * e + v[2] * g, i = y * X + x; if (z <= D[i]) continue; const r = q.color(f, e * f.w, g * f.h); if (r) pon(i, z, r, luz);
      }
    }
    for (const f of q.bolas) { const o = pr(f.c, dx, dy), a = o[0] * k + ox, b = o[1] * k + oy, r = Math.max(0.7, f.r * k), col = q.color(f, 0, 0); if (!col) continue;
      for (let y = Math.max(0, Math.floor(b - r)); y <= Math.min(Y - 1, b + r); y++) for (let x = Math.max(0, Math.floor(a - r)); x <= Math.min(X - 1, a + r); x++) { const e = (x + 0.5 - a) / r, g = (y + 0.5 - b) / r, h = 1 - e * e - g * g; if (h < 0) continue; const z = o[2] + Math.sqrt(h) * f.r, i = y * X + x; if (z > D[i]) pon(i, z, col, 0.72 + 0.4 * Math.max(0, e * 0.55 - g * 0.6 + Math.sqrt(h) * 0.45)); } }
  }
  const cv = document.createElement('canvas'); cv.width = an; cv.height = al; const ctx = cv.getContext('2d')!, im = ctx.createImageData(an, al), hay = new Uint8Array(an * al);
  for (let y = 0; y < al; y++) for (let x = 0; x < an; x++) { let n = 0; const t = [0, 0, 0]; for (const i of [y * 2 * X + x * 2, y * 2 * X + x * 2 + 1, (y * 2 + 1) * X + x * 2, (y * 2 + 1) * X + x * 2 + 1]) if (D[i] > -1e8) { n++; t[0] += P[i * 3]; t[1] += P[i * 3 + 1]; t[2] += P[i * 3 + 2]; } if (n < 2) continue; hay[y * an + x] = 1; im.data.set([t[0] / n, t[1] / n, t[2] / n, 255], (y * an + x) * 4); }
  for (let y = 0; y < al; y++) for (let x = 0; x < an; x++) if (!hay[y * an + x] && ((x && hay[y * an + x - 1]) || (x < an - 1 && hay[y * an + x + 1]) || (y && hay[(y - 1) * an + x]) || (y < al - 1 && hay[(y + 1) * an + x]))) im.data.set([42, 26, 18, 255], (y * an + x) * 4); // contorno
  ctx.putImageData(im, 0, 0); return cv;
}
