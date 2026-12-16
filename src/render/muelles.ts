// v0.99.61 — MUELLES DEL PUERTO por eras y PUESTO NAVAL de las islas conquistadas (pixel art, 16 px por casilla).
// Cada era el muelle cambia porque mejora de verdad: aguanta más el asalto pirata (armada.ts vidaMuelle).
//   1 Tribal: troncos atados con cuerda · 2 Hierro: tablones con norays de madera · 3 Vapor: muelle de piedra con
//   bolardos de hierro · 4 Industrial: acero remachado con raíles de grúa · 5 Éter: latón con farolas de éter.
import { lienzo } from './sprites';
import { R, P, type Ctx } from './vehiculos';

function tronco(c: Ctx, y: number) { R(c, '#6a4424', 0, y, 16, 4); R(c, '#8a5a30', 0, y, 16, 1); R(c, '#4a2c14', 0, y + 3, 16, 1); P(c, '#a8703a', 3, y + 1); P(c, '#a8703a', 11, y + 2); }
const ERA: ((c: Ctx) => void)[] = [
  (c) => { for (const y of [0, 4, 8, 12]) tronco(c, y); R(c, '#c8b080', 4, 0, 1, 16); R(c, '#c8b080', 11, 0, 1, 16); }, // troncos atados
  (c) => { R(c, '#4a3420', 0, 0, 16, 16); for (let y = 0; y < 16; y += 4) { R(c, '#9a7448', 0, y, 16, 3); R(c, '#b88a58', 0, y, 16, 1); }
    for (const x of [2, 13]) for (let y = 1; y < 16; y += 4) P(c, '#3a2a18', x, y);
    R(c, '#5a3a20', 6, 6, 4, 4); R(c, '#7a5230', 6, 6, 4, 1); }, // tablones y noray
  (c) => { R(c, '#7a7468', 0, 0, 16, 16); for (let y = 0; y < 16; y += 5) R(c, '#5a564e', 0, y, 16, 1); for (let y = 0; y < 16; y += 5) for (let x = (y / 5) % 2 ? 4 : 0; x < 16; x += 8) R(c, '#5a564e', x, y, 1, 5);
    R(c, '#a8a296', 0, 0, 16, 1); R(c, '#2c3038', 6, 6, 4, 4); R(c, '#4a4e58', 6, 6, 4, 1); P(c, '#c8902c', 7, 7); }, // piedra y bolardo de hierro
  (c) => { R(c, '#4a4e58', 0, 0, 16, 16); R(c, '#6a707c', 0, 0, 16, 1); for (let x = 1; x < 16; x += 3) { P(c, '#9aa0aa', x, 2); P(c, '#9aa0aa', x, 13); }
    R(c, '#2c3038', 0, 5, 16, 1); R(c, '#2c3038', 0, 10, 16, 1); R(c, '#8a92a0', 0, 4, 16, 1); R(c, '#8a92a0', 0, 11, 16, 1); for (let x = 0; x < 16; x += 2) { P(c, '#5a3a20', x, 6); P(c, '#5a3a20', x, 9); } }, // acero y raíles
  (c) => { R(c, '#8a6420', 0, 0, 16, 16); R(c, '#c8902c', 1, 1, 14, 14); R(c, '#f2c230', 1, 1, 14, 1); for (let y = 4; y < 16; y += 4) R(c, '#8a6420', 1, y, 14, 1);
    R(c, '#3a2a10', 12, 2, 2, 8); R(c, '#5fc8f0', 11, 0, 4, 3); P(c, '#c8f4ff', 12, 1); }, // latón y farola de éter
];
let cache: HTMLCanvasElement[] | null = null;
/** Casilla de muelle (16×16) de la era 1-5. */
export function muelleEra(era: number): HTMLCanvasElement {
  cache ??= ERA.map((f) => { const { c, ctx } = lienzo(16, 16); f(ctx); return c; });
  return cache[Math.max(0, Math.min(4, era - 1))];
}
let puesto: HTMLCanvasElement | null = null;
/** Puesto naval de una isla conquistada (32×32): embarcadero, grúa de carena y bandera del reino. */
export function puestoNaval(): HTMLCanvasElement {
  if (puesto) return puesto;
  const { c, ctx } = lienzo(32, 32);
  R(ctx, '#4a3420', 2, 22, 28, 6); for (let x = 2; x < 30; x += 4) { R(ctx, '#9a7448', x, 22, 3, 5); R(ctx, '#b88a58', x, 22, 3, 1); } // embarcadero
  for (const x of [3, 12, 21, 28]) R(ctx, '#2a1e14', x, 27, 2, 5); // pilotes
  R(ctx, '#5a3a20', 4, 10, 2, 12); R(ctx, '#5a3a20', 4, 10, 14, 2); R(ctx, '#7a5230', 4, 10, 14, 1); R(ctx, '#c8b080', 16, 12, 1, 6); R(ctx, '#6a707c', 14, 18, 5, 3); // grúa de carena
  R(ctx, '#7a7468', 21, 12, 8, 10); R(ctx, '#a8a296', 21, 12, 8, 1); R(ctx, '#2a2018', 24, 16, 2, 6); R(ctx, '#ffd890', 22, 14, 2, 2); // caseta
  R(ctx, '#3a2a18', 27, 0, 1, 12); R(ctx, '#2c5aa0', 28, 1, 4, 3); R(ctx, '#f2c230', 28, 2, 4, 1); // bandera
  puesto = c;
  return c;
}
