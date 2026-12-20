// v0.99.164 — Dibujos de los MÓDULOS del cuartel (juego/modulos.ts): alas de 2×2 casillas pegadas al cuartel, con los
// materiales de la era (kit) y cada una con FORMA PROPIA (regla del usuario: que no sea todo casitas). 4 vistas con k.lado:
// 0 frente · 1/3 lados (componerLado los estrecha y voltea) · 2 trasera.
import type { IdModulo } from '../juego/modulos';
import { type Ctx, type Mat, O, R, suelo, pared, zocalo, tejado, ventana, puerta, banderin, barril, caja, luzEter, farol, chimenea, rueda, LAT, LAT_L } from './kit';

const circ = (ctx: Ctx, c: string, x: number, y: number, r: number) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
/** Diana redonda sobre un caballete. */
function diana(ctx: Ctx, x: number, y: number) {
  R(ctx, O, x - 1, y + 3, 1, 6); R(ctx, O, x + 6, y + 3, 1, 6);
  circ(ctx, O, x + 3, y + 3, 4.5); circ(ctx, '#f4ecd8', x + 3, y + 3, 3.5); circ(ctx, '#d8432e', x + 3, y + 3, 2.4); circ(ctx, '#f4ecd8', x + 3, y + 3, 1.3); R(ctx, '#d8432e', x + 3, y + 3, 1, 1);
}

export const FACHADAS_MODULO: Record<IdModulo, (ctx: Ctx, k: Mat) => void> = {
  // galería de arqueros: tejadillo sobre postes, abierta, con dianas y un armero de arcos
  arqueria(ctx, k) {
    suelo(ctx, 0, 37, 32);
    const lado = k.lado ?? 0;
    for (const x of [2, 15, 28]) { R(ctx, O, x, 20, 3, 17); R(ctx, k.madera[1], x + 1, 21, 1, 15); }
    tejado(ctx, k, 0, 13, 32, 8);
    if (lado === 0) { diana(ctx, 6, 24); diana(ctx, 19, 25); R(ctx, O, 25, 28, 3, 9); R(ctx, k.madera[0], 26, 29, 1, 7); for (let y = 29; y < 36; y += 2) R(ctx, '#7a4a22', 27, y, 1, 1); }
    else if (lado === 2) { pared(ctx, k, 2, 22, 28, 15); ventana(ctx, k, 13, 26, 5, 4); }
    else { R(ctx, O, 4, 32, 24, 2); R(ctx, k.madera[1], 5, 32, 22, 1); diana(ctx, 12, 24); }
    banderin(ctx, k, 29, 5, 8);
  },
  // cuadras de guerra: nave larga y baja con medias puertas, heno y abrevadero
  cuadras(ctx, k) {
    suelo(ctx, 0, 37, 32);
    const lado = k.lado ?? 0;
    pared(ctx, k, 1, 24, 30, 13, k.madera); zocalo(ctx, k, 1, 35, 30, 2);
    tejado(ctx, k, -1, 17, 34, 8);
    if (lado === 0) {
      for (const x of [3, 13, 23]) { R(ctx, O, x, 27, 7, 10); R(ctx, '#2a1a10', x + 1, 28, 5, 4); R(ctx, k.madera[0], x + 1, 32, 5, 4); R(ctx, k.madera[2], x + 1, 33, 5, 1); }
      R(ctx, '#3a8a3a', 5, 29, 2, 2); R(ctx, '#6aa84a', 16, 29, 2, 2); // cabezas de lagarto asomando
      R(ctx, O, 0, 33, 4, 4); R(ctx, '#e0c060', 0, 34, 3, 2); // heno
    } else if (lado === 2) { ventana(ctx, k, 6, 27, 4, 3); ventana(ctx, k, 21, 27, 4, 3); R(ctx, O, 12, 33, 8, 4); R(ctx, '#5a7aa8', 13, 34, 6, 2); } // abrevadero
    else { R(ctx, O, 11, 27, 9, 10); R(ctx, '#2a1a10', 12, 28, 7, 9); R(ctx, '#e0c060', 13, 33, 5, 4); }
  },
  // sala de armas: torre cuadrada de piedra con almenas, espadas cruzadas y un maniquí con armadura
  armas(ctx, k) {
    suelo(ctx, 0, 37, 32);
    const lado = k.lado ?? 0;
    pared(ctx, k, 6, 10, 20, 27, k.zocalo); zocalo(ctx, k, 5, 34, 22, 3);
    for (let x = 6; x < 26; x += 4) { R(ctx, O, x, 6, 3, 5); R(ctx, k.zocalo[1], x + 1, 7, 1, 3); }
    R(ctx, O, 6, 10, 20, 1);
    if (lado === 0) {
      puerta(ctx, k, 13, 29, 6, 8);
      R(ctx, O, 10, 15, 12, 10); R(ctx, k.bandera, 11, 16, 10, 8); // estandarte
      R(ctx, k.metal[1], 12, 17, 1, 6); R(ctx, k.metal[1], 19, 17, 1, 6); R(ctx, k.metal[1], 13, 18, 6, 1); R(ctx, '#c8902c', 12, 22, 8, 1); // espadas cruzadas
      R(ctx, O, 1, 25, 5, 12); R(ctx, k.metal[0], 2, 26, 3, 6); R(ctx, k.metal[1], 2, 26, 3, 1); R(ctx, O, 3, 32, 1, 5); // maniquí con armadura
    } else { ventana(ctx, k, 13, 16, 5, 6); if (lado === 2) ventana(ctx, k, 13, 27, 5, 5); else R(ctx, O, 9, 24, 14, 2); }
  },
  // logia de cazadores: pabellón de troncos con cornamenta sobre la puerta y pieles secándose
  logia(ctx, k) {
    suelo(ctx, 0, 37, 32);
    const lado = k.lado ?? 0;
    pared(ctx, k, 3, 21, 26, 16, k.madera);
    tejado(ctx, k, 1, 10, 30, 12);
    if (lado === 0) {
      puerta(ctx, k, 13, 29, 6, 8);
      R(ctx, O, 12, 22, 8, 4); R(ctx, '#e8dcc0', 13, 23, 6, 2); R(ctx, '#e8dcc0', 10, 19, 1, 4); R(ctx, '#e8dcc0', 21, 19, 1, 4); R(ctx, '#e8dcc0', 9, 19, 2, 1); R(ctx, '#e8dcc0', 21, 19, 2, 1); // cornamenta
      R(ctx, O, 23, 24, 7, 1); R(ctx, '#a8743e', 24, 25, 5, 6); R(ctx, '#d8c8a0', 25, 26, 3, 3); // piel colgada
      R(ctx, O, 3, 24, 7, 1); R(ctx, '#5a5048', 4, 25, 5, 5); // otra piel
    } else if (lado === 2) { ventana(ctx, k, 7, 25, 4, 4); ventana(ctx, k, 21, 25, 4, 4); R(ctx, O, 12, 32, 9, 5); R(ctx, '#7a5030', 13, 33, 7, 3); } // leña
    else { ventana(ctx, k, 13, 25, 5, 4); R(ctx, '#e8dcc0', 14, 14, 4, 1); R(ctx, '#e8dcc0', 13, 12, 1, 3); R(ctx, '#e8dcc0', 18, 12, 1, 3); }
  },
  // taller de zapadores: nave con GRÚA de madera/hierro, engranaje y cajas de explosivos
  ingenieros(ctx, k) {
    suelo(ctx, 0, 37, 32);
    const lado = k.lado ?? 0;
    pared(ctx, k, 2, 22, 20, 15); zocalo(ctx, k, 2, 35, 20, 2);
    tejado(ctx, k, 0, 15, 24, 8);
    R(ctx, O, 23, 4, 3, 33); R(ctx, k.metal[0], 24, 5, 1, 31); // mástil de la grúa
    R(ctx, O, 12, 4, 20, 3); R(ctx, k.metal[0], 13, 5, 18, 1); R(ctx, O, 29, 7, 1, 9); R(ctx, O, 27, 16, 5, 3); R(ctx, '#7a5030', 28, 16, 3, 2); // brazo y carga
    circ(ctx, O, 24.5, 9, 3); circ(ctx, k.metal[1], 24.5, 9, 2); R(ctx, O, 24, 9, 1, 1); // engranaje
    if (lado === 0) { puerta(ctx, k, 7, 29, 7, 8); caja(ctx, k, 26, 32, 5, 4); R(ctx, '#d8432e', 27, 33, 3, 1); barril(ctx, k, 16, 31); }
    else if (lado === 2) { ventana(ctx, k, 6, 26, 4, 4); ventana(ctx, k, 14, 26, 4, 4); }
    else { ventana(ctx, k, 9, 26, 5, 4); caja(ctx, k, 26, 32, 5, 4); }
    if (k.era >= 3) farol(ctx, k, 3, 24);
  },
  // foso de bestias: muro bajo y un gran ARCO con reja de hierro; asoman cuernos de triceratops
  foso(ctx, k) {
    suelo(ctx, 0, 37, 32);
    const lado = k.lado ?? 0;
    pared(ctx, k, 0, 22, 32, 15, k.zocalo); zocalo(ctx, k, 0, 34, 32, 3);
    R(ctx, O, 0, 21, 32, 2); for (let x = 1; x < 32; x += 5) R(ctx, k.zocalo[1], x, 19, 3, 2);
    if (lado === 0 || lado === 2) {
      circ(ctx, O, 16, 30, 9); R(ctx, O, 7, 30, 18, 7); circ(ctx, '#1a120c', 16, 30, 8); R(ctx, '#1a120c', 8, 30, 16, 7);
      if (lado === 0) { R(ctx, '#e8dcc0', 11, 27, 1, 4); R(ctx, '#e8dcc0', 20, 27, 1, 4); R(ctx, '#e8dcc0', 15, 29, 2, 2); R(ctx, '#ff6a2a', 13, 31, 1, 1); R(ctx, '#ff6a2a', 18, 31, 1, 1); } // cuernos y ojos
      for (let x = 9; x < 24; x += 3) R(ctx, k.metal[2], x, 23, 1, 14); R(ctx, k.metal[2], 8, 28, 16, 1); // reja
    } else { ventana(ctx, k, 6, 26, 4, 3, false); ventana(ctx, k, 22, 26, 4, 3, false); R(ctx, O, 13, 25, 6, 12); for (let x = 14; x < 19; x += 2) R(ctx, k.metal[2], x, 25, 1, 12); }
  },
  // polvorín: torre REDONDA y achaparrada con tejado cónico, barriles y banderín rojo de peligro
  polvorin(ctx, k) {
    suelo(ctx, 0, 37, 32);
    const lado = k.lado ?? 0;
    R(ctx, O, 6, 16, 20, 21); pared(ctx, k, 7, 17, 18, 20, k.zocalo); R(ctx, 'rgba(0,0,0,0.18)', 20, 17, 5, 20); R(ctx, 'rgba(255,255,255,0.12)', 8, 17, 3, 20);
    for (let y = 4; y < 17; y++) { const hw = Math.round(((y - 3) / 13) * 12); R(ctx, O, 16 - hw - 1, y, hw * 2 + 2, 1); R(ctx, k.tejado[y < 10 ? 1 : 0], 16 - hw, y, hw * 2, 1); }
    R(ctx, O, 15, 1, 2, 4); R(ctx, '#d8432e', 17, 1, 5, 3); // banderín de peligro
    if (lado === 0) { puerta(ctx, k, 13, 29, 6, 8); barril(ctx, k, 2, 31); barril(ctx, k, 26, 31); R(ctx, O, 25, 29, 5, 2); }
    else if (lado === 2) { ventana(ctx, k, 14, 22, 4, 4, false); barril(ctx, k, 3, 31); }
    else { ventana(ctx, k, 14, 22, 4, 4, false); barril(ctx, k, 22, 31); }
    if (k.era === 5) luzEter(ctx, 16, 19);
  },
  // nido de jinetes del cielo: torre-percha alta y fina con una gran plataforma de nido arriba
  nido(ctx, k) {
    suelo(ctx, 0, 37, 32);
    const lado = k.lado ?? 0;
    pared(ctx, k, 11, 12, 10, 25, k.zocalo); zocalo(ctx, k, 9, 34, 14, 3);
    R(ctx, O, 3, 9, 26, 4); R(ctx, k.madera[1], 4, 10, 24, 2); // plataforma
    R(ctx, O, 5, 5, 22, 5); R(ctx, '#8a6a3a', 6, 6, 20, 3); for (let x = 7; x < 25; x += 3) R(ctx, '#5a4020', x, 6, 1, 3); // nido de ramas
    R(ctx, O, 4, 12, 2, 6); R(ctx, O, 26, 12, 2, 6); // tornapuntas
    R(ctx, '#e8e0c8', 13, 3, 3, 3); R(ctx, '#b8d0e0', 17, 3, 3, 3); // huevos/plumas
    if (lado === 0) { puerta(ctx, k, 13, 30, 6, 7); ventana(ctx, k, 14, 18, 4, 5); }
    else ventana(ctx, k, 14, 20, 4, 6);
    banderin(ctx, k, 27, 0, 6);
  },
  // --- v0.99.165: módulos de los talleres de vehículos ---
  // grada de catapultas: armazón triangular de vigas con el brazo y el contrapeso
  brazo_catapulta(ctx, k) {
    suelo(ctx, 0, 37, 32);
    const lado = k.lado ?? 0;
    R(ctx, O, 2, 33, 28, 4); R(ctx, k.madera[1], 3, 34, 26, 2);
    ctx.strokeStyle = O; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(6, 34); ctx.lineTo(16, 12); ctx.lineTo(26, 34); ctx.stroke();
    ctx.strokeStyle = k.madera[1]; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(6, 34); ctx.lineTo(16, 12); ctx.lineTo(26, 34); ctx.stroke();
    if (lado === 0 || lado === 2) { R(ctx, O, 15, 3, 3, 24); R(ctx, k.madera[0], 16, 4, 1, 22); R(ctx, O, 12, 1, 9, 4); R(ctx, '#7a5a3a', 13, 2, 7, 2); R(ctx, O, 13, 24, 7, 6); R(ctx, k.zocalo[1], 14, 25, 5, 4); }
    else { ctx.strokeStyle = O; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(6, 30); ctx.lineTo(28, 6); ctx.stroke(); ctx.strokeStyle = k.madera[0]; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(6, 30); ctx.lineTo(28, 6); ctx.stroke(); R(ctx, O, 25, 2, 6, 6); R(ctx, '#7a7a70', 26, 3, 4, 4); }
    rueda(ctx, k, 7, 33, 3); rueda(ctx, k, 25, 33, 3);
  },
  // fundición de cañones: horno de ladrillo con chimenea y cañones apilados
  fundicion_canones(ctx, k) {
    suelo(ctx, 0, 37, 32);
    const lado = k.lado ?? 0;
    chimenea(ctx, k, 22, 4, 14, 4);
    pared(ctx, k, 3, 18, 22, 19, k.zocalo); zocalo(ctx, k, 3, 34, 22, 3); tejado(ctx, k, 1, 12, 26, 7);
    if (lado === 0) { R(ctx, O, 9, 24, 10, 9); R(ctx, '#2a1208', 10, 25, 8, 8); R(ctx, '#ff8a2a', 11, 28, 6, 4); R(ctx, '#ffd060', 13, 29, 2, 2); }
    else ventana(ctx, k, 11, 24, 5, 4);
    for (const [y, w] of [[33, 9], [30, 7]] as const) { R(ctx, O, 25 - w + 7, y, w, 3); R(ctx, k.metal[0], 26 - w + 7, y + 1, w - 2, 1); }
  },
  // forja de gigantes: andamio alto con un mecha a medio montar colgado de cadenas
  forja_gigantes(ctx, k) {
    suelo(ctx, 0, 37, 32);
    const lado = k.lado ?? 0;
    for (const x of [3, 27]) { R(ctx, O, x, 3, 3, 34); R(ctx, k.metal[0], x + 1, 4, 1, 32); }
    for (const y of [3, 14, 25]) { R(ctx, O, 3, y, 27, 2); R(ctx, k.metal[1], 4, y, 25, 1); }
    R(ctx, O, 15, 5, 1, 7);
    if (lado !== 2) { R(ctx, O, 11, 11, 11, 13); R(ctx, k.metal[2], 12, 12, 9, 11); R(ctx, '#c8902c', 13, 13, 7, 2); R(ctx, '#ff6a2a', 14, 16, 2, 2); R(ctx, '#ff6a2a', 17, 16, 2, 2); // torso y ojos del mecha
      R(ctx, O, 9, 13, 3, 9); R(ctx, O, 21, 13, 3, 9); R(ctx, k.metal[0], 10, 14, 1, 7); R(ctx, k.metal[0], 22, 14, 1, 7); R(ctx, O, 12, 24, 3, 10); R(ctx, O, 18, 24, 3, 10); }
    else { pared(ctx, k, 6, 20, 20, 17); ventana(ctx, k, 13, 25, 5, 4); }
    if (k.era >= 5) luzEter(ctx, 16, 8);
  },
  // mástil de amarre: torre de celosía con un zepelín pequeño amarrado
  grada_zepelines(ctx, k) {
    suelo(ctx, 0, 37, 32);
    const lado = k.lado ?? 0;
    ctx.strokeStyle = O; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(5, 37); ctx.lineTo(9, 6); ctx.lineTo(13, 37); ctx.stroke();
    for (let y = 10; y < 36; y += 5) R(ctx, O, 6, y, 6, 1);
    R(ctx, O, 6, 3, 7, 4); R(ctx, '#c8902c', 7, 4, 5, 2);
    const zx = lado === 2 ? 3 : 12, zw = lado === 1 || lado === 3 ? 12 : 19;
    R(ctx, O, zx, 8, zw, 10); R(ctx, k.metal[0], zx + 1, 9, zw - 2, 8); R(ctx, k.metal[1], zx + 2, 9, zw - 5, 2); for (let x = zx + 4; x < zx + zw - 2; x += 4) R(ctx, k.metal[2], x, 9, 1, 8);
    R(ctx, O, zx + 5, 18, 7, 4); R(ctx, k.madera[0], zx + 6, 19, 5, 2); // barquilla
    R(ctx, O, 12, 12, zx - 12 > 0 ? zx - 12 : 1, 1);
    R(ctx, O, 18, 30, 12, 7); R(ctx, k.madera[1], 19, 31, 10, 5); // caseta de la grada
  },
  // cadena de blindados: nave de montaje con tejado de dientes de sierra y un portón grande
  cadena_blindados(ctx, k) {
    suelo(ctx, 0, 37, 32);
    const lado = k.lado ?? 0;
    pared(ctx, k, 1, 20, 30, 17, k.zocalo); zocalo(ctx, k, 1, 35, 30, 2);
    for (let x = 1; x < 31; x += 10) { for (let y = 0; y < 8; y++) R(ctx, O, x, 12 + y, Math.min(10, 2 + y + 1), 1); for (let y = 1; y < 8; y++) R(ctx, k.tejado[1], x + 1, 12 + y, Math.min(9, y), 1); R(ctx, k.vidrio[0], x + 8, 13, 1, 7); }
    if (lado === 0) { R(ctx, O, 8, 25, 16, 12); for (let y = 26; y < 37; y += 2) R(ctx, k.metal[0], 9, y, 14, 1); }
    else { ventana(ctx, k, 5, 25, 5, 4); ventana(ctx, k, 22, 25, 5, 4); }
  },
  // galería de minas: bocamina de piedra y vigas con vías, una vagoneta y un taladro colgado (Era Subterránea)
  galeria_mina(ctx, k) {
    suelo(ctx, 0, 37, 32);
    const lado = k.lado ?? 0;
    // montículo de roca con la boca del túnel
    for (let y = 0; y < 22; y++) { const f = (21.5 - y) / 22, hw = Math.round(15 * Math.sqrt(Math.max(0, 1 - f * f * 0.9))); R(ctx, O, 16 - hw - 1, 14 + y, hw * 2 + 2, 1); R(ctx, k.zocalo[y < 7 ? 1 : 0], 16 - hw, 14 + y, hw * 2, 1); }
    if (lado === 0) {
      R(ctx, O, 8, 22, 16, 15); R(ctx, '#0c0a10', 9, 23, 14, 14); R(ctx, k.madera[1], 7, 21, 3, 16); R(ctx, k.madera[1], 22, 21, 3, 16); R(ctx, k.madera[0], 7, 20, 18, 3); // marco de vigas
      R(ctx, '#8a929e', 12, 35, 1, 2); R(ctx, '#8a929e', 19, 35, 1, 2); for (let y = 25; y < 37; y += 3) R(ctx, '#5a3a22', 11, y + 8 > 36 ? 36 : y + 8, 10, 1); // vías hacia dentro
      R(ctx, '#e8c030', 15, 17, 2, 2); R(ctx, O, 15, 19, 2, 1); // farol amarillo
    } else if (lado === 2) { for (const x of [6, 14, 22]) R(ctx, k.madera[0], x, 24, 2, 13); R(ctx, k.madera[1], 4, 22, 24, 2); ventana(ctx, k, 13, 27, 5, 4); }
    else { R(ctx, O, 4, 30, 24, 4); R(ctx, '#8a929e', 5, 31, 22, 1); for (let x = 6; x < 27; x += 4) R(ctx, '#5a3a22', x, 33, 2, 2); R(ctx, O, 9, 24, 8, 7); R(ctx, '#5a6270', 10, 25, 6, 5); circ(ctx, '#24262c', 11, 31, 2); circ(ctx, '#24262c', 16, 31, 2); }
    // taladro colgado de una grúa de madera
    R(ctx, O, 25, 4, 2, 16); R(ctx, k.madera[0], 26, 5, 1, 14); R(ctx, k.madera[0], 20, 4, 8, 1); R(ctx, '#8a929e', 21, 5, 1, 5); for (let y = 10; y < 15; y++) R(ctx, '#c8d0dc', 20 - (y - 10) % 2, y, 3 - (y - 10) % 3, 1);
    banderin(ctx, k, 29, 6, 8);
  },
  // nave de acorazados: otra bóveda alta del hangar con costillas
  nave_acorazados(ctx, k) {
    suelo(ctx, 0, 37, 32);
    const lado = k.lado ?? 0;
    for (let y = 0; y < 18; y++) { const f = (17.5 - y) / 18, hw = Math.round(15 * Math.sqrt(Math.max(0, 1 - f * f))); R(ctx, O, 16 - hw - 1, 8 + y, hw * 2 + 2, 1); R(ctx, k.tejado[y < 6 ? 1 : 0], 16 - hw, 8 + y, hw * 2, 1); }
    pared(ctx, k, 1, 25, 30, 12, k.metal); zocalo(ctx, k, 1, 35, 30, 2);
    for (const x of [6, 16, 26]) R(ctx, '#c8902c', x, 10, 1, 15);
    if (lado === 0) { R(ctx, O, 8, 27, 16, 10); R(ctx, '#1a2230', 9, 28, 14, 9); R(ctx, k.metal[1], 11, 30, 10, 3); } else ventana(ctx, k, 13, 28, 6, 4);
  },
  // forja de dragones: cúpula de latón con una cabeza de dragón mecánico asomando
  forja_dragones(ctx, k) {
    suelo(ctx, 0, 37, 32);
    const lado = k.lado ?? 0;
    pared(ctx, k, 4, 24, 24, 13, k.zocalo); zocalo(ctx, k, 4, 35, 24, 2);
    for (let y = 0; y < 14; y++) { const f = (13.5 - y) / 14, hw = Math.round(12 * Math.sqrt(Math.max(0, 1 - f * f))); R(ctx, O, 16 - hw - 1, 10 + y, hw * 2 + 2, 1); R(ctx, y < 5 ? '#f2c230' : '#c8902c', 16 - hw, 10 + y, hw * 2, 1); }
    R(ctx, O, 15, 6, 2, 5);
    if (lado === 0) { R(ctx, O, 10, 26, 12, 9); R(ctx, k.metal[2], 11, 27, 10, 7); R(ctx, '#ff6a2a', 13, 29, 2, 1); R(ctx, '#ff6a2a', 18, 29, 2, 1); R(ctx, '#e8dcc0', 12, 33, 1, 2); R(ctx, '#e8dcc0', 19, 33, 1, 2); R(ctx, k.metal[0], 9, 24, 2, 3); R(ctx, k.metal[0], 21, 24, 2, 3); }
    else ventana(ctx, k, 13, 27, 6, 4);
    luzEter(ctx, 16, 7);
  },
  // ---------------- v0.99.288: FACULTADES de la Universidad ----------------
  // ingeniería: nave ancha y baja con grúa de prácticas encima y una rueda dentada en la fachada
  ingenieria(ctx, k) {
    suelo(ctx, 0, 37, 32);
    const lado = k.lado ?? 0;
    pared(ctx, k, 1, 22, 30, 15); zocalo(ctx, k, 1, 35, 30, 2); tejado(ctx, k, -1, 16, 34, 7);
    R(ctx, O, 22, 2, 2, 16); R(ctx, k.metal[1], 23, 3, 1, 14); R(ctx, O, 10, 2, 16, 2); R(ctx, k.metal[0], 11, 2, 14, 1); R(ctx, O, 12, 4, 1, 6); caja(ctx, k, 10, 9, 5, 3); // grúa
    if (lado === 0) { rueda(ctx, k, 8, 28, 4); puerta(ctx, k, 17, 29, 6, 8); ventana(ctx, k, 25, 26, 4, 4); }
    else if (lado === 2) { ventana(ctx, k, 6, 26, 5, 4); ventana(ctx, k, 20, 26, 5, 4); }
    else { rueda(ctx, k, 16, 28, 4); }
    if (k.era === 5) luzEter(ctx, 23, 6);
  },
  // medicina: pabellón blanco de dos alturas con anfiteatro redondo detrás (media cúpula) y cruz verde
  medicina(ctx, k) {
    suelo(ctx, 0, 37, 32);
    const lado = k.lado ?? 0, bl = ['#e8e4d8', '#f6f2e6', '#c8c2b0'] as [string, string, string];
    for (let y = 0; y < 10; y++) { const f = (9.5 - y) / 10, hw = Math.round(11 * Math.sqrt(Math.max(0, 1 - f * f))); R(ctx, O, 16 - hw - 1, 8 + y, hw * 2 + 2, 1); R(ctx, k.tejado[y < 4 ? 1 : 0], 16 - hw, 8 + y, hw * 2, 1); }
    pared(ctx, k, 3, 17, 26, 20, bl); zocalo(ctx, k, 3, 35, 26, 2); R(ctx, O, 2, 16, 28, 2);
    if (lado === 0) { R(ctx, O, 13, 19, 6, 6); R(ctx, '#3aa860', 15, 20, 2, 4); R(ctx, '#3aa860', 14, 21, 4, 2); puerta(ctx, k, 13, 29, 6, 8); ventana(ctx, k, 5, 21, 4, 4); ventana(ctx, k, 23, 21, 4, 4); ventana(ctx, k, 5, 29, 4, 4); ventana(ctx, k, 23, 29, 4, 4); }
    else { for (const x of [6, 14, 22]) { ventana(ctx, k, x, 21, 4, 4); ventana(ctx, k, x, 29, 4, 4); } }
  },
  // leyes y comercio: pórtico clásico de columnas con frontón triangular y escalinata
  leyes(ctx, k) {
    suelo(ctx, 0, 37, 32);
    const lado = k.lado ?? 0;
    pared(ctx, k, 3, 18, 26, 17, k.zocalo);
    for (let y = 8; y < 16; y++) { const hw = Math.round(((y - 7) / 8) * 15); R(ctx, O, 16 - hw - 1, y, hw * 2 + 2, 1); R(ctx, k.zocalo[y < 12 ? 1 : 0], 16 - hw, y, hw * 2, 1); }
    R(ctx, O, 0, 15, 32, 3); R(ctx, k.zocalo[1], 1, 16, 30, 1);
    if (lado !== 2) for (const x of lado === 0 ? [3, 9, 15, 21, 27] : [5, 14, 23]) { R(ctx, O, x, 18, 3, 16); R(ctx, '#ece6d4', x + 1, 18, 1, 16); }
    else { ventana(ctx, k, 7, 22, 4, 5); ventana(ctx, k, 21, 22, 4, 5); }
    R(ctx, O, 1, 34, 30, 3); R(ctx, k.zocalo[1], 2, 34, 28, 1); R(ctx, k.zocalo[0], 2, 35, 28, 1); // escalinata
    if (lado === 0) { R(ctx, O, 14, 10, 4, 3); R(ctx, LAT_L, 15, 11, 2, 1); } // balanza en el frontón
  },
  // ciencias: torre estrecha con cúpula de cristal (observatorio de laboratorio) y alambique al pie
  ciencias(ctx, k) {
    suelo(ctx, 0, 37, 32);
    const lado = k.lado ?? 0;
    pared(ctx, k, 9, 14, 14, 23); zocalo(ctx, k, 9, 35, 14, 2);
    for (let y = 0; y < 9; y++) { const f = (8.5 - y) / 9, hw = Math.round(8 * Math.sqrt(Math.max(0, 1 - f * f))); R(ctx, O, 16 - hw - 1, 5 + y, hw * 2 + 2, 1); R(ctx, y % 3 === 0 ? '#bfe6f0' : '#7ec4dc', 16 - hw, 5 + y, hw * 2, 1); }
    R(ctx, O, 15, 2, 2, 4);
    if (lado === 0) { ventana(ctx, k, 14, 18, 4, 4); puerta(ctx, k, 13, 29, 6, 8); R(ctx, O, 24, 29, 6, 8); circ(ctx, '#6ad0a0', 27, 34, 2.4); R(ctx, k.metal[1], 26, 29, 2, 3); R(ctx, '#9ff0c0', 26, 33, 1, 1); }
    else { ventana(ctx, k, 14, 18, 4, 4); ventana(ctx, k, 14, 26, 4, 4); }
    if (k.era === 5) luzEter(ctx, 16, 9);
  },
  // bellas artes: taller de techo en dientes de sierra (luz del norte) con una estatua y un caballete
  artes(ctx, k) {
    suelo(ctx, 0, 37, 32);
    const lado = k.lado ?? 0;
    pared(ctx, k, 1, 22, 30, 15); zocalo(ctx, k, 1, 35, 30, 2);
    for (const x0 of [1, 11, 21]) for (let i = 0; i < 10; i++) { const h = Math.round(i * 0.8); R(ctx, O, x0 + i, 20 - h, 1, h + 2); R(ctx, i > 6 ? '#bfe6f0' : k.tejado[1], x0 + i, 21 - h, 1, h + 1); }
    if (lado === 0) { R(ctx, O, 3, 26, 6, 11); R(ctx, '#d8d2c4', 4, 27, 4, 3); R(ctx, '#d8d2c4', 5, 30, 2, 6); puerta(ctx, k, 13, 29, 6, 8); R(ctx, O, 23, 27, 6, 10); R(ctx, '#f4ecd8', 24, 28, 4, 4); R(ctx, '#d8432e', 25, 29, 1, 1); R(ctx, '#3a8ad8', 26, 30, 1, 1); R(ctx, O, 25, 32, 1, 5); }
    else if (lado === 2) { ventana(ctx, k, 6, 26, 5, 4); ventana(ctx, k, 21, 26, 5, 4); }
    else { R(ctx, O, 13, 26, 6, 11); R(ctx, '#d8d2c4', 14, 27, 4, 3); R(ctx, '#d8d2c4', 15, 30, 2, 6); }
  },
  // ---------------- v0.99.288: ESCUELAS DE INSTRUCCIÓN de la Academia de oficiales ----------------
  // campo de maniobras: explanada con empalizada de troncos puntiagudos y torre de señales de madera
  maniobras(ctx, k) {
    suelo(ctx, 0, 37, 32);
    const lado = k.lado ?? 0;
    for (let x = 0; x < 32; x += 3) { R(ctx, O, x, 26, 3, 11); R(ctx, k.madera[1], x + 1, 27, 1, 10); R(ctx, O, x + 1, 25, 1, 1); }
    R(ctx, O, 22, 6, 8, 20); R(ctx, k.madera[0], 23, 7, 6, 19); R(ctx, k.madera[2], 23, 12, 6, 1); R(ctx, k.madera[2], 23, 18, 6, 1); tejado(ctx, k, 20, 2, 12, 5);
    banderin(ctx, k, 26, 0, 6, '#d8432e');
    if (lado === 0) { R(ctx, '#3a2a18', 8, 27, 7, 10); R(ctx, O, 3, 20, 1, 6); R(ctx, k.bandera, 4, 20, 4, 3); }
    else if (lado === 2) { R(ctx, O, 6, 20, 1, 6); R(ctx, k.bandera, 7, 20, 4, 3); }
  },
  // sala de esgrima: nave alta y estrecha de piedra con ventanales y maniquí con espadas cruzadas
  esgrima(ctx, k) {
    suelo(ctx, 0, 37, 32);
    const lado = k.lado ?? 0;
    pared(ctx, k, 4, 12, 24, 25, k.zocalo); zocalo(ctx, k, 4, 35, 24, 2); tejado(ctx, k, 2, 5, 28, 8);
    if (lado === 0) {
      ventana(ctx, k, 7, 16, 4, 8); ventana(ctx, k, 21, 16, 4, 8); puerta(ctx, k, 13, 28, 6, 9);
      R(ctx, O, 12, 15, 1, 9); R(ctx, O, 19, 15, 1, 9); R(ctx, '#d8d8e0', 13, 16, 6, 1); R(ctx, '#d8d8e0', 13, 22, 6, 1); R(ctx, LAT, 15, 18, 2, 2); // espadas
      R(ctx, O, 0, 27, 4, 10); R(ctx, k.metal[1], 1, 28, 2, 4); R(ctx, k.madera[0], 1, 32, 2, 5); // maniquí
    } else { ventana(ctx, k, 8, 16, 4, 8); ventana(ctx, k, 20, 16, 4, 8); ventana(ctx, k, 14, 27, 4, 5); }
  },
  // galería de tiro: galería muy larga y baja, abierta por delante, con dianas al fondo
  tiro(ctx, k) {
    suelo(ctx, 0, 37, 32);
    const lado = k.lado ?? 0;
    R(ctx, O, 0, 24, 32, 13); pared(ctx, k, 1, 25, 30, 12, k.madera); tejado(ctx, k, -1, 19, 34, 6);
    if (lado === 0) { R(ctx, '#2a1a10', 2, 27, 28, 8); diana(ctx, 4, 27); diana(ctx, 14, 27); diana(ctx, 24, 27); R(ctx, O, 1, 34, 30, 2); R(ctx, k.madera[2], 2, 34, 28, 1); }
    else if (lado === 2) { ventana(ctx, k, 5, 28, 4, 3); ventana(ctx, k, 22, 28, 4, 3); }
    else { diana(ctx, 12, 27); }
  },
  // escuela de tácticas: torre redonda con almenas y una mesa de mapas al pie
  tacticas(ctx, k) {
    suelo(ctx, 0, 37, 32);
    const lado = k.lado ?? 0;
    R(ctx, O, 7, 10, 18, 27); pared(ctx, k, 8, 11, 16, 26, k.zocalo); R(ctx, 'rgba(0,0,0,0.18)', 19, 11, 5, 26); R(ctx, 'rgba(255,255,255,0.12)', 9, 11, 3, 26);
    for (let x = 7; x < 25; x += 4) { R(ctx, O, x, 6, 3, 5); R(ctx, k.zocalo[1], x + 1, 7, 1, 3); }
    if (lado === 0) { ventana(ctx, k, 14, 15, 4, 5); puerta(ctx, k, 13, 29, 6, 8); R(ctx, O, 25, 31, 7, 3); R(ctx, '#e8d8a8', 26, 31, 5, 1); R(ctx, '#3a8ad8', 27, 31, 1, 1); R(ctx, O, 26, 34, 1, 3); R(ctx, O, 30, 34, 1, 3); }
    else { ventana(ctx, k, 14, 15, 4, 5); ventana(ctx, k, 14, 25, 4, 5); }
    banderin(ctx, k, 15, 0, 6);
  },
  // estado mayor: edificio noble con cúpula dorada y mástil alto de banderas
  estado_mayor(ctx, k) {
    suelo(ctx, 0, 37, 32);
    const lado = k.lado ?? 0;
    pared(ctx, k, 2, 20, 28, 17, k.zocalo); zocalo(ctx, k, 2, 35, 28, 2); R(ctx, O, 1, 19, 30, 2);
    for (let y = 0; y < 10; y++) { const f = (9.5 - y) / 10, hw = Math.round(9 * Math.sqrt(Math.max(0, 1 - f * f))); R(ctx, O, 16 - hw - 1, 10 + y, hw * 2 + 2, 1); R(ctx, y < 4 ? LAT_L : LAT, 16 - hw, 10 + y, hw * 2, 1); }
    R(ctx, O, 15, 0, 2, 11); R(ctx, k.bandera, 17, 1, 6, 4); R(ctx, '#d8432e', 17, 5, 4, 2);
    if (lado === 0) { puerta(ctx, k, 13, 28, 6, 9); ventana(ctx, k, 5, 24, 4, 5); ventana(ctx, k, 23, 24, 4, 5); }
    else { ventana(ctx, k, 7, 24, 4, 5); ventana(ctx, k, 21, 24, 4, 5); }
    if (k.era === 5) luzEter(ctx, 16, 13);
  },
};
