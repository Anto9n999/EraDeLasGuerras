// v1.3 — Sprites de plantas (flores, hierbas, setas, arbustos, árboles frutales…) generados con el mismo pincel que las criaturas.
import { G, tono } from './criaturas';
import { PLANTAS, IDS_PLANTAS, type IdPlanta, type Forma } from '../juego/flora';

const TALLO = '#3f7a2f', TRONCO = '#7a5230';
type Pincel = (g: G, c1: string, c2: string, v: number) => void;

const flor: Pincel = (g, c1, c2, v) => {
  g.r(4, 6, 1, 5, TALLO); g.p(3, 8, TALLO); g.p(5, 9, TALLO);
  g.p(4, 1, c1); g.p(4, 5, c1); g.p(2, 3, c1); g.p(6, 3, c1);
  g.p(3, 2, c1); g.p(5, 2, c1); g.p(3, 4, c1); g.p(5, 4, c1);
  g.p(4, 3, c2); g.p(4, 2, v % 2 ? c1 : c2);
};
const hierba: Pincel = (g, c1, c2) => {
  for (const [x, h] of [[1, 5], [3, 8], [4, 6], [6, 7], [7, 4]] as const) g.r(x, 10 - h, 1, h, x % 2 ? c1 : tono(c1, -0.2));
  g.p(3, 2, c2); g.p(6, 3, c2); g.p(4, 4, c2);
};
const seta: Pincel = (g, c1, c2, v) => {
  const pie = '#efe4cc';
  switch (v % 5) {
    case 1: // parasol alto
      g.r(4, 4, 1, 7, pie); g.elipse(4, 3, 4, 2, c1); g.p(2, 2, c2); g.p(5, 2, c2); g.p(4, 1, c2); g.r(3, 5, 3, 1, tono(pie, -0.15)); break;
    case 2: // racimo
      g.r(2, 7, 1, 3, pie); g.r(5, 6, 1, 4, pie); g.r(7, 8, 1, 2, pie);
      g.elipse(2, 6, 2, 1, c1); g.elipse(5, 5, 3, 2, c1); g.elipse(7, 7, 2, 1, c1); g.p(5, 4, c2); g.p(2, 6, c2); break;
    case 3: // plana y ancha con motas
      g.r(3, 7, 2, 3, pie); g.elipse(4, 6, 5, 2, c1); g.p(1, 6, c2); g.p(3, 5, c2); g.p(6, 6, c2); g.p(4, 7, tono(c1, -0.3)); break;
    case 4: // campana con pie curvo
      g.r(4, 6, 1, 4, pie); g.p(3, 9, pie); g.elipse(4, 4, 3, 3, c1); g.p(4, 1, c2); g.p(2, 3, c2); g.p(6, 4, c2); g.r(2, 6, 5, 1, tono(c1, -0.25)); break;
    default: // clásica
      g.r(3, 6, 2, 4, pie); g.elipse(4, 5, 4, 2, c1); g.p(2, 4, c2); g.p(5, 5, c2); g.p(4, 3, c2); g.p(6, 4, c2);
  }
};
const arbusto: Pincel = (g, c1, c2) => {
  g.elipse(7, 7, 6, 4, c1); g.elipse(4, 6, 3, 3, tono(c1, 0.15)); g.elipse(10, 6, 3, 3, tono(c1, -0.1));
  for (const [x, y] of [[3, 6], [6, 4], [9, 6], [7, 8], [11, 8], [5, 9]]) { g.p(x, y, c2); g.p(x + 1, y, tono(c2, -0.25)); }
};
const arbol: Pincel = (g, c1, c2) => {
  g.r(9, 16, 4, 10, TRONCO); g.r(9, 16, 1, 10, tono(TRONCO, 0.2)); g.r(8, 25, 6, 1, tono(TRONCO, -0.2));
  g.elipse(11, 9, 9, 8, c1); g.elipse(6, 12, 5, 5, tono(c1, 0.12)); g.elipse(16, 12, 5, 5, tono(c1, -0.12)); g.elipse(11, 5, 5, 3, tono(c1, 0.18));
  for (const [x, y] of [[5, 10], [9, 5], [14, 8], [17, 12], [11, 13], [7, 14], [15, 15], [12, 9]]) { g.p(x, y, c2); g.p(x, y + 1, tono(c2, -0.3)); }
};
const cactus: Pincel = (g, c1, c2) => {
  g.r(3, 3, 3, 12, c1); g.r(3, 3, 1, 12, tono(c1, 0.2)); g.r(0, 6, 3, 2, c1); g.r(0, 3, 2, 4, c1); g.r(6, 8, 3, 2, c1); g.r(7, 5, 2, 5, c1);
  g.p(4, 2, c2); g.p(8, 4, c2); g.p(1, 2, c2);
  for (let y = 4; y < 14; y += 3) g.p(4, y, tono(c1, -0.35));
};
const acuatica: Pincel = (g, c1, c2) => {
  g.elipse(6, 4, 5, 2, c1); g.elipse(6, 4, 3, 1, tono(c1, 0.2)); g.p(6, 2, c2); g.p(5, 3, c2); g.p(7, 3, c2); g.p(6, 3, tono(c2, 0.3));
};
const cultivo: Pincel = (g, c1, c2) => {
  if (c1 === '#d8b84a') { // trigo: espigas
    for (const x of [1, 3, 5, 7]) { g.r(x, 4, 1, 8, '#8aa84a'); g.r(x - 1, 1, 3, 4, c1); g.p(x, 0, c1); g.p(x - 1, 2, c2); g.p(x + 1, 3, c2); }
  } else { g.elipse(4, 8, 4, 3, c1); g.r(3, 4, 2, 2, c2); g.p(2, 5, c2); g.p(5, 5, c2); g.p(2, 8, tono(c1, -0.25)); g.p(4, 7, tono(c1, 0.2)); }
};
const palmera: Pincel = (g, c1, c2) => {
  g.r(9, 9, 2, 17, TRONCO); for (let y = 11; y < 25; y += 3) g.p(9, y, tono(TRONCO, -0.3));
  for (const [dx, dy] of [[-8, 3], [-5, 0], [8, 3], [5, 0], [0, -1], [-3, 4], [3, 4]]) g.linea(10, 8, 10 + dx, 8 + dy + 2, c1, 2);
  g.linea(10, 7, 10, 3, c1, 2);
  g.elipse(8, 10, 1, 1, c2); g.elipse(12, 10, 1, 1, c2); g.p(10, 11, c2);
};
const junco: Pincel = (g, c1, c2) => {
  for (const [x, h] of [[1, 10], [3, 12], [5, 9], [7, 11]] as const) { g.r(x, 13 - h, 1, h, c1); g.r(x - (x % 2), 13 - h - 2, 2, 3, c2); }
};
// v0.99.190: formas del norte
const cristal: Pincel = (g, c1, c2, v) => { // agujas de hielo que crecen como un ramillete
  const osc = tono(c1, -0.3);
  for (const [x, h, w] of (v % 2 ? [[2, 7, 1], [4, 11, 2], [7, 8, 1], [9, 5, 1]] : [[1, 5, 1], [3, 9, 1], [5, 12, 2], [8, 7, 1]]) as [number, number, number][]) {
    g.r(x, 13 - h, w, h, c1); g.r(x + w, 14 - h, 1, h - 1, osc); g.p(x, 12 - h, c2); g.p(x, 13 - h + Math.floor(h / 2), c2);
  }
  g.r(0, 13, 11, 1, tono(c1, -0.45));
};
const liquen: Pincel = (g, c1, c2, v) => { // costra/cojín sobre una piedra
  g.elipse(5, 6, 5, 3, '#8a8a90'); g.elipse(4, 5, 3, 2, '#a8a8b0');
  for (const [x, y] of [[1, 5], [3, 3], [5, 4], [7, 5], [8, 7], [4, 7], [2, 7], [6, 2]]) { g.p(x, y, c1); g.p(x + 1, y, tono(c1, -0.2)); }
  for (const [x, y] of v % 2 ? [[3, 4], [7, 6]] : [[5, 3], [2, 6], [8, 6]]) g.p(x, y, c2);
};
const pinoNorte: Pincel = (g, c1, c2) => { // abeto cubierto de escarcha
  g.r(10, 22, 3, 5, TRONCO);
  for (let k = 0; k < 4; k++) { const y = 3 + k * 5, a = 3 + k * 2; g.tri(11, y - 2, 11 - a - 1, y + 4, 11 + a + 1, y + 4, tono(c1, -0.25)); g.tri(11, y - 2, 11 - a, y + 3, 11 + a, y + 3, c1); g.r(11 - a, y + 3, a * 2 + 1, 1, c2); }
  g.p(11, 0, c2);
};
const costillar: Pincel = (g, c1, c2) => { // el costillar de un mamut con liquen
  for (let i = 0; i < 4; i++) { const x = 3 + i * 5; g.linea(x, 26, x + 2, 6 + i, c1, 2); g.linea(x + 2, 6 + i, x + 5, 4 + i, c1, 1); g.p(x + 1, 14 + i * 2, '#7a9a5a'); g.p(x + 2, 9 + i, '#9ab86a'); }
  g.r(1, 25, 21, 2, c2); g.r(2, 24, 3, 1, '#7a9a5a');
};
const PINCEL: Record<Forma, [Pincel, number, number]> = {
  cristal: [cristal, 11, 14], liquen: [liquen, 10, 9],
  flor: [flor, 9, 12], hierba: [hierba, 9, 11], seta: [seta, 9, 10], arbusto: [arbusto, 14, 11], arbol: [arbol, 22, 27],
  cactus: [cactus, 10, 16], acuatica: [acuatica, 12, 6], cultivo: [cultivo, 9, 13], palmera: [palmera, 22, 27], junco: [junco, 9, 14],
};
export const spriteP = {} as Record<IdPlanta, HTMLCanvasElement>;
export function crearFlora() {
  IDS_PLANTAS.forEach((id, n) => {
    const d = PLANTAS[id], [f, w, h] = id === 'arbol_hueso' ? [costillar, 23, 27] as const : id === 'pino_escarcha' ? [pinoNorte, 22, 27] as const : PINCEL[d.forma];
    const g = new G(w, h);
    f(g, d.c1, d.c2, n);
    g.contorno();
    spriteP[id] = g.c;
  });
}
