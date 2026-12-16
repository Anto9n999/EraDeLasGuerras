// v0.99.97 — LOS 50 EDIFICIOS DE LA FE: 9 siluetas (capilla, templo, torre, cúpula, megalito, jardín, altar, fortaleza, cueva) × 5 eras
// (materiales del kit) × el color y el pictograma propios de cada edificio (fe50.ts). 32×40 px; el suelo está en y≈37.
import { type Ctx, type Mat, O, R, suelo, pared, zocalo, tejado, ventana, puerta, cartel, luzEter } from './kit';
import { FE_IDS, FE, type DefFe, type Forma, type IdFe } from '../juego/fe50';
import type { Fachada } from './fachadas';

const px = (ctx: Ctx, c: string, x: number, y: number) => R(ctx, c, x, y, 1, 1);
const circ = (ctx: Ctx, c: string, x: number, y: number, r: number) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
const bandera = (ctx: Ctx, c: string, x: number, y: number) => { R(ctx, O, x, y, 1, 8); R(ctx, O, x + 1, y, 5, 4); R(ctx, c, x + 1, y + 1, 4, 2); };
const cartelFe = (ctx: Ctx, k: Mat, d: DefFe, x: number, y: number) => { try { cartel(ctx, k, x, y, d.picto as never, false); } catch { cartel(ctx, k, x, y, 'cruz', false); } };

const FORMAS: Record<Forma, (ctx: Ctx, k: Mat, d: DefFe) => void> = {
  capilla(ctx, k, d) {
    pared(ctx, k, 8, 18, 16, 19); if (k.era > 1) zocalo(ctx, k, 8, 35, 16, 2);
    tejado(ctx, k, 6, 11, 20, 8); puerta(ctx, k, 14, 28, 4, 9); ventana(ctx, k, 10, 23, 3, 4); ventana(ctx, k, 19, 23, 3, 4);
    R(ctx, O, 15, 3, 2, 9); R(ctx, d.color, 15, 4, 2, 7); R(ctx, O, 13, 6, 6, 2); R(ctx, d.color, 13, 6, 6, 1);
    bandera(ctx, d.color, 3, 24);
  },
  templo(ctx, k, d) {
    pared(ctx, k, 3, 19, 26, 18); zocalo(ctx, k, 3, 35, 26, 2);
    R(ctx, O, 2, 17, 28, 3); R(ctx, k.zocalo[1], 3, 18, 26, 1); ctx.fillStyle = O; ctx.beginPath(); ctx.moveTo(2, 12); ctx.lineTo(16, 3); ctx.lineTo(30, 12); ctx.fill();
    ctx.fillStyle = k.era >= 4 ? k.zocalo[0] : k.tejado[0]; ctx.beginPath(); ctx.moveTo(5, 12); ctx.lineTo(16, 5); ctx.lineTo(27, 12); ctx.fill();
    circ(ctx, d.color, 16, 10, 2);
    for (const x of [6, 12, 18, 24]) { R(ctx, O, x - 1, 20, 4, 16); R(ctx, '#ece4d4', x, 20, 2, 16); R(ctx, '#bcb2a0', x + 1, 20, 1, 16); }
    puerta(ctx, k, 14, 28, 4, 9);
  },
  torre(ctx, k, d) {
    pared(ctx, k, 10, 10, 12, 27); if (k.era > 1) zocalo(ctx, k, 10, 35, 12, 2);
    tejado(ctx, k, 8, 3, 16, 8); ventana(ctx, k, 14, 14, 4, 5); ventana(ctx, k, 14, 23, 4, 5); puerta(ctx, k, 13, 30, 6, 7);
    circ(ctx, O, 16, 6, 3); circ(ctx, d.color, 16, 6, 2); R(ctx, O, 15, 0, 2, 3); R(ctx, d.color, 15, 0, 2, 2);
    R(ctx, O, 5, 30, 3, 7); R(ctx, k.madera[1], 5, 31, 2, 6);
  },
  cupula(ctx, k, d) {
    pared(ctx, k, 4, 20, 24, 17); zocalo(ctx, k, 4, 35, 24, 2);
    ctx.fillStyle = O; ctx.beginPath(); ctx.arc(16, 20, 13, Math.PI, 0); ctx.fill();
    ctx.fillStyle = k.era >= 4 ? k.metal[0] : k.era === 5 ? k.tejado[0] : d.color; ctx.beginPath(); ctx.arc(16, 20, 12, Math.PI, 0); ctx.fill();
    ctx.fillStyle = k.era >= 4 ? k.metal[1] : k.tejado[1]; ctx.beginPath(); ctx.arc(13, 15, 4, 0, Math.PI * 2); ctx.fill();
    R(ctx, O, 15, 2, 2, 6); R(ctx, d.color, 15, 3, 2, 4); R(ctx, O, 13, 4, 6, 2);
    for (const x of [7, 21]) ventana(ctx, k, x, 24, 4, 5); puerta(ctx, k, 14, 28, 4, 9);
  },
  megalito(ctx, k, d) {
    const piedra = k.era >= 4 ? k.metal : ['#9a9a8a', '#bcbcac', '#6a6a5e'];
    const roca = (x: number, y: number, w: number, h: number) => { R(ctx, O, x - 1, y - 1, w + 2, h + 2); R(ctx, piedra[0], x, y, w, h); R(ctx, piedra[1], x, y, 1, h); R(ctx, piedra[2], x + w - 1, y, 1, h); };
    roca(2, 20, 5, 16); roca(10, 16, 5, 20); roca(18, 17, 5, 19); roca(26, 21, 4, 15);
    roca(1, 17, 8, 4); roca(17, 13, 8, 4);
    for (const x of [4, 12, 20]) px(ctx, d.color, x, 26);
    circ(ctx, O, 16, 33, 5); circ(ctx, d.color, 16, 33, 4); px(ctx, '#ffffff', 15, 32);
    if (k.era === 5) { luzEter(ctx, 5, 12); luzEter(ctx, 22, 8); }
  },
  jardin(ctx, k, d) {
    R(ctx, O, 1, 27, 30, 10); R(ctx, '#4a8a3a', 2, 28, 28, 8); for (let x = 3; x < 29; x += 3) px(ctx, '#6ab04a', x, 30 + (x % 3));
    for (const [x, y] of [[6, 31], [11, 33], [22, 31], [26, 33], [16, 29]]) { px(ctx, d.color, x, y); px(ctx, d.color, x + 1, y); px(ctx, '#2a5a1a', x, y + 1); }
    R(ctx, O, 11, 17, 10, 12); R(ctx, k.zocalo[0], 12, 18, 8, 10); R(ctx, '#5ab0e0', 13, 19, 6, 3); R(ctx, '#bfe8ff', 14, 19, 2, 1); // pila central
    circ(ctx, O, 16, 14, 4); circ(ctx, d.color, 16, 14, 3);
    for (const x of [3, 27]) { R(ctx, O, x, 18, 2, 12); R(ctx, '#2a6a2a', x - 1, 14, 4, 6); R(ctx, '#4a9a3a', x, 15, 2, 4); }
  },
  altar(ctx, k, d) {
    R(ctx, O, 6, 29, 20, 8); R(ctx, k.zocalo[0], 7, 30, 18, 6); R(ctx, k.zocalo[1], 7, 30, 18, 1);
    R(ctx, O, 9, 23, 14, 7); R(ctx, k.zocalo[0], 10, 24, 12, 5); R(ctx, d.color, 10, 24, 12, 1);
    R(ctx, O, 12, 18, 8, 6); R(ctx, k.zocalo[1], 13, 19, 6, 4);
    circ(ctx, '#ff8a2a', 16, 15, 3); circ(ctx, '#ffd870', 16, 15, 1.5);
    for (const x of [2, 28]) { R(ctx, O, x, 12, 2, 25); R(ctx, k.madera[1], x, 13, 1, 23); R(ctx, O, x - 2, 8, 6, 5); R(ctx, d.color, x - 1, 9, 4, 3); }
    if (k.era >= 4) R(ctx, k.metal[1], 8, 36, 16, 1);
  },
  fortaleza(ctx, k, d) {
    pared(ctx, k, 2, 17, 28, 20, k.zocalo); for (const x of [2, 8, 14, 20, 26]) R(ctx, k.zocalo[1], x, 13, 4, 5);
    pared(ctx, k, 11, 9, 10, 10, k.zocalo); for (const x of [11, 15, 19]) R(ctx, k.zocalo[1], x, 6, 3, 4);
    puerta(ctx, k, 13, 28, 6, 9); ventana(ctx, k, 5, 22, 3, 4); ventana(ctx, k, 24, 22, 3, 4);
    bandera(ctx, d.color, 15, 0); R(ctx, d.color, 12, 21, 8, 2);
  },
  cueva(ctx, k, d) {
    ctx.fillStyle = O; ctx.beginPath(); ctx.ellipse(16, 37, 15, 17, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = k.era >= 4 ? '#6a6e74' : '#7a7468'; ctx.beginPath(); ctx.ellipse(16, 37, 14, 16, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#3a342e'; ctx.beginPath(); ctx.ellipse(16, 37, 7, 10, 0, Math.PI, 0); ctx.fill();
    R(ctx, O, 7, 28, 18, 2); circ(ctx, d.color, 16, 31, 2); px(ctx, '#ffffff', 15, 30);
    for (const x of [4, 27]) { R(ctx, O, x, 28, 2, 9); px(ctx, '#ffd870', x, 27); }
    bandera(ctx, d.color, 15, 8);
  },
};

/** Cada edificio: su silueta + un sello de dominio + el cartel con su pictograma; en la era del éter brilla. */
export const FACHADAS_FE = Object.fromEntries(FE_IDS.map((id): [IdFe, Fachada] => [id, (ctx, k) => {
  const d = FE[id];
  suelo(ctx, 0, 37, 32);
  FORMAS[d.forma](ctx, k, d);
  if (k.era === 5) { luzEter(ctx, 4, 12); luzEter(ctx, 28, 12); }
  else if (k.era === 3) R(ctx, '#ffd870', 1, 35, 1, 1);
  cartelFe(ctx, k, d, 22, 1);
}])) as Record<IdFe, Fachada>;
