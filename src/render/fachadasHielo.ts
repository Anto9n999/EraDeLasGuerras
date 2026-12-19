// v0.99.290 — Edificios nuevos de la ERA POLAR, siempre con los materiales polares (piedra azul, latón y hielo).
// Cada uno con forma propia: fortín redondo con cúpula y torres, bóveda larga de cristal, pozas abiertas bajo una cúpula.
// 4 vistas con k.lado: 0 frente · 1/3 lados · 2 trasera.
import { type Ctx, type Mat, O, R, MAT_POLAR, LAT, LAT_L, suelo, pared, zocalo, ventana, puerta, banderin, chimenea, cartel, luzEter, latonPolar } from './kit';

const HIELO = '#bfe6f4', HIELO_L = '#eef9ff', HIELO_O = '#7ab0cc';
/** Media cúpula de (cx, base) con radio horizontal rx y alto h. */
function cupula(ctx: Ctx, cx: number, base: number, rx: number, h: number, c: string, cl: string) {
  for (let y = 0; y < h; y++) { const f = (h - 0.5 - y) / h, hw = Math.round(rx * Math.sqrt(Math.max(0, 1 - f * f))); R(ctx, O, cx - hw - 1, base - h + y, hw * 2 + 2, 1); R(ctx, y < h / 3 ? cl : c, cx - hw, base - h + y, hw * 2, 1); }
}

export const FACHADAS_HIELO = {
  // BASTIÓN DE LAS NIEVES: muro redondo de bloques de hielo prensado, cúpula de piedra azul y dos torres de vigía con almenas
  bastion_nieve(ctx: Ctx, k0: Mat) {
    const k: Mat = { ...MAT_POLAR, lado: k0.lado }, lado = k.lado ?? 0;
    suelo(ctx, 0, 37, 32);
    cupula(ctx, 16, 22, 10, 9, k.tejado[0], k.tejado[1]);
    R(ctx, O, 15, 9, 2, 5); banderin(ctx, k, 16, 4, 6, '#5a8ab0');
    // muro bajo de bloques de hielo
    R(ctx, O, 3, 22, 26, 15); R(ctx, HIELO, 4, 23, 24, 13);
    for (let y = 23; y < 36; y += 3) for (let x = 4 + ((y / 3) % 2 ? 2 : 0); x < 28; x += 5) R(ctx, HIELO_O, x, y, 1, 3);
    for (let y = 25; y < 36; y += 3) R(ctx, HIELO_O, 4, y, 24, 1);
    R(ctx, HIELO_L, 4, 23, 24, 1);
    // torres de vigía a los lados (de lado se ve solo una)
    const torre = (x: number) => { pared(ctx, k, x, 14, 6, 23, k.zocalo); for (let i = 0; i < 3; i++) { R(ctx, O, x - 1 + i * 3, 11, 2, 4); R(ctx, k.zocalo[1], x + i * 3, 12, 1, 2); } R(ctx, O, x - 1, 14, 8, 1); ventana(ctx, k, x + 2, 18, 2, 3); };
    if (lado === 0 || lado === 2) { torre(0); torre(26); } else torre(lado === 1 ? 24 : 2);
    if (lado === 0) { R(ctx, O, 12, 27, 8, 10); R(ctx, '#2a3a4a', 13, 28, 6, 9); R(ctx, LAT, 13, 28, 6, 1); R(ctx, LAT, 15, 28, 2, 9); cartel(ctx, k, 21, 25, 'espada'); }
    else if (lado === 2) { ventana(ctx, k, 14, 28, 4, 3); }
    else { R(ctx, O, 11, 30, 10, 3); R(ctx, '#5a6a7a', 12, 31, 8, 1); } // abrevadero de los osos y mamuts
    const { gargola } = latonPolar(ctx); gargola(5, 20, -1); gargola(24, 20, 1);
    luzEter(ctx, 16, 16);
  },
  // INVERNADERO TERMAL: bóveda larga de cristal con costillas de latón sobre un zócalo de piedra, tuberías humeantes y un géiser
  invernadero_termal(ctx: Ctx, k0: Mat) {
    const k: Mat = { ...MAT_POLAR, lado: k0.lado }, lado = k.lado ?? 0;
    suelo(ctx, 0, 37, 32);
    zocalo(ctx, k, 0, 31, 32, 6);
    const ancho = lado === 1 || lado === 3 ? 9 : 15;
    cupula(ctx, 16, 31, ancho, 14, '#9ad8c8', '#d8f4ec');
    for (let x = 16 - ancho + 3; x < 16 + ancho; x += 4) R(ctx, LAT, x, 20, 1, 11); // costillas
    R(ctx, LAT_L, 16 - ancho + 2, 24, ancho * 2 - 4, 1);
    for (const [x, y] of [[8, 27], [14, 26], [19, 27], [24, 26]] as [number, number][]) { if (Math.abs(x - 16) < ancho - 2) { R(ctx, '#3a8a3a', x, y, 3, 3); R(ctx, '#6ac84a', x + 1, y - 1, 1, 2); R(ctx, '#e8483a', x + 2, y, 1, 1); } } // plantas dentro
    if (lado === 0) { puerta(ctx, k, 14, 31, 4, 6); R(ctx, O, 26, 33, 6, 2); R(ctx, LAT, 26, 33, 6, 1); }
    else if (lado === 2) { const [cx, cy] = chimenea(ctx, k, 4, 22, 9); R(ctx, 'rgba(240,248,255,0.8)', cx - 1, cy - 4, 3, 3); }
    else { R(ctx, O, 2, 29, 4, 8); R(ctx, HIELO, 3, 30, 2, 6); R(ctx, 'rgba(240,248,255,0.85)', 2, 24, 4, 5); } // el géiser que lo calienta
    R(ctx, 'rgba(240,248,255,0.7)', 6, 14, 2, 2); R(ctx, 'rgba(240,248,255,0.5)', 25, 12, 3, 2); // vapor
  },
  // BAÑOS TERMALES: pozas humeantes al aire libre con barandas de latón y una cúpula de cristal detrás sobre pilares
  banos_termales(ctx: Ctx, k0: Mat) {
    const k: Mat = { ...MAT_POLAR, lado: k0.lado }, lado = k.lado ?? 0;
    suelo(ctx, 0, 37, 32);
    // pabellón de pilares con cúpula de cristal
    for (const x of [5, 13, 19, 25]) { R(ctx, O, x, 15, 3, 15); R(ctx, k.zocalo[1], x + 1, 15, 1, 15); }
    R(ctx, O, 4, 13, 25, 3); R(ctx, k.zocalo[1], 5, 14, 23, 1);
    cupula(ctx, 16, 13, 10, 9, '#9ad8e8', '#e6f8ff'); for (let x = 9; x < 24; x += 4) R(ctx, LAT, x, 6, 1, 7);
    R(ctx, O, 15, 1, 2, 4); R(ctx, LAT_L, 15, 1, 2, 1);
    // pozas
    const poza = (x: number, y: number, w: number) => { R(ctx, O, x, y, w, 5); R(ctx, k.zocalo[0], x + 1, y + 1, w - 2, 3); R(ctx, '#4ab0c8', x + 2, y + 1, w - 4, 2); R(ctx, '#9ae4f4', x + 3, y + 1, 2, 1); R(ctx, 'rgba(240,248,255,0.75)', x + 2, y - 3, 2, 2); R(ctx, 'rgba(240,248,255,0.55)', x + w - 5, y - 5, 2, 2); };
    if (lado === 0) { poza(1, 30, 14); poza(17, 31, 14); R(ctx, '#e8c8a0', 6, 30, 2, 2); R(ctx, '#e8c8a0', 22, 31, 2, 2); } // dos vecinos a remojo
    else if (lado === 2) { pared(ctx, k, 4, 22, 24, 15, k.zocalo); ventana(ctx, k, 9, 26, 4, 4); ventana(ctx, k, 19, 26, 4, 4); }
    else { poza(4, 31, 24); }
    R(ctx, LAT, 0, 29, 32, 1);
  },
};
