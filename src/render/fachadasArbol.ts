// v0.99.298 — Plataforma de secuoya: icono/vista de menú (en el mapa se dibuja a mano en main.ts: cubierta de 4×4 casillas
// levantada sobre el tronco, para que quepan las casas encima). Cuatro vistas: la escalera de cuerda cambia de lado.
import { type Ctx, type Mat, O, R, suelo } from './kit';

export const FACHADAS_ARBOL = {
  plataforma_secuoya(ctx: Ctx, k: Mat) {
    const lado = k.lado ?? 0;
    suelo(ctx, 3, 36, 26);
    // tronco rojizo de la secuoya con rayas de corteza y raíces
    R(ctx, O, 11, 9, 11, 28, ); R(ctx, '#8a4a2a', 12, 9, 9, 27); R(ctx, '#a8603a', 13, 9, 2, 27); R(ctx, '#5e2e18', 19, 9, 2, 27);
    for (const y of [13, 19, 25, 31]) { R(ctx, '#6e3820', 14, y, 1, 3); R(ctx, '#6e3820', 17, y + 2, 1, 3); }
    R(ctx, '#8a4a2a', 9, 33, 15, 3); R(ctx, O, 8, 35, 17, 1);
    // postes de apoyo
    for (const x of [4, 27]) { R(ctx, O, x - 1, 19, 4, 17); R(ctx, '#a07040', x, 19, 2, 16); }
    // cubierta de tablones y su canto
    R(ctx, O, 0, 13, 32, 8); R(ctx, '#d0a060', 1, 14, 30, 4); R(ctx, '#e8c080', 1, 14, 30, 1);
    for (let x = 4; x < 30; x += 5) R(ctx, '#a87c44', x, 14, 1, 4);
    R(ctx, '#8a5e30', 1, 18, 30, 2); R(ctx, '#6a4620', 1, 20, 30, 1);
    // barandilla
    for (const x of [1, 10, 21, 30]) R(ctx, O, x, 8, 2, 6), R(ctx, '#c89858', x, 8, 1, 5);
    R(ctx, O, 1, 8, 31, 2); R(ctx, '#c89858', 2, 8, 29, 1);
    // escalera de cuerda según la vista
    const esc = (x: number) => { for (let y = 21; y < 36; y += 3) { R(ctx, O, x, y, 6, 2); R(ctx, '#d8c090', x + 1, y, 4, 1); } R(ctx, '#8a6a3a', x, 21, 1, 14); R(ctx, '#8a6a3a', x + 5, 21, 1, 14); };
    if (lado === 0) esc(13); else if (lado === 1) esc(25); else if (lado === 3) esc(1);
  },
};
