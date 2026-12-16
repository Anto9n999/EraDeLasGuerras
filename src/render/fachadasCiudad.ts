// v0.99.95 — EDIFICIOS DE CIUDAD pedidos por el usuario: hospicio, vertedero, dique y cementerio. Cada uno cambia con la era
// (materiales y piezas propias) igual que su efecto (mejorasEra.ts). 32×40 px; el suelo está en y≈37.
import { type Ctx, type Mat, O, R, suelo, pared, zocalo, tejado, ventana, puerta, chimenea, tubo, farol, cartel, valla, luzEter } from './kit';
import type { Fachada } from './fachadas';

const px = (ctx: Ctx, c: string, x: number, y: number) => R(ctx, c, x, y, 1, 1);
const circ = (ctx: Ctx, c: string, x: number, y: number, r: number) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
/** Vecinito con ropa de color (de 3×5 px). */
const gente = (ctx: Ctx, x: number, y: number, c: string) => { R(ctx, O, x - 1, y - 1, 4, 7); R(ctx, '#e8c8a0', x, y, 2, 2); R(ctx, c, x, y + 2, 2, 3); };

export const FACHADAS_CIUDAD = {
  // hospicio: casa de caridad (era 1) → hospicio de piedra → comedor social de vapor → asilo de ladrillo → casa de acogida del éter
  hospicio(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    const b = k.era >= 2 ? chimenea(ctx, k, 22, 6, 7) : undefined;
    pared(ctx, k, 3, 15, 26, 22);
    if (k.era > 1) zocalo(ctx, k, 3, 35, 26, 2);
    tejado(ctx, k, 1, 8, 30, 8);
    for (const x of [6, 22]) ventana(ctx, k, x, 20, 4, 4);
    puerta(ctx, k, 14, 27, 5, 10);
    if (k.era >= 3) { R(ctx, O, 2, 14, 28, 1); }
    // cola de gente con cuenco: pan para los pobres
    gente(ctx, 2, 31, '#8a6a4a'); gente(ctx, 7, 31, '#6a7a8a'); gente(ctx, 24, 31, '#9a5a4a'); gente(ctx, 28, 31, '#7a8a5a');
    R(ctx, O, 11, 34, 3, 3); R(ctx, '#d8a868', 12, 35, 1, 1); // cesto de pan
    cartel(ctx, k, 11, k.era === 1 ? 4 : 2, 'cruz', k.era === 1);
    if (k.era === 3) { R(ctx, O, 25, 17, 4, 3); R(ctx, '#ffd870', 26, 18, 2, 1); }
    if (k.era === 4) for (const x of [9, 25]) { R(ctx, O, x, 10, 1, 3); px(ctx, '#ffd870', x, 10); }
    if (k.era === 5) { luzEter(ctx, 16, 24); luzEter(ctx, 5, 17); }
    return b;
  },
  // vertedero: foso con basura y cuervos (1) → vertedero vallado (2) → incinerador de vapor (3) → compactadora (4) → reciclador del éter (5)
  vertedero(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    const monton = (x: number, y: number, w: number, c: string) => { for (let i = 0; i < w; i += 2) { const h = 3 + ((i * 7 + x) % 5); R(ctx, O, x + i - 1, y - h - 1, 4, h + 2); R(ctx, c, x + i, y - h, 2, h); } };
    if (k.era === 1) { R(ctx, O, 1, 28, 30, 9); R(ctx, '#4a3a2a', 2, 29, 28, 7); monton(4, 30, 22, '#8a7a5a'); for (const x of [6, 16, 24]) { R(ctx, '#1a1a1a', x, 20 + (x % 5), 3, 1); px(ctx, '#1a1a1a', x - 1, 19 + (x % 5)); } valla(ctx, k, 0, 35, 32); }
    else if (k.era === 2) { monton(3, 36, 18, '#9a8a6a'); valla(ctx, k, 0, 28, 32); pared(ctx, k, 21, 20, 9, 16); tejado(ctx, k, 20, 15, 11, 6); puerta(ctx, k, 23, 28, 4, 8); }
    else if (k.era === 3) { pared(ctx, k, 4, 18, 14, 19); zocalo(ctx, k, 4, 35, 14, 2); tubo(ctx, k, 20, 4, 33, 6); R(ctx, O, 19, 3, 8, 3); R(ctx, '#6a4a3a', 20, 4, 6, 1); for (const x of [7, 12]) R(ctx, '#ff8a2a', x, 28, 3, 3); monton(20, 37, 10, '#8a7a6a'); }
    else if (k.era === 4) { pared(ctx, k, 3, 16, 20, 21); for (let y = 18; y < 34; y += 4) R(ctx, k.metal[1], 4, y, 18, 1); R(ctx, O, 24, 12, 7, 25); R(ctx, k.metal[0], 25, 13, 5, 23); R(ctx, O, 25, 20, 5, 4); R(ctx, '#ffd870', 26, 21, 3, 2); monton(0, 37, 6, '#8a8a8a'); tubo(ctx, k, 8, 2, 14, 5); }
    else { circ(ctx, O, 16, 26, 13); circ(ctx, '#3a5a6a', 16, 26, 12); circ(ctx, '#6ad8c0', 16, 26, 7); circ(ctx, '#bff4ff', 16, 26, 3); R(ctx, O, 3, 36, 26, 2); luzEter(ctx, 16, 14); luzEter(ctx, 5, 30); luzEter(ctx, 27, 30); }
    cartel(ctx, k, 21, k.era === 1 ? 6 : 3, 'caldero', false);
    return k.era === 3 ? ([23, 4] as [number, number]) : k.era === 4 ? ([10, 2] as [number, number]) : undefined;
  },
  // dique: estacas y tierra (1) → muro de piedra con compuerta (2) → compuerta de hierro (3) → esclusa de hormigón (4) → barrera de éter (5)
  dique(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    R(ctx, O, 0, 28, 32, 9); R(ctx, '#2e6a9a', 1, 29, 30, 7); for (let x = 2; x < 30; x += 5) R(ctx, '#6ab0e0', x, 31, 3, 1); // agua
    if (k.era === 1) { R(ctx, O, 0, 19, 32, 9); R(ctx, '#7a5a3a', 1, 20, 30, 7); for (let x = 1; x < 31; x += 3) { R(ctx, O, x, 14, 2, 14); R(ctx, k.madera[1], x, 15, 1, 12); } R(ctx, '#5a4a2a', 1, 20, 30, 2); }
    else {
      const z = k.era >= 4 ? k.metal : k.zocalo;
      R(ctx, O, 0, 16, 32, 13); R(ctx, z[0], 1, 17, 30, 11); for (let y = 19; y < 28; y += 3) for (let x = 1 + (y % 2) * 2; x < 31; x += 5) { R(ctx, z[1], x, y, 3, 1); R(ctx, z[2], x, y + 1, 3, 1); }
      R(ctx, O, 12, 14, 9, 15); R(ctx, k.era >= 3 ? k.metal[0] : k.madera[1], 13, 15, 7, 13); // compuerta
      for (let y = 17; y < 27; y += 3) R(ctx, k.era >= 3 ? k.metal[2] : k.madera[2], 13, y, 7, 1);
      R(ctx, O, 15, 8, 3, 7); R(ctx, k.metal[1], 16, 9, 1, 5); if (k.era >= 3) { circ(ctx, O, 16.5, 8, 3.5); circ(ctx, k.metal[0], 16.5, 8, 2.5); px(ctx, k.metal[1], 15, 7); } // manivela / rueda
    }
    if (k.era === 5) { for (const x of [4, 9, 24, 28]) luzEter(ctx, x, 14); R(ctx, '#6ad8c0', 1, 28, 30, 1); }
    if (k.era >= 3) farol(ctx, k, 28, 14);
    cartel(ctx, k, 2, 3, 'gota', false);
    return;
  },
  // cementerio: túmulos y cruces de madera (1) → camposanto con capilla (2) → verja de hierro y panteón (3) → mausoleo de piedra (4) → jardín de las almas (5)
  cementerio(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    valla(ctx, k, 0, 33, 32);
    const lapida = (x: number, y: number, tipo: number) => {
      if (k.era === 1 || tipo === 0) { R(ctx, O, x - 1, y - 1, 5, 7); R(ctx, '#7a4e2a', x + 1, y, 1, 5); R(ctx, '#7a4e2a', x, y + 1, 3, 1); R(ctx, '#7a5a3a', x - 1, y + 5, 5, 2); }
      else { R(ctx, O, x - 1, y - 1, 5, 7); R(ctx, '#b8b0a4', x, y, 3, 5); R(ctx, '#e0d8cc', x, y, 1, 5); px(ctx, '#7a7268', x + 1, y + 1); px(ctx, '#7a7268', x + 1, y + 2); }
    };
    for (const [x, y, t] of [[3, 30, 0], [9, 32, 1], [14, 29, 1], [20, 32, 0], [26, 30, 1], [6, 26, 1], [24, 25, 0]] as const) lapida(x, y, t);
    if (k.era >= 2) { pared(ctx, k, 10, 14, 12, 14); zocalo(ctx, k, 10, 26, 12, 2); tejado(ctx, k, 8, 8, 16, 7); puerta(ctx, k, 14, 20, 4, 8); R(ctx, O, 15, 2, 1, 7); R(ctx, k.adorno[1], 15, 3, 1, 5); R(ctx, k.adorno[1], 13, 5, 5, 1); }
    if (k.era === 3) for (const x of [2, 28]) { R(ctx, O, x, 18, 2, 15); for (let y = 19; y < 33; y += 3) px(ctx, k.metal[1], x, y); }
    if (k.era >= 4) { R(ctx, O, 9, 12, 14, 2); R(ctx, k.zocalo[1], 10, 12, 12, 1); for (const x of [11, 19]) { R(ctx, O, x, 14, 2, 14); R(ctx, '#ece4d4', x, 14, 1, 14); } }
    if (k.era === 5) { for (const [x, y] of [[4, 22], [27, 20], [16, 12], [8, 18]]) luzEter(ctx, x, y); }
    if (k.era === 1) { circ(ctx, O, 16, 20, 7); circ(ctx, '#5a4a3a', 16, 20, 6); R(ctx, O, 12, 25, 9, 3); }
    cartel(ctx, k, 22, k.era >= 2 ? 1 : 8, 'cruz', false);
    return;
  },
} satisfies Record<string, Fachada>;
