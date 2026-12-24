// EFECTOS DE COMBATE: la hoja de píxeles. Todo se dibuja punto a punto en una rejilla (1 punto = 1 punto de los muñecos) y se
// enseña a tamaño entero: nada se gira, se estira ni se emborrona. Lo que se apaga lo hace a cuadritos (trama), no con transparencias.
import type { Rampa } from './tablas';

const tonos = new Map<string, number>();
/** '#rrggbb' → punto opaco */
export function tono(h: string): number { let v = tonos.get(h); if (v === undefined) { const n = parseInt(h.slice(1), 16); v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; tonos.set(h, v); } return v; }
const par = (h: string) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
/** mezcla de dos colores (t = 0 el primero, 1 el segundo) */
export function mezcla(a: string, b: string, t: number): string { const p = par(a), q = par(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
/** los cinco tonos de un material: contorno, sombra, color, luz y brillo */
export const rampaDe = (color: string, luz: string): Rampa => [mezcla(color, '#140a18', 0.78), mezcla(color, '#2a1838', 0.4), color, mezcla(luz, '#ffffff', 0.15), '#ffffff'];

export const azar = (n: number, s = 0) => { const v = Math.sin(n * 127.1 + s * 311.7 + 7.3) * 43758.5453; return v - Math.floor(v); };
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** trama ordenada 4×4: con f = 1 se ven todos los puntos y con f = 0 ninguno */
export const cuaja = (x: number, y: number, f: number) => f >= 1 || (f > 0 && B4[(y & 3) * 4 + (x & 3)] + 0.5 < f * 16);

/** hasta dónde puede crecer una hoja (puntos por lado): de sobra para lo más grande del juego */
const TOPE = 720;
export class Trama {
  w: number; h: number; d: Uint32Array; private firme: Uint8Array;
  /** puntos que se han perdido por no caber (siempre 0: la hoja crece sola; el test lo vigila) */
  fuera = 0;
  /** puntos que los límites iniciales habrían cortado: sirve para ver qué dibujos nacen con la hoja pequeña */
  crecidos = 0;
  /** x0, y0: esquina respecto al punto donde se pone el efecto. Los límites son solo por dónde empezar: si algo no cabe, la hoja crece */
  constructor(public x0: number, public y0: number, x1: number, y1: number) { this.x0 = Math.floor(x0); this.y0 = Math.floor(y0); this.w = Math.max(1, Math.ceil(x1) - this.x0 + 1); this.h = Math.max(1, Math.ceil(y1) - this.y0 + 1); this.d = new Uint32Array(this.w * this.h); this.firme = new Uint8Array(this.w * this.h); }
  /** agranda la hoja por cada lado (izquierda, arriba, derecha, abajo) sin mover lo dibujado */
  private crece(l: number, a: number, r: number, b: number) { const W = this.w + l + r, H = this.h + a + b, d = new Uint32Array(W * H), f = new Uint8Array(W * H); for (let y = 0; y < this.h; y++) { d.set(this.d.subarray(y * this.w, (y + 1) * this.w), (y + a) * W + l); f.set(this.firme.subarray(y * this.w, (y + 1) * this.w), (y + a) * W + l); } this.d = d; this.firme = f; this.w = W; this.h = H; this.x0 -= l; this.y0 -= a; }
  /** un punto; `suelto` = no lleva contorno alrededor */
  p(x: number, y: number, c: number, suelto = false) {
    let X = Math.round(x) - this.x0, Y = Math.round(y) - this.y0;
    if (X < 0 || Y < 0 || X >= this.w || Y >= this.h) { if (!c) return; if (!(Math.abs(x) < TOPE && Math.abs(y) < TOPE)) { this.fuera++; return; } this.crecidos++; const m = 10; this.crece(X < 0 ? m - X : 0, Y < 0 ? m - Y : 0, X >= this.w ? X - this.w + m : 0, Y >= this.h ? Y - this.h + m : 0); X = Math.round(x) - this.x0; Y = Math.round(y) - this.y0; }
    const i = Y * this.w + X; this.d[i] = c; this.firme[i] = suelto ? 0 : 1;
  }
  lee(x: number, y: number) { const X = Math.round(x) - this.x0, Y = Math.round(y) - this.y0; return X < 0 || Y < 0 || X >= this.w || Y >= this.h ? 0 : this.d[Y * this.w + X]; }
  linea(x0: number, y0: number, x1: number, y1: number, c: number, suelto = false) { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) this.p(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, c, suelto); }
  disco(x: number, y: number, rx: number, ry: number, c: number, f = 1) { for (let j = -Math.ceil(ry); j <= ry; j++) for (let i = -Math.ceil(rx); i <= rx; i++) if ((i * i) / (rx * rx + 0.01) + (j * j) / (ry * ry + 0.01) <= 1.02 && cuaja(Math.round(x) + i, Math.round(y) + j, f)) this.p(Math.round(x) + i, Math.round(y) + j, c, f < 1); }
  aro(x: number, y: number, rx: number, ry: number, c: number, grueso = 1, f = 1) { const n = Math.ceil((rx + ry) * 4); for (let g = 0; g < grueso; g++) for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, X = Math.round(x + Math.cos(a) * (rx - g)), Y = Math.round(y + Math.sin(a) * Math.max(0.5, ry - g * 0.6)); if (cuaja(X, Y, f)) this.p(X, Y, c, f < 1); } }
  /** recorre todos los puntos: la función devuelve el color (0 = deja lo que hay; negativo = sin contorno). Si toca un borde, sigue por fuera hasta acabar el dibujo */
  pinta(fn: (x: number, y: number) => number) {
    const zona = (x0: number, y0: number, x1: number, y1: number) => { for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) { const c = fn(i + this.x0, j + this.y0); if (c) { const k = j * this.w + i; this.d[k] = c < 0 ? -c : c; this.firme[k] = c < 0 ? 0 : 1; if (i === 0) t[0] = 1; if (j === 0) t[1] = 1; if (i === this.w - 1) t[2] = 1; if (j === this.h - 1) t[3] = 1; } } };
    let t = [0, 0, 0, 0]; zona(0, 0, this.w, this.h);
    while (t.some((v) => v)) {
      if (Math.max(this.w, this.h) > TOPE * 2) { this.fuera++; break; }
      const [l, a, r, b] = t.map((v) => v * 12), w = this.w, h = this.h; this.crecidos++; this.crece(l, a, r, b); t = [0, 0, 0, 0];
      if (a) zona(0, 0, this.w, a); if (b) zona(0, a + h, this.w, this.h); if (l) zona(0, a, l, a + h); if (r) zona(l + w, a, this.w, a + h);
    }
  }
  /** contorno oscuro de un punto alrededor de lo dibujado, como en el resto del juego */
  contorno(c: number) { { const b = [0, 0, 0, 0]; for (let y = 0; y < this.h; y++) { if (this.firme[y * this.w]) b[0] = 1; if (this.firme[(y + 1) * this.w - 1]) b[2] = 1; } for (let x = 0; x < this.w; x++) { if (this.firme[x]) b[1] = 1; if (this.firme[(this.h - 1) * this.w + x]) b[3] = 1; } if (b[0] + b[1] + b[2] + b[3]) { this.crecidos++; this.crece(b[0], b[1], b[2], b[3]); } } const { w, h, d, firme } = this, pon: number[] = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (d[i]) continue; if ((x > 0 && firme[i - 1]) || (x < w - 1 && firme[i + 1]) || (y > 0 && firme[i - w]) || (y < h - 1 && firme[i + w])) pon.push(i); } for (const i of pon) d[i] = c; return this; }
  /** borra a cuadritos: queda la fracción f */
  apaga(f: number) { if (f < 1) for (let j = 0; j < this.h; j++) for (let i = 0; i < this.w; i++) if (!cuaja(i, j, f)) this.d[j * this.w + i] = 0; return this; }
  /** un dibujito escrito con letras ('.' = nada) */
  sello(x: number, y: number, filas: readonly string[], pal: Record<string, number>, izq = false) { filas.forEach((f, j) => { for (let i = 0; i < f.length; i++) { const c = pal[f[izq ? f.length - 1 - i : i]]; if (c) this.p(x + i, y + j, c); } }); }
  /** quita los márgenes vacíos */
  ajusta() { let x0 = this.w, y0 = this.h, x1 = -1, y1 = -1; for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (this.d[y * this.w + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } if (x1 < 0) { x0 = y0 = x1 = y1 = 0; } const w = x1 - x0 + 1, h = y1 - y0 + 1, d = new Uint32Array(w * h); for (let y = 0; y < h; y++) d.set(this.d.subarray((y + y0) * this.w + x0, (y + y0) * this.w + x0 + w), y * w); this.d = d; this.firme = new Uint8Array(w * h); this.w = w; this.h = h; this.x0 += x0; this.y0 += y0; return this; }
  puntos() { let n = 0; for (const v of this.d) if (v) n++; return n; }
}

/** un trazo que engorda y adelgaza (tajos, garras, tentáculos): brillo dentro, color fuera. `de` y `a` = qué parte se ve (0..1) */
export function trazo(t: Trama, f: (s: number) => [number, number], w: (s: number) => number, de: number, a: number, R: Rampa, ton = 4, cola = 0) {
  if (a <= de) return; let largo = 0, q = f(de); for (let i = 1; i <= 12; i++) { const p = f(de + ((a - de) * i) / 12); largo += Math.hypot(p[0] - q[0], p[1] - q[1]); q = p; }
  const n = Math.max(2, Math.ceil(largo * 1.5)), capas: [number, number][] = ton >= 4 ? [[1, 1], [0.78, 2], [0.5, 3], [0.24, 4]] : ton === 3 ? [[1, 2], [0.6, 3], [0.25, 4]] : [[1, 2], [0.45, 3]];
  for (const [k, c] of capas) { const C = tono(R[c]); for (let i = 0; i <= n; i++) { const s = de + ((a - de) * i) / n, r = w(s) * k, [x, y] = f(s); if (k < 1 && r < 0.45) continue; const fu = cola ? Math.min(1, (i / n) / cola) : 1; if (r < 0.75) { if (cuaja(Math.round(x), Math.round(y), fu)) t.p(x, y, C, fu < 1); } else t.disco(x, y, r, r, C, fu); } }
}
/** estrella de impacto: n puntas de radio largo y corto */
export function estrella(t: Trama, x: number, y: number, n: number, R: number, r: number, giro: number, c: number, alto = 1) {
  const m = Math.ceil(R); for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) { const J = j / alto, d = Math.hypot(i, J); if (d > R) continue; const a = ((((Math.atan2(J, i) - giro) / (Math.PI * 2)) * n) % 1 + 1) % 1, u = Math.abs(a - 0.5) * 2; if (d <= r + (R - r) * u ** 3 + 0.3) t.p(x + i, y + j, c); }
}
/** destello de cuatro puntas finas */
export function destello(t: Trama, x: number, y: number, n: number, R: Rampa, suelto = false) {
  if (n < 1) return; const L = tono(R[3]), B = tono(R[4]); for (let i = -n; i <= n; i++) { t.p(x + i, y, Math.abs(i) < n * 0.6 ? B : L, suelto); t.p(x, y + i, Math.abs(i) < n * 0.6 ? B : L, suelto); } const m = Math.floor(n / 3); for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) if (Math.abs(i) + Math.abs(j) <= m) t.p(x + i, y + j, B, suelto); if (n > 5) for (const s of [-1, 1]) for (const v of [-1, 1]) t.p(x + s * (m + 1), y + v * (m + 1), L, suelto);
}
/** rayo quebrado de un punto a otro, con ramas */
export function quebrado(t: Trama, x0: number, y0: number, x1: number, y1: number, s: number, R: Rampa, gordo = 1, ramas = 2, salto = 0.22) {
  const d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(d / 6)), nx = -(y1 - y0) / (d || 1), ny = (x1 - x0) / (d || 1), P: [number, number][] = [];
  for (let i = 0; i <= n; i++) { const k = i === 0 || i === n ? 0 : (azar(i, s) - 0.5) * 2 * Math.min(d * salto, 7); P.push([x0 + ((x1 - x0) * i) / n + nx * k, y0 + ((y1 - y0) * i) / n + ny * k]); }
  const pasa = (c: number, g: number) => { for (let i = 0; i < n; i++) for (let a = -g; a <= g; a++) for (let b = -g; b <= g; b++) if (Math.abs(a) + Math.abs(b) <= g) t.linea(P[i][0] + a, P[i][1] + b, P[i + 1][0] + a, P[i + 1][1] + b, c); };
  for (let r = 0; r < ramas; r++) { const i = 1 + Math.floor(azar(r, s + 5) * (n - 1)), an = Math.atan2(y1 - y0, x1 - x0) + (azar(r, s + 9) - 0.5) * 2.4, l = d * (0.15 + 0.2 * azar(r, s + 3)); const mx = P[i][0] + Math.cos(an) * l * 0.5 + (azar(r, s + 1) - 0.5) * 4, my = P[i][1] + Math.sin(an) * l * 0.5; t.linea(P[i][0], P[i][1], mx, my, tono(R[3])); t.linea(mx, my, P[i][0] + Math.cos(an) * l, P[i][1] + Math.sin(an) * l, tono(R[2])); }
  pasa(tono(R[2]), gordo); pasa(tono(R[4]), Math.max(0, gordo - 1));
}
/** llamarada que sube: n lenguas de alto h y ancho w sobre el punto (x, y) */
export function fuego(t: Trama, x: number, y: number, w: number, h: number, fase: number, R: Rampa, queda = 1) {
  for (let i = -Math.ceil(w / 2); i <= w / 2; i++) { const u = i / (w / 2 + 0.5), H = h * (1 - u * u) * (0.62 + 0.24 * Math.sin(i * 0.95 + fase * 2.1) + 0.2 * Math.sin(i * 2.3 - fase * 3.3)), sube = Math.round(u * u * w * 0.1); if (H < 1.6) continue; for (let j = 0; j < H; j++) { const v = j / H, q = v + Math.abs(u) * 0.35 + (azar(i * 3 + j, Math.floor(fase * 2)) - 0.5) * 0.12; if (!cuaja(Math.round(x) + i, Math.round(y) - j, queda * 1.6 - v)) continue; t.p(x + i + Math.round(Math.sin(j * 0.45 + fase * 2) * v * 1.6), y - j - sube, tono(q < 0.28 ? R[4] : q < 0.55 ? R[3] : q < 0.85 ? R[2] : R[1])); } }
}
/** explosión: bola de fuego que se vuelve humo. p de 0 a 1 */
export function bola(t: Trama, x: number, y: number, S: number, p: number, s: number, R: Rampa, humo: Rampa, alto = 0.85) {
  if (p < 0.12) { estrella(t, x, y, 11, S * 1.25, S * 0.5, s, tono(R[2]), alto); estrella(t, x, y, 11, S * 0.95, S * 0.48, s, tono(R[3]), alto); t.disco(x, y, S * 0.42, S * 0.42 * alto, tono(R[4])); return; }
  const n = 11, l: [number, number, number, number][] = []; for (let i = 0; i < n; i++) { const a = azar(i, s) * 6.283, d = i ? (0.35 + 0.6 * azar(i, s + 2)) * S * Math.min(1, 0.45 + p * 0.9) : 0, vida = 0.55 + 0.45 * azar(i, s + 4), q = p / vida; if (q >= 1) continue; l.push([x + Math.cos(a) * d, y + Math.sin(a) * d * alto - p * S * 0.5 * (0.4 + azar(i, s + 6)), S * (0.28 + 0.24 * azar(i, s + 1)) * (q < 0.3 ? 0.7 + q : 1.05 - (q - 0.3) * 0.9), q]); }
  const cap = (k: number, c: (q: number) => string | null, dx = 0) => { for (const [X, Y, r, q] of l) { const h = c(q); if (h && r * k > 0.6) t.disco(X + dx * r, Y + dx * r, r * k, r * k * 0.92, tono(h), q > 0.72 ? 1 - (q - 0.72) * 2.6 : 1); } };
  cap(1, (q) => (q < 0.4 ? R[1] : humo[1])); cap(0.8, (q) => (q < 0.42 ? R[2] : q < 0.6 ? R[1] : humo[2]), -0.12); cap(0.52, (q) => (q < 0.4 ? R[3] : q < 0.5 ? R[2] : q < 0.75 ? humo[3] : null), -0.2); cap(0.28, (q) => (q < 0.28 ? R[4] : null), -0.2);
}
