// v0.99.291 — Edificios nuevos de la ERA DEL ÉTER (con los materiales de la era: k). Formas propias: torre fina con un anillo
// de cristal flotando, gran esfera de cobre en un armazón, isla que flota sobre un estanque. 4 vistas con k.lado.
import { type Ctx, type Mat, O, R, LAT, LAT_L, LAT_O, suelo, pared, zocalo, tejado, ventana, puerta, banderin, luzEter, latonPolar } from './kit';

const ETER = '#7fe0ff', ETER_L = '#dff8ff';
const circ = (ctx: Ctx, c: string, x: number, y: number, r: number) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };

export const FACHADAS_ETER = {
  // COLEGIO DEL ÉTER: torre alta y fina con un anillo de cristal flotando arriba; ala de aulas baja a un lado
  colegio_eter(ctx: Ctx, k: Mat) {
    const lado = k.lado ?? 0;
    suelo(ctx, 0, 37, 32);
    const tx = lado === 3 ? 4 : lado === 1 ? 16 : 17; // la torre cambia de sitio al girar
    // ala de aulas
    const ax = tx > 10 ? 1 : 15;
    pared(ctx, k, ax, 24, 16, 13); zocalo(ctx, k, ax, 35, 16, 2); tejado(ctx, k, ax - 1, 19, 18, 6);
    if (lado !== 2) { ventana(ctx, k, ax + 2, 27, 3, 4); ventana(ctx, k, ax + 7, 27, 3, 4); } else ventana(ctx, k, ax + 5, 27, 5, 4);
    // torre
    pared(ctx, k, tx, 10, 11, 27, k.zocalo); zocalo(ctx, k, tx, 35, 11, 2); R(ctx, 'rgba(0,0,0,0.18)', tx + 8, 10, 3, 27);
    for (let y = 2; y < 10; y++) { const hw = Math.round(((y - 1) / 9) * 7); R(ctx, O, tx + 5 - hw, y, hw * 2 + 1, 1); R(ctx, k.tejado[y < 6 ? 1 : 0], tx + 6 - hw, y, Math.max(1, hw * 2 - 1), 1); }
    ventana(ctx, k, tx + 4, 14, 3, 5); ventana(ctx, k, tx + 4, 22, 3, 4);
    if (lado === 0) puerta(ctx, k, tx + 3, 30, 5, 7);
    // anillo de cristal que flota (elipse hueca) y su corazón de éter
    ctx.strokeStyle = O; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(tx + 5.5, 6, 9, 2.5, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = ETER; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(tx + 5.5, 6, 9, 2.5, 0, 0, Math.PI * 2); ctx.stroke();
    R(ctx, ETER_L, tx - 2, 6, 2, 1); luzEter(ctx, tx + 5, 1);
    banderin(ctx, k, ax + 14, 12, 7);
  },
  // DESTILERÍA DE ÉTER: gran esfera de cobre en un armazón de latón, alambiques y un tubo de vidrio con éter
  destileria_eter(ctx: Ctx, k: Mat) {
    const lado = k.lado ?? 0;
    suelo(ctx, 0, 37, 32);
    zocalo(ctx, k, 2, 31, 28, 6);
    for (const x of [6, 25]) { R(ctx, O, x - 1, 12, 3, 20); R(ctx, LAT, x, 12, 1, 20); }
    R(ctx, O, 4, 11, 24, 2); R(ctx, LAT_L, 5, 11, 22, 1);
    circ(ctx, O, 16, 21, 10); circ(ctx, '#b8642a', 16, 21, 9); circ(ctx, '#e0904a', 13, 18, 4); circ(ctx, '#f4c08a', 12, 17, 1.5);
    R(ctx, LAT_O, 6, 21, 20, 1); R(ctx, LAT_O, 15, 12, 1, 18); // remaches del armazón
    if (lado === 0) { R(ctx, O, 26, 23, 5, 9); R(ctx, ETER, 27, 25, 3, 6); R(ctx, ETER_L, 27, 25, 1, 6); puerta(ctx, k, 3, 31, 4, 6); }
    else if (lado === 2) { const { manometro, engranaje } = latonPolar(ctx); manometro(14, 30); engranaje(8, 33, 2); }
    else { R(ctx, O, 1, 25, 6, 8); circ(ctx, '#3a8ab0', 4, 30, 2.5); R(ctx, LAT, 3, 25, 2, 3); } // alambique
    R(ctx, O, 15, 3, 3, 9); R(ctx, LAT, 16, 4, 1, 8); R(ctx, 'rgba(127,224,255,0.75)', 14, 0, 5, 3); // chimenea de vapor azul
    luzEter(ctx, 16, 21);
  },
  // JARDÍN FLOTANTE: estanque abajo, cuatro pilares y una isla de tierra con árboles flotando, sujeta con cadenas de latón
  jardin_flotante(ctx: Ctx, k: Mat) {
    const lado = k.lado ?? 0;
    suelo(ctx, 0, 37, 32);
    R(ctx, O, 2, 31, 28, 5); R(ctx, '#3a7ab0', 3, 32, 26, 3); R(ctx, '#7ac0e8', 5, 32, 6, 1); R(ctx, '#7ac0e8', 19, 33, 5, 1); // estanque
    for (const x of lado === 1 || lado === 3 ? [6, 24] : [2, 28]) { R(ctx, O, x, 14, 3, 18); R(ctx, k.zocalo[1], x + 1, 14, 1, 18); R(ctx, O, x - 1, 13, 5, 2); }
    // la isla: tierra en cuña invertida con rocas colgando
    for (let y = 0; y < 8; y++) { const hw = 11 - y; R(ctx, O, 16 - hw - 1, 16 + y, hw * 2 + 2, 1); R(ctx, y < 2 ? '#5aa84a' : y < 4 ? '#7a5a3a' : '#5a4430', 16 - hw, 16 + y, hw * 2, 1); }
    R(ctx, O, 15, 24, 2, 3); R(ctx, '#5a4430', 15, 24, 1, 2);
    // árboles sobre la isla
    for (const [x, h] of [[9, 6], [15, 8], [21, 6]] as [number, number][]) { R(ctx, O, x, 16 - h, 1, h); circ(ctx, O, x + 0.5, 16 - h, 3.5); circ(ctx, '#4aa85a', x + 0.5, 16 - h, 2.6); R(ctx, '#8ae07a', x - 1, 15 - h, 1, 1); }
    // cadenas de latón a los pilares
    const ps = lado === 1 || lado === 3 ? [7, 25] : [3, 29];
    for (const px of ps) for (let i = 0; i < 6; i++) R(ctx, i % 2 ? LAT : LAT_O, Math.round(px + ((16 - px) * i) / 9), 14 + Math.round(i * 0.6), 1, 1);
    if (lado === 0) { R(ctx, 'rgba(127,224,255,0.6)', 12, 25, 1, 1); R(ctx, 'rgba(127,224,255,0.6)', 19, 27, 1, 1); } // chispas de éter que la sostienen
    luzEter(ctx, 16, 26);
  },
};
