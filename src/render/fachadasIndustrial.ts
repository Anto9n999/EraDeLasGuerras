// v0.99.292 — Edificios nuevos de la ERA INDUSTRIAL (con los materiales de la era: k). Formas propias: cuartel largo de
// ladrillo con torre del reloj, nave de dientes de sierra con chimenea altísima, pasaje con bóveda de hierro y cristal.
import { type Ctx, type Mat, O, R, LAT, LAT_L, suelo, pared, zocalo, tejado, ventana, puerta, banderin, chimenea } from './kit';

const LADRILLO: [string, string, string] = ['#a84a32', '#c8644a', '#7a3424'];
const circ = (ctx: Ctx, c: string, x: number, y: number, r: number) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
const humo = (ctx: Ctx, x: number, y: number) => { R(ctx, 'rgba(200,200,200,0.7)', x - 1, y - 3, 3, 2); R(ctx, 'rgba(200,200,200,0.5)', x + 1, y - 6, 3, 2); };

export const FACHADAS_INDUSTRIAL = {
  // FUERTE DE LADRILLO: dos alas largas de ladrillo, torre del reloj en medio con banderín y un patio de armas delante
  fuerte_ladrillo(ctx: Ctx, k: Mat) {
    const lado = k.lado ?? 0;
    suelo(ctx, 0, 37, 32);
    pared(ctx, k, 0, 22, 32, 12, LADRILLO); zocalo(ctx, k, 0, 32, 32, 2); tejado(ctx, k, -1, 17, 34, 6);
    for (let y = 24; y < 32; y += 2) R(ctx, LADRILLO[2], 0, y, 32, 1); // juntas del ladrillo
    // torre del reloj
    pared(ctx, k, 12, 6, 8, 18, LADRILLO); R(ctx, O, 11, 5, 10, 2); R(ctx, k.zocalo[1], 12, 5, 8, 1);
    for (let y = 0; y < 5; y++) R(ctx, O, 16 - y, y, y * 2 + 1, 1), R(ctx, k.tejado[1], 17 - y, y, Math.max(1, y * 2 - 1), 1);
    circ(ctx, O, 16, 11, 3.5); circ(ctx, '#f4ecd8', 16, 11, 2.6); R(ctx, O, 16, 9, 1, 3); R(ctx, O, 16, 11, 2, 1); // reloj
    banderin(ctx, k, 16, -3, 5, '#b8322e');
    if (lado === 0) {
      puerta(ctx, k, 13, 26, 6, 8); for (const x of [3, 8, 22, 27]) ventana(ctx, k, x, 25, 3, 4);
      R(ctx, O, 0, 34, 32, 3); R(ctx, '#b8a888', 1, 35, 30, 1); // patio de armas
      for (const x of [4, 26]) { R(ctx, O, x, 30, 2, 5); R(ctx, '#2a5a8a', x, 31, 2, 2); } // centinelas
    } else if (lado === 2) { for (const x of [3, 9, 20, 26]) ventana(ctx, k, x, 25, 3, 4); }
    else { ventana(ctx, k, 4, 25, 3, 4); ventana(ctx, k, 25, 25, 3, 4); puerta(ctx, k, 13, 27, 5, 7); }
  },
  // HILANDERÍA: nave muy larga con techo de dientes de sierra, filas de ventanas y una chimenea altísima humeando
  hilanderia(ctx: Ctx, k: Mat) {
    const lado = k.lado ?? 0;
    suelo(ctx, 0, 37, 32);
    pared(ctx, k, 0, 20, 32, 17, LADRILLO); zocalo(ctx, k, 0, 35, 32, 2);
    for (const x0 of [0, 8, 16, 24]) for (let i = 0; i < 8; i++) { const h = Math.round(i * 0.75); R(ctx, O, x0 + i, 18 - h, 1, h + 2); R(ctx, i > 5 ? '#bfd8e8' : k.tejado[1], x0 + i, 19 - h, 1, h + 1); }
    for (let x = 2; x < 30; x += 4) { ventana(ctx, k, x, 23, 2, 4); ventana(ctx, k, x, 30, 2, 3); }
    const [cx, cy] = chimenea(ctx, k, lado === 1 ? 3 : 26, 0, 20, 4); humo(ctx, cx, cy);
    if (lado === 0) { puerta(ctx, k, 13, 29, 6, 8); R(ctx, O, 1, 33, 6, 4); R(ctx, '#e8e0c8', 2, 34, 4, 2); R(ctx, '#d8432e', 3, 34, 1, 2); } // fardos de tela
  },
  // GALERÍA COMERCIAL: pasaje con bóveda de cañón de hierro y cristal, entrada con arco y escaparates a los lados
  galeria_comercial(ctx: Ctx, k: Mat) {
    const lado = k.lado ?? 0;
    suelo(ctx, 0, 37, 32);
    pared(ctx, k, 1, 20, 30, 17); zocalo(ctx, k, 1, 35, 30, 2);
    // bóveda de cristal con costillas de hierro
    for (let y = 0; y < 9; y++) { const f = (8.5 - y) / 9, hw = Math.round(13 * Math.sqrt(Math.max(0, 1 - f * f))); R(ctx, O, 16 - hw - 1, 11 + y, hw * 2 + 2, 1); R(ctx, y < 3 ? '#e6f4fa' : '#a8d0e0', 16 - hw, 11 + y, hw * 2, 1); }
    for (let x = 6; x < 28; x += 4) R(ctx, '#3a3a42', x, 12, 1, 8);
    R(ctx, O, 1, 19, 30, 2); R(ctx, LAT, 2, 19, 28, 1);
    if (lado === 0) {
      R(ctx, O, 11, 23, 10, 14); R(ctx, '#3a2a1e', 12, 25, 8, 12);
      R(ctx, LAT_L, 12, 24, 8, 1); circ(ctx, '#f2c230', 16, 22, 1.5); // arco con farol
      for (const x of [3, 22]) { R(ctx, O, x, 25, 7, 7); R(ctx, '#ffe8a0', x + 1, 26, 5, 5); R(ctx, '#d8432e', x + 1, 26, 5, 1); R(ctx, '#3a8ad8', x + 2, 29, 1, 2); R(ctx, '#e8c050', x + 4, 29, 1, 2); } // escaparates
    } else if (lado === 2) { ventana(ctx, k, 6, 25, 4, 4); ventana(ctx, k, 22, 25, 4, 4); }
    else { for (const x of [3, 10, 17, 24]) { R(ctx, O, x, 25, 5, 7); R(ctx, '#ffe8a0', x + 1, 26, 3, 5); } }
  },
};
