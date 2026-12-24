// v0.99.53 — INDUSTRIA Y TRANSPORTE rehechos con el kit: herrería, fundición, forja, minas de carbón y cobre,
// latonería, taller, fábrica, acería, estación, puerto, cochera, garaje, hangar, pozo de éter, colonia y mina de extracción.
import type { TipoEd } from '../juego/economia';
import { type Ctx, type Mat, O, R, suelo, pared, zocalo, tejado, ventana, puerta, chimenea, tubo, farol, banderin, cartel, barril, caja, rueda, luzEter, MAT_POLAR, latonPolar, LAT, LAT_L, LAT_O } from './kit';
import type { Fachada } from './fachadas';

const px = (ctx: Ctx, c: string, x: number, y: number) => R(ctx, c, x, y, 1, 1);
const circ = (ctx: Ctx, c: string, x: number, y: number, r: number) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };

/** Boca de fuego encendida (azul en la era del éter). */
function fuego(ctx: Ctx, k: Mat, x: number, y: number, w: number, h: number) {
  R(ctx, O, x - 1, y - 1, w + 2, h + 2); R(ctx, '#2a1208', x, y, w, h);
  const [a, b, c] = k.era === 5 ? ['#3a8ad8', '#7fe0ff', '#ffffff'] : ['#d84a1a', '#ff9a2a', '#ffe07a'];
  R(ctx, a, x, y + Math.ceil(h / 3), w, h - Math.ceil(h / 3)); R(ctx, b, x + 1, y + Math.ceil(h / 2), w - 2, h - Math.ceil(h / 2)); R(ctx, c, x + Math.floor(w / 2), y + h - 2, 1, 2);
}
/** Yunque. */
function yunque(ctx: Ctx, x: number, y: number) {
  R(ctx, O, x - 1, y - 1, 9, 4); R(ctx, '#6a707a', x, y, 7, 2); R(ctx, '#9aa0aa', x, y, 7, 1); R(ctx, O, x + 2, y + 2, 3, 3); R(ctx, O, x, y + 4, 7, 2); R(ctx, '#464b54', x + 1, y + 4, 5, 1);
}
/** Colina con la boca de una mina y su castillete. `mineral` = color de lo que se saca. */
function minaColina(ctx: Ctx, k: Mat, mineral: [string, string]) {
  ctx.fillStyle = O; ctx.beginPath(); ctx.moveTo(0, 37); ctx.lineTo(5, 16); ctx.lineTo(14, 9); ctx.lineTo(22, 14); ctx.lineTo(27, 37); ctx.fill();
  ctx.fillStyle = '#7a6c58'; ctx.beginPath(); ctx.moveTo(2, 36); ctx.lineTo(6, 17); ctx.lineTo(14, 11); ctx.lineTo(21, 15); ctx.lineTo(25, 36); ctx.fill();
  for (const [x, y] of [[8, 19], [17, 17], [11, 14], [20, 24]]) { R(ctx, mineral[0], x, y, 2, 2); px(ctx, mineral[1], x, y); }
  R(ctx, O, 8, 23, 11, 14); R(ctx, '#120c08', 10, 25, 7, 12);
  const m = k.era >= 4 ? k.metal : k.madera; R(ctx, m[0], 8, 23, 2, 14); R(ctx, m[0], 17, 23, 2, 14); R(ctx, m[1], 8, 23, 11, 2);
  // castillete con polea
  R(ctx, O, 22, 3, 1, 34); R(ctx, O, 30, 3, 1, 34); R(ctx, O, 22, 3, 9, 2); R(ctx, m[0], 23, 3, 7, 1);
  for (let y = 9; y < 36; y += 7) { R(ctx, O, 22, y, 9, 1); }
  rueda(ctx, k.era < 3 ? { ...k, metal: k.madera } : k, 26, 4, 2.5);
  R(ctx, O, 26, 7, 1, 14); R(ctx, O, 24, 20, 5, 4); R(ctx, k.era >= 3 ? k.metal[0] : k.madera[1], 25, 21, 3, 2);
  // montón de mineral
  ctx.fillStyle = O; ctx.beginPath(); ctx.moveTo(1, 37); ctx.lineTo(5, 30); ctx.lineTo(9, 37); ctx.fill();
  ctx.fillStyle = mineral[0]; ctx.beginPath(); ctx.moveTo(2, 36.5); ctx.lineTo(5, 31.5); ctx.lineTo(8, 36.5); ctx.fill(); px(ctx, mineral[1], 4, 33);
  if (k.era === 5) luzEter(ctx, 13, 29); else if (k.era >= 3) farol(ctx, k, 13, 27);
}
/** Vía de tren a lo ancho. */
function via(ctx: Ctx, k: Mat, y: number) {
  for (let x = 0; x < 32; x += 3) R(ctx, k.madera[2], x, y, 2, 3);
  R(ctx, O, 0, y, 32, 1); R(ctx, O, 0, y + 2, 32, 1); R(ctx, '#9aa0aa', 0, y, 32, 0.5); R(ctx, '#9aa0aa', 0, y + 2, 32, 0.5);
}
/** Nave industrial con tejado de dientes de sierra. */
function nave(ctx: Ctx, k: Mat, x: number, y: number, w: number, h: number) {
  pared(ctx, k, x, y, w, h);
  for (let i = 0; i < w; i += 7) {
    ctx.fillStyle = O; ctx.beginPath(); ctx.moveTo(x + i - 0.5, y + 1); ctx.lineTo(x + i + 6.5, y - 6); ctx.lineTo(x + i + 7.5, y - 6); ctx.lineTo(x + i + 7.5, y + 1); ctx.fill();
    ctx.fillStyle = k.tejado[0]; ctx.beginPath(); ctx.moveTo(x + i + 1, y); ctx.lineTo(x + i + 6.5, y - 4.5); ctx.lineTo(x + i + 6.5, y); ctx.fill();
    R(ctx, k.vidrio[0], x + i + 6.5, y - 5, 1, 5);
  }
}

export const FACHADAS_INDUSTRIA = {
  herreria(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 30);
    pared(ctx, k, 2, 15, 18, 21); if (k.era > 1) zocalo(ctx, k, 2, 34, 18, 2);
    const b = chimenea(ctx, k, 16, 2, 10, 4);
    tejado(ctx, k, 0, 8, 22, 8);
    fuego(ctx, k, 5, 22, 10, 8);
    // cobertizo abierto con el yunque
    R(ctx, O, 20, 17, 12, 2); R(ctx, k.madera[1], 21, 17, 10, 1); R(ctx, O, 30, 18, 2, 19);
    yunque(ctx, 22, 29);
    R(ctx, O, 26, 24, 1, 5); R(ctx, '#8a909a', 24, 23, 5, 2); // martillo
    if (k.era === 3) { R(ctx, O, 20, 22, 4, 5); R(ctx, k.madera[0], 21, 23, 2, 3); tubo(ctx, k, 3, 19, 5, 3); } // fuelle de vapor
    if (k.era === 4) { R(ctx, O, 23, 4, 1, 14); R(ctx, O, 29, 4, 1, 14); R(ctx, O, 23, 4, 7, 2); R(ctx, O, 24, 10, 5, 4); R(ctx, '#5a5f66', 25, 11, 3, 2); } // martillo pilón
    if (k.era === 5) luzEter(ctx, 26, 20);
    cartel(ctx, k, 4, 10, 'yunque', false);
    return b;
  },
  fundicion(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 30);
    // alto horno: torre que se estrecha arriba
    ctx.fillStyle = O; ctx.beginPath(); ctx.moveTo(3, 37); ctx.lineTo(6, 8); ctx.lineTo(18, 8); ctx.lineTo(21, 37); ctx.fill();
    ctx.fillStyle = k.era <= 2 ? '#8a7a68' : k.pared[0]; ctx.beginPath(); ctx.moveTo(4.5, 36); ctx.lineTo(7, 9.5); ctx.lineTo(17, 9.5); ctx.lineTo(19.5, 36); ctx.fill();
    for (let y = 12; y < 36; y += 4) R(ctx, k.era >= 3 ? k.metal[0] : '#6a5c4a', 6, y, 12, 1);
    fuego(ctx, k, 9, 28, 6, 6);
    R(ctx, O, 7, 4, 10, 5); R(ctx, '#3a3836', 8, 5, 8, 3);
    // canal de metal fundido y lingotes
    R(ctx, O, 15, 33, 12, 3); R(ctx, '#ff9a2a', 16, 34, 10, 1);
    for (const x of [23, 27]) { R(ctx, O, x - 1, 28, 5, 4); R(ctx, '#b8c0c8', x, 29, 3, 2); R(ctx, '#e0e4ea', x, 29, 3, 1); }
    if (k.era >= 3) tubo(ctx, k, 21, 10, 12, 5);
    if (k.era === 5) luzEter(ctx, 12, 20);
    cartel(ctx, k, 21, 15, 'lingote');
    return [12, 4] as [number, number];
  },
  forja(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 30);
    const b = chimenea(ctx, k, 4, 1, 12, 4); chimenea(ctx, k, 26, 3, 10, 4);
    nave(ctx, k, 1, 15, 30, 21);
    R(ctx, O, 10, 22, 13, 13); R(ctx, '#2a1a10', 11, 23, 11, 12);
    fuego(ctx, k, 12, 28, 4, 5);
    // martinete
    R(ctx, O, 18, 23, 1, 9); R(ctx, O, 16, 25, 5, 3); R(ctx, k.metal[0], 17, 26, 3, 1); yunque(ctx, 15, 32);
    for (const x of [3, 25]) ventana(ctx, k, x, 22, 3, 4);
    if (k.era >= 3) { rueda(ctx, k, 5, 31, 3); tubo(ctx, k, 28, 20, 10); }
    if (k.era === 5) luzEter(ctx, 16, 19);
    cartel(ctx, k, 12, 11, 'martillo', false);
    return b;
  },
  mina_carbon(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 30);
    minaColina(ctx, k, ['#2a2a30', '#5a5a66']);
    // vagoneta llena de carbón
    R(ctx, O, 12, 32, 8, 5); R(ctx, k.era >= 3 ? k.metal[0] : k.madera[1], 13, 33, 6, 2); R(ctx, '#2a2a30', 13, 31, 6, 2); R(ctx, O, 13, 36, 2, 1); R(ctx, O, 17, 36, 2, 1);
    cartel(ctx, k, 1, 4, 'carbon');
    return;
  },
  mina_cobre(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 30);
    minaColina(ctx, k, ['#d0702a', '#ffb070']);
    R(ctx, O, 12, 32, 8, 5); R(ctx, k.era >= 3 ? k.metal[2] : k.madera[1], 13, 33, 6, 2); R(ctx, '#d0702a', 13, 31, 6, 2); px(ctx, '#ffb070', 14, 31); R(ctx, O, 13, 36, 2, 1); R(ctx, O, 17, 36, 2, 1);
    cartel(ctx, k, 1, 4, 'cobre');
    return;
  },
  latoneria(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 30);
    const b = chimenea(ctx, k, 24, 2, 10);
    pared(ctx, k, 2, 15, 28, 21); zocalo(ctx, k, 2, 34, 28, 2);
    tejado(ctx, k, 0, 7, 32, 9);
    puerta(ctx, k, 5, 27, 5, 7);
    ventana(ctx, k, 13, 21, 4, 4);
    // crisol volcando latón dorado y tubos de latón apilados
    R(ctx, O, 19, 20, 9, 8); R(ctx, k.metal[0], 20, 21, 7, 6); R(ctx, '#f2c230', 21, 21, 5, 1); R(ctx, '#f2c230', 26, 23, 2, 6);
    for (let i = 0; i < 3; i++) { R(ctx, O, 13, 32 - i * 3, 18, 4); R(ctx, '#d8a838', 14, 33 - i * 3, 16, 2); R(ctx, '#f8d878', 14, 33 - i * 3, 16, 1); R(ctx, '#6a4a10', 14, 33 - i * 3, 1, 2); }
    if (k.era === 5) luzEter(ctx, 23, 17);
    cartel(ctx, k, 4, 17, 'campana', false);
    return b;
  },
  taller(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 30);
    pared(ctx, k, 2, 14, 28, 22); zocalo(ctx, k, 2, 34, 28, 2);
    tejado(ctx, k, 0, 6, 32, 9);
    // portón levadizo abierto con un autómata dentro
    R(ctx, O, 9, 21, 15, 14); R(ctx, '#2a2218', 10, 22, 13, 13); for (let x = 10; x < 23; x += 2) R(ctx, k.metal[2], x, 22, 1, 2);
    R(ctx, O, 13, 25, 7, 7); R(ctx, k.metal[0], 14, 26, 5, 5); R(ctx, k.vidrio[0], 15, 27, 1, 1); R(ctx, k.vidrio[0], 17, 27, 1, 1); R(ctx, O, 14, 32, 2, 3); R(ctx, O, 17, 32, 2, 3);
    rueda(ctx, k, 5, 22, 2.5); rueda(ctx, k, 27, 24, 2);
    caja(ctx, k, 3, 31); barril(ctx, k, 26, 30);
    if (k.era >= 3) tubo(ctx, k, 29, 8, 8);
    if (k.era === 5) luzEter(ctx, 16, 19);
    cartel(ctx, k, 12, 9, 'herramienta', false);
    return k.era >= 4 ? chimenea(ctx, k, 4, 2, 6) : undefined;
  },
  fabrica(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    const b = chimenea(ctx, k, 26, -4, 22, 4);
    nave(ctx, k, 0, 16, 26, 20);
    R(ctx, O, 26, 14, 6, 22); R(ctx, k.pared[0], 27, 15, 4, 21);
    R(ctx, O, 4, 26, 8, 10); R(ctx, '#2a2218', 5, 27, 6, 9); // muelle de carga
    caja(ctx, k, 14, 31, 4, 3); caja(ctx, k, 19, 31, 4, 3); caja(ctx, k, 16, 28, 4, 3);
    for (const x of [14, 20]) ventana(ctx, k, x, 21, 3, 3);
    if (k.era === 5) { luzEter(ctx, 8, 22); R(ctx, k.metal[0], 26, -4, 4, 1); }
    cartel(ctx, k, 2, 17, 'engranaje', false);
    return b;
  },
  aceria(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    nave(ctx, k, 0, 18, 18, 18);
    const b = chimenea(ctx, k, 5, 2, 12, 3);
    // convertidor inclinado vertiendo acero
    ctx.save(); ctx.translate(24, 21); ctx.rotate(-0.5);
    R(ctx, O, -5, -7, 10, 13); R(ctx, '#4a4f58', -4, -6, 8, 11); R(ctx, '#7a818c', -4, -6, 2, 11); R(ctx, O, -3, -8, 6, 2);
    ctx.restore();
    R(ctx, O, 19, 30, 1, 7); R(ctx, O, 29, 30, 1, 7); R(ctx, O, 19, 29, 11, 2);
    R(ctx, '#ff9a2a', 18, 14, 2, 15); R(ctx, '#ffe07a', 18, 18, 1, 6);
    R(ctx, O, 14, 32, 7, 5); R(ctx, '#3a3e46', 15, 33, 5, 3); R(ctx, '#ff9a2a', 15, 33, 5, 1); // cuchara
    for (const [x, y] of [[16, 12], [22, 11], [14, 16], [21, 15]]) px(ctx, '#ffe07a', x, y);
    // vigas de acero
    for (let i = 0; i < 2; i++) { R(ctx, O, 22, 34 - i * 2, 10, 2); R(ctx, '#8a909a', 23, 34 - i * 2, 8, 1); }
    if (k.era === 5) luzEter(ctx, 9, 25);
    cartel(ctx, k, 3, 22, 'fuego', false);
    return b;
  },
  estacion(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    pared(ctx, k, 2, 10, 28, 17); tejado(ctx, k, 0, 3, 32, 8);
    R(ctx, O, 13, 3, 6, 7); R(ctx, k.pared[1], 14, 4, 4, 5); // torrecilla del reloj
    circ(ctx, O, 16, 6, 2.5); circ(ctx, '#f4ecd8', 16, 6, 1.8); px(ctx, O, 16, 5);
    for (const x of [5, 10, 20, 25]) ventana(ctx, k, x, 15, 3, 4);
    puerta(ctx, k, 14, 19, 4, 7);
    // andén con marquesina
    R(ctx, O, 0, 26, 32, 3); R(ctx, k.zocalo[1], 1, 26, 30, 2);
    R(ctx, O, 0, 22, 32, 2); R(ctx, k.metal[0], 1, 22, 30, 1); for (const x of [3, 15, 28]) R(ctx, O, x, 24, 1, 2);
    via(ctx, k, 32);
    if (k.era === 5) luzEter(ctx, 16, 12); else farol(ctx, k, 9, 25);
    cartel(ctx, k, 22, 0, 'tren');
    return;
  },
  puerto(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    R(ctx, '#2a6a9a', 0, 28, 32, 12); for (let x = 1; x < 32; x += 5) R(ctx, '#6ab4e0', x, 31 + (x % 3), 3, 1);
    // muelle
    R(ctx, O, 0, 25, 20, 4); R(ctx, k.era >= 3 ? k.zocalo[0] : k.madera[1], 1, 26, 18, 2);
    for (const x of [2, 9, 16]) { R(ctx, O, x, 28, 2, 6); R(ctx, k.madera[0], x, 28, 1, 5); }
    // grúa
    const m = k.era >= 3 ? k.metal : k.madera;
    R(ctx, O, 4, 4, 3, 22); R(ctx, m[0], 5, 5, 1, 20); R(ctx, O, 2, 3, 16, 3); R(ctx, m[0], 3, 4, 14, 1); R(ctx, O, 15, 6, 1, 10); caja(ctx, k, 13, 16, 4, 3);
    caja(ctx, k, 8, 22); barril(ctx, k, 1, 21);
    // barco amarrado: velero, vapor, mercante o nave de éter
    const casco = k.era >= 4 ? '#3e434c' : k.madera[0];
    ctx.fillStyle = O; ctx.beginPath(); ctx.moveTo(18, 27); ctx.lineTo(32, 27); ctx.lineTo(31, 34); ctx.lineTo(20, 34); ctx.fill();
    ctx.fillStyle = casco; ctx.beginPath(); ctx.moveTo(19.5, 28); ctx.lineTo(31, 28); ctx.lineTo(30, 33); ctx.lineTo(21, 33); ctx.fill();
    R(ctx, k.era >= 3 ? '#c83a2a' : k.madera[1], 20, 31, 11, 1);
    let b: [number, number] | undefined;
    if (k.era <= 2) { R(ctx, O, 25, 10, 1, 18); ctx.fillStyle = O; ctx.beginPath(); ctx.moveTo(26, 11); ctx.lineTo(31, 25); ctx.lineTo(26, 25); ctx.fill(); ctx.fillStyle = '#f4ecd8'; ctx.beginPath(); ctx.moveTo(26.5, 13); ctx.lineTo(30, 24); ctx.lineTo(26.5, 24); ctx.fill(); }
    else { R(ctx, O, 21, 22, 9, 6); R(ctx, '#f4ecd8', 22, 23, 7, 4); ventana(ctx, k, 23, 24, 2, 2); R(ctx, O, 26, 15, 3, 8); R(ctx, k.era === 5 ? k.metal[0] : '#c83a2a', 27, 16, 1, 6); b = [27.5, 15]; }
    if (k.era === 5) luzEter(ctx, 25, 30);
    cartel(ctx, k, 19, 2, 'ancla');
    return b;
  },
  // v0.99.60: astillero (varadero de troncos → atarazana → de vapor → de acero → del éter): grada con un casco a medio hacer
  astillero(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    R(ctx, '#2a6a9a', 0, 31, 32, 9); for (let x = 2; x < 32; x += 6) R(ctx, '#6ab4e0', x, 33 + (x % 2), 3, 1);
    // nave cubierta (atarazana) al fondo
    if (k.era >= 2) { pared(ctx, k, 1, 10, 30, 14); tejado(ctx, k, 0, 3, 32, 8); for (let x = 4; x < 30; x += 7) R(ctx, O, x, 14, 4, 10); }
    // grada inclinada con el casco en construcción (cuadernas a la vista)
    R(ctx, O, 2, 27, 28, 3); R(ctx, k.madera[1], 3, 28, 26, 1);
    ctx.fillStyle = O; ctx.beginPath(); ctx.moveTo(5, 18); ctx.lineTo(28, 18); ctx.lineTo(25, 27); ctx.lineTo(8, 27); ctx.fill();
    const casco = k.era >= 4 ? '#4a4e58' : k.madera[0]; ctx.fillStyle = casco; ctx.beginPath(); ctx.moveTo(6.5, 19); ctx.lineTo(27, 19); ctx.lineTo(24.5, 26); ctx.lineTo(9, 26); ctx.fill();
    for (let x = 9; x < 25; x += 3) R(ctx, O, x, 19, 1, 7); // cuadernas
    if (k.era >= 4) for (let x = 8; x < 26; x += 2) R(ctx, '#9aa0aa', x, 22, 1, 1); // remaches
    if (k.era === 3) R(ctx, '#b8703a', 9, 24, 15, 2); // fondo forrado de cobre
    if (k.era === 5) { ctx.fillStyle = '#c8902c'; ctx.beginPath(); ctx.moveTo(6.5, 19); ctx.lineTo(27, 19); ctx.lineTo(24.5, 26); ctx.lineTo(9, 26); ctx.fill(); R(ctx, '#f2c230', 7, 19, 20, 1); for (let x = 10; x < 25; x += 4) { R(ctx, O, x, 21, 2, 2); R(ctx, '#5fc8f0', x, 21, 1, 1); } } // casco de latón con portillas de éter
    if (k.era >= 4) { R(ctx, O, 1, 12, 2, 16); R(ctx, k.era === 5 ? '#c8902c' : '#6a707c', 1, 12, 1, 16); R(ctx, O, 1, 11, 30, 2); R(ctx, k.era === 5 ? '#f2c230' : '#8a92a0', 2, 11, 28, 1); } // pórtico de acero (o de latón) sobre la grada
    // grúa (pluma de madera o de hierro) con un tablón o una plancha colgando
    const m = k.era >= 3 ? k.metal : k.madera;
    R(ctx, O, 28, 2, 3, 26); R(ctx, m[0], 29, 3, 1, 24); R(ctx, O, 14, 1, 17, 3); R(ctx, m[0], 15, 2, 15, 1); R(ctx, O, 16, 4, 1, 8); R(ctx, k.era >= 4 ? '#5a5e6a' : k.madera[1], 14, 11, 5, 2);
    if (k.era === 5) luzEter(ctx, 16, 22);
    cartel(ctx, k, k.era >= 3 ? 8 : 1, 1, 'ancla');
    return k.era >= 3 ? chimenea(ctx, k, 3, 2, 8) : undefined; // caldera de la sierra de vapor
  },
  cochera(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 30);
    pared(ctx, k, 2, 14, 28, 22); zocalo(ctx, k, 2, 34, 28, 2);
    tejado(ctx, k, 0, 6, 32, 9);
    for (const x of [4, 17]) { R(ctx, O, x, 21, 11, 14); R(ctx, '#2a2218', x + 1, 22, 9, 13); }
    // dentro: carro de mano, carreta, carro de vapor, camión o globo de carga
    if (k.era === 1) { R(ctx, O, 6, 28, 7, 4); R(ctx, k.madera[1], 7, 29, 5, 2); R(ctx, O, 5, 26, 1, 3); circ(ctx, O, 9, 33, 2); }
    else if (k.era === 2) { R(ctx, O, 5, 27, 9, 5); R(ctx, k.madera[1], 6, 28, 7, 3); circ(ctx, O, 7, 33, 2); circ(ctx, O, 12, 33, 2); }
    else if (k.era === 5) { R(ctx, O, 6, 26, 7, 3); R(ctx, k.metal[0], 7, 27, 5, 1); R(ctx, O, 5, 25, 3, 1); R(ctx, O, 11, 25, 3, 1); luzEter(ctx, 9, 30); }
    else { R(ctx, O, 5, 26, 9, 6); R(ctx, k.era === 4 ? '#3a5a8a' : k.metal[0], 6, 27, 7, 4); R(ctx, k.vidrio[0], 11, 27, 2, 2); circ(ctx, O, 7, 33, 1.8); circ(ctx, O, 12, 33, 1.8); }
    caja(ctx, k, 19, 31, 3, 3); caja(ctx, k, 23, 31, 3, 3); caja(ctx, k, 21, 28, 3, 3);
    cartel(ctx, k, 12, 8, 'carro', false);
    return k.era === 3 ? chimenea(ctx, k, 25, 1, 7) : undefined;
  },
  garaje(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    pared(ctx, k, 1, 12, 30, 24, k.era >= 4 ? k.zocalo : k.pared);
    ctx.fillStyle = O; ctx.beginPath(); ctx.arc(16, 15, 15.5, Math.PI, 0); ctx.fill();
    ctx.fillStyle = k.tejado[0]; ctx.beginPath(); ctx.arc(16, 15, 14, Math.PI, 0); ctx.fill();
    for (let a = 1; a < 8; a++) { const t = Math.PI + (a * Math.PI) / 8; R(ctx, k.tejado[2], 16 + Math.cos(t) * 13, 15 + Math.sin(t) * 13, 1, 1); }
    R(ctx, O, 5, 19, 22, 17); R(ctx, '#2a2a30', 6, 20, 20, 16);
    // blindado asomando
    R(ctx, O, 8, 25, 16, 9); R(ctx, '#5a6a3a', 9, 26, 14, 6); R(ctx, '#7a8a4a', 9, 26, 14, 1); R(ctx, O, 12, 22, 8, 4); R(ctx, '#5a6a3a', 13, 23, 6, 2); R(ctx, O, 4, 23, 9, 2);
    for (let x = 9; x < 23; x += 3) circ(ctx, O, x + 1, 34, 1.4);
    luzEter(ctx, 16, 8);
    cartel(ctx, k, 0, 2, 'tanque');
    return;
  },
  hangar(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    ctx.fillStyle = O; ctx.beginPath(); ctx.arc(16, 37, 16, Math.PI, 0); ctx.fill();
    ctx.fillStyle = k.tejado[0]; ctx.beginPath(); ctx.arc(16, 37, 14.5, Math.PI, 0); ctx.fill();
    for (let x = 3; x < 30; x += 4) R(ctx, k.tejado[2], x, 26, 1, 11);
    R(ctx, O, 8, 27, 16, 10); R(ctx, '#2a2a30', 9, 28, 14, 9);
    // dirigible amarrado encima
    ctx.fillStyle = O; ctx.beginPath(); ctx.ellipse(16, 9, 13, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d8b870'; ctx.beginPath(); ctx.ellipse(16, 9, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
    R(ctx, '#f0d898', 7, 6, 14, 1); for (const x of [10, 16, 22]) R(ctx, '#9a7a40', x, 5, 1, 9);
    R(ctx, O, 12, 15, 8, 4); R(ctx, k.metal[0], 13, 16, 6, 2); R(ctx, O, 2, 7, 3, 5); R(ctx, O, 16, 19, 1, 8);
    luzEter(ctx, 16, 32);
    cartel(ctx, k, 23, 22, 'globo', false);
    return;
  },
  // v0.99.150: FORJA DEL ASCENSO (copia de la forja de los Antiguos de la Z4): nave de piedra azulada con un gran yunque
  // de éter delante, chimenea de hielo humeante y runas que brillan. De lado se ve el fuelle; por detrás, el pilón de temple.
  forja_ascenso(ctx: Ctx, k0: Mat) { // v0.99.159: es de la ERA POLAR (era 6): siempre con los materiales polares (v0.99.160: piedra azul, sin nieve)
    const k: Mat = { ...MAT_POLAR, lado: k0.lado };
    suelo(ctx, 1, 37, 30);
    pared(ctx, k, 4, 19, 24, 17);
    zocalo(ctx, k, 4, 34, 24, 2);
    R(ctx, O, 4, 19, 24, 1); for (let x = 6; x < 27; x += 5) R(ctx, '#9ad8ff', x, 22, 2, 1); // friso de runas de escarcha
    const boca = chimenea(ctx, k, 21, 4, 9);
    tejado(ctx, k, 2, 9, 28, 11);
    if (!k.lado) { // frente: portón abierto con el fuego azul y el yunque de los Antiguos
      R(ctx, O, 11, 25, 10, 11); R(ctx, '#1a2a3a', 12, 26, 8, 10); R(ctx, '#3ab4d8', 13, 30, 6, 4); R(ctx, '#bff4ff', 15, 31, 2, 2);
      R(ctx, O, 6, 31, 6, 5); R(ctx, k.metal[0], 7, 32, 4, 2); R(ctx, k.metal[1], 8, 34, 2, 2); // yunque
      R(ctx, '#7fe0ff', 8, 30, 1, 1); R(ctx, '#ffffff', 9, 29, 1, 1);
      cartel(ctx, k, 22, 25, 'espada');
    } else if (k.lado === 2) { // trasera: el pilón de temple y leña apilada
      R(ctx, O, 9, 30, 14, 6); R(ctx, '#5a6a7a', 10, 31, 12, 4); R(ctx, '#9ad8ff', 11, 31, 10, 1);
      ventana(ctx, k, 7, 24, 3, 3); ventana(ctx, k, 22, 24, 3, 3);
    } else { // laterales: el gran fuelle de cuero y la ventana del horno
      R(ctx, O, 6, 27, 9, 7); R(ctx, '#7a5030', 7, 28, 7, 5); R(ctx, '#a8743e', 7, 28, 7, 1); R(ctx, O, 15, 30, 3, 1);
      R(ctx, O, 19, 25, 6, 6); R(ctx, '#3ab4d8', 20, 26, 4, 4); R(ctx, '#bff4ff', 21, 27, 2, 2);
    }
    // v0.99.160: steampunk de fantasía sobre la piedra azul: latón, engranajes, manómetro, tubería de vapor y gárgolas de dragón
    const { gargola, engranaje, manometro } = latonPolar(ctx);
    if (!k.lado) { // frente: engranaje, manómetro sobre el portón con su tubería hasta la chimenea
      engranaje(8, 24, 2); manometro(14, 21); R(ctx, O, 17, 21, 6, 3); R(ctx, LAT, 17, 22, 5, 1); R(ctx, LAT_L, 18, 22, 1, 1);
      gargola(1, 17, -1); gargola(28, 17, 1);
    } else if (k.lado === 2) { // trasera: caldera de latón con remaches y manómetro
      engranaje(16, 25, 2);
      R(ctx, O, 25, 28, 7, 9); R(ctx, LAT, 26, 29, 5, 7); R(ctx, LAT_L, 26, 29, 1, 7); for (let y = 30; y < 36; y += 3) R(ctx, LAT_O, 26, y, 5, 1); manometro(27, 24);
      gargola(1, 17, -1); gargola(28, 17, 1);
    } else { // laterales: engranaje grande en el frontón, tubería que baja entre el fuelle y la ventana, manómetro sobre el fuelle
      engranaje(16, 15, 3); R(ctx, O, 15, 19, 3, 9); R(ctx, LAT, 16, 19, 1, 8); manometro(8, 22);
      gargola(2, 18, -1); gargola(27, 18, 1);
    }
    luzEter(ctx, 16, 15);
    return boca;
  },
  // v0.99.162: AEROPUERTO BOREAL (Era Polar, 6×3 + pista larga aparte): NO es una casita: hangar de BÓVEDA curva de
  // pizarra con costillas de latón (el morro de un crucero asoma por el portón), TORRE DE CONTROL alta y delgada con
  // cabina acristalada, faro de éter y antena, manga de viento y gárgolas-dragón. De lado se ve la nave larga; por detrás, la caldera.
  aeropuerto(ctx: Ctx, k0: Mat) {
    const k: Mat = { ...MAT_POLAR, lado: k0.lado };
    const { gargola, engranaje, manometro } = latonPolar(ctx);
    suelo(ctx, 0, 37, 32);
    const lado = k.lado ?? 0;
    // media elipse pixelada (sin bordes borrosos): filas de rectángulos
    const cupula = (cx: number, base: number, rx: number, ry: number, c: string) => { for (let y = 0; y < ry; y++) { const f = (ry - y - 0.5) / ry, hw = Math.round(rx * Math.sqrt(Math.max(0, 1 - f * f))); if (hw > 0) R(ctx, c, cx - hw, base - ry + y, hw * 2, 1); } };
    // --- hangar ---
    if (lado === 0 || lado === 2) { // bóveda vista de frente (o de espaldas): media elipse
      const cx = 11, base = 23, rx = 11, ry = 13;
      cupula(cx, base, rx + 1, ry + 1, O); cupula(cx, base, rx, ry, k.tejado[0]); cupula(cx - 1, base - 1, rx - 4, ry - 3, k.tejado[1]); cupula(cx - 3, base - 4, 3, ry - 6, k.metal[2]);
      for (const a of [0.2, 0.4, 0.6, 0.8]) { const ang = Math.PI + a * Math.PI; R(ctx, LAT_O, Math.round(cx + Math.cos(ang) * (rx - 1)), Math.round(base + Math.sin(ang) * (ry - 1)), 2, 2); } // remaches de latón
      pared(ctx, k, 0, 23, 22, 13); zocalo(ctx, k, 0, 34, 22, 2);
      R(ctx, LAT, 0, 22, 22, 1); R(ctx, LAT_L, 0, 22, 22, 0.5);
      if (lado === 0) { // portón en arco con el morro del crucero boreal
        cupula(11, 26, 7, 6, O); R(ctx, O, 4, 26, 14, 10); cupula(11, 26, 6, 5, '#162230'); R(ctx, '#162230', 5, 26, 12, 10);
        cupula(11, 28, 5, 4, k.metal[2]); R(ctx, k.metal[2], 6, 28, 10, 3); cupula(10, 28, 4, 3, k.metal[0]); R(ctx, k.metal[0], 6, 28, 8, 1); R(ctx, k.metal[1], 8, 25, 3, 1); // morro del dirigible
        R(ctx, LAT, 6, 28, 10, 1); R(ctx, '#9ad8ff', 10, 31, 2, 1); R(ctx, O, 9, 32, 4, 3); R(ctx, LAT_O, 10, 33, 2, 1); // aro de latón y barquilla
        for (const x of [4, 17]) { R(ctx, LAT_O, x, 26, 1, 10); } R(ctx, LAT, 4, 35, 14, 1); // carriles del portón
        engranaje(11, 15, 2);
      } else { // trasera: caldera de latón y talleres
        ventana(ctx, k, 3, 26, 4, 4); ventana(ctx, k, 15, 26, 4, 4);
        R(ctx, O, 8, 26, 7, 10); R(ctx, LAT, 9, 27, 5, 8); R(ctx, LAT_L, 9, 27, 1, 8); for (let y = 29; y < 35; y += 3) R(ctx, LAT_O, 9, y, 5, 1); manometro(10, 22);
        engranaje(11, 15, 2);
      }
      gargola(-1, 20, -1); gargola(20, 20, 1);
    } else { // de lado: la nave larga con la bóveda vista de perfil (lomo redondeado) y costillas de latón
      R(ctx, O, 0, 14, 23, 10); R(ctx, O, 1, 12, 21, 2); R(ctx, O, 3, 11, 17, 1); // lomo redondeado
      R(ctx, k.tejado[0], 1, 15, 21, 8); R(ctx, k.tejado[0], 2, 13, 19, 2); R(ctx, k.tejado[1], 4, 12, 15, 1); R(ctx, k.tejado[1], 2, 14, 19, 2); R(ctx, k.tejado[2], 1, 21, 21, 2);
      for (let x = 3; x < 22; x += 4) { R(ctx, LAT_O, x, x < 4 || x > 18 ? 14 : 12, 1, x < 4 || x > 18 ? 9 : 11); R(ctx, LAT_L, x, 14, 1, 1); } // costillas
      pared(ctx, k, 0, 23, 22, 13); zocalo(ctx, k, 0, 34, 22, 2); R(ctx, LAT, 0, 23, 22, 1);
      for (const x of [2, 8, 14]) ventana(ctx, k, x, 26, 4, 4);
      manometro(19, 27); R(ctx, O, 1, 31, 20, 2); R(ctx, LAT, 1, 31, 20, 1); // tubería de vapor a lo largo
      gargola(-1, 21, -1);
    }
    // --- torre de control (siempre a la derecha del dibujo) ---
    pared(ctx, k, 23, 12, 6, 24); zocalo(ctx, k, 22, 33, 8, 3);
    for (const y of [17, 24, 30]) { R(ctx, O, 22, y, 8, 2); R(ctx, LAT, 23, y, 6, 1); } // aros de latón
    R(ctx, O, 20, 4, 12, 9); R(ctx, k.zocalo[1], 21, 5, 10, 7); // cabina
    for (const x of [22, 25, 28]) { R(ctx, k.vidrio[1], x, 6, 2, 4); R(ctx, k.vidrio[0], x, 6, 2, 3); }
    R(ctx, LAT, 20, 11, 12, 1); R(ctx, O, 21, 2, 10, 2); R(ctx, k.tejado[1], 22, 2, 8, 2); // tejadillo
    R(ctx, O, 25, 0, 2, 3); R(ctx, LAT_L, 25, 0, 2, 1); // pináculo del faro
    if (lado !== 2) manometro(24, 20);
    gargola(30, 9, 1);
    // manga de viento en su mástil (y el faro de éter que guía a los cruceros)
    R(ctx, O, 30, 14, 1, 22); R(ctx, '#ff7a2a', 31, 14, 1, 3); R(ctx, '#f4f1ea', 31, 15, 1, 1);
    luzEter(ctx, 26, 1);
    return;
  },
  // v0.99.165: FÁBRICA DE AUTÓMATAS (3×3): nave de vapor con tejado de dientes de sierra acristalado y una gran TORRE-CHIMENEA
  // con esfera de reloj; un autómata de guardia en el portón y engranajes en el muro. Con los materiales de la era (3-5).
  fabrica_automatas(ctx: Ctx, k: Mat) {
    const lado = k.lado ?? 0;
    suelo(ctx, 0, 37, 32);
    const boca = chimenea(ctx, k, 24, 1, 12, 5);
    R(ctx, O, 22, 12, 9, 25); pared(ctx, k, 23, 13, 7, 24, k.zocalo); // torre
    circ(ctx, O, 26.5, 18, 4); circ(ctx, '#f4ecd8', 26.5, 18, 3); R(ctx, O, 26, 16, 1, 3); R(ctx, O, 26, 18, 2, 1); // reloj
    pared(ctx, k, 1, 20, 22, 17); zocalo(ctx, k, 1, 34, 22, 3);
    for (let x = 1; x < 23; x += 7) { for (let y = 0; y < 7; y++) R(ctx, O, x, 13 + y, Math.min(7, y + 2), 1); for (let y = 1; y < 7; y++) R(ctx, k.tejado[1], x + 1, 13 + y, Math.min(6, y), 1); R(ctx, k.vidrio[0], x + 6, 14, 1, 6); }
    if (lado === 0) {
      puerta(ctx, k, 8, 27, 7, 10);
      R(ctx, O, 16, 26, 5, 11); R(ctx, k.metal[0], 17, 27, 3, 4); R(ctx, '#ff6a2a', 17, 28, 1, 1); R(ctx, '#ff6a2a', 19, 28, 1, 1); R(ctx, k.metal[2], 17, 31, 3, 3); R(ctx, O, 17, 34, 1, 3); R(ctx, O, 19, 34, 1, 3); // autómata de guardia
      rueda(ctx, k, 4, 24, 2);
    } else if (lado === 2) { ventana(ctx, k, 4, 25, 4, 4); ventana(ctx, k, 13, 25, 4, 4); barril(ctx, k, 3, 31); }
    else { ventana(ctx, k, 5, 25, 5, 4); rueda(ctx, k, 16, 27, 3); }
    if (k.era >= 5) luzEter(ctx, 26.5, 26); else farol(ctx, k, 23, 27);
    cartel(ctx, k, 2, 20, 'engranaje', false);
    return boca;
  },
  // v0.99.165: ASTILLERO DE ZEPELINES (5×2): cobertizo larguísimo y bajo, de bóveda alargada, abierto por un extremo con el
  // morro del globo asomando; una torre de amarre pequeña al otro lado. Nada de casita: es casi todo techo curvo.
  taller_zepelines(ctx: Ctx, k: Mat) {
    const lado = k.lado ?? 0;
    suelo(ctx, 0, 37, 32);
    // bóveda alargada (de frente se ve larga; de lado, su boca redonda)
    if (lado === 0 || lado === 2) {
      R(ctx, O, 1, 24, 30, 13); R(ctx, O, 2, 22, 28, 2); R(ctx, O, 4, 21, 24, 1);
      R(ctx, k.tejado[0], 2, 24, 28, 9); R(ctx, k.tejado[1], 3, 23, 26, 2); R(ctx, k.tejado[1], 5, 22, 22, 1);
      for (let x = 4; x < 29; x += 4) R(ctx, k.madera[2], x, 23, 1, 10);
      pared(ctx, k, 2, 33, 28, 4, k.madera);
      if (lado === 0) { R(ctx, O, 24, 26, 7, 11); R(ctx, '#1a2230', 25, 27, 6, 10); R(ctx, k.metal[1], 25, 28, 5, 5); R(ctx, '#c8902c', 25, 30, 5, 1); } // boca con el morro del globo
      else ventana(ctx, k, 13, 33, 5, 3);
    } else {
      for (let y = 0; y < 14; y++) { const f = (13.5 - y) / 14, hw = Math.round(13 * Math.sqrt(Math.max(0, 1 - f * f))); R(ctx, O, 16 - hw - 1, 23 + y, hw * 2 + 2, 1); R(ctx, k.tejado[y < 4 ? 1 : 0], 16 - hw, 23 + y, hw * 2, 1); }
      if (lado === 1) { for (let y = 0; y < 10; y++) { const f = (9.5 - y) / 10, hw = Math.round(9 * Math.sqrt(Math.max(0, 1 - f * f))); R(ctx, '#1a2230', 16 - hw, 27 + y, hw * 2, 1); } circ(ctx, k.metal[1], 16, 31, 5); R(ctx, '#c8902c', 11, 31, 10, 1); }
    }
    // torre de amarre
    const mx = lado === 2 ? 26 : 3;
    R(ctx, O, mx, 10, 3, 14); R(ctx, k.metal[0], mx + 1, 11, 1, 12); R(ctx, O, mx - 1, 8, 5, 3); R(ctx, '#c8902c', mx, 9, 3, 1);
    banderin(ctx, k, mx + 1, 2, 6);
    if (k.era >= 5) luzEter(ctx, mx + 1, 7);
    return;
  },
  // v0.99.166: SANTUARIO DEL NORTE (3×3, polar): NO es una casa: círculo de MENHIRES de piedra azul con runas, un OBELISCO
  // central con aros de latón y un cristal de aurora en la punta, braseros de latón con fuego azul y gárgolas-dragón.
  santuario_norte(ctx: Ctx, k0: Mat) {
    const k: Mat = { ...MAT_POLAR, lado: k0.lado };
    const { gargola, engranaje } = latonPolar(ctx);
    const lado = k.lado ?? 0;
    suelo(ctx, 0, 37, 32);
    R(ctx, O, 1, 33, 30, 4); R(ctx, k.zocalo[1], 2, 33, 28, 3); R(ctx, k.zocalo[0], 2, 35, 28, 1); // losa circular
    const menhir = (x: number, y: number, h: number, runa: boolean) => { R(ctx, O, x - 1, y - 1, 6, h + 1); R(ctx, k.pared[0], x, y, 4, h); R(ctx, k.pared[1], x, y, 1, h); R(ctx, k.pared[2], x + 3, y, 1, h); R(ctx, k.pared[1], x + 1, y - 1, 2, 1); if (runa) { R(ctx, '#9ad8ff', x + 1, y + 3, 2, 1); R(ctx, '#9ad8ff', x + 2, y + 4, 1, 2); } };
    // menhires de detrás (más bajos), luego el obelisco, luego los de delante
    const atras: [number, number][] = lado % 2 ? [[4, 22], [24, 22]] : [[3, 21], [11, 19], [17, 19], [25, 21]];
    for (const [x, y] of atras) menhir(x, y, 33 - y, true);
    R(ctx, O, 13, 4, 6, 30); R(ctx, k.pared[1], 14, 5, 4, 29); R(ctx, k.pared[2], 17, 5, 1, 29); // obelisco
    for (const y of [10, 18, 26]) { R(ctx, O, 12, y, 8, 2); R(ctx, LAT, 13, y, 6, 1); }
    R(ctx, O, 14, 0, 4, 5); R(ctx, '#7affc8', 15, 1, 2, 3); R(ctx, '#e8fff4', 15, 1, 1, 1); // cristal de aurora
    if (lado === 0 || lado === 2) engranaje(16, 22, 2);
    const delante: [number, number][] = lado % 2 ? [[9, 27], [19, 27]] : [[1, 27], [27, 27]];
    for (const [x, y] of delante) menhir(x, y, 36 - y, lado !== 2);
    // braseros de latón con fuego azul
    for (const x of lado % 2 ? [4, 26] : [8, 22]) { R(ctx, O, x - 1, 29, 5, 6); R(ctx, LAT, x, 30, 3, 2); R(ctx, LAT_O, x + 1, 32, 1, 2); R(ctx, '#3ab4d8', x, 27, 3, 3); R(ctx, '#bff4ff', x + 1, 27, 1, 2); }
    if (lado === 2) { R(ctx, O, 11, 30, 10, 4); R(ctx, k.zocalo[1], 12, 31, 8, 2); } // altar de ofrendas detrás
    gargola(11, 13, -1); gargola(18, 13, 1);
    luzEter(ctx, 16, 2);
    return;
  },
  // v0.99.169: PABELLÓN DE LAS PRINCESAS (4×3, polar): NO es una casa: un JARDÍN DE INVIERNO con una gran CÚPULA DE CRISTAL
  // sobre costillas de latón (dentro se ven las flores raras del ramo) y, a un lado, una TORRE FINA de piedra azul con un
  // mirador y una aguja con estandarte. Detrás, la caldera que calienta el invernadero.
  pabellon_princesas(ctx: Ctx, k0: Mat) {
    const k: Mat = { ...MAT_POLAR, lado: k0.lado };
    const { gargola, engranaje, manometro } = latonPolar(ctx);
    const lado = k.lado ?? 0, lat = lado % 2 === 1;
    const cupula = (cx: number, base: number, rx: number, ry: number, c: string) => { for (let y = 0; y < ry; y++) { const f = (ry - y - 0.5) / ry, hw = Math.round(rx * Math.sqrt(Math.max(0, 1 - f * f))); if (hw > 0) R(ctx, c, cx - hw, base - ry + y, hw * 2, 1); } };
    suelo(ctx, 0, 37, 32);
    // la torre (detrás en los lados; a la derecha de frente, a la izquierda por detrás)
    const tx = lat ? 14 : lado === 2 ? 2 : 24, tw = lat ? 6 : 6;
    R(ctx, O, tx - 1, 5, tw + 2, 32); R(ctx, k.pared[0], tx, 6, tw, 31); R(ctx, k.pared[1], tx, 6, 1, 31); R(ctx, k.pared[2], tx + tw - 1, 6, 1, 31);
    for (const y of [12, 20, 28]) R(ctx, k.pared[2], tx, y, tw, 1);
    R(ctx, O, tx - 2, 8, tw + 4, 3); R(ctx, LAT, tx - 1, 9, tw + 2, 1); // mirador
    R(ctx, O, tx + 2, 14, 2, 4); R(ctx, '#bfeaff', tx + 2, 15, 2, 2); // ventana
    R(ctx, O, tx + 1, 3, tw - 2, 5); R(ctx, k.tejado[0], tx + 2, 4, tw - 4, 4); // tejadillo de la aguja
    R(ctx, LAT, tx + 2, 0, 2, 2); R(ctx, O, tx + 3, -2, 1, 3);
    banderin(ctx, k, tx + 3, 0, 5, '#9ad8ff');
    // zócalo de piedra azul del invernadero
    const gx = lat ? 4 : lado === 2 ? 9 : 1, gw = lat ? 24 : 22, cx = gx + gw / 2;
    R(ctx, O, gx - 1, 28, gw + 2, 9); R(ctx, k.zocalo[1], gx, 29, gw, 7); R(ctx, k.zocalo[0], gx, 29, gw, 1);
    // la cúpula de cristal con costillas de latón
    cupula(cx, 29, gw / 2 + 1, 19, O); cupula(cx, 29, gw / 2, 18, '#8ac8e8'); cupula(cx - 2, 27, gw / 2 - 4, 14, '#b8e4f8');
    for (const dx of [-0.66, -0.33, 0, 0.33, 0.66]) { const x = Math.round(cx + dx * gw / 2), h = Math.round(18 * Math.sqrt(1 - dx * dx)); R(ctx, LAT_O, x, 29 - h, 1, h); }
    for (const y of [16, 22]) { const f = (29 - y) / 18, hw = Math.round(gw / 2 * Math.sqrt(Math.max(0, 1 - f * f))); R(ctx, LAT, cx - hw, y, hw * 2, 1); }
    R(ctx, O, cx - 2, 8, 4, 3); R(ctx, LAT, cx - 1, 9, 2, 1); R(ctx, '#7affc8', cx - 1, 7, 2, 2); // linterna de la cúpula
    // flores raras dentro (se ven a través del cristal)
    const flores = ['#5ac8ff', '#ff6a3a', '#c8a0ff', '#ff3a5a', '#ffffff', '#7affc8'];
    for (let i = 0; i < 7; i++) { const x = gx + 3 + i * Math.floor((gw - 6) / 6); R(ctx, '#3a7a5a', x, 24, 1, 5); R(ctx, flores[i % 6], x - 1, 22 + (i % 2), 3, 2); R(ctx, '#ffffff', x, 22 + (i % 2), 1, 1); }
    R(ctx, '#ffffff', cx - gw / 4, 14, 1, 4); R(ctx, '#ffffff', cx - gw / 4 + 1, 12, 1, 2); // brillo del cristal
    if (lado === 0) { R(ctx, O, cx - 3, 29, 6, 8); R(ctx, LAT_O, cx - 2, 30, 4, 7); R(ctx, '#b8e4f8', cx - 1, 31, 2, 5); farol(ctx, k, cx - 6, 30); farol(ctx, k, cx + 5, 30); gargola(gx, 27, -1); }
    if (lado === 2) { R(ctx, O, gx + gw - 8, 24, 8, 13); R(ctx, LAT, gx + gw - 7, 25, 6, 11); R(ctx, LAT_O, gx + gw - 7, 32, 6, 1); manometro(gx + gw - 4, 28); tubo(ctx, k, gx + gw - 7, 22, 6, 0); }
    if (lat) { engranaje(gx + 4, 32, 2); engranaje(gx + gw - 4, 32, 2); }
    luzEter(ctx, cx, 5);
    return;
  },
  pozo_eter(ctx: Ctx, k: Mat) {
    suelo(ctx, 2, 37, 28);
    // torre de perforación de latón
    ctx.strokeStyle = O; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(6, 36); ctx.lineTo(13, 2); ctx.lineTo(19, 2); ctx.lineTo(26, 36); ctx.stroke();
    ctx.strokeStyle = k.metal[0]; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(6, 36); ctx.lineTo(13, 2); ctx.lineTo(19, 2); ctx.lineTo(26, 36); ctx.stroke();
    for (const y of [10, 18, 26]) { const d = (y - 2) * 7 / 34; R(ctx, O, 13 - d, y, 6 + 2 * d, 1); }
    // pozo brillante
    R(ctx, O, 9, 29, 14, 8); R(ctx, k.zocalo[0], 10, 30, 12, 6); R(ctx, '#3ab4d8', 12, 30, 8, 2); R(ctx, '#bff4ff', 14, 30, 4, 1);
    R(ctx, 'rgba(127,224,255,0.35)', 12, 12, 8, 18); R(ctx, '#7fe0ff', 15, 14, 2, 16);
    tubo(ctx, k, 24, 22, 13, 0); R(ctx, O, 25, 30, 7, 7); R(ctx, '#3ab4d8', 26, 31, 5, 5); R(ctx, k.metal[1], 26, 31, 5, 1);
    luzEter(ctx, 16, 2);
    cartel(ctx, k, 0, 14, 'eter');
    return;
  },
  // v0.99.59: FORTALEZA COLONIAL (empalizada → fuerte de piedra → bastión de vapor → fortaleza de hierro → ciudadela de éter)
  colonia(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    const muro = k.era === 1 ? k.madera : k.era >= 4 ? k.metal : k.zocalo;
    // muralla baja delante con almenas o estacas
    R(ctx, O, 0, 24, 32, 13); R(ctx, muro[0], 1, 25, 30, 11); R(ctx, muro[1], 1, 25, 30, 1);
    if (k.era === 1) for (let x = 1; x < 31; x += 3) { R(ctx, O, x, 20, 3, 5); R(ctx, k.madera[1], x + 1, 21, 1, 4); R(ctx, O, x + 1, 19, 1, 1); } // estacas afiladas
    else for (let x = 1; x < 31; x += 4) { R(ctx, O, x, 21, 3, 4); R(ctx, muro[0], x + 1, 22, 1, 3); }
    // torre del homenaje detrás y dos torres de esquina
    pared(ctx, k, 9, 6, 14, 18); tejado(ctx, k, 8, 1, 16, 6); ventana(ctx, k, 14, 11, 3, 4);
    for (const x of [0, 25]) { R(ctx, O, x, 12, 7, 25); R(ctx, muro[0], x + 1, 13, 5, 23); R(ctx, muro[1], x + 1, 13, 1, 23); for (let a = x; a < x + 7; a += 2) R(ctx, O, a, 10, 1, 2); R(ctx, O, x + 2, 18, 2, 3); }
    // portón
    R(ctx, O, 12, 27, 8, 10); R(ctx, k.era >= 4 ? '#3a3e46' : k.madera[0], 13, 28, 6, 9); R(ctx, k.metal[0], 13, 31, 6, 1);
    R(ctx, O, 16, 0, 1, 9); banderin(ctx, k, 16, 0, 5, '#7a5a8a');
    if (k.era >= 3) { farol(ctx, k, 10, 29); farol(ctx, k, 22, 29); }
    if (k.era >= 3 && k.era <= 4) { R(ctx, O, 26, 6, 4, 6); R(ctx, k.metal[0], 27, 7, 2, 5); } // chimenea del bastión
    if (k.era === 5) { luzEter(ctx, 3, 9); luzEter(ctx, 28, 9); }
    cartel(ctx, k, 0, 1, 'bandera');
    return k.era >= 3 && k.era <= 4 ? [28, 5] : undefined;
  },
  mina_yac(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 30);
    minaColina(ctx, k, ['#b8a890', '#e8dcc8']);
    R(ctx, O, 12, 32, 8, 5); R(ctx, k.era >= 3 ? k.metal[0] : k.madera[1], 13, 33, 6, 2); R(ctx, '#8a8a90', 13, 31, 6, 2); R(ctx, O, 13, 36, 2, 1); R(ctx, O, 17, 36, 2, 1);
    if (k.era === 4) { R(ctx, '#c83a2a', 5, 21, 1, 3); R(ctx, '#c83a2a', 7, 21, 1, 3); } // dinamita
    cartel(ctx, k, 1, 4, 'pico');
    return;
  },
} satisfies Partial<Record<TipoEd, Fachada>>;
void banderin;
