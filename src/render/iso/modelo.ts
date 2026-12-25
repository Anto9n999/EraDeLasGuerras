// MUESTRA (estética isométrica): modelador pequeño en 3D que acaba en pixel art. Se montan caras, bolas y cilindros; se pintan con
// profundidad, sol, sombras reales y paletas cortas, y se repasan los contornos. Sin canvas: devuelve los píxeles (sirve en Node y en el navegador).
export type V3 = [number, number, number];
/** lo que hay en un punto de una cara: paleta y cuánto se aclara u oscurece (en pasos de paleta); null = hueco; fijo = no le afecta la luz */
export type Punto = { m: string[]; t: number; fijo?: boolean } | null;
export type Tinta = (u: number, v: number) => Punto;
export interface Cara { o: V3; u: V3; v: V3; lu: number; lv: number; n: V3; g: number; s: Tinta; sombra: boolean; q: number }
interface Bola { c: V3; r: number; g: number; s: Tinta; sombra: boolean; q: number }

export const ALTO = 0.92, VISTA: V3 = nor([1, 1, 1 / ALTO]), SOL: V3 = nor([0.3, 0.62, 0.8]), DER: V3 = nor([1, -1, 0]), ARR: V3 = cruz(VISTA, DER);
export function nor(a: V3): V3 { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
export function cruz(a: V3, b: V3): V3 { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
const pto = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const giro = (p: V3, r: number): V3 => (r === 0 ? p : r === 1 ? [-p[1], p[0], p[2]] : r === 2 ? [-p[0], -p[1], p[2]] : [p[1], -p[0], p[2]]);
export const azar = (a: number, b: number, s = 0) => { let h = (Math.floor(a) * 374761393 + Math.floor(b) * 668265263 + s * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const liso = (m: string[], t = 0): Tinta => () => ({ m, t });

export class Escena {
  /** a la vista para poder romper lo montado (tres/derrumbe.ts) */ caras: Cara[] = []; bolas: Bola[] = []; private g = 0; private tr: { d: V3; r: number } = { d: [0, 0, 0], r: 0 };
  /** número que se guarda en cada píxel (qué edificio es, si es agua…) */
  marca = 0;
  /** monta algo desplazado y girado (r = cuartos de vuelta) */
  en(d: V3, r: number, f: () => void) { const a = this.tr; this.tr = { d: this.a(d), r: (a.r + r) & 3 }; f(); this.tr = a; }
  private a(p: V3): V3 { const q = giro(p, this.tr.r), d = this.tr.d; return [q[0] + d[0], q[1] + d[1], q[2] + d[2]]; }
  /** empieza un objeto nuevo: entre objetos distintos se marca el contorno */
  objeto() { this.g++; return this; }
  cara(o: V3, u: V3, v: V3, n: V3, s: Tinta, sombra = true) { const lu = Math.hypot(...u), lv = Math.hypot(...v); if (lu > 0.01 && lv > 0.01) this.caras.push({ o: this.a(o), u: giro(nor(u), this.tr.r), v: giro(nor(v), this.tr.r), lu, lv, n: giro(nor(n), this.tr.r), g: this.g, s, sombra, q: this.marca }); }
  bola(c: V3, r: number, s: Tinta, sombra = true) { this.bolas.push({ c: this.a(c), r, g: this.g, s, sombra, q: this.marca }); }
  /** cambia la forma de pintar de todo lo montado */
  envolver(f: (s: Tinta) => Tinta) { for (const c of [...this.caras, ...this.bolas]) c.s = f(c.s); }
  /** corre de lado todo lo montado */
  mover(x: number, y: number) { for (const c of this.caras) c.o = [c.o[0] + x, c.o[1] + y, c.o[2]]; for (const b of this.bolas) b.c = [b.c[0] + x, b.c[1] + y, b.c[2]]; }
  /** agranda todo lo montado (con su dibujo) respecto al (0,0,0) */
  escalar(k: number) { const f = (s: Tinta): Tinta => (u, v) => s(u / k, v / k); for (const c of this.caras) { c.o = c.o.map((q) => q * k) as V3; c.lu *= k; c.lv *= k; c.s = f(c.s); } for (const b of this.bolas) { b.c = b.c.map((q) => q * k) as V3; b.r *= k; } }
  /** caja recta; `s` recibe la cara ('x' lados ±x, 'y' lados ±y, 'z' arriba); u a lo largo, v hacia abajo desde arriba */
  caja(a: V3, b: V3, s: (cara: 'x' | 'y' | 'z') => Tinta) {
    const [x0, x1] = [Math.min(a[0], b[0]), Math.max(a[0], b[0])], [y0, y1] = [Math.min(a[1], b[1]), Math.max(a[1], b[1])], [z0, z1] = [Math.min(a[2], b[2]), Math.max(a[2], b[2])], X = x1 - x0, Y = y1 - y0, Z = z0 - z1;
    for (const x of [x0, x1]) this.cara([x, y0, z1], [0, Y, 0], [0, 0, Z], [x === x0 ? -1 : 1, 0, 0], s('x'));
    for (const y of [y0, y1]) this.cara([x0, y, z1], [X, 0, 0], [0, 0, Z], [0, y === y0 ? -1 : 1, 0], s('y'));
    this.cara([x0, y0, z1], [X, 0, 0], [0, Y, 0], [0, 0, 1], s('z'));
  }
  /** cilindro a lo largo de un eje, con radio variable (barriles, troncos, macetas) */
  cilindro(c: V3, eje: 0 | 1 | 2, largo: number, radio: (t: number) => number, lado: Tinta, tapa: Tinta, trozos = 1) {
    const N = Math.max(14, Math.round(radio(0) * 1.3)), e1 = (eje + 1) % 3, e2 = (eje + 2) % 3, at = (l: number, a: number, r: number): V3 => { const p: V3 = [...c]; p[eje] += l; p[e1] += Math.cos(a) * r; p[e2] += Math.sin(a) * r; return p; };
    for (let k = 0; k < trozos; k++) { const l0 = (k / trozos) * largo, dl = largo / trozos, r = radio((k + 0.5) / trozos);
      for (let i = 0; i < N; i++) { const a0 = (i / N) * 2 * Math.PI, a1 = ((i + 1) / N) * 2 * Math.PI, p = at(l0, a0, r), q = at(l0, a1, r), n: V3 = [0, 0, 0], v: V3 = [0, 0, 0]; n[e1] = Math.cos((a0 + a1) / 2); n[e2] = Math.sin((a0 + a1) / 2); v[eje] = dl + 0.02;
        const w = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); this.cara(p, [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v, n, (u, vv) => lado(i * w + u, l0 + vv)); } }
    for (const l of [0, largo]) { const r = radio(l ? 1 : 0), o = at(l, 0, 0), u: V3 = [0, 0, 0], v: V3 = [0, 0, 0], n: V3 = [0, 0, 0]; o[e1] -= r; o[e2] -= r; u[e1] = 2 * r; v[e2] = 2 * r; n[eje] = l ? 1 : -1; this.cara(o, u, v, n, (a, b) => { const d = Math.hypot(a - r, b - r); return d > r ? null : tapa(d, r); }); }
  }

  /** vista 0-3 (gira 90° cada vez). Devuelve los píxeles y dónde cae el punto (0,0,0) */
  pintar(vista = 0, sil = '#1b1a38', sinBorde?: string[]): { w: number; h: number; px: Uint8ClampedArray; prof: Float32Array; marca: Uint8Array; ox: number; oy: number } {
    const R = (p: V3) => giro(p, vista), caras = this.caras.map((c) => ({ ...c, o: R(c.o), u: R(c.u), v: R(c.v), n: R(c.n) })), bolas = this.bolas.map((b) => ({ ...b, c: R(b.c) }));
    const X = (p: V3) => p[0] - p[1], Y = (p: V3) => (p[0] + p[1]) / 2 - p[2] * ALTO, mas = (o: V3, u: V3, a: number, v: V3, b: number): V3 => [o[0] + u[0] * a + v[0] * b, o[1] + u[1] * a + v[1] * b, o[2] + u[2] * a + v[2] * b];
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const ver = (x: number, y: number, r = 0) => { x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r); };
    for (const c of caras) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const p = mas(c.o, c.u, a * c.lu, c.v, b * c.lv); ver(X(p), Y(p)); }
    for (const b of bolas) ver(X(b.c), Y(b.c), b.r * 1.3);
    x0 = Math.floor(x0) - 2; y0 = Math.floor(y0) - 2; const w = Math.ceil(x1) + 3 - x0, h = Math.ceil(y1) + 3 - y0, N = w * h;

    // mapa de sombras: todo se proyecta al suelo siguiendo el sol y se guarda lo más alto
    const kx = SOL[0] / SOL[2], ky = SOL[1] / SOL[2], S = 2; let m = 0; for (const c of caras) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const p = mas(c.o, c.u, a * c.lu, c.v, b * c.lv); m = Math.max(m, Math.abs(p[0] - p[2] * kx), Math.abs(p[1] - p[2] * ky)); }
    for (const b of bolas) m = Math.max(m, Math.abs(b.c[0] - b.c[2] * kx) + b.r, Math.abs(b.c[1] - b.c[2] * ky) + b.r);
    const T = Math.ceil(m + 4) * 2 * S, som = new Float32Array(T * T).fill(-1e9), sx = (p: V3) => (p[0] - p[2] * kx) * S + T / 2, sy = (p: V3) => (p[1] - p[2] * ky) * S + T / 2;
    const poner = (i: number, j: number, z: number) => { if (i >= 0 && j >= 0 && i < T && j < T && z > som[j * T + i]) som[j * T + i] = z; };
    for (const c of caras) if (c.sombra) barrer(sx(c.o), sy(c.o), sx(mas(c.o, c.u, 1, c.v, 0)) - sx(c.o), sy(mas(c.o, c.u, 1, c.v, 0)) - sy(c.o), sx(mas(c.o, c.u, 0, c.v, 1)) - sx(c.o), sy(mas(c.o, c.u, 0, c.v, 1)) - sy(c.o), c.lu, c.lv, T, T, (i, j, a, b) => { if (c.s(a, b)) poner(i, j, c.o[2] + c.u[2] * a + c.v[2] * b); });
    for (const b of bolas) if (b.sombra) { const r = b.r * S, cx = sx(b.c), cy = sy(b.c); for (let j = Math.floor(cy - r); j <= cy + r; j++) for (let i = Math.floor(cx - r); i <= cx + r; i++) if (Math.hypot(i - cx, j - cy) < r) poner(i, j, b.c[2]); }
    const luz = (p: V3, n: V3) => { const d = pto(n, SOL); if (d <= 0) return 1.25 + d * 0.5; let tapado = 0; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const i = Math.floor(sx(p) - 0.5) + a, j = Math.floor(sy(p) - 0.5) + b; if (i >= 0 && j >= 0 && i < T && j < T && som[j * T + i] > p[2] + 1.6) tapado++; } return 1.6 + (tapado >= 2 ? 0.25 * d : 3.2 * d); };

    const prof = new Float32Array(N).fill(-1e9), tono = new Float32Array(N), pal: (string[] | null)[] = new Array(N).fill(null), gru = new Int32Array(N).fill(-1), nx = new Float32Array(N), ny = new Float32Array(N), fijo = new Uint8Array(N), mar = new Uint8Array(N);
    const punto = (i: number, d: number, s: NonNullable<Punto>, l: number, g: number, n: V3, q: number) => { mar[i] = q; prof[i] = d; pal[i] = s.m; tono[i] = s.fijo ? s.t : l + s.t; fijo[i] = s.fijo ? 1 : 0; gru[i] = g; nx[i] = n[0]; ny[i] = n[1]; };
    for (const c of caras) { if (pto(c.n, VISTA) < 0.02) continue; const o = c.o, a1 = mas(o, c.u, 1, c.v, 0), b1 = mas(o, c.u, 0, c.v, 1);
      barrer(X(o) - x0, Y(o) - y0, X(a1) - X(o), Y(a1) - Y(o), X(b1) - X(o), Y(b1) - Y(o), c.lu, c.lv, w, h, (i, j, a, b) => { const p = mas(o, c.u, a, c.v, b), d = pto(p, VISTA), k = j * w + i; if (d <= prof[k]) return; const s = c.s(a, b); if (s) punto(k, d, s, luz(p, c.n), c.g, c.n, c.q); }); }
    for (const b of bolas) { const cx = X(b.c) - x0, cy = Y(b.c) - y0, r = b.r * 1.22, d0 = pto(b.c, VISTA); for (let j = Math.max(0, Math.floor(cy - r)); j <= Math.min(h - 1, cy + r); j++) for (let i = Math.max(0, Math.floor(cx - r)); i <= Math.min(w - 1, cx + r); i++) { const dx = (i + 0.5 - cx) / r, dy = (j + 0.5 - cy) / r, q = dx * dx + dy * dy; if (q >= 1) continue; const f = Math.sqrt(1 - q), n: V3 = [0, 1, 2].map((e) => DER[e] * dx - ARR[e] * dy + VISTA[e] * f) as V3, d = d0 + f * b.r, k = j * w + i; if (d <= prof[k]) continue; const s = b.s(i, j); if (s) punto(k, d, s, luz([b.c[0] + n[0] * b.r, b.c[1] + n[1] * b.r, b.c[2] + n[2] * b.r], n), b.g, n, b.q); } }

    // contornos: quien queda detrás de otro objeto se oscurece; las aristas salientes de un mismo objeto se aclaran
    const px = new Uint8ClampedArray(N * 4), hex = (c: string) => [1, 3, 5].map((e) => parseInt(c.slice(e, e + 2), 16)), sl = hex(sil), VEC = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = j * w + i, P = pal[k]; let c: number[] | null = null;
      if (!P) { if (VEC.some(([a, b]) => i + a >= 0 && i + a < w && j + b >= 0 && j + b < h && pal[(j + b) * w + i + a] && pal[(j + b) * w + i + a] !== sinBorde)) c = sl; }
      else { let t = tono[k]; for (const [a, b] of VEC) { const q = (j + b) * w + i + a; if (i + a < 0 || i + a >= w || !pal[q]) continue; const dd = prof[q] - prof[k];
          if (gru[q] !== gru[k] && dd > 2.2) t = Math.min(t, dd > 7 ? 0 : 0.8); else if (gru[q] === gru[k] && !fijo[k] && Math.abs(dd) < 2.5 && a === 1 && ny[k] - ny[q] > 0.6 && nx[q] - nx[k] > 0.6) t += 0.9; }
        c = hex(P[Math.max(0, Math.min(P.length - 1, Math.round(t)))]); }
      if (c) { px[k * 4] = c[0]; px[k * 4 + 1] = c[1]; px[k * 4 + 2] = c[2]; px[k * 4 + 3] = 255; } }
    return { w, h, px, prof, marca: mar, ox: -x0, oy: -y0 };
  }
}
/** recorre los píxeles de un paralelogramo y da las medidas (a, b) de cada uno */
function barrer(ox: number, oy: number, ux: number, uy: number, vx: number, vy: number, lu: number, lv: number, w: number, h: number, f: (i: number, j: number, a: number, b: number) => void) {
  const det = ux * vy - uy * vx; if (Math.abs(det) < 1e-4) return;
  const xs = [ox, ox + ux * lu, ox + vx * lv, ox + ux * lu + vx * lv], ys = [oy, oy + uy * lu, oy + vy * lv, oy + uy * lu + vy * lv];
  for (let j = Math.max(0, Math.floor(Math.min(...ys))); j <= Math.min(h - 1, Math.ceil(Math.max(...ys))); j++) for (let i = Math.max(0, Math.floor(Math.min(...xs))); i <= Math.min(w - 1, Math.ceil(Math.max(...xs))); i++) {
    const dx = i + 0.5 - ox, dy = j + 0.5 - oy, a = (dx * vy - dy * vx) / det, b = (ux * dy - uy * dx) / det; if (a >= -0.01 && b >= -0.01 && a <= lu + 0.01 && b <= lv + 0.01) f(i, j, a, b); }
}
