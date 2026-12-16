// v1.9.7 — Sprites de los 50 árboles: un pincel por forma, con la paleta de cada especie y variantes de estación
// (primavera con flor, otoño de colores, invierno pelado para los de hoja caduca).
import { G, tono } from './criaturas';
import { ARBOLES, IDS_ARBOLES, type DefArbol, type FormaArbol } from '../juego/variedades';
import { escalaPropia } from '../juego/escalas';
import { TS } from './sprites';
import { azar } from '../mundo/mundo';

export type EstArbol = 'primavera' | 'verano' | 'otono' | 'invierno';
/** Pincel que en invierno pinta las copas como ramas sueltas en vez de hojas. */
class GA extends G {
  desnudo = false;
  elipse(cx: number, cy: number, rx: number, ry: number, col: string) {
    if (!this.desnudo) return super.elipse(cx, cy, rx, ry, col);
    for (let y = -ry; y <= ry; y++) {
      const hw = Math.round(rx * Math.sqrt(1 - (y * y) / (ry * ry + 0.001)));
      for (let x = -hw; x <= hw; x++) if ((((cx + x) * 7 + (cy + y) * 13) & 7) === 0) this.p(cx + x, cy + y, '#b8c4cc');
    }
  }
}
type Pincel = (g: GA, d: DefArbol, c1: string, v: number) => void;
const tr = (d: DefArbol) => d.tronco;
const motas = (g: GA, d: DefArbol, pts: [number, number][]) => { if (g.desnudo) return; for (const [x, y] of pts) { g.p(x, y, d.c2); g.p(x, y + 1, tono(d.c2, -0.3)); } };
const ramas = (g: GA, d: DefArbol, x: number, y: number, ancho: number) => { if (!g.desnudo) return; for (const k of [-1, -0.5, 0.5, 1]) g.linea(x, y, x + ancho * k, y - 8 - Math.abs(k) * -2, tr(d)); };

const copa: Pincel = (g, d, c1, v) => {
  g.r(9, 16, 4, 10, tr(d)); g.r(9, 16, 1, 10, tono(tr(d), 0.2)); g.r(8, 25, 6, 1, tono(tr(d), -0.2));
  ramas(g, d, 11, 17, 8);
  g.elipse(11, 9, 9, 8, c1); g.elipse(6, 12, 5, 5, tono(c1, 0.12)); g.elipse(16, 12, 5, 5, tono(c1, -0.12)); g.elipse(11 + (v % 3) - 1, 5, 5, 3, tono(c1, 0.18));
  motas(g, d, [[5, 10], [9, 5], [14, 8], [17, 12], [11, 13], [7, 14], [15, 15], [12, 9]]);
};
const ovalo: Pincel = (g, d, c1, v) => {
  g.r(7, 18, 3, 9, tr(d)); g.r(7, 18, 1, 9, tono(tr(d), 0.2));
  ramas(g, d, 8, 19, 5);
  g.elipse(8, 11, 6, 10, c1); g.elipse(6, 12, 3, 6, tono(c1, 0.12)); g.elipse(10, 13, 3, 6, tono(c1, -0.12)); g.elipse(8 + (v % 2), 4, 3, 3, tono(c1, 0.18));
  motas(g, d, [[5, 9], [9, 6], [10, 12], [6, 15], [9, 18]]);
};
const pino: Pincel = (g, d, c1) => {
  g.r(7, 22, 3, 5, tr(d)); g.r(7, 22, 1, 5, tono(tr(d), 0.2));
  for (let i = 0; i < 4; i++) {
    const y = 1 + i * 6, w = 4 + i * 1.6;
    g.tri(8, y, 8 - w, y + 9, 8 + w, y + 9, i % 2 ? tono(c1, -0.1) : c1);
    g.tri(8, y, 8 - w, y + 9, 8, y + 9, tono(c1, 0.14));
  }
  motas(g, d, [[6, 9], [10, 15], [5, 20]]);
};
const abeto: Pincel = (g, d, c1) => {
  g.r(5, 24, 3, 4, tr(d));
  for (let i = 0; i < 5; i++) { const y = i * 5, w = 2 + i * 1.1; g.tri(6, y, 6 - w, y + 7, 6 + w, y + 7, i % 2 ? tono(c1, -0.1) : c1); g.tri(6, y, 6 - w, y + 7, 6, y + 7, tono(c1, 0.14)); }
};
const cipres: Pincel = (g, d, c1) => {
  g.r(4, 24, 2, 4, tr(d));
  ramas(g, d, 5, 24, 3);
  g.elipse(5, 13, 4, 12, c1); g.elipse(3, 13, 1, 8, tono(c1, 0.14)); g.elipse(7, 14, 1, 8, tono(c1, -0.14));
  motas(g, d, [[4, 8], [6, 14], [3, 18]]);
};
const palmera: Pincel = (g, d, c1) => {
  g.r(9, 9, 2, 17, tr(d)); for (let y = 11; y < 25; y += 3) g.p(9, y, tono(tr(d), -0.3));
  for (const [dx, dy] of [[-8, 3], [-5, 0], [8, 3], [5, 0], [0, -1], [-3, 4], [3, 4]]) g.linea(10, 8, 10 + dx, 8 + dy + 2, c1, 2);
  g.linea(10, 7, 10, 3, c1, 2);
  g.elipse(8, 10, 1, 1, d.c2); g.elipse(12, 10, 1, 1, d.c2); g.p(10, 11, d.c2);
};
const baobab: Pincel = (g, d, c1) => {
  g.elipse(11, 17, 5, 8, tr(d)); g.r(7, 9, 8, 10, tr(d)); g.r(7, 9, 2, 12, tono(tr(d), 0.18)); g.r(13, 11, 2, 12, tono(tr(d), -0.2));
  g.linea(8, 9, 3, 5, tr(d), 2); g.linea(14, 9, 19, 5, tr(d), 2); g.linea(11, 9, 11, 4, tr(d), 2);
  g.elipse(4, 4, 3, 2, c1); g.elipse(19, 4, 3, 2, tono(c1, -0.1)); g.elipse(11, 3, 5, 3, tono(c1, 0.1));
};
const sombrilla: Pincel = (g, d, c1) => {
  g.r(11, 7, 2, 11, tr(d)); g.linea(12, 12, 7, 7, tr(d), 1); g.linea(12, 12, 17, 7, tr(d), 1);
  ramas(g, d, 12, 10, 6);
  g.elipse(12, 5, 11, 3, c1); g.elipse(7, 7, 5, 2, tono(c1, 0.12)); g.elipse(17, 7, 5, 2, tono(c1, -0.12)); g.elipse(12, 2, 6, 1, tono(c1, 0.2));
  motas(g, d, [[6, 5], [12, 3], [18, 5]]);
};
const sauce: Pincel = (g, d, c1) => {
  g.r(10, 10, 3, 16, tr(d)); g.r(10, 10, 1, 16, tono(tr(d), 0.2));
  ramas(g, d, 11, 12, 8);
  g.elipse(11, 7, 8, 6, c1);
  if (!g.desnudo) for (let x = 3; x <= 19; x += 2) g.r(x, 9, 1, 7 + (x % 3) * 2, x % 4 ? tono(c1, -0.1) : tono(c1, 0.1));
  else for (let x = 3; x <= 19; x += 3) g.r(x, 9, 1, 6, '#b8c4cc');
};
const retorcido: Pincel = (g, d, c1) => {
  g.linea(9, 17, 8, 12, tr(d), 2); g.linea(8, 12, 5, 8, tr(d), 1); g.linea(8, 12, 12, 7, tr(d), 1); g.linea(12, 7, 15, 9, tr(d), 1); g.r(8, 16, 3, 2, tr(d));
  ramas(g, d, 9, 12, 6);
  g.elipse(5, 6, 4, 3, c1); g.elipse(12, 5, 5, 4, tono(c1, 0.1)); g.elipse(15, 9, 3, 3, tono(c1, -0.12));
  motas(g, d, [[4, 5], [11, 4], [14, 8], [12, 7]]);
};
const bambu: Pincel = (g, d, c1) => {
  for (const [x, top] of [[2, 6], [5, 1], [8, 4], [11, 0], [14, 7]] as const) {
    g.r(x, top, 2, 27 - top, c1); g.r(x, top, 1, 27 - top, tono(c1, 0.2));
    for (let y = top + 4; y < 26; y += 5) g.r(x, y, 2, 1, tono(c1, -0.35));
    g.linea(x + 1, top + 3, x + 4, top + 1, d.c2, 1); g.linea(x, top + 5, x - 3, top + 3, d.c2, 1);
  }
};
const manglar: Pincel = (g, d, c1) => {
  g.r(9, 8, 2, 8, tr(d)); g.linea(9, 14, 3, 19, tr(d), 1); g.linea(10, 14, 16, 19, tr(d), 1); g.linea(10, 14, 10, 19, tr(d), 1); g.linea(9, 13, 6, 19, tr(d), 1); g.linea(10, 13, 14, 19, tr(d), 1);
  ramas(g, d, 10, 9, 6);
  g.elipse(10, 6, 8, 5, c1); g.elipse(6, 7, 4, 3, tono(c1, 0.12)); g.elipse(14, 7, 4, 3, tono(c1, -0.12));
  motas(g, d, [[5, 5], [11, 3], [14, 7]]);
};
const candelabro: Pincel = (g, d, c1) => {
  g.r(5, 4, 4, 19, c1); g.r(5, 4, 1, 19, tono(c1, 0.2)); g.r(8, 4, 1, 19, tono(c1, -0.2));
  g.r(1, 11, 4, 2, c1); g.r(1, 6, 2, 6, c1); g.r(9, 14, 4, 2, c1); g.r(11, 8, 2, 7, c1);
  for (const [x, y] of [[6, 3], [2, 5], [12, 7], [7, 12], [6, 18]]) g.p(x, y, d.c2);
  for (let y = 6; y < 22; y += 3) g.p(7, y, tono(c1, -0.4));
};
const cristal: Pincel = (g, d, c1) => {
  g.r(7, 20, 2, 7, tr(d));
  g.tri(8, 0, 5, 20, 11, 20, c1); g.tri(8, 0, 5, 20, 8, 20, tono(c1, 0.25));
  g.tri(3, 8, 0, 21, 6, 21, tono(c1, -0.15)); g.tri(13, 10, 10, 21, 16, 21, tono(c1, -0.2));
  g.p(7, 5, d.c2); g.p(7, 9, d.c2); g.p(2, 13, d.c2); g.p(13, 14, d.c2);
};
const hongo: Pincel = (g, d, c1) => {
  g.r(8, 12, 4, 13, tr(d)); g.r(8, 12, 1, 13, tono(tr(d), 0.2)); g.r(11, 12, 1, 13, tono(tr(d), -0.2));
  g.elipse(10, 8, 9, 5, c1); g.elipse(6, 8, 4, 2, tono(c1, 0.15)); g.r(2, 13, 17, 1, tono(c1, -0.3));
  for (const [x, y] of [[5, 6], [10, 4], [14, 7], [8, 9], [16, 9]]) { g.p(x, y, d.c2); g.p(x + 1, y, d.c2); }
};
const PINCEL: Record<FormaArbol, [Pincel, number, number]> = {
  copa: [copa, 22, 27], ovalo: [ovalo, 16, 28], pino: [pino, 16, 28], abeto: [abeto, 13, 28], cipres: [cipres, 10, 28], palmera: [palmera, 22, 27],
  baobab: [baobab, 22, 24], sombrilla: [sombrilla, 24, 18], sauce: [sauce, 22, 26], retorcido: [retorcido, 18, 18], bambu: [bambu, 16, 28],
  manglar: [manglar, 20, 20], candelabro: [candelabro, 14, 24], cristal: [cristal, 16, 28], hongo: [hongo, 20, 24],
};
const OTONO = ['#e0782a', '#e8b030', '#c8402a', '#b8742a'];
const FROST = '#b8c4cc';

const cache = new Map<string, HTMLCanvasElement>();
function pintar(id: string, est: EstArbol): HTMLCanvasElement {
  const d = ARBOLES[id], [f, w, h] = PINCEL[d.forma];
  const g = new GA(w, h);
  let c1 = d.c1, v = id.length;
  if (d.caduco) {
    if (est === 'otono') c1 = OTONO[Math.floor(azar(id.length * 31 + id.charCodeAt(0), id.charCodeAt(id.length - 1), 5) * OTONO.length)];
    else if (est === 'invierno') { g.desnudo = true; c1 = FROST; }
    else if (est === 'primavera') c1 = d.flor ?? tono(d.c1, 0.12);
  }
  f(g, d, c1, v);
  if (d.rasgo === 'brillo' && !g.desnudo) for (const [x, y] of [[3, 4], [w - 5, 6], [w / 2, 2], [4, h / 2], [w - 4, h / 2 - 2]]) { g.p(Math.round(x), Math.round(y), d.c2); g.p(Math.round(x) + 1, Math.round(y), tono(d.c2, 0.4)); }
  if (d.rasgo === 'cara') { g.p(9, 19, '#ffe070'); g.p(13, 19, '#ffe070'); g.r(10, 22, 3, 1, '#2a1a10'); }
  g.contorno();
  return g.c;
}
/** Dibujo de un árbol en una estación (los de hoja perenne son el mismo todo el año). */
export function spriteArbol(id: string, est: EstArbol = 'verano'): HTMLCanvasElement {
  const d = ARBOLES[id], key = id + (d.caduco ? ':' + est : '');
  let c = cache.get(key);
  if (!c) {
    c = pintar(id, d.caduco ? est : 'verano');
    escalaPropia.set(c, (d.alto * TS) / PINCEL[d.forma][2]);
    cache.set(key, c);
  }
  return c;
}
/** Para el Libro del mundo y las pruebas: todos los árboles de verano. */
export const todosLosArboles = () => IDS_ARBOLES.map((id) => [id, spriteArbol(id)] as const);
