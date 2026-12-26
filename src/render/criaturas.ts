// v1.1 — Generador de sprites de criaturas en pixel art. Cada criatura es una ficha (Dib) con forma, tamaño, colores y
// rasgos (astas, melena, alas, trompa, vela…); se dibuja en 2 fotogramas (andar / aletear / nadar) con contorno automático.
// Así hay decenas de animales distintos sin dibujar cada uno a mano. Los sprites miran a la derecha (el juego los voltea).
import { FICHAS_NORTE } from './vidaPolar';
import { FICHAS_Z5 } from './vidaZ5';
import { lienzo } from './sprites';
import type { IdFauna } from '../juego/fauna';
import type { EspecieNueva } from '../juego/bestias';
import { FICHAS_ZONA, type EspecieZona } from '../juego/bestiasZona';

import { perezosa } from './hd';

export type Forma = 'cuad' | 'bipedo' | 'ave' | 'pez' | 'serpiente' | 'bicho';
export type Rasgo =
  | 'cuernos' | 'astas' | 'melena' | 'trompa' | 'colmillos' | 'manchas' | 'rayas' | 'joroba' | 'lana' | 'alas' | 'alas-grandes' | 'alas-murcielago' | 'alas-plumas'
  | 'cresta' | 'vela' | 'placas' | 'orejas' | 'orejas-largas' | 'caparazon' | 'cola-espinas' | 'cola-escorpion' | 'cola-serpiente' | 'cola-larga'
  | 'cabeza-ave' | 'llamas' | 'hielo' | 'rayos' | 'ojo-grande' | 'lengua' | 'barba' | 'cresta-ave' | 'dientes' | 'chorro' | 'tentaculos' | 'aleta-alta'
  | 'mariposa' | 'libelula' | 'escorpion' | 'cangrejo' | 'abeja' | 'vuela' | 'cobra' | 'cascabel' | 'pelaje' | 'hocico-largo' | 'cola-curva' | 'cola-corta'
  /** v0.99.38 */ | 'ubre' | 'hocico-rosa' | 'mechon'
  /** v0.99.44: llamas de éter (rosa, azul y morado) */ | 'llamas-eter'
  /** v0.99.45: caballos: crin fina, cola de pelo, lucero y calcetines */ | 'crin' | 'cola-crin' | 'lucero' | 'calcetines'
  /** v0.99.276: patas de ciempiés y nube de insectos */ | 'ciempies' | 'enjambre'
  /** v0.99.386: clases de monstruo erguido */ | 'roca' | 'espectro' | 'hueso' | 'hongo'
  /** v0.99.386: gola con tres cuernos (triceratops) y cabeza de pterodáctilo */ | 'gola' | 'ptero';
export interface Dib {
  f: Forma; w: number; h: number; c1: string; c2: string; c3?: string;
  largo?: number; alto?: number; patas?: number; cuello?: number; cab?: number; hocico?: number; cola?: number;
  n?: number; // nº de cabezas (hidra) o jorobas
  /** v0.99.38: color de cuernos (si no, c3 o blanco) */ cuerno?: string;
  r?: Rasgo[];
}

export const OL = '#241810';
export const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const aHex = (r: number, g: number, b: number) => '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
/** Oscurece (k<0) o aclara (k>0) un color. */
export const tono = (c: string, k: number) => { const [r, g, b] = hex(c); return k < 0 ? aHex(r * (1 + k), g * (1 + k), b * (1 + k)) : aHex(r + (255 - r) * k, g + (255 - g) * k, b + (255 - b) * k); };
function hsl([r, g, b]: number[]) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, s, l];
}
function deHsl(h: number, s: number, l: number) {
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return aHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}
/** Variante de color por rareza (v0.99.509, diez): cada una con su pelaje; la legendaria es la dorada de siempre, la ancestral casi negra y la divina, blanca. */
export function variante(c: string, rareza: number) {
  if (!rareza || !/^#[0-9a-f]{6}$/i.test(c)) return c;
  const [h, s, l] = hsl(hex(c));
  const hacia = (t: number, ancho: number, sat: number, luz = l) => deHsl((t + ((h % 60) / 60 - 0.5) * ancho + 360) % 360, Math.min(0.95, sat), Math.max(0.06, Math.min(0.92, luz)));
  switch (rareza) {
    case 1: return deHsl((h + 28) % 360, Math.min(1, s * 1.15 + 0.04), Math.min(0.88, l * 1.1 + 0.03));
    case 2: return deHsl((h + 150) % 360, Math.min(1, s * 1.05), l);
    case 3: return hacia(176, 30, 0.35 + s * 0.5);
    case 4: return hacia(278, 40, 0.38 + s * 0.45);
    case 5: return hacia(4, 24, 0.5 + s * 0.4, l * 0.95);
    case 7: return hacia(318, 60, 0.5 + s * 0.4, l * 0.9 + 0.1);
    case 8: return hacia(250, 40, 0.25 + s * 0.2, l * 0.42);
    case 9: return hacia(46, 16, 0.3 + s * 0.4, 0.58 + l * 0.38);
  }
  return deHsl(44 + (h % 20) * 0.3, Math.min(0.95, 0.35 + s * 0.6), Math.min(0.82, l * 0.85 + 0.12));
}
export const variar = (d: Dib, rareza: number): Dib => rareza ? { ...d, c1: variante(d.c1, rareza), c2: variante(d.c2, rareza), c3: d.c3 ? variante(d.c3, rareza) : d.c3 } : d;

export class G {
  c: HTMLCanvasElement; ctx: CanvasRenderingContext2D;
  constructor(public w: number, public h: number) { const l = lienzo(w + 2, h + 2); this.c = l.c; this.ctx = l.ctx; this.ctx.translate(1, 1); }
  r(x: number, y: number, w: number, h: number, col: string) { this.ctx.fillStyle = col; this.ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); }
  p(x: number, y: number, col: string) { this.r(x, y, 1, 1, col); }
  clr(x: number, y: number) { this.ctx.clearRect(Math.round(x), Math.round(y), 1, 1); }
  /** Triángulo relleno (relleno por filas). */
  tri(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, col: string) {
    const ys = [y0, y1, y2], top = Math.round(Math.min(...ys)), bot = Math.round(Math.max(...ys));
    const pts = [[x0, y0], [x1, y1], [x2, y2]];
    for (let y = top; y <= bot; y++) {
      const xs: number[] = [];
      for (let i = 0; i < 3; i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % 3];
        if ((ay <= y && by > y) || (by <= y && ay > y)) xs.push(ax + ((y - ay) / (by - ay)) * (bx - ax));
      }
      if (xs.length >= 2) { const a = Math.round(Math.min(...xs)), b = Math.round(Math.max(...xs)); this.r(a, y, b - a + 1, 1, col); }
    }
  }
  elipse(cx: number, cy: number, rx: number, ry: number, col: string) {
    for (let y = -ry; y <= ry; y++) { const k = Math.sqrt(1 - (y * y) / (ry * ry + 0.001)); const hw = Math.round(rx * k); this.r(cx - hw, cy + y, hw * 2 + 1, 1, col); }
  }
  linea(x0: number, y0: number, x1: number, y1: number, col: string, g = 1) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) this.r(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, g, g, col);
  }
  /** Contorno oscuro alrededor de todo lo dibujado. */
  contorno() {
    const W = this.w + 2, H = this.h + 2;
    const im = this.ctx.getImageData(0, 0, W, H), d = im.data, op = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && d[(y * W + x) * 4 + 3] > 0;
    // v0.99.276: relieve en los grandes (como las bestias dibujadas a mano): borde de arriba e izquierda con luz, de abajo y
    // derecha con sombra, sólo donde la pieza tiene grosor (las patas finas y los detalles de 1 px no cambian)
    if (this.w >= 18) {
      const src = new Uint8ClampedArray(d), o = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && src[(y * W + x) * 4 + 3] > 0;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        if (!o(x, y)) continue; const i = (y * W + x) * 4;
        const luz = (!o(x, y - 1) && o(x, y + 1) && o(x, y + 2)) || (!o(x - 1, y) && o(x + 1, y) && o(x + 2, y));
        const som = (!o(x, y + 1) && o(x, y - 1) && o(x, y - 2)) || (!o(x + 1, y) && o(x - 1, y) && o(x - 2, y));
        if (luz && !som) for (let j = 0; j < 3; j++) d[i + j] += (255 - d[i + j]) * 0.22;
        else if (som && !luz) for (let j = 0; j < 3; j++) d[i + j] *= 0.74;
      }
    }
    const marca: number[] = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!op(x, y) && (op(x - 1, y) || op(x + 1, y) || op(x, y - 1) || op(x, y + 1))) marca.push(y * W + x);
    const [r, g, b] = hex(OL);
    for (const i of marca) { d[i * 4] = r; d[i * 4 + 1] = g; d[i * 4 + 2] = b; d[i * 4 + 3] = 255; }
    this.ctx.putImageData(im, 0, 0);
  }
}

const tiene = (d: Dib, x: Rasgo) => !!d.r?.includes(x);
const ROJO = '#d8342a', BLANCO = '#f6ead2', OJO = '#161010';
/** v0.99.44: colores de las llamas de éter: rosa, azul y morado (y el corazón blanco-lila). */
const LLAMA_ETER = ['#ff6ad0', '#6ab4ff', '#a45aff'] as const, CORAZON_ETER = '#f4e8ff';
/** Lengua de fuego de éter de alto h que sube desde (x, y). */
function lenguaEter(g: G, x: number, y: number, h: number, i: number) {
  const c = LLAMA_ETER[i % 3], c2 = LLAMA_ETER[(i + 1) % 3];
  g.r(x, y - h + 1, 1, h, c); g.r(x - 1, y - Math.ceil(h / 2) + 1, 1, Math.ceil(h / 2), c2); g.r(x + 1, y - Math.ceil(h / 2) + 1, 1, Math.ceil(h / 2), c2);
  if (h >= 3) g.p(x, y, CORAZON_ETER);
}

/** Partículas de aura (llamas, hielo, rayos) que parpadean con el fotograma. */
function aura(g: G, d: Dib, fr: number) {
  const n = 7;
  for (let i = 0; i < n; i++) {
    const x = 1 + ((i * 37 + fr * 11) % (g.w - 2)), y = 1 + ((i * 23 + fr * 7) % Math.max(4, Math.round(g.h * 0.55)));
    if (tiene(d, 'llamas-eter')) { g.p(x, y, LLAMA_ETER[i % 3]); if (i % 2 === 0) g.p(x, y + 1, LLAMA_ETER[(i + 1) % 3]); }
    else if (tiene(d, 'llamas')) { g.p(x, y, i % 2 ? '#ff9a2a' : '#ffd84a'); if (i % 3 === 0) g.p(x, y + 1, '#e0402a'); }
    else if (tiene(d, 'hielo')) { g.p(x, y, i % 2 ? '#ffffff' : '#9fe8ff'); if (i % 3 === 0) { g.p(x - 1, y, '#9fe8ff'); g.p(x + 1, y, '#9fe8ff'); } }
    else if (tiene(d, 'rayos') && i % 2 === 0) { g.p(x, y, '#fff06a'); g.p(x + 1, y + 1, '#fff06a'); g.p(x, y + 2, '#fff06a'); }
  }
}

function alas(g: G, d: Dib, fr: number, ax: number, ay: number, span: number) {
  // v0.99.172: ala de verdad (no una vela): brazo con codo y muñeca, 3 dedos largos que abren la membrana y borde festoneado
  // entre los dedos. Arriba (fotograma 0) se ve también el ala del otro lado; abajo (1) el ala baja y se echa hacia atrás.
  // Con 'alas-plumas' es un ala de plumas en filas (dragón de la luna, grifos nobles).
  const plumas = tiene(d, 'alas-plumas');
  const hueso = tono(d.c1, -0.28), garra = d.c3 ?? BLANCO;
  const mem = plumas ? d.c2 : tono(d.c2, -0.12), memLuz = tono(mem, 0.22), lejos = tono(mem, -0.3);
  const s = span, up = fr === 0;
  const kv = Math.min(1, (ay - 2) / (s * 1.1)); // si no cabe hacia arriba, el ala se abre más a lo ancho que a lo alto
  const P = (fx: number, fy: number): [number, number] => [ax + s * fx * (fy < -0.3 ? 1 + (1 - kv) * 0.5 : 1), ay + s * fy * (fy < 0 ? kv : 1)];
  const S = P(0.6, 0), E = up ? P(0.72, -0.55) : P(0.62, -0.3), W = up ? P(0.35, -1.05) : P(0.05, -0.55);
  const F = up ? [P(-0.7, -0.95), P(-0.6, -0.45), P(-0.15, -0.05)] : [P(-0.95, -0.3), P(-0.75, 0.05), P(-0.2, 0.05)];
  const mid = (a: [number, number], b: [number, number]): [number, number] => [(a[0] + b[0]) / 2 + (W[0] - (a[0] + b[0]) / 2) * 0.28, (a[1] + b[1]) / 2 + (W[1] - (a[1] + b[1]) / 2) * 0.28];
  const borde: [number, number][] = [F[0], mid(F[0], F[1]), F[1], mid(F[1], F[2]), F[2], S, E];
  const llenar = (dx: number, dy: number, col: string) => { for (let i = 0; i < borde.length - 1; i++) g.tri(W[0] + dx, W[1] + dy, borde[i][0] + dx, borde[i][1] + dy, borde[i + 1][0] + dx, borde[i + 1][1] + dy, col); };
  if (up) llenar(4, -1, lejos); // el ala del otro lado, detrás
  llenar(0, 0, mem);
  if (plumas) { // filas de plumas: remeras largas abajo, cobertoras arriba
    for (let k = 0; k <= 6; k++) { const t = k / 6, x = F[0][0] + (F[2][0] - F[0][0]) * t, y = F[0][1] + (F[2][1] - F[0][1]) * t; g.linea(Math.round(W[0] + (x - W[0]) * 0.45), Math.round(W[1] + (y - W[1]) * 0.45), Math.round(x), Math.round(y), k % 2 ? tono(mem, -0.18) : memLuz); }
    g.linea(Math.round(W[0]), Math.round(W[1]), Math.round(S[0]), Math.round(S[1]), memLuz, 2);
  } else {
    for (let k = 0; k < 3; k++) g.linea(Math.round(W[0]), Math.round(W[1]), Math.round(F[k][0]), Math.round(F[k][1]), hueso); // dedos
    g.linea(Math.round(W[0]) + 1, Math.round(W[1]) + 2, Math.round(F[1][0]) + 2, Math.round(F[1][1]) - 1, memLuz); // brillo de la membrana
  }
  g.linea(Math.round(S[0]), Math.round(S[1]), Math.round(E[0]), Math.round(E[1]), d.c1, 2); // brazo
  g.linea(Math.round(E[0]), Math.round(E[1]), Math.round(W[0]), Math.round(W[1]), d.c1, 2); // antebrazo
  g.p(Math.round(E[0]), Math.round(E[1]) - 1, tono(d.c1, 0.25));
  g.r(W[0] - 1, W[1] - 2, 2, 2, garra); g.p(W[0] - 2, W[1] - 3, garra); // garra del pulgar
}

/** Ala de ave (la de antes: un triángulo con plumas largas), para pájaros y aves que vuelan. */
function alasAve(g: G, d: Dib, fr: number, ax: number, ay: number, span: number) {
  // v0.99.38: ala con membrana, «dedos» (huesos) y borde festoneado; en los dos fotogramas se ve por encima del lomo
  const mem = tiene(d, 'alas-murcielago');
  const c = d.c2, e = d.c3 ?? tono(d.c1, -0.3), hueso = tono(d.c1, -0.15), lejos = tono(c, -0.25);
  const tip = fr === 0 ? [ax + span * 0.2, ay - span] : [ax - span * 0.55, ay - span * 0.5];
  const base1 = [ax - 1, ay], base2 = [ax + span * 0.9, ay];
  if (fr === 0) g.tri(base1[0] + 3, ay, base2[0] + 2, ay, tip[0] + 4, tip[1] + 2, lejos); // ala del otro lado, detrás
  g.tri(base1[0], base1[1], base2[0], base2[1], tip[0], tip[1], c);
  // huesos desde la punta
  for (const k of [0, 0.35, 0.7, 1]) { const bx2 = base1[0] + (base2[0] - base1[0]) * k; g.linea(Math.round(tip[0]), Math.round(tip[1]), Math.round(bx2), ay - 1, k === 0 ? hueso : e); }
  // festón: muescas entre los dedos
  if (mem || span > 8) for (const k of [0.18, 0.52, 0.86]) { const nx = base1[0] + (base2[0] - base1[0]) * k, ny = ay - 1 - (fr ? 0 : 0); g.clr(nx, ny); g.clr(nx + 1, ny); g.clr(nx, ny - 1); }
  g.r(tip[0] - 1, tip[1] - 1, 2, 2, e); // garra de la punta
}

// ---------------------------------------------------------------- cuadrúpedos y bípedos
function cuad(g: G, d: Dib, fr: number, bip: boolean) {
  const { w, h } = d;
  const largo = d.largo ?? Math.round(w * 0.5), alto = d.alto ?? Math.round(h * 0.34), patas = d.patas ?? Math.max(2, Math.round(h * 0.28));
  const cab = d.cab ?? Math.max(4, Math.round(h * 0.26)), hocico = d.hocico ?? Math.round(cab * 0.45), cuello = d.cuello ?? 1;
  const cola = d.cola ?? Math.round(largo * 0.3);
  const suelo = h - 1, by = suelo - patas - alto + 1;
  const headW = cab + hocico, headX = w - headW, bx = Math.max(1, headX - largo + 2);
  const lw = bip ? Math.max(3, Math.round(largo / 5)) : Math.max(2, Math.round(largo / 8));
  const oscuro = tono(d.c1, -0.25);
  const hy0 = by - cuello - cab + 3, hy = Math.max(0, hy0);

  // cola (detrás de todo)
  const largoCola = Math.max(0, Math.min(cola, bx + 1));
  if (tiene(d, 'cola-escorpion')) {
    const x = Math.max(1, bx - 2);
    g.r(x, by - 9, 2, 11, d.c1); g.r(x, by - 9, 7, 2, d.c1); g.r(x + 6, by - 8, 2, 4, d.c1); g.tri(x + 6, by - 4, x + 8, by - 4, x + 7, by - 1, d.c3 ?? ROJO);
  } else if (tiene(d, 'cola-serpiente')) {
    for (let i = 0; i < Math.max(6, largoCola); i++) g.r(Math.max(0, bx - 1 - i), by + 1 + Math.round(Math.sin(i * 0.8 + fr * 1.5) * 1.6), 2, 2, i % 3 ? d.c1 : (d.c3 ?? oscuro));
    g.r(0, by + 1, 2, 2, d.c3 ?? ROJO);
  } else if (tiene(d, 'cola-crin')) { // v0.99.45: cola de pelo que cae (y se mece al andar)
    const cc = d.c3 ?? oscuro, n = Math.round(alto * 0.6 + patas * 0.6);
    for (let i = 0; i < n; i++) { const x = bx - 1 - Math.floor(i * 0.35) - (fr && i > n / 2 ? 1 : 0); g.r(x, by + i, i < n - 2 ? 2 : 1, 1, i % 4 === 3 ? tono(cc, 0.18) : cc); }
  } else {
    for (let i = 0; i < largoCola; i++) {
      const t = Math.max(1, Math.round(alto * 0.38 * (1 - i / Math.max(1, largoCola)) + 1));
      g.r(bx - 1 - i, by + 1 + Math.floor(i * (tiene(d, 'cola-larga') ? 0.15 : 0.3)) - (tiene(d, 'cola-curva') && i > largoCola * 0.6 ? i - largoCola * 0.6 : 0), 1, t, i === largoCola - 1 && tiene(d, 'cola-larga') ? (d.c3 ?? d.c1) : d.c1);
    }
    if (tiene(d, 'cola-espinas')) for (let i = 0; i < 4; i++) { g.tri(bx - 1 - i * 2 - 1, by + 1, bx - 1 - i * 2 + 1, by + 1, bx - 1 - i * 2, by - 3, d.c3 ?? BLANCO); }
  }

  // patas (lejanas más oscuras, y se alternan con el fotograma)
  const pos = bip
    ? [bx + Math.round(largo * 0.25), bx + Math.round(largo * 0.25) + lw]
    : [bx + 1, bx + lw + 2, bx + largo - 2 * lw - 2, bx + largo - lw - 1];
  pos.forEach((lx, i) => {
    const adel = (i % 2 === 0) === (fr === 0);
    const dx = bip ? (adel ? 1 : -1) : (adel ? 1 : -1) * (patas > 3 ? 1 : 0);
    const alt = patas - (adel ? 1 : 0) + 1;
    const col = tiene(d, 'lana') ? (i % 2 === 0 ? tono(d.c3 ?? oscuro, -0.2) : d.c3 ?? oscuro) : bip ? (i === 0 ? oscuro : d.c1) : i % 2 === 0 ? oscuro : d.c1; // v0.99.42: la oveja, patas oscuras
    g.r(lx + dx, by + alto - 1, lw, alt, col);
    // v0.99.38: muslo más ancho arriba (se lee como pata de animal, no como palo) y pezuña marcada
    if (!bip && patas >= 4) { const mus = Math.ceil(alt * 0.45); g.r(lx + dx + (i >= 2 ? -1 : 0), by + alto - 1, lw + 1, mus, col); g.p(lx + dx + (i >= 2 ? -1 : lw), by + alto - 1 + mus, col); }
    g.r(lx + dx, by + alto - 1 + alt - 1, lw + (bip ? 2 : 0), 1, tono(col, -0.45)); // pezuña / garra
    if (tiene(d, 'calcetines') && (i === 0 || i === 3)) g.r(lx + dx, by + alto - 1 + alt - 3, lw, 2, BLANCO); // v0.99.45
    if (!bip && patas >= 6) g.r(lx + dx, by + alto - 1 + alt - 2, lw, 1, tono(col, -0.3));
  });
  if (bip) { // bracitos
    const ax = bx + largo - 2; g.r(ax, by + Math.round(alto * 0.55), 3, 2, d.c1); g.r(ax + 2, by + Math.round(alto * 0.55) + 1, 1, 2, d.c3 ?? BLANCO);
  }

  // alas (detrás del cuerpo en el batido hacia arriba)
  const nAlas = tiene(d, 'alas-grandes') ? Math.round(largo * 1.05) : (tiene(d, 'alas') || tiene(d, 'alas-murcielago') || tiene(d, 'alas-plumas')) ? Math.round(largo * 0.8) : 0; // v0.99.172: alas más grandes que el lomo
  if (nAlas) alas(g, d, fr, bx + Math.round(largo * 0.3), by + 1, nAlas);

  // cuerpo
  // v0.99.38: cuerpo redondeado (esquinas recortadas según el alto) con luz en el lomo, sombra y tripa
  const sangria = (y: number) => (y === 0 || y === alto - 1 ? (alto > 5 ? 2 : alto > 3 ? 1 : 0) : (y === 1 || y === alto - 2) && alto > 6 ? 1 : 0);
  const vh = Math.max(1, Math.round(alto * 0.3));
  for (let y = 0; y < alto; y++) {
    const k = sangria(y), col = y >= alto - vh ? d.c2 : alto >= 6 && y === alto - vh - 1 ? tono(d.c1, -0.14) : d.c1;
    g.r(bx + k, by + y, largo - 2 * k, 1, col);
  }
  if (alto >= 5) { g.r(bx + 3, by + (sangria(0) ? 1 : 0), Math.max(1, largo - 7), 1, tono(d.c1, 0.2)); g.r(bx + 1, by + 2, 1, Math.max(1, alto - vh - 3), tono(d.c1, -0.1)); }
  if (tiene(d, 'manchas')) { // manchas grandes e irregulares, solo encima de lo ya pintado
    const cx = g.ctx; cx.save(); cx.globalCompositeOperation = 'source-atop';
    const cm = d.c3 ?? oscuro, grande = largo > 14 ? 1 : 0;
    // manchas en sitios fijos (proporcionales al cuerpo), de tamaños distintos
    for (const [fx, fy, rx, ry] of [[0.18, 0.3, 2, 2], [0.5, 0.5, 3, 2], [0.8, 0.22, 2, 1], [0.35, 0.05, 1, 1], [0.68, 0.85, 1, 1]] as const) {
      g.elipse(bx + Math.round(fx * largo), by + Math.round(fy * (alto - 1)), rx + grande, Math.min(ry, Math.max(1, Math.floor(alto / 4))), cm);
    }
    cx.restore();
  }
  if (tiene(d, 'ubre')) { const ux = bx + Math.round(largo * 0.22), uy = by + alto; g.r(ux, uy - 1, 4, 2, '#f0a8b0'); g.p(ux, uy + 1, '#d88890'); g.p(ux + 3, uy + 1, '#d88890'); g.r(ux + 1, uy - 1, 2, 1, '#f8c8cc'); }
  if (tiene(d, 'mechon') && largoCola > 1) { const tx = Math.max(0, bx - largoCola), ty = by + 1 + Math.floor((largoCola - 1) * 0.3); g.r(tx - 1, ty + 1, 2, 3, d.c3 ?? oscuro); }
  if (tiene(d, 'rayas')) for (let x = bx + 2; x < bx + largo - 1; x += 3) g.r(x, by, 1, Math.max(2, alto - 1), d.c3 ?? oscuro);
  if (tiene(d, 'pelaje')) for (let x = bx + 1; x < bx + largo - 1; x += 2) g.p(x, by + alto - 1 + (x % 3 ? 1 : 2), d.c1);
  if (tiene(d, 'lana')) { // v0.99.42: lana como una nube de rizos (borde ondulado, rizos en sombra y brillos)
    const cw = d.c1, cs = tono(d.c1, -0.16), ch = tono(d.c1, 0.14);
    for (let x = bx; x < bx + largo; x += 3) { g.elipse(x + 1, by, 2, 2, cw); g.elipse(x + 1, by + alto - 1, 2, 1, cs); }
    g.elipse(bx, by + Math.floor(alto / 2), 2, Math.ceil(alto / 2), cw); g.elipse(bx + largo - 1, by + Math.floor(alto / 2), 2, Math.ceil(alto / 2), cw);
    for (let y = by + 2, f = 0; y < by + alto - 1; y += 2, f++) for (let x = bx + 1 + (f % 2) * 2; x < bx + largo - 1; x += 4) { g.p(x, y, cs); g.p(x + 1, y - 1, cs); }
    for (let x = bx + 1; x < bx + largo - 1; x += 3) g.p(x, by - 1, ch);
  }
  if (tiene(d, 'caparazon')) { const c3 = d.c3 ?? oscuro; g.r(bx, by - 2, largo, alto - 1, c3); g.clr(bx, by - 2); g.clr(bx + largo - 1, by - 2); for (let x = bx + 3; x < bx + largo - 2; x += 4) g.r(x, by - 2, 1, alto - 1, tono(c3, -0.3)); }
  const jorobas = tiene(d, 'joroba') ? d.n ?? 1 : 0;
  for (let k = 0; k < jorobas; k++) { const jx = bx + Math.round(((k + 1) * largo) / (jorobas + 1)) - 2; g.r(jx, by - 3, 4, 4, d.c1); g.clr(jx, by - 3); g.clr(jx + 3, by - 3); }
  if (tiene(d, 'placas') || tiene(d, 'cresta')) {
    const gran = tiene(d, 'placas'), c3 = d.c3 ?? BLANCO;
    for (let x = bx + 2, i = 0; x < bx + largo - 1; x += gran ? 4 : 3, i++) { const ph = gran ? 4 + (i % 2) : 2; g.tri(x - 1, by, x + (gran ? 3 : 2), by, x + (gran ? 1 : 0.5), by - ph, c3); }
    if (tiene(d, 'cresta') && !gran && (cuello > 2 || tiene(d, 'cabeza-ave') === false)) for (let i = 0; i < cuello + 1 && cuello > 2; i++) g.p(headX - 1, by - i, c3);
  }
  if (tiene(d, 'vela')) {
    const c3 = d.c3 ?? ROJO; g.r(bx + 3, by - 6, largo - 8, 7, c3);
    for (let x = bx + 3; x < bx + largo - 5; x += 3) g.r(x, by - 6, 1, 6, tono(c3, -0.3));
    g.clr(bx + 3, by - 6); g.clr(bx + largo - 6, by - 6);
  }

  // cabeza(s)
  const nCab = d.f === 'cuad' && d.n && !tiene(d, 'joroba') ? d.n : 1;
  for (let k = 0; k < nCab; k++) {
    const hx = headX - k * (cab + 2), hyk = Math.max(0, hy + (k === 1 ? 5 : k === 2 ? 1 : 0));
    const nw = Math.max(2, Math.round(cab * 0.7));
    const cuelloTop = hyk + cab - 2;
    if (cuello >= 4) { // v0.99.38: cuello largo inclinado hacia delante (dragones, caballos…), no una columna recta
      const bajo = by + Math.round(alto * 0.6);
      for (let y = cuelloTop; y < bajo; y++) { const off = Math.round((y - cuelloTop) * 0.45); g.r(hx + Math.round(cab * 0.1) - off, y, nw + 1, 1, d.c1); g.p(hx + Math.round(cab * 0.1) - off + nw, y, tono(d.c1, -0.12)); }
    } else g.r(hx + Math.round(cab * 0.1), cuelloTop, nw, Math.max(1, by + Math.round(alto * 0.6) - cuelloTop), d.c1);
    if (tiene(d, 'melena')) { g.r(hx - 2, hyk - 1, cab + 2, cab + 3, d.c3 ?? oscuro); g.r(hx - 1, cuelloTop, nw + 2, Math.max(1, by + alto - cuelloTop - 1), d.c3 ?? oscuro); }
    if (tiene(d, 'crin') && cuello >= 4) { // v0.99.45: crin fina por detrás del cuello inclinado, con mechones
      const cc = d.c3 ?? oscuro, bajo = by + Math.round(alto * 0.4);
      for (let y = hyk + 1; y < bajo; y++) { const off = y >= cuelloTop ? Math.round((y - cuelloTop) * 0.45) : 0, x = hx + Math.round(cab * 0.1) - off - 1; g.r(x - 1, y, 2, 1, cc); if ((y + fr) % 3 === 0) g.p(x - 2, y + 1, cc); }
    }
    const ave = tiene(d, 'cabeza-ave');
    g.r(hx, hyk, cab, cab, ave ? (d.c2) : tiene(d, 'lana') ? (d.c3 ?? oscuro) : d.c1);
    if (cab >= 5 && !ave) { g.clr(hx, hyk); g.r(hx + 1, hyk, cab - 2, 1, tono(tiene(d, 'lana') ? (d.c3 ?? oscuro) : d.c1, 0.18)); } // coronilla con luz
    if (tiene(d, 'crin')) { const cc = d.c3 ?? oscuro; g.r(hx, hyk - 1, 3, 2, cc); g.p(hx + 2, hyk + 1, cc); } // flequillo
    const sh = Math.max(1, Math.round(cab * 0.65));
    if (ave) { g.r(hx + cab - 1, hyk + 2, 3, 2, '#e8a020'); g.p(hx + cab + 1, hyk + 4, '#e8a020'); g.r(hx + cab - 1, hyk + 4, 2, 1, tono('#e8a020', -0.2)); }
    else {
      const morro = tiene(d, 'hocico-rosa') ? '#eeaaa6' : tiene(d, 'lana') ? (d.c3 ?? oscuro) : d.c1;
      g.r(hx + cab - 1, hyk + Math.round(cab * 0.35), hocico, sh, morro);
      if (hocico >= 2 && sh >= 2) g.r(hx + cab - 1, hyk + Math.round(cab * 0.35) + sh - 1, hocico, 1, tono(morro, tiene(d, 'hocico-rosa') ? -0.12 : 0.15)); // mandíbula
      g.p(hx + cab + hocico - 2, hyk + Math.round(cab * 0.35) + 1, tono(morro, -0.5)); // ollar
      if (tiene(d, 'lucero')) { g.r(hx + cab - 2, hyk + 1, 2, 2, BLANCO); g.r(hx + cab - 1, hyk + Math.round(cab * 0.35), Math.max(1, hocico - 1), 1, BLANCO); } // v0.99.45
      if (tiene(d, 'dientes')) for (let i = 0; i < hocico + 1; i += 2) g.p(hx + cab - 2 + i, hyk + Math.round(cab * 0.35) + sh - 1, BLANCO);
      if (tiene(d, 'lengua')) { g.r(hx + cab + hocico - 1, hyk + Math.round(cab * 0.35) + 1, 3, 1, ROJO); if (fr) g.r(hx + cab + hocico + 2, hyk + Math.round(cab * 0.35) + 1, 2, 1, ROJO); }
    }
    // ojo
    if (tiene(d, 'ojo-grande')) { g.r(hx + Math.round(cab * 0.4), hyk + 1, 3, 3, d.c3 ?? '#e0b020'); g.p(hx + Math.round(cab * 0.4) + 1, hyk + 2, OJO); }
    else { const ex = hx + cab - 2, ey = hyk + Math.max(1, Math.round(cab * 0.3)); g.p(ex, ey, OJO); if (cab >= 6) { g.p(ex, ey + 1, OJO); g.p(ex - 1, ey, tono(d.c1, -0.35)); g.p(ex, ey, '#3a2a20'); g.p(ex, ey + 1, OJO); } }
    if (tiene(d, 'cuernos') && tiene(d, 'barba')) { // v0.99.42: cabras: cuernos curvados hacia atrás, anillados
      const c3 = d.cuerno ?? d.c3 ?? BLANCO, cs = tono(c3, -0.3);
      g.r(hx + 1, hyk - 2, 2, 2, c3); g.r(hx, hyk - 4, 2, 2, c3); g.r(hx - 2, hyk - 5, 2, 2, c3); g.p(hx - 3, hyk - 4, c3); g.p(hx - 3, hyk - 3, cs);
      g.p(hx + 1, hyk - 2, cs); g.p(hx - 1, hyk - 4, cs);
    } else if (tiene(d, 'cuernos')) { const c3 = d.cuerno ?? d.c3 ?? BLANCO; g.r(hx + 1, hyk - 3, 1, 3, c3); g.r(hx + cab - 3, hyk - 3, 1, 3, c3); g.p(hx, hyk - 3, c3); g.p(hx + cab - 2, hyk - 3, c3); }
    if (tiene(d, 'astas')) {
      const c3 = d.c3 ?? BLANCO, ax = hx + 1;
      g.r(ax, hyk - 6, 1, 6, c3); g.r(ax + 3, hyk - 6, 1, 6, c3); g.r(ax - 1, hyk - 4, 1, 1, c3); g.r(ax + 4, hyk - 4, 1, 1, c3); g.r(ax - 1, hyk - 6, 1, 1, c3); g.r(ax + 4, hyk - 6, 1, 1, c3); g.r(ax + 1, hyk - 7, 1, 1, c3); g.r(ax + 2, hyk - 7, 1, 1, c3);
    }
    if (tiene(d, 'orejas')) { g.r(hx + 1, hyk - 2, 2, 3, d.c1); g.p(hx + 1, hyk - 1, tono(d.c1, 0.35)); }
    if (tiene(d, 'orejas-largas')) { g.r(hx + 1, hyk - 6, 2, 6, d.c1); g.r(hx + 4, hyk - 6, 2, 6, d.c1); g.r(hx + 1, hyk - 5, 1, 4, d.c2); }
    if (tiene(d, 'barba')) { const bc = d.c3 ?? BLANCO; g.r(hx + cab - 1, hyk + cab - 1, 2, 3, bc); g.p(hx + cab, hyk + cab + 2, bc); } // v0.99.42: perilla bien visible
    if (tiene(d, 'trompa')) {
      g.r(hx + cab - 1, hyk + Math.round(cab * 0.4), 3, Math.max(5, Math.round(cab * 0.9)), d.c1); g.r(hx + cab + 1, hyk + cab + Math.round(cab * 0.3), 2, 2, tono(d.c1, -0.3));
    }
    if (tiene(d, 'colmillos')) { g.r(hx + cab - 3, hyk + cab - 1, 1, 4, BLANCO); g.r(hx + cab + 1, hyk + cab - 1, 1, 4, BLANCO); g.p(hx + cab + 2, hyk + cab + 3, BLANCO); }
    if (tiene(d, 'cresta') && cuello <= 2) { const c3 = d.c3 ?? BLANCO; g.r(hx + 1, hyk - 2, 3, 2, c3); g.r(hx + 2, hyk - 3, 1, 1, c3); }
  }
  if (tiene(d, 'llamas-eter')) { // v0.99.44: crin, lomo y cola de fuego de éter (cambian de altura con el fotograma)
    for (let x = bx + 1, i = 0; x < bx + largo - 1; x += 2, i++) lenguaEter(g, x, by - 1, 3 + ((i + fr) % 3), i);
    const hx = headX, hyk = hy;
    for (let i = 0; i < Math.max(2, cuello); i += 2) lenguaEter(g, hx - 1, hyk + cab - 1 + i, 2 + ((i + fr) % 2), i + 1);
    lenguaEter(g, hx + 1, hyk - 1, 3 + fr, 2); lenguaEter(g, hx + 3, hyk - 1, 2 + (1 - fr), 0);
    const tx = Math.max(1, bx - largoCola); lenguaEter(g, tx, by + 1, 3 + fr, 1); lenguaEter(g, tx + 2, by + 1, 2 + (1 - fr), 2);
  }
  if (tiene(d, 'llamas') || tiene(d, 'hielo') || tiene(d, 'rayos') || tiene(d, 'llamas-eter')) aura(g, d, fr);
}

// ---------------------------------------------------------------- aves y voladores
function ave(g: G, d: Dib, fr: number) {
  const { w, h } = d;
  const vuela = tiene(d, 'vuela');
  const largo = d.largo ?? Math.round(w * 0.5), alto = d.alto ?? Math.round(h * 0.35), patas = vuela ? 0 : d.patas ?? 3;
  const cab = d.cab ?? 4, cuello = d.cuello ?? 1, cola = d.cola ?? 3;
  const rx = Math.max(2, Math.round(largo / 2)), ry = Math.max(2, Math.round(alto / 2));
  const cx = Math.round(w * (vuela ? 0.5 : 0.45)) - 1, cy = vuela ? Math.round(h * 0.55) : h - 1 - patas - ry;
  const hx = Math.min(w - cab - 2, cx + rx - 1), hy = cy - ry - cuello - Math.round(cab / 2) + 2;
  const c3 = d.c3 ?? '#e8a020';
  // cola
  for (let i = 0; i < cola; i++) g.r(cx - rx - i, cy - 1 + (tiene(d, 'cola-larga') ? Math.floor(i / 3) : Math.floor(i / 2)), 1, tiene(d, 'cola-larga') ? 2 : 3, i % 2 ? d.c2 : d.c1);
  if (tiene(d, 'cola-larga')) for (let i = 0; i < Math.min(5, cola); i++) g.p(cx - rx - cola + 1 + i, cy + 1 + i % 2, c3);
  // alas traseras (batido arriba)
  const span = Math.max(5, Math.round(largo * 0.95));
  if (vuela && fr === 0) alasAve(g, d, fr, cx - rx + 2, cy - 1, span);
  // patas
  if (!vuela) for (let i = 0; i < 2; i++) { const lx = cx - 1 + i * 2 + (fr === (i ? 0 : 1) ? 1 : -1); g.r(lx, cy + ry - 1, 1, patas + 1, c3); g.r(lx, cy + ry + patas - 1, 2, 1, c3); }
  // cuerpo
  g.elipse(cx, cy, rx, ry, d.c1);
  g.r(cx - rx + 1, cy + Math.round(ry * 0.3), rx * 2 - 1, Math.max(1, Math.round(ry * 0.6)), d.c2);
  if (!vuela) { g.elipse(cx - 1, cy, Math.max(2, rx - 2), Math.max(1, ry - 2), d.c2); g.r(cx - rx + 1, cy - 1 + (fr ? 1 : 0), Math.max(2, rx), 2, tono(d.c1, -0.12)); }
  // cuello + cabeza
  if (cuello > 1) g.r(hx - 1, hy + Math.round(cab / 2), 2, cy - hy - Math.round(cab / 2), d.c1);
  g.r(hx - 1, hy, cab, cab, d.c1);
  // pico
  const pico = tiene(d, 'cabeza-ave') ? '#e8a020' : c3;
  g.r(hx + cab - 1, hy + 1, 3, 2, pico); g.p(hx + cab + 1, hy + 2, tono(pico, -0.2));
  g.p(hx + cab - 2, hy + 1, OJO);
  if (tiene(d, 'ojo-grande')) { g.r(hx, hy, 3, 3, '#f6dc7a'); g.p(hx + 1, hy + 1, OJO); }
  if (tiene(d, 'cresta-ave')) { g.r(hx, hy - 2, 3, 2, ROJO); g.p(hx + 1, hy - 3, ROJO); g.r(hx + cab - 1, hy + 3, 1, 2, ROJO); }
  if (tiene(d, 'cresta')) { g.r(hx - 1, hy - 2, 2, 2, c3); g.p(hx - 2, hy - 3, c3); g.p(hx - 3, hy - 2, c3); }
  if (tiene(d, 'orejas')) { g.r(hx - 1, hy - 3, 2, 3, d.c1); g.r(hx + 2, hy - 3, 2, 3, d.c1); }
  // ala plegada / ala delantera
  if (vuela) { if (fr === 1) alasAve(g, d, fr, cx - rx + 2, cy - 1, span); else { g.r(cx - 1, cy - 1, rx, 2, d.c2); } }
  else { g.elipse(cx - 1, cy + (fr ? 1 : 0), Math.max(2, rx - 2), Math.max(1, ry - 2), d.c2); }
  if (tiene(d, 'llamas') || tiene(d, 'hielo') || tiene(d, 'rayos')) aura(g, d, fr);
}

// ---------------------------------------------------------------- peces y marinos
function pez(g: G, d: Dib, fr: number) {
  const { w, h } = d;
  const largo = d.largo ?? Math.round(w * 0.65), alto = d.alto ?? Math.round(h * 0.45);
  const rx = Math.round(largo / 2), ry = Math.max(1, Math.round(alto / 2));
  const cx = Math.round(w * 0.55), cy = Math.round(h * 0.55);
  if (tiene(d, 'tentaculos')) { // medusa
    g.elipse(cx, cy - 1, rx, ry, d.c1);
    g.r(cx - rx, cy - 1, rx * 2 + 1, 1, d.c2);
    for (let i = -rx + 1; i < rx; i += 2) { const l = 4 + (i % 3 + 3) % 3; for (let j = 0; j < l; j++) g.p(cx + i + (fr ? (j % 2) : (1 - (j % 2))), cy + ry + j, j % 2 ? d.c2 : (d.c3 ?? d.c2)); }
    g.p(cx - 1, cy - 2, '#ffffff'); return;
  }
  // cola
  const tx = cx - rx - 1, wob = fr ? 1 : -1;
  g.tri(tx + 2, cy, tx - 3, cy - ry - 1 + wob, tx - 3, cy + ry + 1 + wob, d.c3 ?? d.c1);
  // aleta dorsal
  const dh = tiene(d, 'aleta-alta') ? Math.max(4, ry + 2) : Math.max(2, Math.round(ry * 0.8));
  if (!tiene(d, 'cola-corta')) g.tri(cx - 2, cy - ry, cx + 3, cy - ry, cx - 1, cy - ry - dh, d.c3 ?? d.c1);
  g.elipse(cx, cy, rx, ry, d.c1);
  g.r(cx - rx + 2, cy + Math.round(ry * 0.35), rx * 2 - 3, Math.max(1, Math.round(ry * 0.6)), d.c2);
  if (tiene(d, 'rayas')) for (let x = cx - rx + 3; x < cx + rx - 2; x += 3) g.r(x, cy - ry + 1, 1, ry, d.c3 ?? tono(d.c1, -0.3));
  // aleta lateral
  g.tri(cx - 1, cy + 1, cx + 2, cy + 1, cx - 2 + (fr ? 1 : 0), cy + ry + 2, d.c3 ?? d.c1);
  // ojo y boca
  g.p(cx + rx - 3, cy - 1, '#ffffff'); g.p(cx + rx - 2, cy - 1, OJO);
  if (tiene(d, 'dientes')) for (let i = 0; i < 3; i++) g.p(cx + rx - 4 + i, cy + 1, BLANCO);
  if (tiene(d, 'hocico-largo')) g.r(cx + rx - 1, cy, 3, 2, d.c1);
  if (tiene(d, 'chorro')) { const x = cx + rx - 4; g.r(x, cy - ry - 3, 1, 2, '#bfeaff'); if (fr) { g.p(x - 1, cy - ry - 4, '#bfeaff'); g.p(x + 1, cy - ry - 4, '#bfeaff'); } else g.p(x, cy - ry - 4, '#bfeaff'); }
}

// ---------------------------------------------------------------- serpientes
/** v0.99.276: serpientes, gusanos y ciempiés con cuerpo GRUESO que ondula suave (antes una línea en zigzag), con lomo claro,
 *  vientre, sombra, cabeza con mandíbula y ojo, y detalles que crecen con el tamaño (escamas, aletas, patas, cristales). */
function serpiente(g: G, d: Dib, fr: number) {
  const { w, h } = d;
  const L = Math.min(w - 2, d.largo ?? w - 4), t = Math.max(2, d.alto ?? 3);
  const cab = Math.max(3, Math.round(t * 1.4)), cuerpo = Math.max(4, L - cab + 1);
  const cy = Math.round(h * 0.6), amp = Math.max(1, Math.min(Math.round((h - t) * 0.3), Math.round(t * 0.8) + 1));
  const ondas = cuerpo > 24 ? 1.6 : 1.1, fase = fr * Math.PI * 0.6;
  const yAt = (i: number) => cy + Math.round(Math.sin((i / cuerpo) * Math.PI * 2 * ondas + fase) * amp * (0.45 + 0.55 * (1 - i / cuerpo)));
  const luz = tono(d.c1, 0.3), sombra = tono(d.c1, -0.32), vientre = d.c2, marca = d.c3 ?? sombra;
  const grande = t >= 5;
  for (let i = 0; i < cuerpo; i++) {
    const x = 1 + i, y = yAt(i), th = Math.max(1, Math.round(t * Math.min(1, 0.3 + i / Math.max(1, cuerpo * 0.4)))), top = y - Math.floor(th / 2);
    for (let k = 0; k < th; k++) { const fy = th > 2 ? k / (th - 1) : 0.4; g.p(x, top + k, fy <= 0.2 ? luz : fy >= 0.75 ? (th >= 4 && fy >= 0.99 ? sombra : vientre) : d.c1); }
    if (tiene(d, 'rayas') && i % 4 === 1 && th >= 2) g.r(x, top, 1, Math.max(1, th - 1), marca);
    if (tiene(d, 'manchas') && i % 6 === 3 && th >= 3) { g.r(x, top + 1, 2, Math.max(1, th - 3), marca); }
    if (grande && i % 3 === 0 && th >= 4) g.p(x, top + Math.floor(th / 2) - 1, tono(d.c1, 0.12)); // escamas
    if (tiene(d, 'ciempies') && i % 2 === 0 && i > 1) { const pie = (i / 2 + fr) % 2; g.p(x, top + th, sombra); g.p(x - pie, top + th + 1, sombra); g.p(x, top - 1, sombra); g.p(x - (1 - pie), top - 2, sombra); }
    if (tiene(d, 'aleta-alta') && i % 3 === 0 && i > cuerpo * 0.2) g.tri(x - 1, top, x + 2, top, x, top - (i % 6 === 0 ? 4 : 3), d.c3 ?? d.c2);
    if (tiene(d, 'hielo') && i % 5 === 2) { g.p(x, top - 1, '#e8f8ff'); if (grande) g.p(x, top - 2, '#bfe8ff'); }
  }
  // cabeza: algo más ancha que el cuello, mandíbula clara, ojo y (si tiene) dientes y lengua
  const hx = cuerpo, hy = yAt(cuerpo - 1), rx = Math.ceil(cab / 2), ry = Math.max(1, Math.ceil(t * 0.62));
  if (tiene(d, 'cobra')) { g.elipse(hx - 1, hy - 1, Math.max(2, Math.round(t * 0.7)), t + 1, d.c1); g.r(hx - 1, hy - t + 1, 1, t, marca); }
  g.elipse(hx + rx, hy, rx, ry, d.c1);
  g.r(hx + 1, hy - ry, Math.max(1, rx * 2 - 2), 1, luz);
  g.r(hx + 1, hy + Math.max(0, ry - 1), Math.max(1, rx * 2 - 1), 1, vientre);
  const ex = hx + rx + Math.floor(rx / 2), ey = hy - Math.max(0, Math.floor(ry / 2));
  if (grande) { g.r(ex - 1, ey, 2, 2, d.c3 && tiene(d, 'dientes') ? '#f8e04a' : OJO); g.p(ex - 1, ey, '#ffffff'); } else g.p(ex, ey, OJO);
  if (tiene(d, 'dientes')) { g.p(hx + rx * 2, hy + 1, BLANCO); if (grande) g.p(hx + rx * 2 - 2, hy + 1, BLANCO); }
  if (!tiene(d, 'dientes') || fr) { g.r(hx + rx * 2 + 1, hy, fr ? 2 : 1, 1, ROJO); if (fr) g.p(hx + rx * 2 + 3, hy - 1, ROJO); }
  if (tiene(d, 'cascabel')) { g.r(0, yAt(0) - 1, 2, 3, d.c3 ?? '#e8d8a0'); }
}

// ---------------------------------------------------------------- bichos
/** v0.99.276: insectos y crustáceos que CRECEN con su tamaño: los pequeños siguen siendo un puñado de píxeles; los grandes
 *  (enemigos del norte) tienen segmentos, luz y sombra, patas articuladas, alas con nervios y ojos compuestos. */
function bicho(g: G, d: Dib, fr: number) {
  const { w, h } = d;
  const cx = Math.round(w / 2), cy = Math.round(h / 2), luz = tono(d.c1, 0.3), sombra = tono(d.c1, -0.32), grande = w >= 18;
  const cuerpo = (x: number, y: number, rx: number, ry: number, col = d.c1) => { g.elipse(x, y, rx, ry, col); if (rx >= 2 && ry >= 2) { g.r(x - rx + 1, y - ry, Math.max(1, rx), 1, tono(col, 0.3)); g.r(x - rx + 1, y + ry, Math.max(1, rx * 2 - 1), 1, tono(col, -0.3)); } };
  const pata = (x: number, y: number, dx: number, dy: number, col = sombra) => { g.linea(x, y, x + dx, y - Math.abs(dy) / 2, col); g.linea(x + dx, y - Math.abs(dy) / 2, x + dx * 1.4, y + Math.abs(dy), col); };
  if (tiene(d, 'enjambre')) { // nube de mosquitos: muchos pequeños que zumban en sitios distintos en cada fotograma
    for (let i = 0; i < 9; i++) { const x = 2 + ((i * 37 + fr * 5) % (w - 4)), y = 2 + ((i * 23 + fr * 3 + (i % 3) * 2) % (h - 4)); g.r(x, y, 2, 1, d.c1); g.p(x + 2, y, d.c3 ?? ROJO); g.p(x, y - 1 - (fr + i) % 2, d.c2); }
    return;
  }
  if (tiene(d, 'mariposa')) {
    const a = fr ? 0.55 : 1, rx = Math.max(2, Math.round(w * 0.2 * a)), ry = Math.max(2, Math.round(h * 0.24)), ry2 = Math.max(1, Math.round(ry * 0.7));
    for (const s of [-1, 1]) {
      const ox = cx + s * (rx + (grande ? 1 : 0));
      g.elipse(ox, cy - ry2, rx, ry, d.c1); g.elipse(ox - s, cy + ry2, Math.max(1, rx - 1), ry2, d.c3 ?? d.c2);
      if (grande) { g.elipse(ox, cy - ry2, Math.max(1, rx - 2), Math.max(1, ry - 2), d.c2); g.p(ox, cy - ry2, d.c3 ?? '#ffffff'); g.r(ox - s * rx, cy - ry2 - ry + 1, 1, ry, tono(d.c1, -0.25)); }
      else g.p(ox, cy - ry2, '#ffffff');
    }
    g.r(cx, cy - ry, 1, ry * 2 + 1, OL); if (grande) g.r(cx - 1, cy - ry + 1, 1, ry * 2 - 1, tono(OL, 0.25));
    g.linea(cx, cy - ry, cx - 2, cy - ry - 3, OL); g.linea(cx, cy - ry, cx + 2, cy - ry - 3, OL); return;
  }
  if (tiene(d, 'libelula') && tiene(d, 'escorpion')) { // mantis: abdomen largo detrás, tórax alzado, brazos de guadaña plegados y cabeza triangular
    const by = h - 6, tx = Math.round(w * 0.6), ty = Math.round(h * 0.5);
    for (const [x, dx] of [[4, -2], [7, -1], [tx - 2, 1], [tx, 2]] as [number, number][]) { g.linea(x, by, x + dx, by + 3, sombra); g.linea(x + dx, by + 3, x + dx * 2, by + 5, sombra); }
    g.elipse(6, by, 5, 2, d.c1); g.r(2, by - 2, 8, 1, luz); for (let x = 3; x < 11; x += 2) g.p(x, by + 1, tono(d.c1, -0.18));
    g.linea(10, by - 1, tx, ty, d.c1, 3); g.linea(11, by - 2, tx, ty - 1, luz);
    if (grande) { g.tri(3, by - 2, tx - 2, by - 3, tx - 6, by - 7 - fr, tono(d.c2, 0.35)); g.linea(4, by - 3, tx - 5, by - 6 - fr, tono(d.c2, -0.1)); } // alas plegadas
    const ax = tx + 1, ay = ty + 2; // guadañas: brazo, antebrazo con púas y garfio
    g.linea(ax, ay - 2, ax + 3, ay + 3 - fr, d.c2, 2); g.linea(ax + 3, ay + 3 - fr, ax + 1, ay - 3, d.c2, 2); g.p(ax + 2, ay + 1, BLANCO); g.p(ax + 1, ay - 4, BLANCO);
    const hx = tx + 3, hy = ty - 4; g.tri(hx - 3, hy - 2, hx + 4, hy - 2, hx + 1, hy + 3, d.c1); g.r(hx - 3, hy - 3, 2, 2, d.c3 ?? OJO); g.r(hx + 3, hy - 3, 2, 2, d.c3 ?? OJO); g.p(hx - 3, hy - 3, '#ffffff');
    g.linea(hx, hy - 3, hx + 2, hy - 6 + fr, tono(d.c1, -0.35)); g.linea(hx + 2, hy - 3, hx + 5, hy - 5, tono(d.c1, -0.35));
    return;
  }
  if (tiene(d, 'libelula') && !grande) { // pequeñas: la de siempre
    g.r(2, cy, w - 5, 1, d.c1); g.r(w - 5, cy - 1, 3, 3, d.c1); g.p(w - 4, cy - 1, OJO);
    const a = fr ? -2 : 2;
    for (const x of [cx - 1, cx + 2]) { g.r(x, cy - 3 + (fr ? 1 : 0), 1, 3 + a / 2, d.c2); g.r(x, cy + 1, 1, 3 - a / 2, d.c2); }
    g.r(cx - 2, cy - 3 + (fr ? 1 : 0), 4, 1, d.c2); g.r(cx - 2, cy + 3 - (fr ? 1 : 0), 4, 1, d.c2); return;
  }
  if (tiene(d, 'libelula')) {
    const ly = cy, lw = w - 6;
    g.r(2, ly, lw, grande ? 2 : 1, d.c1); for (let x = 3; x < 2 + lw; x += 3) g.p(x, ly, sombra);
    cuerpo(w - 5, ly, grande ? 2 : 1, grande ? 2 : 1); g.r(w - 4, ly - 1, 2, 2, d.c3 ?? OJO);
    const a = fr ? 1 : 0, ala = tono(d.c2, 0.2);
    for (const x of [w - 9, w - 6]) { g.tri(x, ly, x - 3, ly - 3 - a * 2 - (grande ? 2 : 0), x + 1, ly - 3 - a, ala); g.tri(x, ly + 1, x - 3, ly + 3 + (1 - a) * 2 + (grande ? 1 : 0), x + 1, ly + 3, ala); }
    if (grande) for (const x of [w - 7, w - 9]) pata(x, ly + 2, -1, 2);
    return;
  }
  if (tiene(d, 'abeja')) {
    const rx = Math.max(3, Math.round(w * 0.3)), ry = Math.max(2, Math.round(h * 0.25));
    const ax = cx + rx, wy = cy - ry - (fr ? 0 : 2), wr = Math.max(2, Math.round(rx * 0.55));
    cuerpo(cx - 1, cy, rx, ry);
    g.elipse(cx - 2, wy, wr, Math.max(1, Math.round(wr * 0.6)), '#d8f0fa'); g.elipse(cx + 1, wy + 1, Math.max(1, wr - 1), Math.max(1, Math.round(wr * 0.5)), '#b8e0f0');
    if (grande) { g.linea(cx - 1, cy - ry, cx - 2 - wr, wy - 1, '#8ab0c8'); g.p(cx - 2, wy - 1, '#ffffff'); }
    for (let i = -1; i <= 1; i++) g.r(cx - 1 + i * Math.max(2, Math.round(rx / 2)), cy - ry + 1, 1, ry * 2 - 1, d.c3 ?? OL);
    cuerpo(ax, cy - 1, Math.max(1, Math.round(ry * 0.8)), Math.max(1, Math.round(ry * 0.8)), tono(d.c1, -0.25)); g.p(ax + 1, cy - 2, grande ? '#a8e8ff' : '#ffffff');
    g.p(cx - rx - 2, cy + 1, sombra); // aguijón
    if (grande) for (const x of [cx - 2, cx, cx + 2]) pata(x, cy + ry, -1, 2);
    return;
  }
  if (tiene(d, 'escorpion')) { // escorpiones, hormigas y arañas pequeñas: tres segmentos, patas, cola o antenas
    const ancho = Math.max(4, Math.round(w * 0.4)), ry = Math.max(1, Math.round(h * 0.13));
    for (let i = 0; i < 3; i++) { const x = cx - ancho / 2 + 1 + i * Math.round(ancho / 3); pata(x, cy + ry, -2 + (i + fr) % 2, Math.max(2, Math.round(h * 0.18))); }
    cuerpo(cx - 1, cy + 1, Math.round(ancho / 2), ry);
    if (grande) for (let x = cx - Math.round(ancho / 2) + 2; x < cx + ancho / 2 - 1; x += 3) g.r(x, cy + 1 - ry + 1, 1, ry * 2 - 1, sombra);
    const tx = cx - Math.round(ancho / 2) - 1; // cola curvada con aguijón
    const R = Math.round(h * 0.4), gw = grande ? 2 : 1, pts: [number, number][] = [[tx, cy], [tx - 2, cy - Math.round(R * 0.55)], [tx, cy - R], [tx + Math.round(R * 0.6), cy - Math.round(R * 0.85)]]; // cola que sube y se curva hacia delante
    for (let i = 0; i < pts.length - 1; i++) g.linea(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], i % 2 ? tono(d.c1, 0.15) : d.c1, gw);
    const [sx, sy] = pts[3]; g.p(sx + gw, sy + 1, d.c3 ?? ROJO); g.p(sx + gw, sy + 2, d.c3 ?? ROJO);
    const hx = cx + Math.round(ancho / 2); cuerpo(hx, cy, Math.max(1, Math.round(ry * 0.9)), Math.max(1, Math.round(ry * 0.9)));
    g.p(hx + 1, cy - 1, OJO); if (grande) g.p(hx, cy - 1, d.c3 ?? ROJO);
    g.linea(hx + 1, cy + 1, hx + 3, cy - 1 + fr, d.c2); g.linea(hx + 1, cy + 2, hx + 3, cy + 3 - fr, d.c2); // pinzas
    return;
  }
  if (tiene(d, 'cangrejo')) { // cangrejos y escarabajos: caparazón con luz y brillo, pinzas o cuernos, patas
    const rx = Math.max(3, Math.round(w * 0.3)), ry = Math.max(2, Math.round(h * 0.28));
    for (let i = 0; i < 3; i++) { pata(cx - rx + 1 + i * 2, cy + ry - 1, -2 - ((i + fr) % 2), 2); pata(cx + rx - 1 - i * 2, cy + ry - 1, 2 + ((i + fr) % 2), 2); }
    cuerpo(cx, cy + 1, rx, ry);
    g.r(cx, cy + 1 - ry, 1, ry * 2, tono(d.c1, -0.25)); // línea del caparazón
    g.p(cx - Math.round(rx / 2), cy - ry + 2, '#ffffff');
    if (tiene(d, 'placas') && grande) for (let x = cx - rx + 2; x < cx + rx - 1; x += 3) g.p(x, cy + 2, d.c3 ?? luz);
    if (tiene(d, 'hielo') && grande) { g.tri(cx - 3, cy - ry + 1, cx - 1, cy - ry + 1, cx - 2, cy - ry - 3, '#e8f8ff'); g.tri(cx + 2, cy - ry + 1, cx + 4, cy - ry + 1, cx + 3, cy - ry - 2, '#bfe8ff'); }
    const p = d.c3 ?? d.c1; g.r(cx - rx - 2, cy - 2 - fr, 3, 3, p); g.r(cx + rx, cy - 2 - (1 - fr), 3, 3, p); g.p(cx - rx - 2, cy - 2 - fr, tono(p, 0.4));
    g.p(cx - 2, cy - ry, OJO); g.p(cx + 2, cy - ry, OJO);
    return;
  }
  if (tiene(d, 'caparazon')) { // caracoles: concha en espiral y cuerpo que asoma
    const r = Math.max(3, Math.round(Math.min(w, h) * 0.34));
    g.r(2, h - 3, w - 4, 2, d.c2); g.r(w - 4, h - 5 - fr, 2, 3, d.c2); g.p(w - 4, h - 7 - fr, d.c2); g.p(w - 3, h - 6 - fr, OJO);
    cuerpo(cx - 1, h - 3 - r, r, r, d.c1); g.elipse(cx - 1, h - 3 - r, Math.max(1, r - 2), Math.max(1, r - 2), d.c3 ?? luz); g.elipse(cx - 1, h - 3 - r, Math.max(1, r - 3), Math.max(1, r - 3), d.c1); g.p(cx - 1, h - 3 - r, sombra);
    return;
  }
  if (tiene(d, 'colmillos')) { // v0.99.346: ARAÑAS (antes no se dibujaban): abdomen gordo detrás, cabeza con ojos, ocho patas dobladas que se mueven
    const ra = Math.max(3, Math.round(w * 0.22)), rb = Math.max(2, Math.round(h * 0.26)), ax = cx - Math.round(ra * 0.6), ay = cy, hx = cx + ra, hr = Math.max(2, Math.round(rb * 0.7));
    const pc = tono(d.c1, -0.45);
    for (let i = 0; i < 4; i++) { const px = cx - 1 + i * 2 - 2, o = (i + fr) % 2;
      g.linea(px, ay, px - 3 + i, ay - rb - 2 + o, pc); g.linea(px - 3 + i, ay - rb - 2 + o, px - 5 + i * 2, ay + rb + 1, pc);
      g.linea(px, ay, px + 1 + i, ay - rb - 1 - o, pc); g.linea(px + 1 + i, ay - rb - 1 - o, px + 3 + i * 2, ay + rb + 1, pc); }
    cuerpo(ax, ay, ra, rb); g.r(ax - 1, ay - 1, 3, 1, d.c3 ?? d.c2); g.r(ax, ay - 2, 1, 3, d.c3 ?? d.c2); // marca del lomo
    cuerpo(hx, ay, hr, hr, tono(d.c1, -0.12));
    g.p(hx + 1, ay - 1, d.c3 ?? ROJO); g.p(hx + 2, ay - 1, d.c3 ?? ROJO); if (grande) { g.p(hx, ay - 2, d.c3 ?? ROJO); g.p(hx + 2, ay - 2, d.c3 ?? ROJO); }
    g.p(hx + hr, ay + 1, BLANCO); g.p(hx + hr, ay + 2, BLANCO);
    return;
  }
}

/** Dibuja un fotograma de una ficha. */
export function dibujar(d: Dib, fr: number): HTMLCanvasElement {
  const g = new G(d.w, d.h);
  if (d.f === 'cuad') cuad(g, d, fr, false);
  else if (d.f === 'bipedo') cuad(g, d, fr, true);
  else if (d.f === 'ave') ave(g, d, fr);
  else if (d.f === 'pez') pez(g, d, fr);
  else if (d.f === 'serpiente') serpiente(g, d, fr);
  else bicho(g, d, fr);
  g.contorno();
  return g.c;
}
/** v0.99.386: los que modela `cuerpos.ts` con volumen y el doble de píxeles; peces, serpientes y bichos siguen con el generador de siempre. */
export const conCuerpo = (d: Dib) => d.f === 'cuad' || d.f === 'bipedo' || (d.f === 'ave' && !d.r?.includes('tentaculos'));
export const dosFotogramas = (d: Dib): HTMLCanvasElement[] => [dibujar(d, 0), dibujar(d, 1)];

// ================================================================= FICHAS
const gr = (c1: string, c2: string, c3: string | undefined, d: Partial<Dib> & Pick<Dib, 'f' | 'w' | 'h'>): Dib => ({ c1, c2, c3, ...d } as Dib);
/** Animales de granja y salvajes. Tipado con el catálogo: si falta una ficha, tsc avisa. */
export const FICHAS: Record<IdFauna, Dib> = {
  ...FICHAS_Z5, // v0.99.309: cuevas de la Z5 (render/vidaZ5.ts)
  ...FICHAS_NORTE, // v0.99.190: animales del continente helado (render/vidaPolar.ts)
  // ---- granja ----
  gallina: gr('#f4efe4', '#d8cfc0', '#e8a020', { f: 'ave', w: 14, h: 14, largo: 8, alto: 6, cab: 4, cuello: 1, patas: 3, cola: 3, r: ['cresta-ave'] }),
  gallo: gr('#b8501e', '#2a6a5a', '#e8a020', { f: 'ave', w: 17, h: 17, largo: 9, alto: 7, cab: 4, cuello: 2, patas: 4, cola: 6, r: ['cresta-ave', 'cola-larga'] }),
  pato: gr('#f6f0e0', '#d8d0bc', '#e8a020', { f: 'ave', w: 14, h: 12, largo: 8, alto: 5, cab: 4, cuello: 1, patas: 2, cola: 3 }),
  ganso: gr('#f0f0f0', '#c8ccd0', '#e8a020', { f: 'ave', w: 18, h: 18, largo: 10, alto: 6, cab: 4, cuello: 5, patas: 4, cola: 3 }),
  oveja: gr('#f0ece0', '#d0c8b4', '#3a3028', { f: 'cuad', w: 24, h: 17, largo: 13, alto: 7, patas: 4, cab: 5, hocico: 2, cuello: 1, cola: 2, r: ['lana', 'orejas'] }),
  cabra: gr('#e8e0cc', '#b8ae96', '#6a5a44', { f: 'cuad', w: 22, h: 18, largo: 13, alto: 7, patas: 5, cab: 5, hocico: 3, cuello: 1, cola: 2, r: ['cuernos', 'barba', 'orejas'] }),
  cerdo: gr('#f0b8b0', '#d89890', '#e8a09a', { f: 'cuad', w: 22, h: 14, largo: 13, alto: 7, patas: 3, cab: 6, hocico: 3, cuello: 0, cola: 2, r: ['orejas'] }),
  vaca: gr('#f4f0e8', '#e2dace', '#2a2420', { f: 'cuad', w: 31, h: 24, largo: 18, alto: 9, patas: 7, cab: 6, hocico: 3, cuello: 0, cola: 6, cuerno: '#e8dcb8', r: ['manchas', 'cuernos', 'orejas', 'ubre', 'hocico-rosa', 'mechon'] }),
  caballo: gr('#8a5a30', '#c89a68', '#1e1410', { f: 'cuad', w: 32, h: 28, largo: 16, alto: 8, patas: 10, cab: 5, hocico: 4, cuello: 6, cola: 6, r: ['crin', 'cola-crin', 'orejas', 'lucero'] }),
  burro: gr('#9a9490', '#d8d2c8', '#5a5450', { f: 'cuad', w: 26, h: 22, largo: 13, alto: 7, patas: 8, cab: 6, hocico: 3, cuello: 3, cola: 4, r: ['orejas-largas'] }),
  perro: gr('#b8803c', '#e8d0a0', '#5a3a1e', { f: 'cuad', w: 22, h: 16, largo: 11, alto: 5, patas: 5, cab: 5, hocico: 3, cuello: 1, cola: 5, r: ['orejas'] }),
  gato: gr('#d8883a', '#f0d8b0', '#8a4a1a', { f: 'cuad', w: 18, h: 14, largo: 9, alto: 4, patas: 4, cab: 4, hocico: 1, cuello: 1, cola: 7, r: ['orejas', 'rayas', 'cola-curva'] }),
  buey: gr('#8a5a34', '#b8865a', '#2a1e14', { f: 'cuad', w: 31, h: 24, largo: 18, alto: 9, patas: 7, cab: 6, hocico: 3, cuello: 0, cola: 6, cuerno: '#e8dcb8', r: ['cuernos', 'orejas', 'mechon'] }),
  conejo_casero: gr('#f4f0e8', '#e8d8d0', '#c89a90', { f: 'cuad', w: 14, h: 14, largo: 7, alto: 5, patas: 3, cab: 4, hocico: 1, cuello: 0, cola: 2, r: ['orejas-largas'] }),
  pavo_casero: gr('#3a3a40', '#5a5a64', '#d83a2a', { f: 'ave', w: 19, h: 18, largo: 11, alto: 8, cab: 3, cuello: 3, patas: 4, cola: 8, r: ['cola-larga'] }),
  alpaca: gr('#f0e4cc', '#d8c8a8', '#6a5a44', { f: 'cuad', w: 22, h: 30, largo: 12, alto: 8, patas: 8, cab: 5, hocico: 2, cuello: 7, cola: 3, r: ['orejas', 'lana'] }),
  uro: gr('#2e2018', '#4a3426', '#d8c8a0', { f: 'cuad', w: 33, h: 25, largo: 19, alto: 10, patas: 7, cab: 6, hocico: 3, cuello: 0, cola: 6, cuerno: '#e8dcb8', r: ['cuernos', 'orejas', 'mechon'] }),
  muflon: gr('#8a5a34', '#e0d0b4', '#4a3420', { f: 'cuad', w: 23, h: 18, largo: 12, alto: 7, patas: 5, cab: 5, hocico: 2, cuello: 1, cola: 2, r: ['cuernos', 'orejas'] }),
  gallo_bankiva: gr('#c8401a', '#1e5a3a', '#f0a020', { f: 'ave', w: 16, h: 16, largo: 8, alto: 6, cab: 4, cuello: 2, patas: 4, cola: 6, r: ['cresta-ave', 'cola-larga'] }),
  asno_salvaje: gr('#c8a878', '#f0e4cc', '#5a4a3a', { f: 'cuad', w: 26, h: 22, largo: 13, alto: 7, patas: 8, cab: 6, hocico: 3, cuello: 3, cola: 4, r: ['orejas-largas', 'crin'] }),
  gato_montes: gr('#8a7e6a', '#c8bca4', '#3a342a', { f: 'cuad', w: 19, h: 14, largo: 10, alto: 4, patas: 4, cab: 4, hocico: 1, cuello: 1, cola: 5, r: ['orejas', 'rayas'] }),
  anade: gr('#8a7058', '#2a7a4a', '#e8a020', { f: 'ave', w: 14, h: 12, largo: 8, alto: 5, cab: 4, cuello: 1, patas: 2, cola: 3 }),
  ansar: gr('#9a948a', '#d8d2c8', '#e8902a', { f: 'ave', w: 18, h: 18, largo: 10, alto: 6, cab: 4, cuello: 5, patas: 4, cola: 3 }),
  // ---- pradera y bosque ----
  conejo: gr('#c8b49a', '#f0e8dc', '#8a7a64', { f: 'cuad', w: 14, h: 14, largo: 7, alto: 5, patas: 3, cab: 4, hocico: 1, cuello: 0, cola: 2, r: ['orejas-largas'] }),
  ciervo: gr('#b8783a', '#f0e0c0', '#e8dcc0', { f: 'cuad', w: 30, h: 28, largo: 15, alto: 7, patas: 9, cab: 5, hocico: 3, cuello: 4, cola: 2, r: ['astas', 'orejas', 'manchas'] }),
  lobo: gr('#8a8a8e', '#c8c8cc', '#5a5a60', { f: 'cuad', w: 26, h: 18, largo: 14, alto: 6, patas: 6, cab: 5, hocico: 4, cuello: 1, cola: 7, r: ['orejas', 'pelaje'] }),
  zorro: gr('#d8702a', '#f6ead2', '#3a2a1e', { f: 'cuad', w: 22, h: 15, largo: 11, alto: 5, patas: 4, cab: 5, hocico: 3, cuello: 1, cola: 8, r: ['orejas'] }),
  caballo_salvaje: gr('#b8884a', '#e0c08a', '#3a2a1e', { f: 'cuad', w: 32, h: 28, largo: 16, alto: 8, patas: 10, cab: 5, hocico: 4, cuello: 6, cola: 7, r: ['crin', 'cola-crin', 'orejas'] }),
  bisonte: gr('#5a3e28', '#3a281a', '#7a5a3a', { f: 'cuad', w: 32, h: 24, largo: 18, alto: 11, patas: 6, cab: 7, hocico: 2, cuello: 1, cola: 3, r: ['melena', 'cuernos', 'pelaje'] }),
  jabali: gr('#6a5040', '#4a362a', '#d6c8a8', { f: 'cuad', w: 24, h: 16, largo: 14, alto: 7, patas: 4, cab: 6, hocico: 3, cuello: 0, cola: 2, r: ['colmillos', 'orejas', 'cresta'] }),
  oso: gr('#6a4a30', '#4a3220', '#8a6a48', { f: 'cuad', w: 30, h: 22, largo: 16, alto: 10, patas: 5, cab: 7, hocico: 3, cuello: 1, cola: 1, r: ['orejas', 'pelaje'] }),
  ardilla: gr('#b8662a', '#f0e0c0', '#8a4a1a', { f: 'cuad', w: 16, h: 16, largo: 6, alto: 4, patas: 3, cab: 4, hocico: 1, cuello: 0, cola: 9, r: ['orejas', 'cola-curva'] }),
  buho: gr('#8a6a4a', '#e0d0b0', '#e8a020', { f: 'ave', w: 14, h: 18, largo: 8, alto: 10, cab: 5, cuello: 0, patas: 2, cola: 3, r: ['orejas', 'ojo-grande'] }),
  mariposa: gr('#e8802a', '#fff0b0', '#f0c030', { f: 'bicho', w: 14, h: 12, r: ['mariposa'] }),
  // ---- selva ----
  jaguar: gr('#d8a040', '#f6e0a8', '#2a1c14', { f: 'cuad', w: 28, h: 17, largo: 15, alto: 6, patas: 5, cab: 5, hocico: 3, cuello: 1, cola: 8, r: ['manchas', 'orejas'] }),
  mono: gr('#7a4a2a', '#d8b890', '#4a2a18', { f: 'cuad', w: 20, h: 22, largo: 8, alto: 8, patas: 7, cab: 5, hocico: 2, cuello: 1, cola: 10, r: ['orejas', 'cola-curva'] }),
  loro: gr('#3ab04a', '#f0c030', '#e84a2a', { f: 'ave', w: 16, h: 16, largo: 8, alto: 6, cab: 4, cuello: 1, patas: 3, cola: 7, r: ['cola-larga', 'vuela'] }),
  tapir: gr('#5a5a60', '#e8e8ec', '#3a3a40', { f: 'cuad', w: 28, h: 18, largo: 15, alto: 8, patas: 5, cab: 6, hocico: 4, cuello: 0, cola: 2, r: ['trompa', 'orejas'] }),
  serpiente: gr('#5a9a3a', '#c8d880', '#2a5a2a', { f: 'serpiente', w: 22, h: 12, largo: 18, alto: 3 }),
  rana: gr('#4aa83a', '#c8e890', '#2a6a2a', { f: 'cuad', w: 12, h: 10, largo: 6, alto: 4, patas: 3, cab: 4, hocico: 0, cuello: 0, cola: 0, r: ['ojo-grande'] }),
  // ---- sabana ----
  cebra: gr('#f4f0e8', '#d8d4cc', '#2a2420', { f: 'cuad', w: 30, h: 25, largo: 16, alto: 8, patas: 9, cab: 6, hocico: 3, cuello: 4, cola: 4, r: ['rayas', 'melena', 'orejas'] }),
  jirafa: gr('#e0b050', '#f0d890', '#8a5a28', { f: 'cuad', w: 32, h: 44, largo: 16, alto: 9, patas: 14, cab: 5, hocico: 3, cuello: 17, cola: 4, r: ['manchas', 'cuernos'] }),
  leon: gr('#d8a850', '#f0d8a0', '#8a5a20', { f: 'cuad', w: 30, h: 20, largo: 16, alto: 7, patas: 6, cab: 6, hocico: 3, cuello: 1, cola: 8, r: ['melena', 'orejas'] }),
  elefante: gr('#8a8a94', '#b8b8c2', '#f0ece0', { f: 'cuad', w: 40, h: 34, largo: 22, alto: 14, patas: 9, cab: 10, hocico: 2, cuello: 1, cola: 4, r: ['trompa', 'colmillos', 'orejas'] }),
  avestruz: gr('#3a3430', '#f4f0e8', '#e8b090', { f: 'ave', w: 22, h: 28, largo: 12, alto: 9, cab: 4, cuello: 9, patas: 10, cola: 4 }),
  hiena: gr('#b8a070', '#e0d4b0', '#4a3a28', { f: 'cuad', w: 26, h: 18, largo: 14, alto: 6, patas: 6, cab: 5, hocico: 3, cuello: 1, cola: 4, r: ['manchas', 'orejas'] }),
  antilope: gr('#c8884a', '#f4e8d0', '#4a3a28', { f: 'cuad', w: 28, h: 24, largo: 14, alto: 6, patas: 9, cab: 5, hocico: 3, cuello: 3, cola: 3, r: ['cuernos', 'rayas'] }),
  // ---- desierto ----
  camello: gr('#c8a060', '#e8d0a0', '#9a7a40', { f: 'cuad', w: 34, h: 30, largo: 18, alto: 8, patas: 11, cab: 5, hocico: 3, cuello: 8, cola: 3, r: ['joroba', 'orejas'], n: 2 }),
  escorpion: gr('#a8803a', '#7a5a2a', '#d8342a', { f: 'bicho', w: 18, h: 14, r: ['escorpion'] }),
  buitre: gr('#4a3a30', '#8a7a68', '#d8a0a0', { f: 'ave', w: 28, h: 22, largo: 10, alto: 6, cab: 4, cuello: 2, cola: 4, r: ['vuela'] }),
  lagartija: gr('#b8a050', '#e0d090', '#7a6a30', { f: 'cuad', w: 14, h: 8, largo: 7, alto: 2, patas: 2, cab: 3, hocico: 1, cuello: 0, cola: 7, r: ['cola-larga'] }),
  fenec: gr('#e8c890', '#fff0d8', '#a88858', { f: 'cuad', w: 20, h: 16, largo: 9, alto: 4, patas: 4, cab: 5, hocico: 2, cuello: 1, cola: 6, r: ['orejas-largas'] }),
  // ---- montaña ----
  cabra_montes: gr('#a89478', '#e0d4bc', '#4a3a28', { f: 'cuad', w: 26, h: 21, largo: 13, alto: 6, patas: 7, cab: 5, hocico: 3, cuello: 3, cola: 2, r: ['cuernos', 'barba', 'orejas'] }),
  aguila: gr('#6a4a30', '#f4f0e8', '#e8a020', { f: 'ave', w: 30, h: 24, largo: 10, alto: 6, cab: 4, cuello: 1, cola: 5, r: ['vuela', 'cabeza-ave'] }),
  marmota: gr('#9a7a54', '#d8c4a0', '#6a4a30', { f: 'cuad', w: 16, h: 12, largo: 9, alto: 5, patas: 2, cab: 4, hocico: 1, cuello: 0, cola: 3, r: ['orejas'] }),
  condor: gr('#2a2a30', '#f4f0e8', '#d8b0a0', { f: 'ave', w: 34, h: 26, largo: 12, alto: 7, cab: 4, cuello: 2, cola: 5, r: ['vuela'] }),
  // ---- frío ----
  zorro_artico: gr('#f4f4f8', '#dcdce8', '#b0b0c0', { f: 'cuad', w: 22, h: 15, largo: 11, alto: 5, patas: 4, cab: 5, hocico: 3, cuello: 1, cola: 8, r: ['orejas'] }),
  mamut: gr('#6a4a30', '#8a6a48', '#f0ece0', { f: 'cuad', w: 44, h: 36, largo: 24, alto: 15, patas: 9, cab: 11, hocico: 2, cuello: 1, cola: 3, r: ['trompa', 'colmillos', 'pelaje', 'joroba'], n: 1 }),
  oso_polar: gr('#f4f4f8', '#dcdce8', '#b8b8c8', { f: 'cuad', w: 32, h: 22, largo: 18, alto: 10, patas: 5, cab: 7, hocico: 4, cuello: 1, cola: 1, r: ['orejas'] }),
  pinguino: gr('#2a2e3a', '#f6f6f8', '#e8a020', { f: 'ave', w: 12, h: 18, largo: 7, alto: 11, cab: 4, cuello: 0, patas: 2, cola: 2 }),
  // ---- ciénaga y costa ----
  cocodrilo: gr('#4a7a3a', '#c8d890', '#2a5a2a', { f: 'cuad', w: 34, h: 13, largo: 17, alto: 5, patas: 3, cab: 6, hocico: 8, cuello: 0, cola: 10, r: ['dientes', 'placas', 'hocico-largo'] }),
  garza: gr('#d8dce8', '#f4f4f8', '#e8a020', { f: 'ave', w: 18, h: 28, largo: 9, alto: 6, cab: 4, cuello: 7, patas: 9, cola: 3 }),
  libelula: gr('#2a9ad8', '#bfeaff', '#2a6ab0', { f: 'bicho', w: 14, h: 10, r: ['libelula'] }),
  cangrejo: gr('#d8502a', '#a83a1e', '#e8702a', { f: 'bicho', w: 16, h: 10, r: ['cangrejo'] }),
  gaviota: gr('#f4f4f8', '#c8d0d8', '#e8a020', { f: 'ave', w: 24, h: 18, largo: 9, alto: 5, cab: 4, cuello: 1, cola: 4, r: ['vuela'] }),
  tortuga: gr('#6a9a4a', '#c8d890', '#3a6a2a', { f: 'cuad', w: 20, h: 13, largo: 12, alto: 5, patas: 2, cab: 4, hocico: 1, cuello: 1, cola: 2, r: ['caparazon'] }),
  foca: gr('#8a8a98', '#c8c8d4', '#5a5a68', { f: 'pez', w: 26, h: 12, largo: 20, alto: 8, r: ['cola-corta'] }),
  nutria: gr('#7a5a3a', '#d8c4a0', '#5a3e28', { f: 'cuad', w: 22, h: 11, largo: 12, alto: 4, patas: 2, cab: 4, hocico: 2, cuello: 0, cola: 8, r: ['orejas'] }),
  castor: gr('#7a5030', '#5a3820', '#3a2a1e', { f: 'cuad', w: 22, h: 14, largo: 11, alto: 6, patas: 3, cab: 5, hocico: 2, cuello: 0, cola: 7, r: ['orejas', 'colmillos'] }),
  pez: gr('#e8802a', '#fff0c0', '#d8501e', { f: 'pez', w: 16, h: 10, largo: 11, alto: 6 }),
  // ---- mar ----
  delfin: gr('#7a8aa0', '#e8eef4', '#5a6a80', { f: 'pez', w: 30, h: 16, largo: 22, alto: 8, r: ['hocico-largo', 'aleta-alta'] }),
  ballena: gr('#4a5a78', '#c8d0e0', '#3a4864', { f: 'pez', w: 50, h: 28, largo: 40, alto: 16, r: ['chorro'] }),
  tiburon: gr('#7a8898', '#f0f4f8', '#5a6878', { f: 'pez', w: 34, h: 18, largo: 26, alto: 9, r: ['aleta-alta', 'dientes'] }),
  medusa: gr('#e8a0e8', '#c870d0', '#f0c8f0', { f: 'pez', w: 14, h: 16, largo: 10, alto: 6, r: ['tentaculos'] }),
  // ---- volcán y cuevas ----
  salamandra: gr('#e0502a', '#f0a030', '#2a1c14', { f: 'cuad', w: 20, h: 10, largo: 10, alto: 3, patas: 2, cab: 4, hocico: 2, cuello: 0, cola: 9, r: ['manchas', 'llamas', 'cola-larga'] }),
  murcielago: gr('#3a2a40', '#5a4a60', '#8a7a90', { f: 'ave', w: 22, h: 16, largo: 5, alto: 5, cab: 3, cuello: 0, cola: 2, r: ['vuela', 'alas-murcielago', 'orejas'] }),
  // ---- v1.3: más variedad ----
  tejon: gr('#6a6a70', '#f0f0f0', '#2a2a30', { f: 'cuad', w: 20, h: 13, largo: 11, alto: 5, patas: 3, cab: 5, hocico: 3, cuello: 0, cola: 2, r: ['rayas', 'orejas'] }),
  erizo: gr('#7a5a3a', '#d8b890', '#3a2a1a', { f: 'cuad', w: 15, h: 12, largo: 8, alto: 6, patas: 2, cab: 4, hocico: 2, cuello: 0, cola: 1, r: ['pelaje'] }),
  pavo_real: gr('#2a7ac0', '#2ab08a', '#f0c030', { f: 'ave', w: 24, h: 20, largo: 9, alto: 6, cab: 4, cuello: 3, patas: 5, cola: 12, r: ['cola-larga', 'cresta-ave'] }),
  flamenco: gr('#f08aa8', '#f8c0d0', '#2a2024', { f: 'ave', w: 18, h: 30, largo: 8, alto: 6, cab: 4, cuello: 9, patas: 11, cola: 2 }),
  cisne: gr('#f6f6f8', '#d8dce8', '#e8802a', { f: 'ave', w: 24, h: 18, largo: 12, alto: 6, cab: 4, cuello: 7, patas: 1, cola: 3 }),
  lince: gr('#b89a68', '#f0e4c8', '#3a2a1a', { f: 'cuad', w: 22, h: 17, largo: 12, alto: 5, patas: 5, cab: 5, hocico: 2, cuello: 1, cola: 2, r: ['orejas', 'manchas', 'cola-corta'] }),
  puma: gr('#c8a068', '#ecd8b0', '#6a4a28', { f: 'cuad', w: 28, h: 18, largo: 16, alto: 6, patas: 5, cab: 5, hocico: 2, cuello: 1, cola: 8, r: ['orejas', 'cola-curva'] }),
  coyote: gr('#b8a080', '#e8dcc0', '#5a4a38', { f: 'cuad', w: 24, h: 18, largo: 13, alto: 5, patas: 6, cab: 5, hocico: 4, cuello: 1, cola: 6, r: ['orejas'] }),
  nu: gr('#6a6a68', '#3a3a3c', '#d8d4c8', { f: 'cuad', w: 28, h: 25, largo: 15, alto: 9, patas: 8, cab: 6, hocico: 3, cuello: 3, cola: 5, r: ['cuernos', 'barba', 'melena'] }),
  rinoceronte: gr('#8a8a90', '#6a6a72', '#e8e4d4', { f: 'cuad', w: 38, h: 26, largo: 22, alto: 12, patas: 6, cab: 9, hocico: 4, cuello: 1, cola: 3, r: ['cuernos', 'orejas', 'placas'] }),
  hipopotamo: gr('#9a7a8a', '#d8aab0', '#5a4650', { f: 'cuad', w: 34, h: 20, largo: 21, alto: 11, patas: 3, cab: 9, hocico: 5, cuello: 0, cola: 2, r: ['orejas', 'colmillos'] }),
  gorila: gr('#3a3a40', '#6a6a72', '#c8a888', { f: 'bipedo', w: 22, h: 26, largo: 10, alto: 12, patas: 7, cab: 6, hocico: 2, cuello: 0, cola: 0, r: ['pelaje'] }),
  panda: gr('#f6f6f6', '#2a2a2e', '#d8d8dc', { f: 'cuad', w: 26, h: 20, largo: 14, alto: 9, patas: 4, cab: 7, hocico: 2, cuello: 0, cola: 2, r: ['manchas', 'orejas'] }),
  canguro: gr('#c88a50', '#e8c490', '#7a5028', { f: 'bipedo', w: 24, h: 28, largo: 9, alto: 12, patas: 8, cab: 5, hocico: 3, cuello: 1, cola: 10, r: ['orejas-largas', 'cola-larga'] }),
  lemur: gr('#9a9aa4', '#f4f4f8', '#2a2a30', { f: 'cuad', w: 22, h: 16, largo: 7, alto: 6, patas: 5, cab: 5, hocico: 2, cuello: 1, cola: 14, r: ['rayas', 'cola-larga', 'ojo-grande'] }),
  suricata: gr('#c8a870', '#f0e0b8', '#4a3624', { f: 'bipedo', w: 14, h: 20, largo: 4, alto: 9, patas: 5, cab: 4, hocico: 1, cuello: 0, cola: 6, r: ['orejas'] }),
  armadillo: gr('#a08a78', '#d8c8b4', '#5a4a3e', { f: 'cuad', w: 20, h: 12, largo: 12, alto: 6, patas: 2, cab: 4, hocico: 3, cuello: 0, cola: 5, r: ['placas', 'orejas'] }),
  perezoso: gr('#8a7a5a', '#d8c8a0', '#3a2e1e', { f: 'cuad', w: 20, h: 16, largo: 9, alto: 7, patas: 6, cab: 4, hocico: 1, cuello: 0, cola: 1, r: ['pelaje', 'manchas'] }),
  tucan: gr('#1a1a20', '#f4f4f8', '#f08a1a', { f: 'ave', w: 18, h: 16, largo: 7, alto: 6, cab: 5, cuello: 1, patas: 3, cola: 4, r: ['vuela'] }),
  colibri: gr('#2ab07a', '#e84a8a', '#f4f4f8', { f: 'ave', w: 14, h: 10, largo: 4, alto: 3, cab: 3, cuello: 0, cola: 3, r: ['vuela', 'hocico-largo'] }),
  pavo: gr('#7a5a3a', '#4a3a2a', '#d83a2a', { f: 'ave', w: 18, h: 17, largo: 10, alto: 7, cab: 3, cuello: 3, patas: 4, cola: 7, r: ['cola-larga'] }),
  mapache: gr('#8a8a90', '#2a2a30', '#d8d8dc', { f: 'cuad', w: 20, h: 14, largo: 10, alto: 5, patas: 4, cab: 5, hocico: 2, cuello: 0, cola: 8, r: ['rayas', 'orejas', 'cola-curva'] }),
  alce: gr('#6a4a30', '#8a6a48', '#c8b080', { f: 'cuad', w: 36, h: 36, largo: 19, alto: 9, patas: 12, cab: 7, hocico: 5, cuello: 4, cola: 2, r: ['astas', 'orejas', 'barba'] }),
  yak: gr('#3a2e2a', '#5a4a42', '#e8e0d0', { f: 'cuad', w: 30, h: 22, largo: 17, alto: 10, patas: 5, cab: 6, hocico: 3, cuello: 1, cola: 4, r: ['cuernos', 'pelaje', 'lana'] }),
  llama: gr('#e8dcc0', '#b8a888', '#8a7a62', { f: 'cuad', w: 24, h: 34, largo: 13, alto: 8, patas: 9, cab: 5, hocico: 2, cuello: 9, cola: 3, r: ['orejas', 'lana'] }),
  luciernaga: gr('#3a3a40', '#f4f860', '#fffca0', { f: 'bicho', w: 12, h: 10, r: ['abeja'] }),
  abeja: gr('#f2c230', '#2a2420', '#d8e8f0', { f: 'bicho', w: 12, h: 10, r: ['abeja'] }),
  escarabajo: gr('#2a4a8a', '#1a2a5a', '#6a8ad8', { f: 'bicho', w: 14, h: 9, r: ['cangrejo'] }),
  reno: gr('#9a7a5a', '#e8e0d0', '#5a4a38', { f: 'cuad', w: 30, h: 28, largo: 15, alto: 7, patas: 8, cab: 5, hocico: 3, cuello: 4, cola: 2, r: ['astas', 'orejas'] }),
  gloton: gr('#4a3a2a', '#c8b890', '#2a2018', { f: 'cuad', w: 22, h: 14, largo: 12, alto: 5, patas: 4, cab: 5, hocico: 3, cuello: 1, cola: 6, r: ['orejas', 'pelaje'] }),
  saiga: gr('#c8a870', '#f0e4c8', '#6a5a40', { f: 'cuad', w: 26, h: 22, largo: 13, alto: 6, patas: 8, cab: 5, hocico: 4, cuello: 3, cola: 2, r: ['cuernos'] }),
  perro_pradera: gr('#b8884a', '#e8d4a8', '#5a3a20', { f: 'cuad', w: 14, h: 12, largo: 8, alto: 4, patas: 3, cab: 4, hocico: 2, cuello: 0, cola: 3, r: ['orejas'] }),
  ibis: gr('#e8442e', '#f8a090', '#c8301e', { f: 'ave', w: 16, h: 24, largo: 8, alto: 5, cab: 4, cuello: 6, patas: 8, cola: 3, r: ['cabeza-ave'] }),
  pez_fango: gr('#6a7a4a', '#b8c890', '#3a4a2a', { f: 'cuad', w: 12, h: 8, largo: 7, alto: 3, patas: 2, cab: 4, hocico: 1, cuello: 0, cola: 3, r: ['ojo-grande'] }),
  lagarto_cornudo: gr('#c8784a', '#e8c090', '#7a3e22', { f: 'cuad', w: 16, h: 9, largo: 9, alto: 3, patas: 2, cab: 4, hocico: 2, cuello: 0, cola: 6, r: ['cuernos'] }),
  chacal: gr('#c8904a', '#f0d8a8', '#5a3e20', { f: 'cuad', w: 24, h: 17, largo: 13, alto: 6, patas: 7, cab: 5, hocico: 4, cuello: 1, cola: 6, r: ['orejas'] }),
  caracol: gr('#c8a868', '#8a6a3a', '#e8d4a8', { f: 'bicho', w: 14, h: 10, r: ['caparazon'] }),
  // ---- v1.11: 100 animales nuevos ----
  gamo: gr('#c08040', '#f0e0c0', '#f4ecd8', { f: 'cuad', w: 28, h: 24, largo: 14, alto: 7, patas: 9, cab: 5, hocico: 3, cuello: 3, cola: 3, r: ['orejas', 'astas', 'manchas'] }),
  liebre: gr('#b89a70', '#ecdcc0', '#6a5a40', { f: 'cuad', w: 14, h: 11, largo: 8, alto: 4, patas: 2, cab: 4, hocico: 1, cuello: 0, cola: 3, r: ['orejas', 'orejas-largas'] }),
  topo: gr('#3a3238', '#6a6268', '#e8a0a0', { f: 'cuad', w: 14, h: 11, largo: 8, alto: 4, patas: 2, cab: 4, hocico: 1, cuello: 0, cola: 3, r: ['orejas', 'hocico-largo'] }),
  armino: gr('#f4f4f8', '#e8e8f0', '#2a2a30', { f: 'cuad', w: 20, h: 11, largo: 12, alto: 4, patas: 3, cab: 4, hocico: 2, cuello: 0, cola: 6, r: ['orejas'] }),
  raton: gr('#a8885a', '#e8d8b8', '#e8a0a0', { f: 'cuad', w: 14, h: 11, largo: 8, alto: 4, patas: 2, cab: 4, hocico: 1, cuello: 0, cola: 3, r: ['orejas', 'cola-larga'] }),
  oso_negro: gr('#2a2428', '#4a4048', '#b8906a', { f: 'cuad', w: 30, h: 22, largo: 16, alto: 10, patas: 5, cab: 7, hocico: 3, cuello: 1, cola: 1, r: ['orejas', 'pelaje'] }),
  lobo_blanco: gr('#e8e8ee', '#f8f8fc', '#9a9aa8', { f: 'cuad', w: 24, h: 16, largo: 13, alto: 5, patas: 5, cab: 5, hocico: 3, cuello: 1, cola: 6, r: ['orejas', 'pelaje'] }),
  dingo: gr('#d8904a', '#f4e0c0', '#8a5a2a', { f: 'cuad', w: 24, h: 16, largo: 13, alto: 5, patas: 5, cab: 5, hocico: 3, cuello: 1, cola: 6, r: ['orejas'] }),
  licaon: gr('#6a5a3a', '#d8b870', '#2a2018', { f: 'cuad', w: 24, h: 16, largo: 13, alto: 5, patas: 5, cab: 5, hocico: 3, cuello: 1, cola: 6, r: ['orejas', 'manchas', 'orejas-largas'] }),
  tigre: gr('#e8802a', '#f8e8d0', '#1a1210', { f: 'cuad', w: 30, h: 17, largo: 17, alto: 6, patas: 5, cab: 5, hocico: 2, cuello: 1, cola: 8, r: ['orejas', 'rayas'] }),
  leopardo: gr('#e0b050', '#f8e8c0', '#2a1c14', { f: 'cuad', w: 26, h: 17, largo: 14, alto: 6, patas: 5, cab: 5, hocico: 2, cuello: 1, cola: 8, r: ['orejas', 'manchas'] }),
  guepardo: gr('#e8c070', '#f8ecd0', '#2a1c14', { f: 'cuad', w: 26, h: 17, largo: 14, alto: 6, patas: 7, cab: 5, hocico: 2, cuello: 1, cola: 8, r: ['orejas', 'manchas'] }),
  leopardo_nieves: gr('#d8d8d0', '#f4f4f0', '#4a4a50', { f: 'cuad', w: 26, h: 17, largo: 14, alto: 6, patas: 5, cab: 5, hocico: 2, cuello: 1, cola: 10, r: ['orejas', 'manchas'] }),
  ocelote: gr('#d8a050', '#f0dca8', '#3a2414', { f: 'cuad', w: 22, h: 15, largo: 11, alto: 5, patas: 5, cab: 5, hocico: 2, cuello: 1, cola: 8, r: ['orejas', 'manchas'] }),
  caracal: gr('#c88a50', '#f0d8b0', '#2a1c14', { f: 'cuad', w: 22, h: 15, largo: 11, alto: 5, patas: 5, cab: 5, hocico: 2, cuello: 1, cola: 8, r: ['orejas', 'orejas-largas'] }),
  gacela: gr('#d8a060', '#f8ecd8', '#3a2a1a', { f: 'cuad', w: 28, h: 24, largo: 14, alto: 7, patas: 9, cab: 5, hocico: 3, cuello: 3, cola: 3, r: ['orejas', 'cuernos', 'rayas'] }),
  kudu: gr('#9a7a5a', '#f0e8d8', '#f4f0e8', { f: 'cuad', w: 30, h: 26, largo: 16, alto: 7, patas: 9, cab: 5, hocico: 3, cuello: 3, cola: 3, r: ['orejas', 'cuernos', 'rayas'] }),
  bufalo: gr('#3a3030', '#5a4e4a', '#8a8070', { f: 'cuad', w: 32, h: 24, largo: 18, alto: 10, patas: 6, cab: 7, hocico: 2, cuello: 1, cola: 4, r: ['cuernos'] }),
  bufalo_agua: gr('#4a4a50', '#6a6a70', '#b8b0a0', { f: 'cuad', w: 32, h: 24, largo: 18, alto: 10, patas: 6, cab: 7, hocico: 2, cuello: 1, cola: 4, r: ['cuernos'] }),
  buey_almizclero: gr('#3a2a20', '#5a4430', '#c8b890', { f: 'cuad', w: 32, h: 24, largo: 18, alto: 10, patas: 6, cab: 7, hocico: 2, cuello: 1, cola: 4, r: ['cuernos', 'pelaje', 'melena'] }),
  oryx: gr('#e8e0d0', '#f8f4ec', '#2a2420', { f: 'cuad', w: 28, h: 24, largo: 14, alto: 7, patas: 9, cab: 5, hocico: 3, cuello: 3, cola: 3, r: ['orejas', 'cuernos', 'rayas'] }),
  dromedario: gr('#d8b070', '#f0d8a8', '#9a7a40', { f: 'cuad', w: 34, h: 30, largo: 18, alto: 8, patas: 11, cab: 5, hocico: 3, cuello: 8, cola: 3, r: ['orejas', 'joroba'] }),
  vicuna: gr('#c89860', '#f4ecd8', '#8a6a40', { f: 'cuad', w: 28, h: 24, largo: 14, alto: 7, patas: 9, cab: 5, hocico: 3, cuello: 6, cola: 3, r: ['orejas'] }),
  rebeco: gr('#7a5a3a', '#e8dcc8', '#2a2018', { f: 'cuad', w: 28, h: 24, largo: 14, alto: 7, patas: 9, cab: 5, hocico: 3, cuello: 3, cola: 3, r: ['orejas', 'cuernos'] }),
  okapi: gr('#5a2a2a', '#f4f0e8', '#2a1414', { f: 'cuad', w: 28, h: 24, largo: 14, alto: 7, patas: 9, cab: 5, hocico: 3, cuello: 5, cola: 3, r: ['orejas', 'rayas'] }),
  jabali_verrugoso: gr('#7a6a5a', '#a89888', '#e8dcc0', { f: 'cuad', w: 24, h: 16, largo: 13, alto: 7, patas: 4, cab: 5, hocico: 3, cuello: 0, cola: 3, r: ['orejas', 'colmillos', 'melena'] }),
  hormiguero: gr('#5a4a3a', '#e8e0d0', '#2a2018', { f: 'cuad', w: 28, h: 24, largo: 14, alto: 7, patas: 9, cab: 5, hocico: 3, cuello: 1, cola: 10, r: ['orejas', 'hocico-largo', 'pelaje'] }),
  capibara: gr('#9a6a40', '#b88a5a', '#5a3a20', { f: 'cuad', w: 22, h: 15, largo: 13, alto: 6, patas: 3, cab: 5, hocico: 1, cuello: 0, cola: 3, r: ['orejas'] }),
  puercoespin: gr('#3a3028', '#e8e0d0', '#2a2018', { f: 'cuad', w: 18, h: 13, largo: 10, alto: 5, patas: 2, cab: 4, hocico: 1, cuello: 0, cola: 3, r: ['orejas', 'cresta'] }),
  koala: gr('#9a9aa4', '#e8e8ec', '#2a2a30', { f: 'bipedo', w: 16, h: 18, largo: 8, alto: 9, patas: 7, cab: 6, hocico: 2, cuello: 0, cola: 0, r: ['pelaje', 'orejas'] }),
  ornitorrinco: gr('#6a4a2a', '#8a6a48', '#2a2a30', { f: 'cuad', w: 20, h: 11, largo: 12, alto: 4, patas: 3, cab: 4, hocico: 2, cuello: 0, cola: 4, r: ['orejas', 'hocico-largo'] }),
  chimpance: gr('#2a2420', '#c8a888', '#4a3a30', { f: 'bipedo', w: 18, h: 22, largo: 8, alto: 10, patas: 7, cab: 6, hocico: 2, cuello: 0, cola: 0, r: ['pelaje'] }),
  orangutan: gr('#b8582a', '#d8885a', '#6a3a1a', { f: 'bipedo', w: 22, h: 24, largo: 10, alto: 12, patas: 7, cab: 6, hocico: 2, cuello: 0, cola: 0, r: ['pelaje'] }),
  mandril: gr('#5a6a3a', '#e84a3a', '#3a6ad8', { f: 'cuad', w: 20, h: 22, largo: 8, alto: 8, patas: 7, cab: 5, hocico: 2, cuello: 1, cola: 10, r: ['orejas', 'cola-curva'] }),
  murcielago_frutero: gr('#5a3a2a', '#d8884a', '#2a1a14', { f: 'ave', w: 26, h: 16, largo: 5, alto: 5, cab: 3, cuello: 0, cola: 2, r: ['vuela', 'alas-murcielago', 'orejas'] }),
  iguana: gr('#4aa04a', '#a8d870', '#2a6a2a', { f: 'cuad', w: 20, h: 10, largo: 10, alto: 3, patas: 2, cab: 4, hocico: 2, cuello: 0, cola: 9, r: ['cola-larga', 'cresta'] }),
  camaleon: gr('#6ab83a', '#e8d848', '#2a7a3a', { f: 'cuad', w: 20, h: 10, largo: 10, alto: 3, patas: 2, cab: 4, hocico: 2, cuello: 0, cola: 9, r: ['cola-larga', 'cola-curva', 'lengua', 'ojo-grande'] }),
  dragon_komodo: gr('#6a6a4a', '#8a8a6a', '#3a3a2a', { f: 'cuad', w: 34, h: 13, largo: 17, alto: 5, patas: 3, cab: 6, hocico: 4, cuello: 0, cola: 12, r: ['cola-larga', 'lengua'] }),
  monstruo_gila: gr('#2a1a1a', '#e8783a', '#e8783a', { f: 'cuad', w: 20, h: 10, largo: 10, alto: 3, patas: 2, cab: 4, hocico: 2, cuello: 0, cola: 6, r: ['cola-larga', 'manchas'] }),
  caiman: gr('#3a5a3a', '#a8b880', '#2a3a2a', { f: 'cuad', w: 30, h: 12, largo: 15, alto: 4, patas: 3, cab: 5, hocico: 6, cuello: 0, cola: 10, r: ['cola-larga', 'dientes', 'placas', 'hocico-largo'] }),
  tortuga_gigante: gr('#5a5a4a', '#a8a088', '#3a3a30', { f: 'cuad', w: 28, h: 18, largo: 18, alto: 8, patas: 3, cab: 5, hocico: 1, cuello: 2, cola: 2, r: ['caparazon'] }),
  cobra: gr('#8a7a3a', '#d8c880', '#4a3a1a', { f: 'serpiente', w: 22, h: 12, largo: 18, alto: 3, r: ['cobra'] }),
  cascabel: gr('#b8905a', '#e8d0a0', '#6a4a2a', { f: 'serpiente', w: 22, h: 12, largo: 18, alto: 3, r: ['cascabel'] }),
  piton: gr('#8a7a4a', '#d8c890', '#4a3a1a', { f: 'serpiente', w: 30, h: 14, largo: 26, alto: 5, r: ['manchas'] }),
  anaconda: gr('#4a5a2a', '#a8b060', '#1a2010', { f: 'serpiente', w: 34, h: 14, largo: 30, alto: 5, r: ['manchas'] }),
  vibora_nieve: gr('#a8d0e8', '#e8f4fc', '#4a7aa0', { f: 'serpiente', w: 22, h: 12, largo: 18, alto: 3, r: ['hielo'] }),
  sapo: gr('#7a6a3a', '#b8a870', '#4a3a20', { f: 'cuad', w: 13, h: 10, largo: 7, alto: 4, patas: 3, cab: 4, hocico: 0, cuello: 0, cola: 0, r: ['cola-larga', 'ojo-grande', 'manchas'] }),
  rana_dardo: gr('#3a7ae8', '#1a1a20', '#1a1a20', { f: 'cuad', w: 11, h: 9, largo: 6, alto: 3, patas: 3, cab: 4, hocico: 0, cuello: 0, cola: 0, r: ['cola-larga', 'ojo-grande', 'manchas'] }),
  ajolote: gr('#f0a8b8', '#f8d0d8', '#d86a8a', { f: 'cuad', w: 20, h: 10, largo: 10, alto: 3, patas: 2, cab: 4, hocico: 2, cuello: 0, cola: 6, r: ['cola-larga', 'cresta'] }),
  petirrojo: gr('#8a6a4a', '#e8702a', '#f0e8d8', { f: 'ave', w: 14, h: 14, largo: 7, alto: 5, cab: 4, cuello: 1, patas: 3, cola: 4, r: ['vuela'] }),
  cuervo: gr('#1a1a22', '#3a3a48', '#3a3a48', { f: 'ave', w: 18, h: 16, largo: 9, alto: 6, cab: 4, cuello: 1, patas: 3, cola: 4, r: ['vuela'] }),
  pajaro_carpintero: gr('#2a2a30', '#f4f4f8', '#d8342a', { f: 'ave', w: 14, h: 14, largo: 7, alto: 5, cab: 4, cuello: 1, patas: 3, cola: 5, r: ['vuela', 'cresta-ave'] }),
  martin_pescador: gr('#2a9ad8', '#e8802a', '#f4f4f8', { f: 'ave', w: 14, h: 14, largo: 7, alto: 5, cab: 4, cuello: 1, patas: 3, cola: 4, r: ['vuela'] }),
  halcon: gr('#5a5a6a', '#e8e4d8', '#e8b020', { f: 'ave', w: 24, h: 18, largo: 10, alto: 6, cab: 4, cuello: 1, cola: 5, r: ['vuela', 'cabeza-ave'] }),
  quebrantahuesos: gr('#4a3a30', '#e8a060', '#e8d0b0', { f: 'ave', w: 34, h: 26, largo: 10, alto: 6, cab: 4, cuello: 1, cola: 5, r: ['vuela', 'cabeza-ave', 'barba'] }),
  lechuza: gr('#e8c890', '#f8f4ec', '#3a2a1a', { f: 'ave', w: 16, h: 16, largo: 8, alto: 8, cab: 4, cuello: 0, patas: 3, cola: 4, r: ['vuela', 'ojo-grande'] }),
  buho_nival: gr('#f8f8fc', '#e8e8f0', '#e8b020', { f: 'ave', w: 16, h: 18, largo: 8, alto: 9, cab: 4, cuello: 0, patas: 3, cola: 4, r: ['vuela', 'ojo-grande'] }),
  grulla: gr('#c8ccd4', '#f4f4f8', '#d8342a', { f: 'ave', w: 18, h: 24, largo: 10, alto: 6, cab: 4, cuello: 7, patas: 9, cola: 3, r: ['vuela', 'cresta-ave'] }),
  ciguena: gr('#f4f4f8', '#1a1a22', '#d8502a', { f: 'ave', w: 18, h: 24, largo: 10, alto: 6, cab: 4, cuello: 7, patas: 9, cola: 3 }),
  pelicano: gr('#f4f0e8', '#d8d0c0', '#e8b040', { f: 'ave', w: 18, h: 24, largo: 10, alto: 6, cab: 4, cuello: 4, patas: 5, cola: 3, r: ['hocico-largo'] }),
  marabu: gr('#3a3a44', '#f4f0e8', '#e8a0a0', { f: 'ave', w: 18, h: 24, largo: 10, alto: 6, cab: 4, cuello: 5, patas: 9, cola: 3 }),
  avutarda: gr('#b8885a', '#f0e8d8', '#6a4a30', { f: 'ave', w: 20, h: 18, largo: 11, alto: 7, cab: 4, cuello: 2, patas: 4, cola: 4, r: ['barba'] }),
  faisan: gr('#b8502a', '#2a7a5a', '#e8b020', { f: 'ave', w: 16, h: 16, largo: 9, alto: 6, cab: 4, cuello: 2, patas: 4, cola: 8, r: ['cola-larga'] }),
  kiwi: gr('#7a5a3a', '#9a7a5a', '#e8d8b0', { f: 'ave', w: 14, h: 12, largo: 9, alto: 6, cab: 4, cuello: 0, patas: 4, cola: 0, r: ['hocico-largo'] }),
  emu: gr('#5a4a3a', '#8a7a6a', '#3a6ad8', { f: 'ave', w: 20, h: 26, largo: 11, alto: 8, cab: 4, cuello: 7, patas: 9, cola: 3, r: ['pelaje'] }),
  casuario: gr('#1a1a22', '#3a6ad8', '#d8342a', { f: 'ave', w: 20, h: 26, largo: 11, alto: 8, cab: 4, cuello: 7, patas: 9, cola: 3, r: ['cresta-ave'] }),
  pinguino_emperador: gr('#2a2e3a', '#f6f6f8', '#f0b020', { f: 'ave', w: 14, h: 22, largo: 8, alto: 13, cab: 4, cuello: 0, patas: 2, cola: 2 }),
  frailecillo: gr('#1a1a22', '#f4f4f8', '#e8702a', { f: 'ave', w: 15, h: 12, largo: 9, alto: 5, cab: 4, cuello: 2, patas: 2, cola: 3 }),
  pato_mandarin: gr('#e8702a', '#2a6a8a', '#f4f4f8', { f: 'ave', w: 15, h: 12, largo: 9, alto: 5, cab: 4, cuello: 2, patas: 2, cola: 3, r: ['cresta-ave'] }),
  albatros: gr('#f4f4f8', '#2a2a30', '#e8c890', { f: 'ave', w: 36, h: 20, largo: 10, alto: 6, cab: 4, cuello: 1, cola: 5, r: ['vuela', 'cabeza-ave'] }),
  salmon: gr('#c87a6a', '#f0c0b0', '#7a4a4a', { f: 'pez', w: 18, h: 10, largo: 13, alto: 6 }),
  pirana: gr('#7a8a90', '#e8502a', '#5a6a70', { f: 'pez', w: 14, h: 11, largo: 11, alto: 6, r: ['dientes'] }),
  pez_globo: gr('#d8c878', '#f4ecc8', '#6a5a2a', { f: 'pez', w: 14, h: 12, largo: 9, alto: 8, r: ['manchas'] }),
  pez_espada: gr('#4a5a7a', '#c8d0e0', '#3a4a6a', { f: 'pez', w: 32, h: 16, largo: 26, alto: 10, r: ['hocico-largo', 'aleta-alta'] }),
  manta: gr('#2a3448', '#e8eef4', '#1a2232', { f: 'pez', w: 34, h: 12, largo: 28, alto: 6, r: ['cola-corta'] }),
  pulpo: gr('#c8604a', '#e8907a', '#f0b0a0', { f: 'pez', w: 16, h: 16, largo: 12, alto: 8, r: ['tentaculos'] }),
  calamar_gigante: gr('#d8504a', '#f0806a', '#e8a090', { f: 'pez', w: 30, h: 30, largo: 22, alto: 12, r: ['tentaculos'] }),
  orca: gr('#1a1a22', '#f4f4f8', '#1a1a22', { f: 'pez', w: 40, h: 20, largo: 32, alto: 12, r: ['aleta-alta', 'chorro'] }),
  narval: gr('#8a90a0', '#d8dce8', '#5a6070', { f: 'pez', w: 36, h: 16, largo: 28, alto: 10, r: ['hocico-largo'] }),
  morsa: gr('#a87a5a', '#c8a080', '#f4ecd8', { f: 'pez', w: 30, h: 14, largo: 24, alto: 10, r: ['cola-corta', 'dientes'] }),
  nutria_marina: gr('#5a4030', '#c8b090', '#3a2a1a', { f: 'cuad', w: 20, h: 11, largo: 12, alto: 4, patas: 3, cab: 4, hocico: 2, cuello: 0, cola: 6, r: ['orejas'] }),
  caballito_mar: gr('#e8b040', '#f8e0a0', '#b87a20', { f: 'pez', w: 10, h: 12, largo: 6, alto: 8, r: ['cola-corta'] }),
  langosta: gr('#c8402a', '#a8301e', '#e8602a', { f: 'bicho', w: 14, h: 9, r: ['cangrejo'] }),
  mariposa_monarca: gr('#e8701a', '#1a1a20', '#f8f4ec', { f: 'bicho', w: 14, h: 12, r: ['mariposa'] }),
  mariposa_azul: gr('#2a8ae8', '#1a2a5a', '#6ad0ff', { f: 'bicho', w: 14, h: 12, r: ['mariposa'] }),
  polilla_luna: gr('#b8e8a0', '#e8f8d8', '#c8a050', { f: 'bicho', w: 14, h: 12, r: ['mariposa'] }),
  avispa: gr('#e8c020', '#1a1a20', '#1a1a20', { f: 'bicho', w: 12, h: 10, r: ['abeja'] }),
  mantis: gr('#6ab83a', '#a8e070', '#3a7a2a', { f: 'bicho', w: 16, h: 10, r: ['libelula'] }),
  saltamontes: gr('#8ab83a', '#c8e070', '#4a7a2a', { f: 'bicho', w: 14, h: 9, r: ['libelula'] }),
  hormiga_roja: gr('#c8301e', '#8a1e14', '#2a1a14', { f: 'bicho', w: 14, h: 10, r: ['escorpion'] }),
  tarantula: gr('#3a2a20', '#6a4a30', '#d8784a', { f: 'bicho', w: 14, h: 10, r: ['cangrejo'] }),
  grifo_menor: gr('#c8a050', '#f4ecd8', '#e8b020', { f: 'ave', w: 30, h: 24, largo: 10, alto: 6, cab: 4, cuello: 1, cola: 5, r: ['vuela', 'cabeza-ave', 'orejas'] }),
  salamandra_hielo: gr('#9ad0f0', '#e8f8ff', '#3a7ab0', { f: 'cuad', w: 18, h: 9, largo: 10, alto: 3, patas: 2, cab: 4, hocico: 2, cuello: 0, cola: 9, r: ['cola-larga', 'hielo'] }),
  escarabajo_vapor: gr('#b8783a', '#8a5a2a', '#e8c070', { f: 'bicho', w: 16, h: 10, r: ['cangrejo'] }),
  polilla_eter: gr('#a070e0', '#e0c8ff', '#6ae8ff', { f: 'bicho', w: 14, h: 12, r: ['mariposa'] }),
  lagarto_cristal: gr('#6ac8e8', '#c8f0ff', '#3a8ab0', { f: 'cuad', w: 18, h: 9, largo: 10, alto: 3, patas: 2, cab: 4, hocico: 2, cuello: 0, cola: 9, r: ['cola-larga', 'cresta'] }),
  fenix_menor: gr('#e8502a', '#f8c030', '#ff8a2a', { f: 'ave', w: 14, h: 14, largo: 7, alto: 5, cab: 4, cuello: 1, patas: 3, cola: 8, r: ['vuela', 'llamas', 'cola-larga'] }),
  basilisco: gr('#4a7a3a', '#c8d870', '#e8c020', { f: 'cuad', w: 24, h: 10, largo: 12, alto: 3, patas: 2, cab: 4, hocico: 2, cuello: 0, cola: 9, r: ['cola-larga', 'cresta', 'ojo-grande'] }),
  unicornio: gr('#f8f4fc', '#e8dcf8', '#f0c8f8', { f: 'cuad', w: 32, h: 27, largo: 17, alto: 8, patas: 10, cab: 6, hocico: 4, cuello: 6, cola: 6, r: ['orejas', 'melena', 'cuernos'] }),
  pegaso: gr('#fafaff', '#e0e8f8', '#a8c8f0', { f: 'cuad', w: 34, h: 28, largo: 17, alto: 8, patas: 10, cab: 6, hocico: 4, cuello: 6, cola: 6, r: ['orejas', 'melena', 'alas-plumas'] }), // v0.99.332
  sapo_trueno: gr('#3a4a6a', '#8ab0e8', '#f0e040', { f: 'cuad', w: 14, h: 11, largo: 8, alto: 5, patas: 3, cab: 4, hocico: 0, cuello: 0, cola: 0, r: ['cola-larga', 'rayos', 'ojo-grande'] }),
  // ---- v0.99.66 ----
  corzo: gr('#a8703a', '#e8d0a8', '#3a2a1a', { f: 'cuad', w: 22, h: 22, largo: 12, alto: 6, patas: 8, cab: 4, hocico: 2, cuello: 4, cola: 1, r: ['orejas', 'astas'] }),
  comadreja: gr('#a8683a', '#f0e0c8', '#3a2a1a', { f: 'cuad', w: 16, h: 9, largo: 10, alto: 3, patas: 2, cab: 3, hocico: 1, cuello: 1, cola: 4, r: ['orejas'] }),
  mofeta: gr('#1a1a1e', '#f4f4f4', '#f4f4f4', { f: 'cuad', w: 18, h: 12, largo: 9, alto: 4, patas: 3, cab: 4, hocico: 1, cuello: 0, cola: 6, r: ['rayas', 'cola-curva'] }),
  gineta: gr('#c8b898', '#f0e8d8', '#2a2a2a', { f: 'cuad', w: 20, h: 11, largo: 10, alto: 4, patas: 3, cab: 3, hocico: 2, cuello: 1, cola: 7, r: ['orejas', 'manchas'] }),
  coati: gr('#9a6a3a', '#d8b888', '#3a2a1a', { f: 'cuad', w: 18, h: 13, largo: 9, alto: 4, patas: 3, cab: 4, hocico: 3, cuello: 1, cola: 6, r: ['rayas'] }),
  quokka: gr('#8a6a4a', '#c8a888', '#3a2a1a', { f: 'cuad', w: 14, h: 13, largo: 7, alto: 5, patas: 3, cab: 4, hocico: 1, cuello: 0, cola: 3, r: ['orejas'] }),
  wombat: gr('#7a6a5a', '#a8988a', '#2a2420', { f: 'cuad', w: 20, h: 13, largo: 11, alto: 6, patas: 2, cab: 5, hocico: 1, cuello: 0, cola: 1, r: ['orejas'] }),
  lagarto_ocelado: gr('#4a9a3a', '#c8e070', '#3a8ad8', { f: 'cuad', w: 20, h: 8, largo: 11, alto: 3, patas: 2, cab: 3, hocico: 2, cuello: 0, cola: 7, r: ['manchas'] }),
  abubilla: gr('#d8905a', '#1a1a1a', '#f4f0e0', { f: 'ave', w: 14, h: 13, largo: 7, alto: 4, cab: 4, cuello: 1, patas: 2, cola: 4, r: ['cresta-ave'] }),
  urogallo: gr('#2a2a30', '#4a5a3a', '#d83a2a', { f: 'ave', w: 18, h: 17, largo: 10, alto: 7, cab: 4, cuello: 2, patas: 3, cola: 7, r: ['cola-larga'] }),
  perdiz: gr('#a8886a', '#d8c8a8', '#c83a2a', { f: 'ave', w: 13, h: 11, largo: 8, alto: 5, cab: 3, cuello: 1, patas: 2, cola: 2 }),
  codorniz: gr('#9a7a5a', '#d8c098', '#3a2a1a', { f: 'ave', w: 10, h: 9, largo: 6, alto: 4, cab: 3, cuello: 0, patas: 2, cola: 1 }),
  ciervo_cristal: gr('#b8a8f0', '#e8e0ff', '#8a6aff', { f: 'cuad', w: 26, h: 28, largo: 14, alto: 7, patas: 9, cab: 5, hocico: 3, cuello: 5, cola: 2, r: ['orejas', 'astas'] }),
  lobo_eter: gr('#3a5a8a', '#9ae8ff', '#1a2a4a', { f: 'cuad', w: 26, h: 18, largo: 14, alto: 6, patas: 6, cab: 5, hocico: 4, cuello: 1, cola: 7, r: ['orejas', 'pelaje'] }),
  jabali_vapor: gr('#6a5a4a', '#8a7a6a', '#c8902c', { f: 'cuad', w: 24, h: 16, largo: 14, alto: 7, patas: 4, cab: 6, hocico: 3, cuello: 0, cola: 2, r: ['colmillos', 'orejas', 'cresta'] }),
  tortuga_laton: gr('#c8902c', '#f2c230', '#5a4a3a', { f: 'cuad', w: 20, h: 11, largo: 12, alto: 5, patas: 2, cab: 3, hocico: 1, cuello: 1, cola: 1, r: ['caparazon'] }),
};

/** Fichas de las bestias domesticables nuevas (v1.1). Las 5 originales siguen dibujadas a mano en unidades.ts. */
export const FICHAS_BESTIAS: Record<EspecieNueva, Dib> = {
  ...(Object.fromEntries(FICHAS_ZONA.map((f) => [f.id, gr(f.c1, f.c2, f.c3, { f: f.f, w: f.w, h: f.h, largo: f.largo, alto: f.alto, cab: f.cab, cuello: f.cuello, cola: f.cola, patas: f.patas, hocico: f.hocico, n: f.n, r: f.r })])) as Record<EspecieZona, Dib>), // v0.99.297
  trex: gr('#5a8a3a', '#b8c878', '#c9a24a', { f: 'bipedo', w: 40, h: 34, largo: 18, alto: 11, patas: 10, cab: 9, hocico: 6, cuello: 4, cola: 16, r: ['dientes', 'cresta'] }),
  estegosaurio: gr('#6a8a4a', '#c8d890', '#e0702a', { f: 'cuad', w: 40, h: 26, largo: 24, alto: 9, patas: 6, cab: 5, hocico: 3, cuello: 0, cola: 12, r: ['placas', 'cola-espinas'] }),
  braquiosaurio: gr('#7a9a5a', '#d0e0a0', '#e8b84a', { f: 'cuad', w: 64, h: 46, largo: 24, alto: 14, patas: 11, cab: 6, hocico: 3, cuello: 19, cola: 24, r: ['cola-larga'] }),
  espinosaurio: gr('#4a7a7a', '#c8dca0', '#d8502a', { f: 'cuad', w: 44, h: 30, largo: 26, alto: 9, patas: 6, cab: 7, hocico: 9, cuello: 3, cola: 14, r: ['vela', 'dientes', 'hocico-largo'] }),
  camaleon: gr('#6ac03a', '#d8f090', '#e0b020', { f: 'cuad', w: 22, h: 16, largo: 9, alto: 6, patas: 3, cab: 5, hocico: 1, cuello: 0, cola: 8, r: ['ojo-grande', 'lengua', 'cola-curva', 'cresta'] }),
  varano_gigante: gr('#8a7a4a', '#d8c88a', '#5a4a2a', { f: 'cuad', w: 34, h: 13, largo: 18, alto: 5, patas: 3, cab: 5, hocico: 5, cuello: 1, cola: 13, r: ['lengua', 'cola-larga', 'manchas'] }),
  wyvern_cresta: gr('#9a4a5a', '#e0a0a8', '#f0c050', { f: 'bipedo', w: 42, h: 36, largo: 18, alto: 8, patas: 8, cab: 6, hocico: 4, cuello: 5, cola: 14, r: ['alas', 'cuernos', 'cresta', 'cola-larga'] }),
  dragon_fuego: gr('#c8382a', '#f0a050', '#2a1a1a', { f: 'cuad', w: 46, h: 40, largo: 20, alto: 10, patas: 8, cab: 7, hocico: 5, cuello: 6, cola: 16, r: ['alas-grandes', 'cuernos', 'cresta', 'llamas', 'cola-larga'] }),
  dragon_hielo: gr('#7ab8e8', '#e0f4ff', '#ffffff', { f: 'cuad', w: 46, h: 40, largo: 20, alto: 10, patas: 8, cab: 7, hocico: 5, cuello: 6, cola: 16, r: ['alas-grandes', 'cuernos', 'cresta', 'hielo', 'cola-larga'] }),
  dragon_marino: gr('#2a9a9a', '#a8e8d8', '#1a5a7a', { f: 'cuad', w: 46, h: 34, largo: 22, alto: 9, patas: 6, cab: 7, hocico: 5, cuello: 7, cola: 18, r: ['cresta', 'cola-larga', 'dientes'] }),
  dragon_tormenta: gr('#5a5a9a', '#b8b8e8', '#f0e04a', { f: 'cuad', w: 46, h: 40, largo: 20, alto: 10, patas: 8, cab: 7, hocico: 5, cuello: 6, cola: 16, r: ['alas-grandes', 'cuernos', 'cresta', 'rayos', 'cola-larga'] }),
  grifo: gr('#c8963a', '#f4f0e8', '#8a5a20', { f: 'cuad', w: 38, h: 32, largo: 17, alto: 8, patas: 7, cab: 6, hocico: 0, cuello: 4, cola: 9, r: ['alas', 'cabeza-ave', 'cola-larga'] }),
  hidra: gr('#3a7a5a', '#b8e0a0', '#2a5a3a', { f: 'cuad', w: 44, h: 36, largo: 20, alto: 9, patas: 5, cab: 5, hocico: 3, cuello: 9, cola: 10, n: 3, r: ['lengua'] }),
  fenix: gr('#e0562a', '#f2c230', '#fff0a0', { f: 'ave', w: 40, h: 32, largo: 14, alto: 9, cab: 5, cuello: 2, cola: 14, r: ['vuela', 'llamas', 'cola-larga', 'cresta'] }),
  manticora: gr('#c8783a', '#f0d0a0', '#d8342a', { f: 'cuad', w: 40, h: 34, largo: 18, alto: 8, patas: 6, cab: 7, hocico: 3, cuello: 2, cola: 4, r: ['melena', 'alas-murcielago', 'cola-escorpion', 'orejas'] }),
  llama_llamas: gr('#f4ecf8', '#d8c8e8', '#a45aff', { f: 'cuad', w: 30, h: 38, largo: 14, alto: 8, patas: 9, cab: 5, hocico: 2, cuello: 9, cola: 3, r: ['orejas', 'llamas-eter'] }), // v0.99.44
  quimera: gr('#b86a3a', '#e8c890', '#5a8a3a', { f: 'cuad', w: 44, h: 32, largo: 20, alto: 9, patas: 6, cab: 6, hocico: 3, cuello: 2, cola: 9, n: 2, r: ['melena', 'cuernos', 'cola-serpiente'] }),
};
/** Un color representativo para los huevos de cada especie nueva. */
export const colorHuevoNuevo = (e: EspecieNueva): [string, string] => [tono(FICHAS_BESTIAS[e].c2, 0.25), FICHAS_BESTIAS[e].c1];

/** v0.99.45: 5 pelajes de caballo (cada caballo del mundo lleva uno según su semilla). */
export const PELAJES_CABALLO: { nombre: string; c1: string; c2: string; c3: string; r: Rasgo[] }[] = [
  { nombre: 'Castaño', c1: '#8a5a30', c2: '#c89a68', c3: '#1e1410', r: ['lucero'] },
  { nombre: 'Negro', c1: '#2e2622', c2: '#4a3e38', c3: '#0e0a08', r: ['calcetines'] },
  { nombre: 'Tordo', c1: '#c8c4bc', c2: '#e8e4dc', c3: '#6a6660', r: ['manchas'] },
  { nombre: 'Palomino', c1: '#d8a850', c2: '#f0d8a0', c3: '#f6ecd0', r: ['lucero', 'calcetines'] },
  { nombre: 'Pinto', c1: '#f0ece4', c2: '#e0d8cc', c3: '#7a4a28', r: ['manchas'] },
];
export const spriteCaballo: HTMLCanvasElement[][] = [];
/** spriteF[id][frame] — animales de granja y salvajes. */
export const spriteF = {} as Record<IdFauna, HTMLCanvasElement[]>;
/** la ficha del caballo con uno de sus pelajes */
export const fichaCaballo = (i: number): Dib => { const p = PELAJES_CABALLO[i]; return { ...FICHAS.caballo, c1: p.c1, c2: p.c2, c3: p.c3, r: ['crin', 'cola-crin', 'orejas', ...p.r] }; };
export function crearFauna(figuraAnimal: (id: string, d: Dib, nombre?: string) => HTMLCanvasElement[]) {
  // v0.99.453: cada animal, con su figura y sus poses (figuras/animales.ts)
  for (const id of Object.keys(FICHAS) as IdFauna[]) perezosa(spriteF, id, () => figuraAnimal(id, FICHAS[id], 'a:' + id));
  PELAJES_CABALLO.forEach((_, i) => perezosa(spriteCaballo as unknown as Record<string, HTMLCanvasElement[]>, String(i), () => figuraAnimal('caballo', fichaCaballo(i), 'a:caballo:' + i)));
}
