// v0.99.386: animales y monstruos con VOLUMEN y el doble de píxeles. En vez de cajas, el cuerpo se modela con piezas redondas (músculos,
// cuello curvo, patas con rodilla y corvejón) sobre un búfer de profundidad: de ahí salen la luz, la sombra, los pliegues y el contorno.
// Sale de la misma ficha que el generador antiguo (`Dib`), así que mejora a todos a la vez.
import { hex, tono, OL, type Dib, type Rasgo } from './criaturas';
import { hereda, marcar } from './hd';
import { vestir, type Cana, type Cuerpo } from './bardasCuerpo';
import type { IdBarda } from '../juego/bardas';

const Z = 2; // píxeles por cada píxel del juego
export type P2 = [number, number];
export const mez = (a: number, b: number, t: number) => a + (b - a) * t;
const azar = (x: number, y: number) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
type Rampa = number[][];
const rampas = new Map<string, Rampa>();
/** Siete tonos de sombra a luz: las sombras tiran a azul y las luces a cálido (así se ve vivo y no «el mismo color más oscuro»). */
function rampa(c: string): Rampa {
  let r = rampas.get(c); if (r) return r;
  const b = hex(c), L = (b[0] * 0.3 + b[1] * 0.59 + b[2] * 0.11) / 255, luz = L > 0.8 ? 0.6 : 1;
  const m = (k: number, t: number[], q: number) => b.map((v, i) => Math.max(0, Math.min(255, Math.round((v * k) * (1 - q) + t[i] * q))));
  r = [m(0.42, [30, 20, 60], 0.25), m(0.6, [40, 30, 80], 0.17), m(0.79, [60, 50, 100], 0.09), b, m(1.06, [255, 240, 190], 0.13 * luz), m(1.1, [255, 246, 210], 0.28 * luz), m(1.12, [255, 252, 235], 0.5 * luz)];
  if (rampas.size > 900) rampas.clear();
  rampas.set(c, r); return r;
}
export interface Op { z?: number; vientre?: string; textura?: 'escama' | 'pelo' | 'lana' | 'roca' | 'liso'; suave?: number; dibujo?: boolean;
  /** piezas de armadura: nombre propio del material, qué trozo se queda y de qué color (y con cuánta luz) va cada píxel, en casillas del dibujo */ clave?: string; corta?: (x: number, y: number) => boolean; pinta?: (x: number, y: number, luz: number) => [string, number] }

export class Modelo {
  W: number; H: number; z: Float32Array; nx: Float32Array; ny: Float32Array; nz: Float32Array; mat: Int16Array; grupo: Uint8Array;
  mats: { r: Rampa; v?: Rampa; t: string; dib: boolean; pinta?: Op['pinta'] }[] = []; ids = new Map<string, number>();
  constructor(public w: number, public h: number, private Z = 2) {
    this.W = Math.ceil((w + 2) * this.Z); this.H = Math.ceil((h + 2) * this.Z); const n = this.W * this.H;
    this.z = new Float32Array(n).fill(-99); this.nx = new Float32Array(n); this.ny = new Float32Array(n); this.nz = new Float32Array(n); this.mat = new Int16Array(n).fill(-1); this.grupo = new Uint8Array(n);
  }
  private material(c: string, o: Op) {
    const k = `${c}|${o.vientre ?? ''}|${o.textura ?? ''}|${o.dibujo ? 1 : 0}|${o.clave ?? ''}`; let i = this.ids.get(k);
    if (i === undefined) { i = this.mats.length; this.mats.push({ r: rampa(c), v: o.vientre ? rampa(o.vientre) : undefined, t: o.textura ?? 'liso', dib: !!o.dibujo, pinta: o.pinta }); this.ids.set(k, i); }
    return i;
  }
  /** Cápsula con radios distintos en cada punta: la pieza básica (músculo, hueso, cuello…). */
  cap(x0: number, y0: number, r0: number, x1: number, y1: number, r1: number, c: string, o: Op = {}) {
    const m = this.material(c, o), zo = o.z ?? 0, S = o.suave ?? 1.1, g = Math.round(zo * 4) + 128;
    x0 = (x0 + 1) * this.Z; y0 = (y0 + 1) * this.Z; x1 = (x1 + 1) * this.Z; y1 = (y1 + 1) * this.Z; r0 *= this.Z; r1 *= this.Z;
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, pelo = o.textura === 'pelo', W = this.W;
    for (let y = Math.max(0, Math.floor(Math.min(y0, y1) - R)); y <= Math.min(this.H - 1, Math.ceil(Math.max(y0, y1) + R)); y++)
      for (let x = Math.max(0, Math.floor(Math.min(x0, x1) - R)); x <= Math.min(W - 1, Math.ceil(Math.max(x0, x1) + R)); x++) {
        const px = x + 0.5, py = y + 0.5; let t = ((px - x0) * dx + (py - y0) * dy) / L2; t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = px - (x0 + dx * t), ey = py - (y0 + dy * t); let r = r0 + (r1 - r0) * t;
        if (pelo && r > 2.4) r += azar(x >> 1, y >> 1) * 1.7 - 0.7;
        const d2 = ex * ex + ey * ey; if (d2 > r * r || r < 0.3 || (o.corta && !o.corta(px / this.Z - 1, py / this.Z - 1))) continue;
        const zz = Math.sqrt(r * r - d2), k = y * W + x, zn = zz / this.Z + zo * 2, a = this.z[k];
        let nx = ex / r, ny = ey / r, nz = zz / r;
        if (this.grupo[k] === g && this.mat[k] >= 0) { // misma zona del cuerpo: las piezas se funden, sin costura
          const f = Math.max(0, Math.min(1, 0.5 + (zn - a) / (2 * S)));
          nx = mez(this.nx[k], nx, f); ny = mez(this.ny[k], ny, f); nz = mez(this.nz[k], nz, f);
          if (f > 0) { this.nx[k] = nx; this.ny[k] = ny; this.nz[k] = nz; if (zn > a) { this.z[k] = zn; this.mat[k] = m; } }
        } else if (zn > a) { this.z[k] = zn; this.nx[k] = nx; this.ny[k] = ny; this.nz[k] = nz; this.mat[k] = m; this.grupo[k] = g; }
      }
  }
  bola(x: number, y: number, r: number, c: string, o: Op = {}) { this.cap(x, y, r, x + 0.01, y, r, c, o); }
  /** Curva suave por varios puntos con radio que cambia (cuellos, colas, trompas). */
  curva(p: P2[], r0: number, r1: number, c: string, o: Op = {}, n = 10) {
    const q = (t: number): P2 => { let v = p; while (v.length > 1) { const s: P2[] = []; for (let i = 0; i < v.length - 1; i++) s.push([mez(v[i][0], v[i + 1][0], t), mez(v[i][1], v[i + 1][1], t)]); v = s; } return v[0]; };
    let a = q(0); for (let i = 1; i <= n; i++) { const b = q(i / n); this.cap(a[0], a[1], mez(r0, r1, (i - 1) / n), b[0], b[1], mez(r0, r1, i / n), c, o); a = b; }
  }
  /** Triángulo plano (membranas, placas, orejas). `luz` -1…1 lo aclara u oscurece. */
  tri(a: P2, b: P2, c: P2, col: string, z = 0, luz = 0) {
    const m = this.material(col, {}), g = Math.round(z * 4) + 128, [A, B, C] = [a, b, c].map(([x, y]) => [(x + 1) * this.Z, (y + 1) * this.Z]);
    const ar = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]); if (Math.abs(ar) < 0.01) return;
    for (let y = Math.max(0, Math.floor(Math.min(A[1], B[1], C[1]))); y <= Math.min(this.H - 1, Math.ceil(Math.max(A[1], B[1], C[1]))); y++)
      for (let x = Math.max(0, Math.floor(Math.min(A[0], B[0], C[0]))); x <= Math.min(this.W - 1, Math.ceil(Math.max(A[0], B[0], C[0]))); x++) {
        const px = x + 0.5, py = y + 0.5, u = ((B[0] - px) * (C[1] - py) - (B[1] - py) * (C[0] - px)) / ar, v = ((C[0] - px) * (A[1] - py) - (C[1] - py) * (A[0] - px)) / ar;
        if (u < -0.02 || v < -0.02 || u + v > 1.02) continue;
        const k = y * this.W + x, zn = z * 2 + 0.5; if (zn < this.z[k]) continue;
        this.z[k] = zn; this.mat[k] = m; this.grupo[k] = g; this.nx[k] = -0.35 * luz; this.ny[k] = -0.62 * luz; this.nz[k] = 0.72;
      }
  }
  /** Pasa el modelo a píxeles: luz de arriba a la izquierda en 7 tonos, tripa, textura, pliegues y contorno. */
  pintar(marcaDe?: (x: number, y: number, ny: number) => string | undefined): { c: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
    const { W, H } = this, c = document.createElement('canvas'); c.width = W; c.height = H; const ctx = c.getContext('2d', { willReadFrequently: true })!, im = ctx.createImageData(W, H), d = im.data, ol = hex(OL);
    const hay = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && this.mat[y * W + x] >= 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const k = y * W + x, o = k * 4, m = this.mat[k];
      if (m < 0) { if (hay(x - 1, y) || hay(x + 1, y) || hay(x, y - 1) || hay(x, y + 1)) { const j = hay(x, y + 1) ? k + W : hay(x + 1, y) ? k + 1 : hay(x, y - 1) ? k - W : k - 1, r = this.mats[this.mat[j]].r[0]; for (let i = 0; i < 3; i++) d[o + i] = r[i] * 0.4 + ol[i] * 0.5; d[o + 3] = 255; } continue; }
      const M = this.mats[m]; let nx = this.nx[k], ny = this.ny[k], nz = this.nz[k];
      if (M.t === 'roca') { nx = Math.round(nx * 1.6) / 1.6; ny = Math.round(ny * 1.6) / 1.6; nz = Math.round(nz * 2) / 2; }
      let l = -nx * 0.42 - ny * 0.72 + nz * 0.52, r = M.r;
      if (M.v && ny > 0.42) { r = M.v; l += 0.24; } // la tripa, con su color
      const mc = M.dib && marcaDe ? marcaDe(x / this.Z - 1, y / this.Z - 1, ny) : undefined; if (mc && r === M.r) r = rampa(mc);
      if (M.pinta) { const [c, q] = M.pinta((x + 0.5) / this.Z - 1, (y + 0.5) / this.Z - 1, l); r = rampa(c); l = q; }
      if (M.t === 'escama' && l > -0.05 && l < 0.85) { if ((x + (y >> 1) * 2) % 4 === 0 && y % 2 === 0 && azar(x, y) < 0.5) l -= 0.2; }
      else if (M.t === 'pelo') { const h = azar(x, y >> 2); if (h < 0.2) l -= 0.17; else if (h > 0.86) l += 0.15; }
      else if (M.t === 'lana') { const h = Math.sin(x * 1.25 + Math.sin(y * 0.9) * 1.5) * Math.sin(y * 1.25); l += h * 0.16; }
      else if (M.t === 'roca') { if (azar(x >> 1, y >> 1) < 0.13) l -= 0.2; }
      let q = l < -0.38 ? 0 : l < -0.08 ? 1 : l < 0.22 ? 2 : l < 0.6 ? 3 : l < 0.8 ? 4 : l < 0.95 ? 5 : 6;
      // pliegue: donde una pieza queda claramente por delante de otra, la de detrás lleva una línea de sombra
      const z = this.z[k], bajo = (xx: number, yy: number) => hay(xx, yy) && this.grupo[yy * W + xx] !== this.grupo[k] && this.z[yy * W + xx] > z + 0.5;
      if (bajo(x + 1, y) || bajo(x - 1, y) || bajo(x, y - 1) || bajo(x, y + 1)) q = Math.max(0, Math.min(q - 2, 1));
      const col = r[q]; d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
    }
    ctx.putImageData(im, 0, 0); return { c, ctx };
  }
}

const MAMIFERO: Rasgo[] = ['orejas', 'orejas-largas', 'lana', 'pelaje', 'melena', 'crin', 'astas', 'trompa', 'hocico-rosa', 'ubre', 'barba', 'mechon', 'cola-corta'];
const ROJO = '#d8342a', MARFIL = '#f6ead2', ETER = ['#ff6ad0', '#6ab4ff', '#a45aff'];

/** Ala de membrana (dragones, murciélagos) o de plumas, desde el hombro (x, y). */
function ala(m: Modelo, d: Dib, x: number, y: number, s: number, arriba: boolean, z: number, lejos: boolean, plumas: boolean) {
  if (plumas) { // brazo corto y plumas en abanico: remeras largas desde la muñeca, secundarias desde el brazo y cobertoras encima
    const c1 = lejos ? tono(d.c1, -0.32) : d.c1, c2 = lejos ? tono(d.c2, -0.3) : d.c2, a0 = arriba ? -1.75 : -2.55, a1 = arriba ? -3.0 : -3.55, k = arriba ? Math.min(1, (y - 1) / (s * 0.98)) : 1;
    const wx = x - s * (arriba ? 0.02 : 0.2), wy = y - s * (arriba ? 0.42 : 0.3) * k, n = Math.max(5, Math.round(3 + s * 0.28)), g = s * 0.045 + 0.34;
    for (let i = 0; i < n; i++) { const t = i / (n - 1), a = mez(a0, a1, t), l = s * (0.62 - t * 0.12); m.cap(wx, wy, g, Math.max(0.6, wx + Math.cos(a) * l), Math.max(0.6, wy + Math.sin(a) * l * k), g * 0.75, i % 2 ? c2 : tono(c2, -0.16), { z: z + i * 0.04, suave: 0.15 }); }
    for (let i = 0; i < n; i++) { const t = i / (n - 1), px = mez(wx, x, t), py = mez(wy, y, t), a = mez(a1, a1 - 0.25, t), l = s * mez(0.5, 0.42, t); m.cap(px, py, g, Math.max(0.6, px + Math.cos(a) * l), py + Math.sin(a) * l, g * 0.8, i % 2 ? tono(c2, -0.1) : c2, { z: z + 0.3 + i * 0.03, suave: 0.15 }); }
    for (let i = 0; i < n; i++) { const t = i / (n - 1), px = mez(wx, x, t), py = mez(wy, y, t), a = mez((a0 + a1) / 2, a1, Math.min(1, t * 1.6)); m.cap(px, py, g * 1.1, px + Math.cos(a) * s * 0.2, py + Math.sin(a) * s * 0.2, g * 0.9, tono(c1, i % 2 ? 0 : 0.08), { z: z + 0.7, suave: 0.4 }); }
    m.cap(x, y, g * 1.25, wx, wy, g, c1, { z: z + 0.8 }); return;
  }
  const kv = Math.min(1, (y - 1.5) / (s * 1.12)), mem = lejos ? tono(d.c2, -0.3) : d.c2, hueso = lejos ? tono(d.c1, -0.3) : d.c1;
  const P = (fx: number, fy: number): P2 => [Math.max(0, x + s * fx), y + s * fy * (fy < 0 ? kv : 1)];
  const E = arriba ? P(0.2, -0.5) : P(0.12, -0.34), W = arriba ? P(-0.02, -1.06) : P(-0.2, -0.66);
  const F = arriba ? [P(-0.62, -1.02), P(-0.86, -0.62), P(-0.74, -0.2), P(-0.34, 0.06)] : [P(-0.92, -0.5), P(-1, -0.14), P(-0.74, 0.12), P(-0.34, 0.16)];
  const B = P(0.02, 0.06);
  {
    const pts = [W, ...F]; const mid = (a: P2, b: P2): P2 => [mez((a[0] + b[0]) / 2, W[0], 0.2), mez((a[1] + b[1]) / 2, W[1], 0.2)];
    for (let i = 1; i < pts.length - 1; i++) { const q = mid(pts[i], pts[i + 1]), l = [0.75, 0.35, -0.05][i - 1]; m.tri(W, pts[i], q, mem, z, l); m.tri(W, q, pts[i + 1], mem, z, l - 0.45); }
    m.tri(W, F[3], B, mem, z, -0.35); m.tri(W, B, E, mem, z, -0.1);
    for (const f of F) m.curva([W, [mez(W[0], f[0], 0.5) - s * 0.03, mez(W[1], f[1], 0.5) - s * 0.05], f], s * 0.035 + 0.22, 0.22, tono(hueso, -0.12), { z: z + 0.3 }, 6);
  }
  m.cap(B[0], B[1], s * 0.06 + 0.3, E[0], E[1], s * 0.035 + 0.3, hueso, { z: z + 0.5 }); m.cap(E[0], E[1], s * 0.035 + 0.3, W[0], W[1], s * 0.022 + 0.3, hueso, { z: z + 0.5 });
  m.cap(W[0], W[1], 0.5, W[0] + s * 0.07, W[1] - 1.1, 0.25, MARFIL, { z: z + 0.6 });
}

type Lapiz = (x: number, y: number, col: string, w?: number, h?: number) => void;
/** Una cabeza mirando a la derecha con su esquina en (hx, hy). Devuelve los detalles que se pintan al final, píxel a píxel. */
function cabeza(m: Modelo, d: Dib, hx: number, hy: number, z: number, mam: boolean, tex: Op['textura'], fr: number): (p: Lapiz) => void {
  const T = (r: Rasgo) => !!d.r?.includes(r), C = d.cab ?? 5, H = d.hocico ?? Math.round(C * 0.45), ave = T('cabeza-ave');
  const piel = ave ? d.c2 : T('lana') ? d.c3 ?? tono(d.c1, -0.3) : d.c1, o: Op = { z, textura: ave ? 'pelo' : tex === 'lana' ? 'liso' : tex, vientre: ave || T('lana') ? undefined : d.c2 }, cu = d.cuerno ?? (T('astas') || T('cuernos') ? d.c3 : undefined) ?? MARFIL;
  const cx = hx + C * 0.46, cy = hy + C * 0.46, fin = hx + C + H;
  if (T('melena')) { const mc = d.c3 ?? tono(d.c1, -0.3); m.bola(cx - C * 0.18, cy + C * 0.18, C * 0.78, mc, { z: z - 0.35, textura: 'pelo' }); m.cap(cx - C * 0.35, cy + C * 0.4, C * 0.68, cx - C * 0.5, cy + C * 1.0, C * 0.5, mc, { z: z - 0.4, textura: 'pelo' }); }
  // orejas de detrás, cuernos y astas
  const cuerno = (x: number, y: number, pts: P2[], r: number, dz: number) => m.curva([[x, y], ...pts.map(([a, b]): P2 => [x + a, y + b])], r, 0.22, cu, { z: z + dz }, 7);
  if (T('astas')) for (const [dx, dz] of [[C * 0.28, -0.6], [0, 0.4]] as const) { const ax = cx - C * 0.12 + dx, ay = cy - C * 0.36, k = Math.min(1, (hy - 0.5) / 6.5) * 6.5; cuerno(ax, ay, [[-k * 0.35, -k * 0.5], [0, -k]], 0.5, dz); cuerno(ax - k * 0.12, ay - k * 0.5, [[k * 0.3, -k * 0.12], [k * 0.36, -k * 0.38]], 0.4, dz); cuerno(ax - k * 0.12, ay - k * 0.72, [[-k * 0.22, -k * 0.05], [-k * 0.26, -k * 0.24]], 0.35, dz); }
  else if (T('cuernos') && T('barba')) cuerno(cx - C * 0.1, cy - C * 0.36, [[-C * 0.1, -C * 0.75], [-C * 0.75, -C * 0.75], [-C * 0.7, -C * 0.05]], C * 0.13 + 0.25, 0.5);
  else if (T('cuernos')) { const k = mam ? 0.75 : 1; for (const [dx, dz] of [[C * 0.22, -0.6], [0, 0.5]] as const) cuerno(cx - C * 0.12 + dx, cy - C * 0.34, mam ? [[-C * 0.2, -C * 0.25], [C * 0.1, -C * 0.7]] : [[-C * 0.35, -C * 0.3 * k], [-C * 0.95, -C * 0.62 * k]], C * 0.1 + 0.32, dz); }
  if (T('trompa')) { /* la oreja grande va con la trompa */ } else if (T('orejas') && (T('cola-corta') || T('joroba')) && !T('hocico-rosa')) { m.bola(cx + C * 0.12, cy - C * 0.42, C * 0.14 + 0.2, tono(piel, -0.25), { z: z - 0.5 }); m.bola(cx - C * 0.24, cy - C * 0.38, C * 0.16 + 0.25, piel, { z: z + 0.45 }); } // osos y grandes: redondas
  else if (T('orejas')) { const w = C * 0.17 + 0.3; m.cap(cx + C * 0.1, cy - C * 0.36, w, cx + C * 0.12, cy - C * 0.68, w * 0.5, tono(piel, -0.25), { z: z - 0.5 }); m.cap(cx - C * 0.2, cy - C * 0.3, w * 1.1, cx - C * 0.34, cy - C * 0.7, w * 0.55, piel, { z: z + 0.45 }); }
  if (T('orejas-largas')) { m.curva([[cx + C * 0.1, cy - C * 0.3], [cx + C * 0.15, cy - C * 0.9], [cx - C * 0.02, cy - C * 1.35]], C * 0.13 + 0.2, C * 0.1 + 0.15, tono(piel, -0.25), { z: z - 0.5 }, 6); m.curva([[cx - C * 0.18, cy - C * 0.3], [cx - C * 0.25, cy - C * 0.9], [cx - C * 0.5, cy - C * 1.3]], C * 0.14 + 0.25, C * 0.11 + 0.15, piel, { z: z + 0.45 }, 6); }
  if (T('cresta') && (d.cuello ?? 1) <= 2) for (let i = 0; i < 3; i++) m.tri([cx - C * (0.42 - i * 0.24), cy - C * 0.3], [cx - C * (0.1 - i * 0.24), cy - C * 0.36], [cx - C * (0.42 - i * 0.2), cy - C * (0.75 + (i === 1 ? 0.12 : 0))], d.c3 ?? MARFIL, z - 0.2, 0.3);
  if (T('gola')) { // gola de hueso con puntas, dos cuernos largos en la frente y uno en la nariz
    const gc = d.c3 ?? d.c1, gx = cx - C * 0.42, gy = cy - C * 0.12; m.cap(gx - C * 0.02, gy + C * 0.38, C * 0.42, gx - C * 0.18, gy - C * 0.38, C * 0.5, gc, { z: z + 0.15, textura: 'escama' }); m.cap(gx + C * 0.04, gy + C * 0.25, C * 0.27, gx - C * 0.08, gy - C * 0.34, C * 0.3, tono(gc, 0.22), { z: z + 0.5 });
    for (let i = 0; i < 6; i++) { const a = -2.6 + i * 0.52 - 0.5, px = gx - C * 0.14 + Math.cos(a) * C * 0.6, py = gy - C * 0.22 + Math.sin(a) * C * 0.68; m.bola(px, py, C * 0.1 + 0.15, MARFIL, { z: z + 0.1 }); }
    cuerno(cx + C * 0.12, cy - C * 0.3, [[C * 0.2, -C * 0.4], [C * 0.75, -C * 0.55]], C * 0.1 + 0.3, 0.9); cuerno(cx + C * 0.3, cy - C * 0.32, [[C * 0.25, -C * 0.3], [C * 0.75, -C * 0.35]], C * 0.09 + 0.25, -0.4); cuerno(fin - C * 0.28, cy - C * 0.02, [[C * 0.06, -C * 0.2], [C * 0.16, -C * 0.36]], C * 0.1 + 0.2, 0.7);
  }
  // cráneo y hocico
  m.cap(cx - C * 0.02, cy, C * 0.47, cx + C * 0.16, cy + C * 0.06, C * 0.42, piel, o);
  if (ave) { const p = '#e8a020', b = Math.max(2.4, C * 0.5); m.curva([[cx + C * 0.36, cy + C * 0.02], [cx + C * 0.4 + b * 0.8, cy - C * 0.02], [cx + C * 0.42 + b, cy + C * 0.4]], C * 0.24, 0.25, p, { z: z + 0.2 }, 7); m.cap(cx + C * 0.3, cy + C * 0.24, C * 0.13, cx + C * 0.36 + b * 0.55, cy + C * 0.28, 0.25, tono(p, -0.2), { z: z + 0.05 }); }
  else {
    const mor = T('hocico-rosa') ? '#eeaaa6' : piel, x2 = fin - C * 0.2, my = cy + C * (mam ? 0.18 : 0.12);
    if (H > 0) {
      m.cap(cx + C * 0.2, cy + C * 0.38, C * 0.17, x2 - H * 0.12, my + C * 0.3, C * 0.12, tono(mor, -0.1), { z: z - 0.05, vientre: d.c2 }); // mandíbula
      m.cap(cx + C * 0.2, cy + C * 0.12, C * 0.36, x2, my, C * (mam ? 0.22 : 0.23), mor, { ...o, vientre: undefined });
      if (!mam && C >= 5) m.bola(x2 - 0.1, my - C * 0.1, C * 0.15, mor, { ...o, vientre: undefined }); // ollares abultados
      if (!mam && C >= 5) m.cap(cx + C * 0.02, cy - C * 0.26, C * 0.13, cx + C * 0.32, cy - C * 0.2, C * 0.09, piel, { ...o, z: z + 0.12, vientre: undefined }); // ceja
    }
    if (T('trompa')) { const L = C * 1.25; m.curva([[fin - C * 0.42, cy + C * 0.05], [fin - C * 0.02, cy + C * 0.35], [fin - C * 0.28, cy + L * 0.75], [fin - C * 0.2 + fr * 0.5, cy + L]], C * 0.25, C * 0.12, piel, { z: z + 0.35, textura: tex }, 9); { const g = T('pelaje') || T('lana') ? 0.62 : 1; m.cap(cx - C * 0.34, cy, C * 0.4 * g, cx - C * 0.42, cy + C * 0.45 * g, C * 0.28 * g, tono(piel, -0.1), { z: z + 1.6 }); } }
    if (T('colmillos')) m.curva([[fin - C * 0.5, cy + C * 0.42], [fin - C * 0.35, cy + C * 0.95], [fin + C * 0.12, cy + C * 0.8]], C * 0.09 + 0.22, 0.25, MARFIL, { z: z + 0.7 }, 7);
  }
  if (T('barba')) m.cap(cx + C * 0.3, cy + C * 0.5, C * 0.18, cx + C * 0.26, cy + C * 0.95, 0.35, d.c3 ?? MARFIL, { z: z + 0.1, textura: 'pelo' });
  return (p) => {
    const ex = cx + C * (H > 0 || ave ? 0.18 : 0.26), ey = cy - C * 0.1, x2 = fin - C * 0.2, my = cy + C * (mam ? 0.18 : 0.12);
    if (!ave && H > 0) { // boca, ollar y dientes
      const bx = cx + C * 0.3, by = my + C * 0.21; if (!T('trompa')) for (let x = bx; x < fin - 0.3; x += 0.5) p(x, by + Math.max(0, bx + C * 0.12 - x) * 0.5, '#2a1410');
      if (T('dientes')) for (let x = bx + 0.5; x < fin - 0.4; x += 1) p(x, by + 0.5, '#fff6e0');
      if (!T('trompa')) p(x2 + C * 0.04, my - C * 0.1, tono(piel, -0.6)); if (T('hocico-rosa')) p(x2 - 0.9, my - C * 0.1, tono('#eeaaa6', -0.4));
      if (T('lengua')) { const L = fr ? 2.5 : 1.5; p(fin - 0.2, by, ROJO, L, 0.5); p(fin - 0.2 + L, by - 0.5, ROJO); p(fin - 0.2 + L, by + 0.5, ROJO); }
      if (T('lucero')) { p(cx + C * 0.3, cy - C * 0.22, MARFIL, 1, 1.5); p(cx + C * 0.52, cy, MARFIL, 1.5, 0.5); }
    }
    const g = T('ojo-grande') ? Math.max(2, C * 0.4) : C >= 7 ? 1.5 : 1, ir = T('ojo-grande') ? d.c3 ?? '#e0b020' : mam || ave ? '#1a100c' : d.c3 ?? '#f0c040';
    if (T('ojo-grande')) { p(ex - g / 2, ey - g / 2 + 0.5, ir, g, g - 1); p(ex - g / 2 + 0.5, ey - g / 2, ir, g - 1, g); p(ex, ey - 0.5, '#120c0a', 0.5, 1); }
    else { p(ex, ey, ir, g, g); if (!mam && !ave) p(ex + g / 2, ey, '#120c0a', 0.5, g); if (mam || ave) p(ex, ey, '#ffffff'); p(ex - 0.5, ey - 0.5, tono(piel, -0.55), g + 0.5, 0.5); }
  };
}

function adornos(p: Lapiz, d: Dib, fr: number, w: number, h: number) {
  const T = (r: Rasgo) => !!d.r?.includes(r); if (!(T('llamas') || T('hielo') || T('rayos') || T('llamas-eter'))) return;
  for (let i = 0; i < 9; i++) {
    const x = 1 + ((i * 37 + fr * 5) % (w - 2)), y = 1 + ((i * 23 + (fr ? 0 : 1.5)) % Math.max(4, h * 0.6));
    if (T('llamas-eter')) { p(x, y, ETER[i % 3], 0.5, 1); p(x + 0.5, y - 0.5, ETER[(i + 1) % 3]); }
    else if (T('llamas')) { p(x, y, i % 2 ? '#ffb23a' : '#ffe06a'); p(x, y + 0.5, '#e0502a'); if (i % 3 === 0) p(x + 0.5, y, '#ff8a2a'); }
    else if (T('hielo')) { p(x, y, '#ffffff'); if (i % 3 === 0) { p(x - 0.5, y, '#9fe8ff'); p(x + 0.5, y, '#9fe8ff'); p(x, y - 0.5, '#9fe8ff'); p(x, y + 0.5, '#9fe8ff'); } }
    else if (i % 2 === 0) { p(x + 0.5, y, '#fff06a'); p(x, y + 0.5, '#fff06a', 1.5); p(x + 0.5, y + 1, '#fff06a'); p(x, y + 1.5, '#fff6b0'); }
  }
}
/** Manchas y rayas de la piel, según la posición. */
function dibujoPiel(d: Dib, bx: number, by: number) {
  const T = (r: Rasgo) => !!d.r?.includes(r), c = d.c3 ?? tono(d.c1, -0.35), a = Math.max(3.4, (d.alto ?? 6) * 0.62);
  if (T('rayas')) return (x: number, y: number, ny: number) => (ny < 0.3 && Math.sin((x - bx) * (6.28 / Math.max(3.2, a * 0.8)) + Math.sin(y * 0.9) * 0.9) > 0.45 + (y - by) * 0.03 ? c : undefined);
  if (T('manchas')) return (x: number, y: number) => { const u = (x - bx) / a, v = (y - by) / a + (Math.floor(u) & 1) * 0.5, i = Math.floor(u), j = Math.floor(v), cx = 0.3 + azar(i, j) * 0.4, cy = 0.3 + azar(j, i + 9) * 0.4, r = 0.2 + azar(i + 5, j) * 0.2; return (u - i - cx) ** 2 + (v - j - cy) ** 2 < r * r ? c : undefined; };
  return undefined;
}

/** Pie: garra (reptil), pezuña o zarpa. */
function pata(m: Modelo, canas: Cana[], xs: number, ys: number, r0: number, sx: number, suelo: number, r1: number, atras: boolean, c: string, z: number, tex: Op['textura'], paso: number, alza: number, reptil: boolean, garras: P2[], calcetin?: string) {
  const L = suelo - ys, pie: P2 = [sx + paso, suelo - r1 * 0.75 - alza], rod: P2 = atras ? [mez(xs, sx, 0.4) + L * 0.12 + paso * 0.35, ys + L * 0.42] : [mez(xs, sx, 0.5) + paso * 0.5 - (alza ? -L * 0.1 : 0), ys + L * 0.5], cor: P2 = atras ? [sx - L * 0.1 + paso * 0.8, ys + L * 0.72 - alza * 0.6] : [sx + paso * 0.9, ys + L * 0.78 - alza * 0.7];
  const o: Op = { z, textura: tex }; canas.push({ a: rod, b: cor, r: r1, z, lejos: z < 0 });
  m.cap(xs, ys, r0, rod[0], rod[1], mez(r0, r1, 0.62), c, o); m.cap(rod[0], rod[1], mez(r0, r1, 0.62), cor[0], cor[1], r1 * 1.02, c, o); m.cap(cor[0], cor[1], r1 * 1.02, pie[0], pie[1], r1, calcetin ?? c, o);
  if (reptil) { m.cap(pie[0], pie[1] + r1 * 0.1, r1 * 0.8, pie[0] + r1 * 0.9, pie[1] + r1 * 0.25, r1 * 0.55, c, o); garras.push([pie[0] + r1 * 1.3, suelo - 0.5 - alza], [pie[0] + r1 * 0.5, suelo - 0.5 - alza]); }
  else m.cap(pie[0], pie[1] + r1 * 0.25, r1 * 0.95, pie[0] + r1 * 0.5, pie[1] + r1 * 0.3, r1 * 0.75, tono(c, -0.5), { z: z + 0.02 });
}

/** Quita los píxeles que flotan separados del cuerpo (grupos de hasta `max`): parecían fallos del dibujo, no destellos. */
export function sinMotas(c: HTMLCanvasElement, max = 1): HTMLCanvasElement {
  const x = c.getContext('2d')!, w = c.width, h = c.height, im = x.getImageData(0, 0, w, h), D = im.data, v = new Uint8Array(w * h); let toca = false;
  for (let i = 0; i < w * h; i++) {
    if (v[i] || D[i * 4 + 3] < 25) continue;
    const g = [i]; v[i] = 1;
    for (let k = 0; k < g.length; k++) { const X = g[k] % w, Y = (g[k] - X) / w; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const nx = X + a, ny = Y + b, n = ny * w + nx; if (nx >= 0 && ny >= 0 && nx < w && ny < h && !v[n] && D[n * 4 + 3] > 24) { v[n] = 1; g.push(n); } } }
    if (g.length <= max) { for (const n of g) D[n * 4 + 3] = 0; toca = true; }
  }
  if (toca) x.putImageData(im, 0, 0);
  return c;
}

/** de qué ficha y fotograma sale cada dibujo: para volver a modelarlo con la armadura puesta */
const moldes = new WeakMap<HTMLCanvasElement, { d: Dib; fr: number }>();
export function dibujarHD(d: Dib, fr: number, barda?: IdBarda): HTMLCanvasElement {
  const c = sinMotas(d.f === 'ave' ? ave(d, fr, barda) : erguido(d) ? humanoide(d, fr) : bestia(d, fr, barda), d.r?.includes('hielo') ? 9 : 1);
  moldes.set(c, { d, fr }); return c;
}
const erguido = (d: Dib) => d.f === 'bipedo' && ((d.cola ?? 0) < (d.largo ?? 10) * 0.7 || (d.alto ?? 0) > (d.largo ?? 10) * 1.6);
/** El mismo animal, en el mismo fotograma, con su armadura (nada si no es de los modelados a cuatro patas, a dos o con alas). */
export function vestirHD(c: HTMLCanvasElement, barda: IdBarda): HTMLCanvasElement | undefined {
  const m = moldes.get(c); return m && !erguido(m.d) ? hereda(c, dibujarHD(m.d, m.fr, barda)) : undefined;
}
export const dosHD = (d: Dib) => [dibujarHD(d, 0), dibujarHD(d, 1)];
const acabar = (m: Modelo, d: Dib, fr: number, det: ((p: Lapiz) => void)[], bx: number, by: number, asiento?: number) => {
  const { c, ctx } = m.pintar(dibujoPiel(d, bx, by));
  const p: Lapiz = (x, y, col, w = 0.5, h = 0.5) => { ctx.fillStyle = col; ctx.fillRect(Math.round((x + 1) * Z), Math.round((y + 1) * Z), Math.max(1, Math.round(w * Z)), Math.max(1, Math.round(h * Z))); };
  for (const f of det) f(p); adornos(p, d, fr, d.w, d.h);
  return marcar(c, Z, asiento);
};

/** Cuadrúpedos, saurópodos, dragones, terópodos y wyverns. */
function bestia(d: Dib, fr: number, barda?: IdBarda): HTMLCanvasElement {
  const T = (r: Rasgo) => !!d.r?.includes(r), { w, h } = d, bip = d.f === 'bipedo', m = new Modelo(w, h), det: ((p: Lapiz) => void)[] = [], garras: P2[] = [], canas: Cana[] = [], ropa: Cuerpo['cuellos'] = [], testas: Cuerpo['craneos'] = [];
  const L = d.largo ?? Math.round(w * 0.5), A = d.alto ?? Math.round(h * 0.34), P = d.patas ?? Math.max(2, Math.round(h * 0.28)), C = d.cab ?? Math.max(4, Math.round(h * 0.26)), H = d.hocico ?? Math.round(C * 0.45), N = d.cuello ?? 1, K = d.cola ?? Math.round(L * 0.3);
  const suelo = h - 0.2, by = suelo - P - A + 0.6, hx = w - C - H - (T('gola') ? 1 : 0), bx = Math.max(1, hx - L + 2 + (bip ? 1 : 0) - (N > 12 ? N * 0.4 : 0)), hy = Math.max(T('cuernos') || T('orejas') ? 1.6 : 0.2, by - N - C + 3 - (bip ? 1 : 0) + (T('gola') ? C * 0.62 : 0)), cy = by + A * 0.5;
  const mam = MAMIFERO.some((r) => T(r)) || T('cabeza-ave'), tex: Op['textura'] = T('lana') ? 'lana' : T('pelaje') || T('melena') ? 'pelo' : mam ? 'liso' : 'escama', osc = tono(d.c1, -0.26);
  const cu: Op = { z: 0, textura: tex, vientre: d.c2, suave: 1.6, dibujo: true }, R = A * 0.5;
  const nCab = !bip && d.n && !T('joroba') ? d.n : 1, xh = bx + L * 0.2, xs = bx + L * 0.8;
  // tronco: grupa, vientre y pecho (el pecho más hondo; en los de cuello largo, los hombros más altos)
  const alza = N > 12 ? -A * 0.12 : 0;
  m.curva([[xh, cy + A * 0.02], [bx + L * 0.5, cy + (mam ? 0 : A * 0.12)], [xs, cy + alza]], R * 0.93, R * (bip ? 0.92 : 1), T('lana') ? d.c1 : d.c1, cu, 7);
  if (T('lana')) for (let i = 0; i < 9; i++) { const t = i / 8; m.bola(mez(bx + 0.5, bx + L - 0.5, t), by + (i % 2) * 0.6 + 0.6, R * 0.42, d.c1, { z: 0, textura: 'lana' }); m.bola(mez(bx + 0.5, bx + L - 0.5, t), by + A - 1.2, R * 0.4, tono(d.c1, -0.08), { z: 0, textura: 'lana' }); }
  if (T('joroba')) for (let k = 0, n = d.n ?? 1; k < n; k++) n > 1 || N > 2 ? m.bola(bx + ((k + 1) * L) / (n + 1), by + 0.6, A * 0.36, d.c1, { ...cu, suave: 3 }) : m.cap(bx + L * 0.5, by + A * 0.36, A * 0.42, bx + L * 0.78, by + A * 0.26, A * 0.46, d.c1, { ...cu, suave: 3 });
  // cola
  const rc = mam ? Math.max(0.55, A * 0.1) : A * 0.36, x0 = bx + (mam ? 0.6 : L * 0.12), yc = cy - A * (mam ? 0.22 : 0.06), xf = Math.max(0.6, bx - K), m2 = fr ? 0.7 : 0;
  if (T('cola-escorpion')) { const u = Math.max(8, A * 1.15); m.curva([[x0, yc], [Math.max(1, bx - u * 0.55), yc - u * 0.1], [Math.max(1, bx - u * 0.5), yc - u * 1.2], [bx + u * 0.35, yc - u * 1.05]], rc * 0.9 + 0.5, 0.9, d.c1, { z: 0.6, textura: 'escama' }, 11); const px = bx + u * 0.3, py = yc - u * 1.02; m.bola(px, py, 1.35, d.c3 ?? ROJO, { z: 0.8 }); m.curva([[px, py], [px + 2.2, py], [px + 2, py + 2.6]], 0.9, 0.2, d.c3 ?? ROJO, { z: 0.8 }, 6); }
  else if (T('cola-serpiente')) { const u = Math.max(7, K); m.curva([[x0, yc], [bx - u * 0.6, yc + 2], [Math.max(1.5, bx - u * 0.9), yc - A * 0.6], [Math.max(2, bx - u * 0.5), yc - A * 0.9 + m2]], 1.3, 0.8, d.c3 ?? osc, { z: 0.2, textura: 'escama' }, 11); const px = Math.max(2, bx - u * 0.5), py = yc - A * 0.9 + m2; m.cap(px, py, 1.1, px + 1.6, py + 0.3, 0.75, d.c3 ?? osc, { z: 0.6 }); det.push((p) => { p(px + 0.9, py - 0.4, '#ffe060'); p(px + 2.4, py + 0.5, ROJO, 1, 0.5); }); }
  else if (T('cola-crin')) m.curva([[x0, by + 1], [bx - 2.4, by + 0.5], [bx - 2.6 - m2, by + A * 0.7], [bx - 1.8 - m2 * 1.6, suelo - P * 0.35]], 0.7, 0.9, d.c3 ?? osc, { z: 0.4, textura: 'pelo' }, 10);
  else if (K > 0) {
    if (mam) { const larga = T('cola-larga') || T('cola-curva'), y1 = T('cola-curva') ? yc - A * 0.7 : larga ? yc - A * 0.1 : yc + Math.min(A * 0.7, K * 0.7); m.curva([[x0, yc], [mez(x0, xf, 0.6), yc + (larga ? A * 0.35 : -0.2)], [xf, y1 + m2]], T('pelaje') && K > 4 ? A * 0.17 + 0.3 : rc, T('pelaje') && K > 4 ? A * 0.15 + 0.2 : Math.max(0.42, rc * 0.7), d.c1, { z: -0.2, textura: tex === 'lana' ? 'lana' : tex }, 9); if (T('mechon') || T('cabeza-ave') || T('melena')) m.bola(xf + 0.3, y1 + m2, A * 0.1 + 0.8, d.c3 ?? osc, { z: 0.2, textura: 'pelo' }); }
    else { // cola gruesa de reptil: sigue la línea del lomo y se afila; la punta se mece
      const sube = T('cola-curva') ? -A * 0.9 : bip ? -A * 0.1 : N > 12 ? A * 0.05 : Math.min(P * 0.45, A * 0.35);
      m.curva([[bx + L * 0.24, cy - A * 0.02], [bx - K * 0.18, cy - A * 0.02], [mez(bx, xf, 0.6), cy + sube * 1.1], [xf, cy + sube * 0.55 - (T('cola-larga') ? A * 0.35 : 0) + m2]], A * 0.43, 0.32, d.c1, cu, 14);
      if (T('cola-espinas')) for (let i = 0; i < 4; i++) { const x = xf + 0.6 + i * 1.5, y = cy + sube * 0.5 - (T('cola-larga') ? A * 0.3 : 0) + m2 + i * 0.3; m.cap(x, y, 0.5, x - 1.4, y - 3, 0.2, d.c3 ?? MARFIL, { z: i % 2 ? 0.6 : -0.6 }); }
    }
  }
  // patas: diagonales alternas; la que avanza va levantada
  const rl = Math.max(0.75, Math.min(L / 13, A * 0.22)) * (N > 12 || T('trompa') ? 1.35 : 1) * (mam && P > 6 ? 0.85 : 1), zan = Math.min(P * 0.26, 2.6), s1 = fr ? 1 : -1, cp = T('lana') ? d.c3 ?? osc : d.c1, reptil = !mam || T('cabeza-ave');
  if (bip) {
    const x = bx + L * 0.42, r0 = A * 0.42, r1 = Math.max(0.95, L * 0.075);
    pata(m, canas, x - 0.6, cy + A * 0.05, r0 * 0.95, x + 0.6, suelo, r1, true, osc, -1.6, tex, -zan * 1.2 * s1, fr ? 0 : P * 0.12, true, garras);
    pata(m, canas, x, cy + A * 0.1, r0, x, suelo, r1, true, cp, 1.3, tex, zan * 1.2 * s1, fr ? P * 0.12 : 0, true, garras);
    const ax = xs + R * 0.35, ay = cy + A * 0.2, b = Math.max(1.6, A * 0.24); m.cap(ax, ay, b * 0.42, ax + b * 0.55, ay + b * 0.9, b * 0.3, cp, { z: 1.2, textura: tex }); m.cap(ax + b * 0.55, ay + b * 0.9, b * 0.3, ax + b * 1.4, ay + b * 0.75, b * 0.2, cp, { z: 1.2, textura: tex }); garras.push([ax + b * 1.55, ay + b * 0.9]);
  } else {
    const calc = T('calcetines') ? MARFIL : undefined, y = cy + A * 0.16;
    pata(m, canas, xh + rl, y, A * 0.3, xh + rl * 2 + 0.6, suelo, rl, true, tono(cp, -0.26), -1.4, tex, zan * s1, fr ? P * 0.12 : 0, reptil, garras);
    pata(m, canas, xs - rl, y, A * 0.26, xs - rl * 1.6, suelo, rl, false, tono(cp, -0.26), -1.4, tex, -zan * s1, fr ? 0 : P * 0.12, reptil, garras, calc);
    pata(m, canas, xh - rl * 0.4, y, A * 0.37, xh - rl * 0.6, suelo, rl * 1.06, true, cp, 0.9, tex, -zan * s1, fr ? 0 : P * 0.12, reptil, garras, calc);
    pata(m, canas, xs + rl * 0.6, y, A * 0.29, xs + rl * 0.8, suelo, rl * 1.06, false, cp, 0.9, tex, zan * s1, fr ? P * 0.12 : 0, reptil, garras);
  }
  det.push((p) => { if (reptil) for (const [x, y] of garras) p(x, y, MARFIL); });
  if (T('ubre')) { m.bola(bx + L * 0.36, by + A + 0.2, 1.5, '#f0a8b0', { z: 0.4 }); det.push((p) => { p(bx + L * 0.36 - 1, by + A + 1.4, '#d88890'); p(bx + L * 0.36 + 0.5, by + A + 1.4, '#d88890'); }); }
  // cuello(s) y cabeza(s)
  const cab1: P2[] = []; for (let k = 0; k < nCab; k++) cab1.push(k && nCab === 2 && N >= 4 ? [hx - C * 0.15, hy + C * 0.98] : [hx - k * (C + 1.6), Math.max(0.6, hy + (k === 1 ? 3.6 : k === 2 ? 0.6 : 0))]); // con dos cuellos largos, una bajo la otra: detrás la tapaba el ala
  cab1.forEach(([ax, ay], k) => {
    const sh: P2 = [xs + R * (N > 3 ? 0.1 : 0.25) - k * L * 0.12, cy - A * 0.14 + alza], he: P2 = [ax + C * 0.36, ay + C * 0.56], z = -k * 0.9, cc = k ? tono(d.c1, -0.12 * k) : d.c1;
    const r1 = C * (N > 12 ? 0.33 : 0.38), r0 = N > 12 ? A * 0.36 : Math.min(A * 0.46, C * 0.75 + N * 0.12);
    const pts: P2[] = N >= 4 ? [sh, [mez(sh[0], he[0], N > 12 ? 0.95 : 1.0), mez(sh[1], he[1], N > 12 ? 0.12 : 0.12)], [mez(sh[0], he[0], N > 12 ? 0.62 : 0.45), mez(sh[1], he[1], N > 12 ? 0.92 : 0.8)], he] : [sh, he];
    const oc: Op = { ...cu, z, textura: T('lana') ? 'liso' : tex };
    m.curva(pts, r0, r1, T('lana') ? d.c3 ?? osc : T('cabeza-ave') ? d.c2 : cc, { ...oc, textura: T('cabeza-ave') ? 'pelo' : oc.textura }, N > 6 ? 16 : 8);
    ropa.push({ p: pts, r0, r1, z }); testas.push({ x: ax, y: ay, C, H, z: z + 0.15, pico: T('cabeza-ave'), adorno: T('cuernos') || T('cresta') || T('gola') || T('orejas') });
    if (T('crin')) { m.curva(pts.map(([x, y], i): P2 => [x - (i ? 1.3 : 0.4), y - (i ? 0.7 : A * 0.3)]), 0.9, 1.05, d.c3 ?? osc, { z: 0.5, textura: 'pelo' }, 12); m.cap(ax + C * 0.2, ay + 0.2, 0.8, ax + C * 0.5, ay + C * 0.12, 0.55, d.c3 ?? osc, { z: 0.9, textura: 'pelo' }); }
    if (T('cresta') && N > 2 && !k) { const n = Math.max(3, Math.round(N * 0.5)); for (let i = 0; i < n; i++) { const t = 0.2 + (i / n) * 0.8, B2 = (a: number, b: number, c: number, e: number) => { const q = 1 - t; return q * q * q * a + 3 * q * q * t * b + 3 * q * t * t * c + t * t * t * e; }; const x = pts.length > 2 ? B2(pts[0][0], pts[1][0], pts[2][0], pts[3][0]) : mez(sh[0], he[0], t), y = pts.length > 2 ? B2(pts[0][1], pts[1][1], pts[2][1], pts[3][1]) : mez(sh[1], he[1], t), r = mez(r0, r1, t); m.tri([x - r * 0.95, y - r * 0.7], [x - r * 0.2, y - r * 1.15], [x - r * 1.05 - 0.9, y - r * 1.05 - 1], d.c3 ?? MARFIL, z - 0.3, 0.3); } }
    const cara = cabeza(m, k ? { ...d, c1: cc } : d, ax, ay, z + 0.15, mam, tex, fr);
    // las cabezas de detrás: sus ojos y su boca no se pintan donde las tapa el cuerpo o la de delante
    det.push(!k ? cara : (p) => cara((x, y, col, w, h) => { const i = Math.round((y + 1) * Z) * m.W + Math.round((x + 1) * Z); if (m.mat[i] < 0 || (m.grupo[i] - 128) / 4 < z + 0.7) p(x, y, col, w, h); }));
  });
  // lomo: placas, cresta, vela, caparazón
  const c3 = d.c3 ?? MARFIL;
  if (T('placas')) { const n = Math.max(4, Math.round(L / 4)); for (let f = 0; f < 2; f++) for (let i = 0; i < n; i++) { const t = (i + (f ? 0.5 : 0)) / n, x = mez(bx - 0.5, bx + L, t), hh = (3 + Math.sin(Math.PI * Math.min(1, t * 1.05)) * Math.max(2, A * 0.36)) * (f ? 1 : 0.88), a = Math.max(1.4, L / n * 0.62), y = by + (Math.abs(t - 0.5) * A * 0.18) + 0.9, z = f ? 0.4 : -0.8, c = f ? c3 : tono(c3, -0.25); m.tri([x - a, y - hh * 0.45], [x, y - hh], [x + a, y - hh * 0.45], c, z, 0.55); m.tri([x - a, y - hh * 0.45], [x + a, y - hh * 0.45], [x, y + 0.6], c, z, -0.1); } }
  else if (T('cresta')) for (let x = bx, i = 0; x < bx + L - 0.5; x += 2.1, i++) m.tri([x - 1, by + 0.9 + Math.abs(x - bx - L / 2) / L * A * 0.2], [x + 1.2, by + 0.8 + Math.abs(x - bx - L / 2) / L * A * 0.2], [x - 0.5, by - 1.3 + Math.abs(x - bx - L / 2) / L * A * 0.2], c3, -0.3, 0.3);
  if (T('vela')) { const n = 9, a0 = bx + L * 0.02, a1 = bx + L * 0.95, al = Math.min(by - 0.4, A * 0.95), pu = (t: number): P2 => [mez(a0, a1, t) - Math.sin(t * Math.PI) * 0.8, by + 1.2 - Math.sin(Math.PI * Math.pow(t, 0.85)) * (al + 1) - 0.4]; for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, A0: P2 = [mez(a0, a1, t0), by + 1.6], A1: P2 = [mez(a0, a1, t1), by + 1.6], P0 = pu(t0), P1 = pu(t1); m.tri(A0, A1, P0, i % 2 ? c3 : tono(c3, -0.1), -0.4, 0.4); m.tri(A1, P1, P0, i % 2 ? c3 : tono(c3, -0.1), -0.4, 0.1); if (i) m.cap(A0[0], A0[1], 0.5, P0[0], P0[1], 0.28, tono(d.c1, -0.2), { z: 0.1 }); } }
  if (T('caparazon')) { const x = bx + L * 0.48, rx = L * 0.5, ry = A * 0.72; for (let i = -6; i <= 6; i++) { const t = i / 6.5, q = Math.sqrt(1 - t * t); m.cap(x + t * rx, by + A * 0.62 - 0.4, Math.max(0.6, ry * q * 0.5), x + t * rx * 0.86, by + A * 0.62 - ry * q * 0.72, Math.max(0.6, ry * q * 0.45), c3, { z: 1.6, suave: 2 }); } det.push((p) => { for (let i = -2; i <= 2; i++) for (let q = 0; q < ry * 1.2 * Math.sqrt(1 - (i / 3) ** 2); q += 0.5) p(x + i * rx * 0.34 * (1 - q / ry * 0.22), by + A * 0.66 - q, tono(c3, -0.4)); }); }
  // alas
  const g = T('alas-grandes'), s = g ? L * 1.05 : T('alas') || T('alas-murcielago') || T('alas-plumas') ? L * 0.85 : 0;
  if (s) { const pl = T('alas-plumas') || T('cabeza-ave'), ax = bx + L * 0.66, ay = by + A * 0.24; ala(m, d, ax + L * 0.14, ay - 0.6, s * 0.95, !fr, -3, true, pl); ala(m, d, ax, ay, s, !fr, 3, false, pl); }
  if (T('llamas-eter')) det.push((p) => { const le = (x: number, y: number, q: number, i: number) => { for (let k = 0; k < q; k += 0.5) p(x + Math.sin(k * 1.4 + i + fr * 2) * 0.6, y - k, k < q * 0.3 ? '#f4e8ff' : ETER[(i + Math.floor(k)) % 3], k < q * 0.6 ? 1 : 0.5); }; for (let x = bx, i = 0; x < bx + L; x += 1.4, i++) le(x, by + 0.8, 2.4 + ((i * 2 + fr) % 3), i); for (let i = 0; i < N; i++) le(hx - 0.2 + (N - i) * 0.05, hy + C * 0.8 + i, 1.8 + ((i + fr) % 2), i); le(hx + 1, hy + 0.6, 3 + fr, 2); le(hx + 2.4, hy + 0.5, 2.4, 0); });
  if (T('llamas')) det.push((p) => { for (let x = bx, i = 0; x < bx + L; x += 1.8, i++) { const q = 1.4 + ((i + fr) % 3) * 0.7; for (let k = 0; k < q; k += 0.5) p(x - k * 0.4, by + 0.6 - k, k < q * 0.4 ? '#ffe06a' : k < q * 0.75 ? '#ff9a2a' : '#e0402a', k < q * 0.5 ? 1 : 0.5); } });
  if (barda) det.push(vestir(m, barda, { tronco: { p: [[xh, cy + A * 0.02], [bx + L * 0.5, cy + (mam ? 0 : A * 0.12)], [xs, cy + alza]], r0: R * 0.93, r1: R * (bip ? 0.92 : 1), z: bip ? 0.5 : 0.85, by, A, x0: xh - R, x1: xs + R, bip, ave: false, lomoLibre: !T('placas') && !T('vela') && !s && !T('joroba') },
    cuellos: ropa, craneos: testas, canas, muslo: bip ? { a: [bx + L * 0.42, cy + A * 0.1], b: [bx + L * 0.42 + P * 0.14, cy + A * 0.35], r: A * 0.42, z: 1.3, lejos: false } : undefined }));
  return acabar(m, d, fr, det, bx, by, Math.min(0.9, (suelo - by) / (h + 1)));
}

/** Erguidos: monos, yetis, gólems, espectros, elementales, hongos y plantas. */
function humanoide(d: Dib, fr: number): HTMLCanvasElement {
  const T = (r: Rasgo) => !!d.r?.includes(r), { w, h } = d, m = new Modelo(w, h), det: ((p: Lapiz) => void)[] = [];
  const L = d.largo ?? 10, A = d.alto ?? 12, P = d.patas ?? 7, C = d.cab ?? 6, H = d.hocico ?? 1, N = d.cuello ?? 0, suelo = h - 0.2;
  const roca = T('placas') || T('roca'), esp = T('espectro'), seta = T('hongo'), planta = T('tentaculos'), hueso = T('hueso'), tex: Op['textura'] = roca ? 'roca' : T('pelaje') ? 'pelo' : hueso || esp ? 'liso' : T('llamas') || T('hielo') ? 'roca' : 'liso';
  const x = w * 0.47, cad = suelo - P, hom = cad - A * 0.72, o: Op = { z: 0, textura: tex, suave: 1.6, dibujo: true }, osc = tono(d.c1, -0.26), b = fr ? 0.5 : -0.5, ry = L * 0.5, fl = esp ? b * 0.8 : 0;
  const top = Math.max(0.6 + (T('cuernos') || T('orejas') ? 1.4 : 0) + (T('orejas-largas') ? C * 0.9 : 0) + (T('astas') ? 5 : 0), hom - ry * 0.5 - C * 0.78 - N) + fl;
  if (esp) { // espectro: túnica que se deshace en jirones, sin piernas
    m.curva([[x, hom + fl], [x - 0.5, cad - 1 + fl], [x - 2 + b * 2, suelo - 2]], ry * 0.72, ry * 0.42, d.c1, o, 12);
    for (let i = 0; i < 4; i++) m.curva([[x - ry * 0.7 + i * ry * 0.45, cad + 1], [x - ry + i * ry * 0.5 + b, suelo - 2], [x - ry * 1.3 + i * ry * 0.55 - b * 2, suelo - (i % 2) * 1.6 - 0.4]], ry * 0.3, 0.3, i % 2 ? osc : d.c1, { z: i % 2 ? -0.6 : 0.2 }, 7);
  } else if (planta || seta) { // tallo con raíces
    m.curva([[x, hom + 1], [x - 1.5, cad], [x, suelo - 1.4]], ry * (seta ? 0.62 : 0.4), ry * (seta ? 0.75 : 0.3), seta ? d.c2 : d.c1, { ...o, vientre: undefined }, 10);
    for (const q of [-1, -0.45, 0.5, 1.05]) m.curva([[x, suelo - 2.4], [x + q * ry * 0.8, suelo - 2.6], [x + q * ry * 1.3 + b * 0.5, suelo - 0.4]], ry * 0.24, 0.3, osc, { z: q > 0 ? 0.3 : -0.5 }, 6);
  } else {
    const r1 = hueso ? 0.75 : Math.max(1, L * (roca ? 0.17 : 0.13)), pie = (s: number, z: number, c: string) => { const px = x + s * L * 0.24, a = (s > 0) === !!fr ? P * 0.12 : 0, dx = (fr ? 1 : -1) * s * P * 0.16; m.cap(px, cad - 0.4, hueso ? 0.9 : L * 0.24, px + dx * 0.6 + 0.5, cad + P * 0.5 - a * 0.5, r1 * 1.1, c, { z, textura: tex }); m.cap(px + dx * 0.6 + 0.5, cad + P * 0.5 - a * 0.5, r1 * 1.1, px + dx, suelo - r1 * 0.7 - a, r1, c, { z, textura: tex }); m.cap(px + dx, suelo - r1 * 0.55 - a, r1 * 0.85, px + dx + r1 * 1.1, suelo - r1 * 0.45 - a, r1 * 0.65, tono(c, -0.15), { z, textura: tex }); };
    pie(-1, 0.3, d.c1); pie(1, -1, osc);
    if (hueso) { m.curva([[x, hom - 1], [x - 1, hom + A * 0.4], [x, cad]], 0.8, 0.8, d.c1, o, 8); for (let i = 0; i < 4; i++) { const y = hom + 0.4 + i * 1.7; m.curva([[x - ry * 0.62, y + 0.5], [x, y - 0.9], [x + ry * 0.7, y + 0.7]], 0.5, 0.45, i % 2 ? d.c2 : d.c1, { z: 0.6 }, 7); } m.cap(x - ry * 0.4, cad - 0.6, 0.95, x + ry * 0.4, cad - 0.6, 0.95, d.c1, o); }
    else { m.cap(x, cad - A * 0.12, ry * 0.74, x + 0.3, hom + A * 0.12, ry * 0.94, d.c1, o); m.cap(x - ry * 0.35, hom, ry * 0.52, x + ry * 0.5, hom + 0.2, ry * 0.52, d.c1, { ...o, vientre: undefined }); }
  }
  // brazos: el de delante cuelga con el codo doblado; el de detrás, más oscuro
  const lb = A * 0.62 + P * (T('pelaje') || roca ? 0.42 : 0.18), rb = hueso ? 0.65 : planta ? L * 0.08 : L * (roca ? 0.17 : 0.13), brazo = (s: number, z: number, c: string, q: number) => { const ax = x + s * ry * 0.86, ay = hom + 0.2 + fl, ex = ax + s * L * 0.12 + 0.6 - q * 0.6, ey = ay + lb * 0.48, mx = ex + 1.2 + q * 1.3, my = ay + lb - Math.abs(q) * 0.6; m.cap(ax, ay, rb * (roca ? 1.65 : 1.45), ex, ey, rb * 1.05, c, { z, textura: tex }); m.cap(ex, ey, rb * 1.05, mx, my, rb * (roca ? 1.4 : 0.95), c, { z, textura: tex }); m.bola(mx + 0.2, my + rb * 0.5, rb * (roca ? 1.55 : 1.15), roca ? tono(c, -0.08) : T('pelaje') && !T('hielo') ? d.c2 : c, { z: z + 0.05 }); };
  if (planta) for (const [s, q] of [[-1, b], [1, -b]] as const) { m.curva([[x, hom + A * 0.3], [x + s * ry, hom - 1], [x + s * ry * 1.6, hom + A * 0.3 + q], [x + s * ry * 1.35, hom + A * 0.62]], 0.9, 0.35, osc, { z: s > 0 ? -0.4 : 0.8 }, 10); m.cap(x + s * ry * 0.7, hom + A * 0.45, 0.5, x + s * ry * 1.5, hom + A * 0.75, 1.3, d.c1, { z: 0.4 }); }
  else if (!seta) { brazo(1, -1.2, osc, -b); brazo(-1, 1.5, d.c1, b); }
  if (N > 0) m.cap(x + ry * 0.2, hom, C * 0.36, x + ry * 0.3, top + C * 0.6, C * 0.32, d.c1, o);
  const hx = x + ry * 0.12 - C * 0.3, ojo = d.c3 ?? '#ffe060';
  if (seta) { // sombrero ancho con motas
    const cyS = hom - 0.4; m.cap(x - C * 0.62, cyS, C * 0.36, x + C * 0.62, cyS, C * 0.36, d.c1, { z: 1 }); m.cap(x - C * 0.3, cyS - C * 0.22, C * 0.5, x + C * 0.3, cyS - C * 0.22, C * 0.5, d.c1, { z: 1 }); m.bola(x, cyS - C * 0.38, C * 0.5, d.c1, { z: 1 });
    det.push((p) => { for (const [a, q, r] of [[-0.6, -0.1, 1], [-0.12, -0.5, 1.5], [0.42, -0.3, 1], [0.1, -0.05, 1], [-0.4, -0.45, 0.5], [0.75, 0, 0.5]]) p(x + a * C, cyS + q * C, d.c2, r, r); for (const q of [-0.8, 1.2]) { p(x + q + 0.6, cyS + C * 0.62, '#1a100c', 1, 1.5); p(x + q + 0.6, cyS + C * 0.62, '#fff'); } p(x + 0.3, cyS + C * 0.62 + 2.4, '#4a2018', 1.5, 0.5); });
  } else if (planta) { // flor carnívora: dos valvas con dientes
    const cyS = hom - C * 0.35; m.curva([[x - C * 0.35, cyS + 0.6], [x, cyS - C * 0.7], [x + C * 0.85, cyS - C * 0.42]], C * 0.4, C * 0.18, d.c1, { z: 1 }, 9); m.curva([[x - C * 0.35, cyS + 0.6], [x + C * 0.1, cyS + C * 0.5], [x + C * 0.85, cyS + C * 0.32]], C * 0.36, C * 0.16, d.c1, { z: 0.8 }, 9); m.cap(x, cyS, C * 0.3, x + C * 0.6, cyS, C * 0.2, '#c8304a', { z: 0.2 });
    det.push((p) => { for (let i = 0; i < 5; i++) { p(x + C * (0.12 + i * 0.16), cyS - C * 0.24, MARFIL, 0.5, 1); p(x + C * (0.12 + i * 0.16), cyS + C * 0.12, MARFIL, 0.5, 1); } p(x - C * 0.05, cyS - C * 0.55, ojo, 1, 1); });
  } else if (roca || esp || hueso || T('llamas') || (T('hielo') && !T('pelaje'))) { // cabezas con ojos que brillan
    const cx = hx + C * 0.55, cyS = top + C * 0.52, r = C * 0.46;
    if (esp) { m.bola(cx, cyS, r * 1.18, d.c1, { z: 1 }); m.curva([[cx - r * 0.2, cyS - r], [cx - r, cyS - r * 1.5], [cx - r * 1.5, cyS - r * 0.5]], r * 0.45, 0.3, d.c1, { z: 0.9 }, 6); m.bola(cx + r * 0.32, cyS + r * 0.15, r * 0.74, '#1c1626', { z: 2.4 }); }
    else if (roca) { m.cap(cx - r * 0.3, cyS, r * 0.92, cx + r * 0.5, cyS + r * 0.1, r * 0.86, d.c1, { z: 1, textura: 'roca' }); m.cap(cx, cyS + r * 0.6, r * 0.5, cx + r * 0.7, cyS + r * 0.6, r * 0.45, osc, { z: 1.1, textura: 'roca' }); m.cap(cx - r * 0.1, cyS - r * 0.35, r * 0.3, cx + r * 0.95, cyS - r * 0.3, r * 0.26, d.c1, { z: 1.8, textura: 'roca' }); }
    else { m.bola(cx, cyS, r * 1.02, d.c1, { z: 1, textura: tex }); m.cap(cx + r * 0.2, cyS + r * 0.55, r * 0.5, cx + r * 0.6, cyS + r * 0.6, r * 0.42, tono(d.c1, hueso ? -0.06 : 0.1), { z: 1 }); }
    if (T('cuernos')) for (const [s, z] of [[-0.45, 1.6], [0.5, 0.2]] as const) m.curva([[cx + s * r, cyS - r * 0.7], [cx + s * r * 2.3, cyS - r * 1.1], [cx + s * r * 1.8, cyS - r * 2.1]], r * 0.24 + 0.2, 0.25, d.cuerno ?? MARFIL, { z }, 7);
    if (T('barba')) m.cap(cx + r * 0.4, cyS + r * 0.8, r * 0.5, cx + r * 0.3, cyS + r * 2, 0.4, d.c3 ?? MARFIL, { z: 1.6, textura: 'pelo' });
    const br = hueso ? '#1c1410' : esp || roca ? (ojo === d.c2 ? '#ffe060' : ojo) : '#fff4b0', ox = cx + r * 0.12;
    det.push((p) => { const g = C >= 8 ? 1.5 : 1; p(ox, cyS - r * 0.1, br, g, g); p(ox + r * 0.75, cyS - r * 0.1, br, g, g); if (!hueso) { p(ox, cyS - r * 0.1, '#ffffff'); p(ox + r * 0.75, cyS - r * 0.1, '#ffffff'); } else { p(cx + r * 0.62, cyS + r * 0.35, '#1c1410', 0.5, 1); for (let i = 0; i < 4; i++) p(cx + r * 0.1 + i, cyS + r * 0.85, '#1c1410', 0.5, 1); }
      if (roca) for (const [a, q] of [[-0.3, 0.25], [0.2, 0.45], [-0.1, 0.6]]) { p(x + a * L, hom + q * A, tono(d.c1, -0.5), 1.5, 0.5); p(x + a * L + 1, hom + q * A + 0.5, tono(d.c1, -0.5), 0.5, 1.5); p(x + a * L + 1.5, hom + q * A + 1.5, T('llamas') ? '#ff9a2a' : d.c3 ?? tono(d.c1, 0.4)); } });
  } else { det.push(cabeza(m, { ...d, cuello: 0, hocico: Math.max(1, H) }, hx, top, 1, true, tex, fr)); if (T('pelaje') && !T('hielo')) m.cap(hx + C * 0.55, top + C * 0.5, C * 0.33, hx + C * 0.85, top + C * 0.62, C * 0.3, d.c2, { z: 2 }); }
  if (roca) for (const [a, q] of [[-0.75, -0.2], [0.1, -0.5], [0.75, -0.25]]) m.tri([x + a * ry - 1.6, hom + q * 3], [x + a * ry + 1.6, hom + q * 3], [x + a * ry + a, hom + q * 3 - L * 0.24 - 1], d.c2, a < 0 ? 1.7 : -0.8, 0.5);
  if ((d.cola ?? 0) > 0) m.curva([[x - ry * 0.4, cad - 1], [x - ry - (d.cola! * 0.4), cad + P * 0.7], [Math.max(0.6, x - ry - d.cola!), suelo - 1.6 + b]], Math.max(0.7, L * 0.13), 0.45, d.c1, { z: -0.6, textura: tex }, 9);
  if (T('llamas')) det.push((p) => { for (let i = 0; i < 9; i++) { const a = x - ry + (i * L) / 8, y0 = i % 2 ? hom - ry * 0.2 : top + 1.5, q = 2 + ((i + fr) % 3); const X = i % 2 ? a : hx + (i / 8) * C; for (let k = 0; k < q; k += 0.5) p(X + Math.sin(k * 2 + i + fr) * 0.5, y0 - k, k < q * 0.3 ? '#ffe880' : k < q * 0.7 ? '#ff9a2a' : '#e0402a', k < q * 0.5 ? 1 : 0.5); } });
  return acabar(m, d, fr, det, x - ry, hom);
}

/** Pájaros (posados, con el ala plegada) y aves que vuelan (ala de plumas abierta). */
function ave(d: Dib, fr: number, barda?: IdBarda): HTMLCanvasElement {
  const T = (r: Rasgo) => !!d.r?.includes(r), { w, h } = d, m = new Modelo(w, h), det: ((p: Lapiz) => void)[] = [], vuela = T('vuela') || T('alas-murcielago');
  const L = d.largo ?? w * 0.5, A = d.alto ?? h * 0.35, P = vuela ? 0 : d.patas ?? 3, C = d.cab ?? 4, N = d.cuello ?? 1, K = d.cola ?? 3, c3 = d.c3 ?? '#e8a020', mur = T('alas-murcielago') || T('ptero');
  const pt = T('ptero'), cx = w * (vuela ? 0.5 : 0.45) - (pt ? 2 : 0), cy = vuela ? h * 0.6 : h - 0.4 - P - A * 0.5, hx = Math.min(w - C * 0.5 - 2.6, cx + L * 0.5 + C * 0.05), hy = Math.max(C * 0.55 + (T('cresta') || T('orejas') || T('cresta-ave') ? 1.8 : 0.3), cy - A * 0.42 - N - C * 0.22), o: Op = { textura: 'liso', vientre: d.c2, suave: 1.4, dibujo: true };
  // cola en abanico
  if (!mur && !pt) for (let i = 0; i < 4; i++) { const q = T('cola-larga') ? K : K + 1; m.cap(cx - L * 0.32, cy + A * 0.02, A * 0.2, Math.max(0.5, cx - L * 0.45 - q + i * 0.5), cy + (vuela ? -A * 0.05 : A * 0.12) + (i - 1.5) * (T('cola-larga') ? 0.55 : 0.75) + (T('cola-larga') ? Math.sin(i + fr * 2) * 0.6 : 0), T('cola-larga') ? 0.5 : 0.72, i % 2 ? tono(d.c1, -0.2) : i === 2 && d.c3 ? tono(d.c1, 0.05) : d.c1, { z: -0.8 + i * 0.1, suave: 0.2 }); }
  if (T('llamas') && T('cola-larga')) for (let i = 0; i < 3; i++) m.curva([[cx - L * 0.4, cy], [cx - L * 0.5 - K * 0.5, cy + 2 + i * 1.6], [Math.max(1, cx - L * 0.5 - K), cy - 1 + i * 3 + (fr ? 1 : 0)]], 0.8, 0.3, [d.c2, c3, d.c1][i], { z: -0.5 }, 9);
  if (!vuela) for (const [s, z] of [[-0.6, 0.3], [0.9, -0.6]] as const) { const lx = cx + s + 0.3, a = (s > 0) === !!fr && P > 1 ? 0.6 : 0; m.cap(lx, cy + A * 0.38, 0.42, lx - 0.1, h - 0.7 - a, 0.32, c3, { z: z - 0.4 }); det.push((p) => { p(lx, h - 0.5 - a, tono(c3, -0.15), 1.5, 0.5); p(lx - 0.8, h - 0.5 - a, tono(c3, -0.25), 0.5, 0.5); }); }
  if (pt) for (const [s, z] of [[0, 0.3], [1, -0.6]] as const) m.curva([[cx - L * 0.3, cy + s * 0.6], [cx - L * 0.6, cy + 1.6 + s], [cx - L * 0.8, cy + 1 + s * 1.4]], 0.7, 0.35, s ? tono(d.c1, -0.25) : d.c1, { z }, 6); // patas recogidas
  // cuerpo en gota, cuello y cabeza
  m.curva([[cx - L * 0.34, cy + A * 0.02], [cx, cy + A * 0.12], [cx + L * 0.28, cy - A * 0.04]], A * 0.3, A * 0.46, d.c1, o, 7);
  m.curva([[cx + L * 0.28, cy - A * 0.1], [hx + (N > 4 ? L * 0.16 : 0), mez(cy, hy, 0.35)], [hx - (N > 4 ? C * 0.5 : 0), mez(cy, hy, 0.75)], [hx, hy]], N > 3 ? A * 0.3 : A * 0.38, C * (N > 3 ? 0.28 : 0.42), d.c1, o, 9);
  m.bola(hx, hy, C * 0.5, d.c1, { ...o, z: 0.1 });
  if (pt) { m.cap(hx + C * 0.2, hy, C * 0.3, hx + C * 1.5, hy + C * 0.3, 0.3, '#e0b04a', { z: 0.2 }); m.cap(hx + C * 0.2, hy + C * 0.25, C * 0.18, hx + C * 1.25, hy + C * 0.42, 0.25, '#b8842a', { z: 0.1 }); m.curva([[hx - C * 0.1, hy - C * 0.2], [hx - C * 0.7, hy - C * 0.6], [hx - C * 1.25, hy - C * 0.7]], C * 0.26, 0.3, c3, { z: 0.3 }, 7); }
  else if (mur) { m.cap(hx - C * 0.2, hy - C * 0.3, C * 0.17, hx - C * 0.35, hy - C * 0.85, 0.3, d.c1, { z: 0.6 }); m.cap(hx + C * 0.12, hy - C * 0.3, C * 0.16, hx + C * 0.12, hy - C * 0.85, 0.3, tono(d.c1, -0.25), { z: -0.4 }); m.bola(hx + C * 0.38, hy + C * 0.12, C * 0.22, d.c2, { z: 0.2 }); }
  else {
    const pico = T('cabeza-ave') ? '#e8a020' : c3, lp = Math.max(1.7, C * 0.55), rap = L >= 9; // las rapaces, con el pico ganchudo
    if (rap) { m.curva([[hx + C * 0.38, hy + C * 0.02], [hx + C * 0.45 + lp, hy - C * 0.02], [hx + C * 0.44 + lp, hy + C * 0.4]], C * 0.2, 0.25, pico, { z: 0.3 }, 7); m.cap(hx + C * 0.32, hy + C * 0.2, C * 0.11, hx + C * 0.38 + lp * 0.5, hy + C * 0.24, 0.25, tono(pico, -0.25), { z: 0.2 }); }
    else m.cap(hx + C * 0.36, hy + C * 0.06, C * 0.19, hx + C * 0.42 + lp, hy + C * 0.14, 0.24, pico, { z: 0.3 });
  }
  if (T('cresta-ave')) { for (const [a, b] of [[-0.25, 0.55], [0.05, 0.72], [0.32, 0.55]]) m.bola(hx + a * C, hy - b * C, C * 0.16 + 0.15, ROJO, { z: 0.5 }); m.cap(hx + C * 0.42, hy + C * 0.35, 0.42, hx + C * 0.4, hy + C * 0.62, 0.4, ROJO, { z: 0.6 }); }
  if (T('cresta')) for (let i = 0; i < 3; i++) m.curva([[hx - C * 0.1, hy - C * 0.38], [hx - C * (0.45 + i * 0.1), hy - C * (0.95 - i * 0.2)], [hx - C * (0.75 + i * 0.12), hy - C * (0.9 - i * 0.3)]], 0.42, 0.22, i === 1 ? tono(c3, 0.15) : c3, { z: 0.4 - i * 0.1 }, 6);
  if (T('orejas')) for (const [a, z] of [[-0.3, 0.5], [0.2, -0.3]] as const) m.cap(hx + a * C, hy - C * 0.32, C * 0.14, hx + (a - 0.12) * C, hy - C * 0.78, 0.25, z > 0 ? d.c1 : tono(d.c1, -0.25), { z });
  if (vuela) { const s = Math.min(Math.max(5.5, L * (pt ? 1.45 : 0.98)), w * 0.62), da: Dib = { ...d, c2: mur ? d.c2 : tono(d.c1, -0.12) }; ala(m, da, cx + L * 0.2, cy - A * 0.28, s * 0.92, !fr, -3, true, !mur); ala(m, da, cx + L * 0.1, cy - A * 0.18, s, !fr, 3, false, !mur); if (!mur && d.c3 && !T('llamas')) det.push(() => { /* */ }); }
  else { // ala plegada con dos filas de plumas
    const y = cy - A * 0.02 + (fr ? 0.25 : 0), ca = tono(d.c1, -0.13); m.curva([[cx + L * 0.2, y - A * 0.12], [cx, y + A * 0.02], [cx - L * 0.42, y + A * 0.08]], A * 0.27, 0.45, ca, { z: 1.2 }, 8);
    det.push((p) => { for (let i = 0; i < Math.max(2, L * 0.32); i++) { p(cx + L * 0.08 - i * 1.5, y + A * 0.1, tono(ca, -0.3), 1, 0.5); if (A > 5) p(cx + L * 0.14 - i * 1.5, y - A * 0.04, tono(ca, 0.18), 1, 0.5); } });
  }
  det.push((p) => { const ex = hx + C * 0.12, ey = hy - C * 0.14; if (T('ojo-grande')) { const g = Math.max(1.5, C * 0.34); p(ex - g * 0.4, ey - g * 0.3, '#f6dc7a', g, g); p(ex, ey, '#120c0a', 0.5, 0.5); } else { p(ex, ey, '#140c0a', C >= 5 ? 1 : 0.5, C >= 5 ? 1 : 0.5); if (C >= 5) { p(ex, ey, '#ffffff'); p(ex - 0.5, ey - 0.5, tono(d.c1, -0.5), 1.5, 0.5); } } });
  if (T('lengua')) det.push((p) => p(hx + C, hy + C * 0.3, ROJO, 1.5, 0.5));
  if (barda) det.push(vestir(m, barda, { tronco: { p: [[cx - L * 0.2, cy + A * 0.04], [cx, cy + A * 0.12], [cx + L * 0.28, cy - A * 0.04]], r0: A * 0.36, r1: A * 0.46, z: 0.35, by: cy - A * 0.42, A, x0: cx - L * 0.5, x1: cx + L * 0.55, bip: false, ave: true, lomoLibre: false },
    cuellos: [{ p: [[cx + L * 0.28, cy - A * 0.1], [hx + (N > 4 ? L * 0.16 : 0), mez(cy, hy, 0.35)], [hx - (N > 4 ? C * 0.5 : 0), mez(cy, hy, 0.75)], [hx, hy]], r0: N > 3 ? A * 0.3 : A * 0.38, r1: C * (N > 3 ? 0.28 : 0.42), z: 0 }], craneos: [{ x: hx - C * 0.46, y: hy - C * 0.46, C, H: 0, z: 0.1, pico: true, adorno: true }], canas: [] }));
  return acabar(m, d, fr, det, cx - L * 0.5, cy - A * 0.5, vuela ? 0.45 : undefined);
}
