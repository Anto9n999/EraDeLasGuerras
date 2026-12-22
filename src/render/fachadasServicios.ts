// v0.99.52 — EDIFICIOS DE SERVICIOS rehechos con el kit: agua, comida, fe, ocio, salud, orden, gobierno y saber.
// Cada era con sus materiales y un detalle propio, y un cartel con lo que es (salvo farola, estatua y parque, que se ven solos).
import type { TipoEd } from '../juego/economia';
import { type Ctx, type Mat, O, R, suelo, pared, zocalo, tejado, ventana, puerta, chimenea, tubo, farol, banderin, cartel, barril, caja, rueda, luzEter } from './kit';
import type { Fachada } from './fachadas';

const px = (ctx: Ctx, c: string, x: number, y: number) => R(ctx, c, x, y, 1, 1);
const circ = (ctx: Ctx, c: string, x: number, y: number, r: number) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
const elipse = (ctx: Ctx, c: string, x: number, y: number, rx: number, ry: number) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); };

/** Árbol redondo (o pino en la era tribal). */
function arbol(ctx: Ctx, x: number, y: number, r = 5, eter = false) {
  R(ctx, O, x - 1, y, 3, r + 3); R(ctx, '#7a4e2a', x, y, 1, r + 2);
  circ(ctx, O, x, y - 1, r + 1); circ(ctx, eter ? '#3a9a8a' : '#3e7a2e', x, y - 1, r); circ(ctx, eter ? '#6ad8c0' : '#5aa040', x - 1, y - 2, r - 2); px(ctx, eter ? '#bff4ff' : '#8ac860', x - 2, y - 4);
}
/** Cúpula (semicírculo) con remate. */
function cupula(ctx: Ctx, k: Mat, x: number, y: number, r: number, color = k.era === 4 ? k.metal : k.era === 5 ? k.tejado : k.era === 3 ? k.metal : k.zocalo) {
  ctx.fillStyle = O; ctx.beginPath(); ctx.arc(x, y, r + 1, Math.PI, 0); ctx.fill();
  ctx.fillStyle = color[0]; ctx.beginPath(); ctx.arc(x, y, r, Math.PI, 0); ctx.fill();
  ctx.fillStyle = color[1]; ctx.beginPath(); ctx.arc(x - r / 3, y - r / 3, r / 3, 0, Math.PI * 2); ctx.fill();
  R(ctx, O, x - r - 1, y, 2 * r + 2, 1); R(ctx, O, x - 0.5, y - r - 3, 1, 3); px(ctx, k.adorno[1], x - 0.5, y - r - 4);
}
/** Columnas clásicas delante de una fachada. */
function columnas(ctx: Ctx, xs: number[], y: number, h: number) {
  for (const x of xs) { R(ctx, O, x - 1, y, 5, h); R(ctx, '#ece4d4', x, y, 3, h); R(ctx, '#bcb2a0', x + 2, y, 1, h); R(ctx, '#ffffff', x, y, 1, h); }
}
/** Frontón triangular. */
function fronton(ctx: Ctx, k: Mat, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = O; ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x + w / 2, y); ctx.lineTo(x + w, y + h); ctx.fill();
  ctx.fillStyle = k.era >= 4 ? k.zocalo[0] : k.tejado[0]; ctx.beginPath(); ctx.moveTo(x + 2, y + h - 1); ctx.lineTo(x + w / 2, y + 1.5); ctx.lineTo(x + w - 2, y + h - 1); ctx.fill();
  R(ctx, O, x, y + h, w, 2); R(ctx, k.zocalo[1], x + 1, y + h, w - 2, 1);
}
/** Reloj redondo en la fachada. */
function reloj(ctx: Ctx, k: Mat, x: number, y: number, r = 3) {
  circ(ctx, O, x, y, r + 1); circ(ctx, k.era === 5 ? '#e6f8ff' : '#f4ecd8', x, y, r);
  R(ctx, O, x - 0.5, y - r + 1, 1, r - 1); R(ctx, O, x - 0.5, y - 0.5, r - 1, 1);
}
/** Suelo empedrado (plaza). */
function empedrado(ctx: Ctx, k: Mat, x: number, y: number, w: number, h: number) {
  R(ctx, O, x, y, w, h); const [b, l, s] = k.era === 1 ? ['#a8865a', '#c0a070', '#8a6a44'] : k.zocalo;
  R(ctx, b, x + 1, y + 1, w - 2, h - 2);
  for (let yy = y + 2; yy < y + h - 1; yy += 3) for (let xx = x + 2 + ((yy / 3) % 2 ? 2 : 0); xx < x + w - 2; xx += 4) { px(ctx, l, xx, yy); px(ctx, s, xx + 1, yy + 1); }
}
/** Casa con tejado: muro, zócalo y tejado. Devuelve la chimenea si `chim`. */
function casona(ctx: Ctx, k: Mat, x: number, y: number, w: number, h: number, th: number, chim?: number): [number, number] | undefined {
  let b: [number, number] | undefined;
  if (chim !== undefined && k.era >= 2) b = chimenea(ctx, k, chim, y - th - 2, 7);
  pared(ctx, k, x, y, w, h);
  if (k.era > 1) zocalo(ctx, k, x, y + h - 2, w, 2);
  tejado(ctx, k, x - 2, y - th + 1, w + 4, th);
  return b;
}

export const FACHADAS_SERVICIOS = {
  fuente(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 30);
    empedrado(ctx, k, 0, 26, 32, 11);
    if (k.era === 1) { // pozo de piedra con tejadillo y cubo
      elipse(ctx, O, 16, 28, 10, 5); elipse(ctx, '#8a8072', 16, 28, 9, 4); elipse(ctx, '#1e3a5a', 16, 27, 6, 2.5);
      for (const x of [7, 24]) { R(ctx, O, x, 12, 2, 16); R(ctx, k.madera[1], x, 13, 1, 14); }
      tejado(ctx, k, 4, 7, 24, 7); R(ctx, O, 9, 15, 15, 1); R(ctx, O, 16, 16, 1, 6); R(ctx, O, 14, 21, 5, 4); R(ctx, k.madera[1], 15, 22, 3, 2);
    } else if (k.era === 4) { // depósito de agua sobre patas de acero
      for (const x of [7, 24]) { R(ctx, O, x, 14, 2, 22); R(ctx, k.metal[1], x, 15, 1, 20); }
      R(ctx, O, 8, 24, 17, 1); R(ctx, O, 8, 30, 17, 1);
      R(ctx, O, 5, 3, 22, 13); R(ctx, '#7a8088', 6, 4, 20, 11); R(ctx, '#a8aeb6', 6, 4, 3, 11); for (let y = 6; y < 15; y += 3) R(ctx, '#5a5f66', 6, y, 20, 1);
      R(ctx, O, 4, 1, 24, 3); R(ctx, '#5a5f66', 5, 2, 22, 1); R(ctx, O, 15, 16, 2, 14); R(ctx, '#5aa8e8', 15, 31, 2, 5);
    } else {
      elipse(ctx, O, 16, 31, 13, 5); elipse(ctx, k.era === 5 ? k.zocalo[1] : '#e8e0d0', 16, 30, 12, 4); elipse(ctx, k.era === 5 ? '#3ab4d8' : '#3a7ab8', 16, 30, 10, 3);
      R(ctx, O, 14, 15, 4, 15); R(ctx, k.era === 3 ? k.metal[0] : '#e8e0d0', 15, 16, 2, 14);
      elipse(ctx, O, 16, 16, 6, 2.5); elipse(ctx, k.era === 3 ? k.metal[0] : '#e8e0d0', 16, 16, 5, 1.5);
      const ag = k.era === 5 ? '#bff4ff' : '#9ad4f4';
      for (const dx of [-5, 5]) { R(ctx, ag, 16 + dx, 17, 1, 3); R(ctx, ag, 16 + dx * 1.3, 20, 1, 8); }
      R(ctx, ag, 15, 9, 2, 6); px(ctx, '#ffffff', 15, 9);
      if (k.era === 3) { tubo(ctx, k, 3, 18, 12, 10); rueda(ctx, k, 4, 16, 2); return [4, 13] as [number, number]; }
      if (k.era === 5) { luzEter(ctx, 16, 8); luzEter(ctx, 6, 29); luzEter(ctx, 26, 29); }
    }
    cartel(ctx, k, 0, 4, 'gota');
    return;
  },
  // v0.99.55: molino (molino de viento → aceña → molino de vapor → harinera de rodillos → molino de éter)
  molino(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 30);
    let boca: [number, number] | undefined;
    if (k.era <= 1 || k.era === 5) { // torre con aspas
      ctx.fillStyle = O; ctx.beginPath(); ctx.moveTo(8, 36); ctx.lineTo(11, 12); ctx.lineTo(21, 12); ctx.lineTo(24, 36); ctx.fill();
      ctx.fillStyle = k.pared[0]; ctx.beginPath(); ctx.moveTo(9.5, 35); ctx.lineTo(12, 13); ctx.lineTo(20, 13); ctx.lineTo(22.5, 35); ctx.fill();
      R(ctx, k.pared[1], 19, 14, 2, 21); tejado(ctx, k, 9, 6, 14, 8);
      puerta(ctx, k, 14, 29, 4, 6); ventana(ctx, k, 15, 20, 2, 3);
      const t = k.era === 5 ? '#5fc8f0' : '#f0e8d0', m = k.era === 5 ? '#b8862c' : '#7a4e2a'; // aspas en cruz con lona
      if (k.aspa === undefined) {
      R(ctx, O, 15, 0, 3, 23); R(ctx, O, 4, 9, 25, 3); R(ctx, m, 16, 1, 1, 21); R(ctx, m, 5, 10, 23, 1);
      R(ctx, O, 17, 0, 4, 9); R(ctx, t, 18, 1, 2, 7); R(ctx, O, 12, 13, 4, 9); R(ctx, t, 13, 14, 2, 7);
      R(ctx, O, 4, 6, 9, 4); R(ctx, t, 5, 7, 7, 2); R(ctx, O, 20, 11, 9, 4); R(ctx, t, 21, 12, 7, 2);
      } else aspasGiro(ctx, k.aspa, t, m); // v0.99.279: las aspas giran (6 fases de 15 grados)
      R(ctx, O, 15, 9, 3, 3); R(ctx, k.adorno[0], 16, 10, 1, 1);
      if (k.era === 5) { luzEter(ctx, 16, 10); tubo(ctx, k, 24, 22, 13); }
    } else if (k.era === 2) { // aceña: casa de piedra junto al agua con la rueda
      R(ctx, '#3a6aa0', 0, 33, 12, 4); R(ctx, '#9ad0f0', 1, 33, 4, 1);
      pared(ctx, k, 10, 16, 20, 20); tejado(ctx, k, 8, 8, 24, 9); puerta(ctx, k, 22, 29, 4, 6); ventana(ctx, k, 14, 21, 3, 3);
      rueda(ctx, k, 7, 27, 7);
    } else { // vapor y harinera: nave con silos y chimenea
      pared(ctx, k, 2, 16, 18, 20); tejado(ctx, k, 0, 9, 22, 8); puerta(ctx, k, 8, 28, 5, 7); for (const x of [4, 15]) ventana(ctx, k, x, 20, 3, 3);
      for (const x of [21, 26]) { R(ctx, O, x, 12, 6, 25); R(ctx, k.metal[0], x + 1, 13, 4, 23); R(ctx, k.metal[1], x + 1, 13, 1, 23); R(ctx, O, x, 11, 6, 2); }
      if (k.era === 4) R(ctx, O, 20, 16, 12, 1);
      boca = chimenea(ctx, k, 14, 4, 6);
    }
    const mol = k.era <= 1 || k.era === 5;
    cartel(ctx, k, k.era === 2 ? 17 : mol ? 23 : 2, k.era === 2 ? 2 : mol ? 24 : 7, 'trigo', false);
    if (!mol) for (const x of [26, 29]) { R(ctx, O, x, 31, 3, 5); R(ctx, '#e8dcb8', x, 32, 2, 3); } // sacos de harina
    else { R(ctx, O, 2, 31, 4, 5); R(ctx, '#e8dcb8', 3, 32, 2, 3); }
    return boca;
  },
  // v0.99.55: escuela (escuela de la aldea → de gramática → de vapor → instituto → academia del éter)
  escuela(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    pared(ctx, k, 2, 18, 28, 18); if (k.era > 1) zocalo(ctx, k, 1, 34, 30, 2);
    tejado(ctx, k, 0, 10, 32, 9);
    // campanario (delante del tejado)
    pared(ctx, k, 21, 4, 7, 14); tejado(ctx, k, 20, 0, 9, 5); R(ctx, O, 23, 6, 3, 4); R(ctx, k.era >= 4 ? k.metal[0] : '#d8b040', 24, 7, 1, 3);
    puerta(ctx, k, 14, 28, 4, 6);
    for (const x of [4, 9, 20, 25]) ventana(ctx, k, x, 22, 3, k.era >= 3 ? 5 : 4);
    cartel(ctx, k, 5, 8, 'pizarra', false);
    // patio: pupitre o pelota y niños
    for (const [x, c] of [[1, '#d8432e'], [29, '#3a8ad8']] as const) { R(ctx, O, x, 31, 3, 6); R(ctx, c, x, 32, 2, 3); R(ctx, '#e8c8a0', x, 30, 2, 2); }
    if (k.era >= 3) farol(ctx, k, 11, 29);
    if (k.era === 5) luzEter(ctx, 16, 8);
    return;
  },
  // v0.99.58: posada (de caminantes → venta → fonda de vapor → hotel de la estación → gran hotel del éter)
  posada(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    const alto = k.era >= 4;
    const b = casona(ctx, k, 2, alto ? 8 : 14, 26, alto ? 28 : 22, 9, 22);
    for (const x of [5, 11, 19]) ventana(ctx, k, x, alto ? 14 : 20, 3, 3);
    if (alto) for (const x of [5, 11, 19]) ventana(ctx, k, x, 21, 3, 3);
    if (k.era >= 2) { R(ctx, O, 3, 27, 24, 1); R(ctx, k.madera[1], 4, 27, 22, 1); for (const x of [4, 14, 25]) R(ctx, O, x, 28, 1, 6); } // porche
    puerta(ctx, k, 12, 29, 5, 6);
    R(ctx, O, 26, 22, 6, 1); cartel(ctx, k, 25, 24, 'cama');
    // carro o equipaje de los viajeros a la puerta
    if (k.era <= 2) { R(ctx, O, 0, 31, 7, 4); R(ctx, k.madera[0], 1, 32, 5, 2); R(ctx, O, 1, 35, 2, 2); R(ctx, O, 5, 35, 2, 2); }
    else { for (const [x, c] of [[1, '#8a4a28'], [4, '#3a5a8a']] as const) { R(ctx, O, x, 31, 3, 5); R(ctx, c, x, 32, 2, 3); } }
    if (k.era >= 3) farol(ctx, k, 9, 29);
    if (k.era === 4) { R(ctx, O, 6, 5, 18, 3); R(ctx, '#2a2a3a', 7, 6, 16, 1); for (let x = 8; x < 23; x += 2) px(ctx, '#ffd870', x, 6); } // rótulo luminoso de HOTEL
    if (k.era === 5) { luzEter(ctx, 15, 5); luzEter(ctx, 27, 31); }
    return b;
  },
  // v0.99.58: lavadero (del arroyo → de piedra → lavandería de vapor → de rodillos → del éter)
  lavadero(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    // pila larga de agua
    R(ctx, O, 1, 25, 30, 8); R(ctx, k.era === 1 ? '#8a8072' : k.zocalo[0], 2, 26, 28, 6); R(ctx, k.era === 5 ? '#3ab4d8' : '#5aa8d8', 3, 27, 26, 3); R(ctx, 'rgba(255,255,255,0.6)', 5, 27, 6, 1);
    for (const x of [6, 16, 25]) { R(ctx, O, x - 1, 22, 3, 4); R(ctx, '#e8c8a0', x, 22, 1, 1); R(ctx, ['#d8432e', '#3a8ad8', '#4aae4a'][x % 3], x - 1, 23, 3, 3); } // lavanderas
    if (k.era === 1) { for (const x of [2, 29]) R(ctx, O, x, 10, 1, 15); R(ctx, O, 2, 10, 28, 1); } // cuerda entre palos
    else { pared(ctx, k, 3, 12, 26, 10); tejado(ctx, k, 1, 5, 30, 8); for (const x of [6, 22]) ventana(ctx, k, x, 15, 4, 3); }
    if (k.era === 1) for (const [x, c] of [[5, '#f4ecd8'], [10, '#d8432e'], [15, '#f4ecd8'], [20, '#3a8ad8'], [25, '#e8c060']] as const) { R(ctx, O, x - 1, 11, 4, 6); R(ctx, c, x, 12, 2, 4); } // ropa tendida
    if (k.era === 4) for (const x of [9, 13]) { R(ctx, O, x, 31, 3, 4); R(ctx, '#5a5e6a', x + 1, 32, 1, 2); } // rodillos
    if (k.era === 5) luzEter(ctx, 16, 28);
    if (k.era >= 2) { R(ctx, O, 30, 14, 1, 12); for (const [y, c] of [[15, '#f4ecd8'], [19, '#d8432e']] as const) { R(ctx, O, 29, y, 3, 3); R(ctx, c, 29, y + 1, 2, 1); } } // ropa tendida al lado
    cartel(ctx, k, k.era >= 3 ? 11 : 13, k.era === 1 ? 14 : 3, 'gota', false);
    if (k.era >= 3) { R(ctx, O, 25, 0, 4, 6); R(ctx, k.metal[0], 26, 1, 2, 5); return [27, 0]; } // caldera de agua caliente
    return;
  },
  despensa(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 30);
    const b = casona(ctx, k, 3, 14, 26, 22, 9, 24);
    // escaparate y toldo
    R(ctx, O, 4, 22, 24, 4); for (let i = 0; i < 22; i++) R(ctx, i % 4 < 2 ? '#3a9a4a' : '#f4ecd8', 5 + i, 23, 1, 2);
    R(ctx, O, 5, 26, 12, 8); R(ctx, k.vidrio[0], 6, 27, 10, 6); R(ctx, k.vidrio[1], 11, 27, 1, 6);
    for (const [x, c] of [[7, '#e04a3a'], [9, '#f0c030'], [13, '#7ac83a']] as const) R(ctx, c, x, 31, 2, 2);
    puerta(ctx, k, 21, 27, 4, 7);
    caja(ctx, k, 0, 33); R(ctx, '#e04a3a', 1, 32, 1, 1); R(ctx, '#7ac83a', 3, 32, 1, 1); barril(ctx, k, 27, 31);
    cartel(ctx, k, 11, 13, 'manzana', false);
    if (k.era === 5) luzEter(ctx, 19, 29);
    return b;
  },
  plaza(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    empedrado(ctx, k, 0, 20, 32, 17);
    banderin(ctx, k, 2, 8, 14); banderin(ctx, k, 28, 8, 14);
    if (k.era === 1) { // tótem en el centro
      R(ctx, O, 13, 6, 6, 24); R(ctx, k.madera[0], 14, 7, 4, 22); for (let y = 9; y < 27; y += 6) { R(ctx, O, 14, y, 1, 1); R(ctx, O, 17, y, 1, 1); R(ctx, k.adorno[0], 14, y + 3, 4, 1); }
      R(ctx, O, 9, 5, 14, 3); R(ctx, k.adorno[0], 10, 6, 12, 1);
    } else if (k.era === 4) { // quiosco de música
      R(ctx, O, 6, 24, 20, 6); R(ctx, k.zocalo[0], 7, 25, 18, 4);
      for (const x of [8, 15, 23]) { R(ctx, O, x, 14, 1, 11); }
      ctx.fillStyle = O; ctx.beginPath(); ctx.moveTo(4, 15); ctx.lineTo(16, 6); ctx.lineTo(28, 15); ctx.fill();
      ctx.fillStyle = '#c83a2a'; ctx.beginPath(); ctx.moveTo(6, 14); ctx.lineTo(16, 7.5); ctx.lineTo(26, 14); ctx.fill(); R(ctx, '#f4ecd8', 6, 14, 20, 1);
    } else if (k.era === 5) { // cristal flotante
      R(ctx, O, 11, 28, 10, 4); R(ctx, k.metal[0], 12, 29, 8, 2);
      ctx.fillStyle = O; ctx.beginPath(); ctx.moveTo(16, 6); ctx.lineTo(21, 14); ctx.lineTo(16, 22); ctx.lineTo(11, 14); ctx.fill();
      ctx.fillStyle = '#7fe0ff'; ctx.beginPath(); ctx.moveTo(16, 7.5); ctx.lineTo(19.5, 14); ctx.lineTo(16, 20.5); ctx.lineTo(12.5, 14); ctx.fill(); px(ctx, '#ffffff', 15, 11); luzEter(ctx, 16, 25);
    } else { // pedestal con estandarte (y farolas de gas en la era 3)
      R(ctx, O, 11, 24, 10, 7); R(ctx, k.zocalo[0], 12, 25, 8, 5); R(ctx, k.zocalo[1], 12, 25, 8, 1);
      R(ctx, O, 15, 6, 2, 19); banderin(ctx, k, 16, 6, 10, k.adorno[0]);
      if (k.era === 3) for (const x of [6, 25]) { R(ctx, O, x, 18, 1, 12); farol(ctx, k, x, 17); }
    }
    return;
  },
  templo(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 30);
    if (k.era === 1) { // altar de piedras con cráneo de dragón
      for (const x of [3, 25]) { R(ctx, O, x, 12, 5, 25); R(ctx, '#8a8072', x + 1, 13, 3, 24); R(ctx, '#a89e90', x + 1, 13, 1, 24); }
      R(ctx, O, 2, 9, 29, 4); R(ctx, '#8a8072', 3, 10, 27, 2);
      R(ctx, O, 10, 28, 12, 9); R(ctx, '#9a9286', 11, 29, 10, 7);
      R(ctx, O, 11, 20, 10, 8); R(ctx, '#f0e8d0', 12, 21, 8, 6); R(ctx, O, 13, 23, 2, 2); R(ctx, O, 17, 23, 2, 2); R(ctx, '#f0e8d0', 10, 19, 2, 2); R(ctx, '#f0e8d0', 20, 19, 2, 2);
      R(ctx, '#ff9a2a', 12, 27, 2, 2); R(ctx, '#ff9a2a', 18, 27, 2, 2);
      cartel(ctx, k, 12, 0, 'sol');
      return;
    }
    // nave con frontón y torre-campanario a un lado
    pared(ctx, k, 2, 16, 21, 20); zocalo(ctx, k, 2, 34, 21, 2);
    fronton(ctx, k, 0, 8, 25, 8);
    R(ctx, O, 9, 24, 7, 11); R(ctx, k.madera[0], 10, 25, 5, 10); R(ctx, k.madera[2], 12, 25, 1, 10); circ(ctx, O, 12.5, 24, 3.5); circ(ctx, k.madera[0], 12.5, 24, 2.5);
    circ(ctx, O, 12.5, 18, 2.5); circ(ctx, k.era === 5 ? '#9ae8ff' : '#e8b040', 12.5, 18, 1.8); // rosetón
    pared(ctx, k, 23, 6, 8, 30);
    if (k.era === 4) { ctx.fillStyle = O; ctx.beginPath(); ctx.moveTo(22, 7); ctx.lineTo(27, -4); ctx.lineTo(32, 7); ctx.fill(); ctx.fillStyle = k.tejado[0]; ctx.beginPath(); ctx.moveTo(24, 6); ctx.lineTo(27, -1); ctx.lineTo(30, 6); ctx.fill(); }
    else if (k.era >= 3) cupula(ctx, k, 27, 6, 4);
    else tejado(ctx, k, 22, 1, 10, 6);
    R(ctx, O, 25, 10, 4, 5); R(ctx, '#e0a830', 26, 11, 2, 3); // campana
    if (k.era === 5) { luzEter(ctx, 27, 20); luzEter(ctx, 5, 26); }
    cartel(ctx, k, 3, 24, 'sol', false);
    return;
  },
  taberna(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 30);
    const b = casona(ctx, k, 2, 15, 25, 21, 10, 5);
    puerta(ctx, k, 14, 28, 5, 6);
    ventana(ctx, k, 5, 22, 5, 4); ventana(ctx, k, 21, 22, 4, 4);
    // cartel colgado de una barra, con la jarra
    R(ctx, O, 24, 17, 8, 1); cartel(ctx, k, 23, 19, 'jarra');
    barril(ctx, k, 3, 31); barril(ctx, k, 7, 31); barril(ctx, k, 28, 32);
    R(ctx, O, 20, 33, 7, 2); R(ctx, k.madera[1], 21, 33, 5, 1); // banco
    if (k.era >= 3) farol(ctx, k, 12, 29);
    if (k.era === 5) luzEter(ctx, 17, 19);
    if (k.era === 4) { R(ctx, O, 6, 17, 16, 4); R(ctx, '#2a2a3a', 7, 18, 14, 2); for (let x = 8; x < 21; x += 2) px(ctx, (x / 2) % 2 ? '#ff6ac8' : '#ffd870', x, 18); } // rótulo de bombillas
    return b;
  },
  banos(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 30);
    pared(ctx, k, 3, 12, 26, 16);
    if (k.era >= 2) cupula(ctx, k, 16, 12, 8); else tejado(ctx, k, 1, 4, 30, 9);
    columnas(ctx, k.era >= 2 ? [5, 24] : [], 14, 14);
    R(ctx, O, 12, 19, 8, 9); R(ctx, '#2e2218', 13, 20, 6, 8);
    // poza de agua caliente delante
    R(ctx, O, 1, 28, 30, 9); R(ctx, k.era === 1 ? '#8a8072' : '#e8e0d0', 2, 29, 28, 7); R(ctx, k.era === 5 ? '#3ab4d8' : '#5aa8d8', 4, 30, 24, 5);
    for (const x of [7, 15, 23]) { R(ctx, 'rgba(255,255,255,0.7)', x, 25 - (x % 3), 1, 3); R(ctx, 'rgba(255,255,255,0.5)', x + 1, 22 - (x % 3), 1, 3); }
    cartel(ctx, k, 5, 17, 'vapor', false);
    if (k.era === 5) luzEter(ctx, 16, 32);
    if (k.era >= 3) return chimenea(ctx, k, 26, 4, 8);
    return;
  },
  teatro(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 30);
    if (k.era === 1) { // anfiteatro: gradas de piedra en semicírculo y escena
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 32, 36); ctx.clip();
      for (let i = 0; i < 4; i++) { elipse(ctx, O, 16, 33, 15.5 - i * 3, 13 - i * 2.5); elipse(ctx, i % 2 ? '#a89e90' : '#8a8072', 16, 33, 14.5 - i * 3, 12 - i * 2.5); }
      ctx.restore(); R(ctx, O, 0, 35, 32, 1);
      R(ctx, O, 8, 27, 16, 9); R(ctx, k.madera[1], 9, 28, 14, 7); for (let x = 10; x < 23; x += 3) R(ctx, k.madera[2], x, 28, 1, 7);
      for (const x of [9, 22]) { R(ctx, '#ff9a2a', x, 24, 2, 2); R(ctx, k.madera[2], x, 26, 1, 2); }
      cartel(ctx, k, 12, 4, 'mascara');
      return;
    }
    pared(ctx, k, 2, 12, 28, 24); zocalo(ctx, k, 2, 34, 28, 2);
    if (k.era === 2 || k.era === 5) cupula(ctx, k, 16, 12, 10); else tejado(ctx, k, 0, 4, 32, 9);
    // telón rojo en la entrada
    R(ctx, O, 9, 22, 14, 13); R(ctx, '#2e1a14', 10, 23, 12, 12); R(ctx, '#b82a2a', 10, 23, 4, 12); R(ctx, '#b82a2a', 18, 23, 4, 12); R(ctx, '#e04a4a', 10, 23, 1, 12); R(ctx, '#e0a830', 10, 22, 12, 1);
    // carteles de funciones
    for (const x of [3, 25]) { R(ctx, O, x, 22, 5, 7); R(ctx, '#f4e8c8', x + 1, 23, 3, 5); R(ctx, '#b82a2a', x + 1, 24, 3, 1); R(ctx, '#2a1a0e', x + 1, 26, 3, 1); }
    cartel(ctx, k, 12, 12, 'mascara', false);
    if (k.era === 4) { R(ctx, O, 6, 3, 20, 5); R(ctx, '#2a2a3a', 7, 4, 18, 3); for (let x = 8; x < 25; x += 2) px(ctx, '#ffd870', x, 5); } // marquesina de cine
    if (k.era >= 3) { farol(ctx, k, 8, 28); farol(ctx, k, 24, 28); }
    if (k.era === 5) luzEter(ctx, 16, 5);
    return;
  },
  parque(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    R(ctx, O, 0, 18, 32, 19); R(ctx, k.era === 5 ? '#4ab48a' : '#5a9a3a', 1, 19, 30, 17);
    for (let x = 2; x < 31; x += 3) px(ctx, '#7ac050', x, 20 + (x * 7) % 15);
    // sendero
    R(ctx, '#c8b088', 14, 19, 5, 17); R(ctx, '#c8b088', 1, 28, 30, 4);
    arbol(ctx, 6, 18, 6, k.era === 5); arbol(ctx, 26, 16, 6, k.era === 5); arbol(ctx, 24, 30, 4, k.era === 5);
    if (k.era >= 2) { R(ctx, O, 3, 32, 8, 2); R(ctx, k.madera[1], 4, 32, 6, 1); R(ctx, O, 4, 34, 1, 2); R(ctx, O, 9, 34, 1, 2); } // banco
    if (k.era === 1) { for (const [x, c] of [[10, '#e04a8a'], [21, '#f0c030'], [12, '#e8e0f0']] as const) { R(ctx, c, x, 24, 2, 2); } }
    if (k.era === 3 || k.era === 4) { R(ctx, O, 20, 18, 1, 12); farol(ctx, k, 20, 17); }
    if (k.era >= 3) { elipse(ctx, O, 9, 25, 5, 2.5); elipse(ctx, k.era === 5 ? '#3ab4d8' : '#3a7ab8', 9, 25, 4, 1.5); } // estanque
    if (k.era === 5) { luzEter(ctx, 20, 16); luzEter(ctx, 16, 24); }
    return;
  },
  hospital(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 30);
    const blanco: [string, string, string] = k.era === 1 ? k.pared : ['#f0ece4', '#ffffff', '#c8c0b4'];
    const b = k.era >= 2 ? chimenea(ctx, k, 25, 3, 7) : undefined;
    pared(ctx, k, 2, 14, 28, 22, blanco); if (k.era > 1) zocalo(ctx, k, 2, 34, 28, 2);
    tejado(ctx, k, 0, 6, 32, 9);
    puerta(ctx, k, 14, 28, 5, 6);
    for (const x of [4, 9, 22]) ventana(ctx, k, x, 20, 3, 4);
    cartel(ctx, k, 12, 16, 'cruz', false);
    banderin(ctx, k, 3, 0, 7, '#c8281e'); R(ctx, '#ffffff', 5, 1, 2, 2);
    if (k.era === 4) { R(ctx, O, 23, 29, 8, 7); R(ctx, '#c8281e', 24, 30, 6, 4); R(ctx, '#ffffff', 26, 30, 2, 4); R(ctx, '#ffffff', 25, 31, 4, 2); R(ctx, O, 24, 34, 2, 2); R(ctx, O, 28, 34, 2, 2); } // ambulancia
    if (k.era === 1) { R(ctx, '#6ac03a', 24, 32, 2, 3); R(ctx, '#6ac03a', 27, 31, 2, 4); R(ctx, '#e04a8a', 25, 31, 1, 1); } // hierbas
    if (k.era === 5) luzEter(ctx, 16, 25);
    return b;
  },
  bomberos(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 30);
    pared(ctx, k, 2, 14, 21, 22); if (k.era > 1) zocalo(ctx, k, 2, 34, 21, 2);
    tejado(ctx, k, 0, 7, 25, 8);
    // portón rojo
    R(ctx, O, 5, 22, 15, 13); R(ctx, '#c83a2a', 6, 23, 13, 12); for (let y = 25; y < 35; y += 3) R(ctx, '#8a2a1a', 6, y, 13, 1); R(ctx, '#e06a4a', 6, 23, 13, 1);
    // torre de mangueras con campana
    pared(ctx, k, 23, 5, 8, 31); R(ctx, O, 22, 3, 10, 3); R(ctx, k.tejado[0], 23, 4, 8, 1);
    R(ctx, O, 25, 8, 4, 5); R(ctx, '#e0a830', 26, 9, 2, 3); R(ctx, '#c8c0a8', 24, 16, 1, 15); R(ctx, '#c8c0a8', 29, 18, 1, 12);
    cartel(ctx, k, 8, 13, 'fuego', false);
    if (k.era === 1) { for (const x of [3, 7, 11]) { R(ctx, O, x - 1, 31, 4, 5); R(ctx, k.madera[1], x, 32, 2, 3); } } // cubos
    if (k.era === 3) { rueda(ctx, k, 14, 33, 2); R(ctx, O, 8, 30, 7, 3); R(ctx, k.metal[0], 9, 31, 5, 1); }
    if (k.era === 5) luzEter(ctx, 12, 20);
    return;
  },
  comisaria(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 30);
    const azul: [string, string, string] = ['#3a5a8a', '#5a7aaa', '#24406a'];
    pared(ctx, k, 2, 14, 28, 22); if (k.era > 1) zocalo(ctx, k, 2, 34, 28, 2);
    tejado(ctx, k, 0, 6, 32, 9, k.era >= 3 ? azul : k.tejado);
    puerta(ctx, k, 14, 28, 4, 6);
    // ventanas con rejas (calabozo)
    for (const x of [4, 24]) { ventana(ctx, k, x, 21, 4, 4, false); for (let i = 0; i < 4; i += 2) R(ctx, O, x + i, 21, 1, 4); }
    cartel(ctx, k, 12, 15, 'llave', false);
    if (k.era >= 2) { R(ctx, O, 9, 27, 3, 4); R(ctx, k.era === 5 ? '#7fe0ff' : '#5a9aff', 10, 28, 1, 2); R(ctx, O, 20, 27, 3, 4); R(ctx, k.era === 5 ? '#7fe0ff' : '#5a9aff', 21, 28, 1, 2); } // farolas azules
    if (k.era === 4) { R(ctx, O, 23, 30, 8, 6); R(ctx, '#2a2a3a', 24, 31, 6, 3); R(ctx, '#f4f4f4', 24, 31, 6, 1); R(ctx, '#5a9aff', 26, 29, 2, 1); R(ctx, O, 24, 34, 2, 2); R(ctx, O, 28, 34, 2, 2); }
    if (k.era === 1) { R(ctx, O, 25, 28, 1, 9); R(ctx, '#c8ccd4', 24, 27, 3, 1); } // lanza del vigilante
    if (k.era === 5) luzEter(ctx, 16, 25);
    return;
  },
  ayuntamiento(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 30);
    pared(ctx, k, 1, 16, 30, 20); if (k.era > 1) zocalo(ctx, k, 1, 34, 30, 2);
    tejado(ctx, k, -1, 9, 34, 8);
    // torre del reloj central
    pared(ctx, k, 11, 3, 10, 18);
    if (k.era >= 3) cupula(ctx, k, 16, 3, 5); else tejado(ctx, k, 10, -2, 12, 6);
    reloj(ctx, k, 16, 10, 3);
    puerta(ctx, k, 14, 27, 4, 7);
    columnas(ctx, k.era >= 2 ? [10, 19] : [], 23, 11);
    for (const x of [3, 7, 23, 27]) ventana(ctx, k, x, 21, 2, 4);
    banderin(ctx, k, 3, 3, 8); banderin(ctx, k, 28, 3, 8);
    cartel(ctx, k, 3, 26, 'campana', false);
    if (k.era === 1) { R(ctx, O, 11, 3, 10, 18); R(ctx, k.madera[0], 12, 4, 8, 16); circ(ctx, O, 16, 10, 3); circ(ctx, '#ff9a2a', 16, 10, 2); } // tótem del consejo
    if (k.era === 5) luzEter(ctx, 16, 17);
    return;
  },
  biblioteca(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 30);
    pared(ctx, k, 2, 15, 28, 21); if (k.era > 1) zocalo(ctx, k, 1, 34, 30, 2);
    if (k.era === 1) tejado(ctx, k, 0, 6, 32, 10); else fronton(ctx, k, 0, 6, 32, 9);
    columnas(ctx, k.era >= 2 ? [4, 25] : [], 17, 17);
    puerta(ctx, k, 14, 28, 4, 6);
    // ventanales con estanterías dentro
    for (const x of [8, 19]) { R(ctx, O, x, 19, 5, 8); R(ctx, k.vidrio[0], x + 1, 20, 3, 6); for (let y = 21; y < 26; y += 2) { R(ctx, '#8a2a1a', x + 1, y, 1, 1); R(ctx, '#2e5a9a', x + 2, y, 1, 1); R(ctx, '#3a8a3a', x + 3, y, 1, 1); } }
    cartel(ctx, k, 12, 8, 'libro', false);
    if (k.era === 1) { R(ctx, '#f0e8d0', 4, 30, 4, 3); R(ctx, O, 4, 33, 4, 1); R(ctx, '#f0e8d0', 24, 29, 3, 4); } // tablillas
    if (k.era >= 3) farol(ctx, k, 12, 29);
    if (k.era === 5) luzEter(ctx, 16, 4);
    return;
  },
  universidad(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    // dos alas y el cuerpo central con cúpula
    pared(ctx, k, 0, 18, 9, 18); pared(ctx, k, 23, 18, 9, 18); tejado(ctx, k, -1, 12, 11, 7); tejado(ctx, k, 22, 12, 11, 7);
    pared(ctx, k, 8, 12, 16, 24); zocalo(ctx, k, 0, 34, 32, 2);
    cupula(ctx, k, 16, 12, 7);
    columnas(ctx, [9, 20], 20, 14);
    puerta(ctx, k, 14, 28, 4, 6);
    for (const x of [2, 5, 25, 28]) ventana(ctx, k, x, 22, 2, 4);
    cartel(ctx, k, 12, 15, 'pluma', false);
    banderin(ctx, k, 1, 4, 8, k.adorno[0]);
    if (k.era === 5) { luzEter(ctx, 16, 2); luzEter(ctx, 4, 30); luzEter(ctx, 27, 30); }
    else if (k.era === 4) reloj(ctx, k, 27, 26, 2);
    return;
  },
  observatorio(ctx: Ctx, k: Mat) {
    suelo(ctx, 2, 37, 28);
    pared(ctx, k, 4, 18, 24, 18); zocalo(ctx, k, 3, 34, 26, 2);
    // cúpula giratoria con la rendija y el telescopio asomando
    cupula(ctx, k, 16, 19, 11, k.era === 5 ? k.tejado : k.metal);
    R(ctx, O, 14, 8, 4, 11); R(ctx, '#141828', 15, 9, 2, 10);
    ctx.strokeStyle = O; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(16, 14); ctx.lineTo(24, 3); ctx.stroke();
    ctx.strokeStyle = k.era === 5 ? k.metal[1] : '#c8ccd4'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(16, 14); ctx.lineTo(24, 3); ctx.stroke();
    puerta(ctx, k, 14, 28, 4, 6);
    ventana(ctx, k, 7, 24, 3, 3); ventana(ctx, k, 22, 24, 3, 3);
    cartel(ctx, k, 2, 4, 'telescopio');
    for (const [x, y] of [[29, 3], [27, 10], [6, 15]]) px(ctx, '#fff8c0', x, y);
    if (k.era === 5) { luzEter(ctx, 24, 3); }
    return;
  },
  gabinete(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 30);
    const b = casona(ctx, k, 3, 15, 22, 21, 9, 6);
    puerta(ctx, k, 9, 28, 4, 6);
    ventana(ctx, k, 17, 21, 5, 5);
    // inventos: engranajes en la fachada y un artefacto en el patio
    rueda(ctx, k.era < 3 ? { ...k, metal: ['#c89a3a', '#f2d070', '#8a6420'] } : k, 26, 24, 3); rueda(ctx, k.era < 3 ? { ...k, metal: ['#c89a3a', '#f2d070', '#8a6420'] } : k, 28, 30, 2);
    R(ctx, O, 25, 33, 6, 3); R(ctx, k.madera[1], 26, 33, 4, 2);
    cartel(ctx, k, 4, 18, 'bombilla', false);
    if (k.era >= 3) tubo(ctx, k, 24, 10, 14, 0);
    if (k.era === 4) { R(ctx, '#fff27a', 30, 20, 1, 2); R(ctx, '#fff27a', 29, 22, 1, 1); }
    if (k.era === 5) luzEter(ctx, 19, 23);
    return b;
  },
  laboratorio(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 30);
    const b = casona(ctx, k, 2, 15, 22, 21, 9, 18);
    puerta(ctx, k, 7, 28, 4, 6);
    ventana(ctx, k, 15, 21, 4, 4);
    // alambique con un matraz burbujeante
    R(ctx, O, 24, 28, 8, 8); R(ctx, k.era >= 3 ? k.metal[0] : '#8a6a44', 25, 29, 6, 6); R(ctx, '#ff7a2a', 26, 34, 4, 1);
    circ(ctx, O, 28, 25, 3.5); circ(ctx, '#6ad86a', 28, 25, 2.5); px(ctx, '#ffffff', 27, 24);
    R(ctx, O, 27, 18, 2, 5); R(ctx, '#c8e8f0', 27, 19, 1, 3);
    for (const [x, y] of [[29, 16], [27, 13], [30, 11]]) R(ctx, '#9ae89a', x, y, 1, 1);
    cartel(ctx, k, 13, 25, 'matraz', false);
    if (k.era === 1) { R(ctx, '#f0e8d0', 3, 20, 3, 3); R(ctx, O, 4, 21, 1, 1); } // cráneo del chamán
    if (k.era === 5) luzEter(ctx, 28, 25);
    return b;
  },
  // v0.99.59: Casa de Ultramar (consejo de exploradores → … → almirantazgo colonial del éter)
  oficina_colonial(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 30);
    pared(ctx, k, 3, 15, 26, 21); if (k.era > 1) zocalo(ctx, k, 2, 34, 28, 2);
    if (k.era >= 3) { tejado(ctx, k, 1, 8, 30, 8); cupula(ctx, k, 16, 9, 4); } else tejado(ctx, k, 1, 6, 30, 10);
    puerta(ctx, k, 14, 28, 4, 6); for (const x of [6, 22]) ventana(ctx, k, x, 21, 4, 4);
    // globo terráqueo / mapa enrollado y mástil con la bandera de las colonias
    circ(ctx, O, 9, 31, 3); circ(ctx, '#3a8ad8', 9, 31, 2.2); R(ctx, '#4aae4a', 8, 30, 2, 1); R(ctx, '#4aae4a', 9, 32, 1, 1); R(ctx, O, 9, 34, 1, 3);
    R(ctx, O, 29, 4, 1, 24); banderin(ctx, k, 29, 4, 5, '#7a5a8a');
    cartel(ctx, k, 12, 17, 'brujula', false);
    if (k.era >= 3) farol(ctx, k, 21, 29);
    if (k.era === 4) { R(ctx, O, 3, 12, 1, 4); R(ctx, '#8a909a', 2, 11, 3, 1); } // antena del telégrafo
    if (k.era === 5) luzEter(ctx, 16, 4);
    return;
  },
  embajada(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 30);
    pared(ctx, k, 2, 14, 28, 22); if (k.era > 1) zocalo(ctx, k, 2, 34, 28, 2);
    if (k.era >= 3) { tejado(ctx, k, 0, 7, 32, 8); cupula(ctx, k, 16, 8, 5); } else tejado(ctx, k, 0, 5, 32, 10);
    puerta(ctx, k, 14, 28, 4, 6);
    for (const x of [5, 23]) ventana(ctx, k, x, 20, 4, 4);
    // banderas de varios reinos
    for (const [x, c] of [[1, '#c8402a'], [10, '#2e5a9a'], [21, '#3a8a3a'], [29, '#d8a028']] as const) banderin(ctx, k, x, 26, 9, c);
    cartel(ctx, k, 12, 16, 'carta', false);
    if (k.era === 5) luzEter(ctx, 16, 3);
    return;
  },
  banco(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 30);
    pared(ctx, k, 2, 15, 28, 21, k.era >= 4 ? k.zocalo : k.pared); zocalo(ctx, k, 1, 34, 30, 2);
    fronton(ctx, k, 0, 6, 32, 9);
    columnas(ctx, [4, 10, 19, 25], 17, 17);
    // puerta de cámara acorazada
    circ(ctx, O, 16, 30, 5); circ(ctx, k.era === 5 ? k.metal[0] : '#8a909a', 16, 30, 4); circ(ctx, O, 16, 30, 1.5); for (let a = 0; a < 6; a++) px(ctx, O, 16 + Math.cos(a) * 3, 30 + Math.sin(a) * 3);
    cartel(ctx, k, 12, 8, 'balanza', false);
    for (const x of [1, 28]) { R(ctx, O, x - 1, 33, 4, 3); R(ctx, '#f2c230', x, 33, 2, 2); } // sacas de oro
    if (k.era === 5) luzEter(ctx, 16, 4);
    return;
  },
  gremio(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 30);
    const b = casona(ctx, k, 2, 14, 20, 22, 9, 4);
    puerta(ctx, k, 9, 27, 5, 7);
    ventana(ctx, k, 4, 20, 3, 3); ventana(ctx, k, 16, 20, 3, 3);
    // patio de carga: carro (o camión) con mercancía
    if (k.era <= 2) { R(ctx, O, 22, 28, 10, 5); R(ctx, k.madera[1], 23, 29, 8, 3); caja(ctx, k, 24, 25); R(ctx, O, 23, 32, 3, 3); R(ctx, O, 28, 32, 3, 3); R(ctx, k.madera[2], 24, 33, 1, 1); }
    else { R(ctx, O, 21, 26, 11, 8); R(ctx, k.era === 5 ? k.metal[0] : '#7a4a2a', 22, 27, 6, 5); R(ctx, k.adorno[0], 28, 28, 3, 4); R(ctx, k.vidrio[0], 29, 29, 1, 1); rueda(ctx, k, 24, 34, 1.5); rueda(ctx, k, 29, 34, 1.5); }
    caja(ctx, k, 23, 20, 4, 3); barril(ctx, k, 28, 19);
    cartel(ctx, k, 8, 15, 'rueda', false);
    if (k.era === 5) luzEter(ctx, 26, 23);
    return b;
  },
  farola(ctx: Ctx, k: Mat) {
    suelo(ctx, 11, 37, 10);
    R(ctx, O, 12, 32, 8, 5); R(ctx, k.zocalo[0], 13, 33, 6, 3);
    if (k.era === 1) { // antorcha de brea
      R(ctx, O, 15, 12, 3, 21); R(ctx, k.madera[0], 16, 13, 1, 20); R(ctx, O, 14, 10, 5, 4); R(ctx, '#3a2a1a', 15, 11, 3, 2);
      R(ctx, '#ff7a2a', 14, 5, 5, 6); R(ctx, '#ffb02a', 15, 6, 3, 4); R(ctx, '#ffe07a', 16, 7, 1, 2);
      return;
    }
    R(ctx, O, 15, 10, 3, 23); R(ctx, k.era >= 4 ? '#3e434c' : k.era === 5 ? k.metal[0] : '#2a2e34', 16, 11, 1, 22);
    if (k.era >= 3) { R(ctx, O, 14, 22, 5, 2); R(ctx, k.metal[1], 15, 22, 3, 1); }
    const luz = k.era === 5 ? '#9ae8ff' : k.era === 4 ? '#fffbe0' : '#ffd870';
    R(ctx, O, 12, 3, 9, 9); R(ctx, luz, 13, 4, 7, 7); R(ctx, k.era === 5 ? k.metal[0] : O, 12, 2, 9, 2); R(ctx, O, 16, 4, 1, 7); R(ctx, O, 13, 7, 7, 1);
    R(ctx, O, 15, 0, 3, 2);
    return;
  },
  estatua(ctx: Ctx, k: Mat) {
    suelo(ctx, 4, 37, 24);
    // pedestal
    R(ctx, O, 7, 26, 18, 11); R(ctx, k.zocalo[0], 8, 27, 16, 9); R(ctx, k.zocalo[1], 8, 27, 16, 1); R(ctx, O, 9, 30, 14, 3); R(ctx, k.era >= 3 ? k.metal[0] : k.zocalo[2], 10, 31, 12, 1);
    // figura: un saurio erguido con lanza (piedra, mármol, bronce, hierro o latón)
    const t: [string, string, string] = k.era === 1 ? ['#8a8072', '#a89e90', '#625a50'] : k.era === 2 ? ['#ece4d4', '#ffffff', '#bcb2a0'] : k.era === 3 ? ['#a8762e', '#e0a85a', '#6a4418'] : k.era === 4 ? ['#4a4f58', '#7a818c', '#2e3238'] : ['#c89a3a', '#f2d070', '#8a6420'];
    R(ctx, O, 11, 8, 10, 19); R(ctx, t[0], 12, 9, 8, 17); R(ctx, t[1], 12, 9, 2, 17); R(ctx, t[2], 18, 9, 2, 17);
    R(ctx, O, 12, 2, 9, 8); R(ctx, t[0], 13, 3, 7, 6); R(ctx, t[1], 13, 3, 2, 6); R(ctx, O, 19, 5, 3, 3); R(ctx, t[0], 20, 6, 2, 1); // cabeza de saurio con hocico
    px(ctx, O, 17, 4);
    R(ctx, O, 8, 12, 4, 3); R(ctx, O, 20, 12, 4, 3); R(ctx, O, 5, 0, 1, 26); px(ctx, t[1], 5, 0);
    R(ctx, O, 11, 22, 3, 4); R(ctx, O, 18, 22, 3, 4); // piernas
    if (k.era === 3) { tubo(ctx, k, 24, 22, 12); return [25, 22] as [number, number]; }
    if (k.era === 5) { luzEter(ctx, 16, 15); luzEter(ctx, 5, 1); }
    return;
  },
  trono(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    pared(ctx, k, 1, 14, 30, 22); zocalo(ctx, k, 0, 34, 32, 2);
    if (k.era >= 3) cupula(ctx, k, 16, 14, 9); else tejado(ctx, k, -1, 5, 34, 10);
    // torrecillas
    for (const x of [0, 26]) { pared(ctx, k, x, 9, 6, 27); R(ctx, O, x - 1, 6, 8, 4); R(ctx, k.adorno[0], x, 7, 6, 2); banderin(ctx, k, x + 2, -1, 7, '#c8402a'); }
    // gran puerta con alfombra roja
    R(ctx, O, 11, 22, 10, 13); R(ctx, k.madera[0], 12, 23, 8, 12); R(ctx, k.adorno[1], 12, 23, 8, 1); R(ctx, k.madera[2], 15, 23, 2, 12);
    R(ctx, '#b82a2a', 13, 35, 6, 2); R(ctx, '#e0a830', 12, 35, 1, 2); R(ctx, '#e0a830', 19, 35, 1, 2);
    cartel(ctx, k, 12, 12, 'corona', false);
    if (k.era === 5) { luzEter(ctx, 8, 24); luzEter(ctx, 23, 24); }
    else { farol(ctx, k, 8, 26); farol(ctx, k, 23, 26); }
    return;
  },
} satisfies Partial<Record<TipoEd, Fachada>>;

/** v0.99.279: las cuatro aspas del molino a un ángulo, a píxel entero: primero los contornos, luego la lona y el palo. */
function aspasGiro(ctx: Ctx, fase: number, lona: string, palo: string) {
  const cx = 16.5, cy = 10.5, L = 11.5, pts = (f: (x: number, y: number) => void, a: number, t0: number, t1: number, w0: number, w1: number) => {
    const dx = Math.cos(a), dy = Math.sin(a);
    for (let t = t0; t <= t1; t += 0.5) for (let w = w0; w <= w1; w += 0.5) f(Math.floor(cx + dx * t - dy * w), Math.floor(cy + dy * t + dx * w));
  };
  const angs = [0, 1, 2, 3].map((i) => -Math.PI / 2 + i * Math.PI / 2 + (fase * Math.PI) / 12);
  for (const a of angs) { pts((x, y) => R(ctx, O, x - 1, y - 1, 3, 3), a, 0, L, 0, 0); pts((x, y) => R(ctx, O, x - 1, y - 1, 3, 3), a, 3, L - 1, 1, 2.5); }
  for (const a of angs) { pts((x, y) => R(ctx, lona, x, y, 1, 1), a, 3.5, L - 1.5, 1.5, 2.5); pts((x, y) => R(ctx, palo, x, y, 1, 1), a, 0.5, L - 0.5, 0, 0); }
}
