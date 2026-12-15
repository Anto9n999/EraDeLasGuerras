// v0.99.50 — EDIFICIOS REHECHOS con el kit (kit.ts): cada uno se dibuja según la era (materiales y piezas propias) y
// lleva un cartel con lo que es. Devuelven la boca de la chimenea, si echa humo. 32×40 px; el suelo está en y≈37.
import type { TipoEd } from '../juego/economia';
import { type Ctx, type Mat, O, R, suelo, pared, zocalo, tejado, ventana, puerta, chimenea, tubo, farol, banderin, cartel, valla, barril, caja, rueda, luzEter } from './kit';
import { FACHADAS_MILITAR } from './fachadasMilitar';
import { FACHADAS_SERVICIOS } from './fachadasServicios';
import { FACHADAS_INDUSTRIA } from './fachadasIndustria';
import { FACHADAS_BESTIAS } from './fachadasBestias';

export type Fachada = (ctx: Ctx, k: Mat) => [number, number] | void;

/** Sacos de grano. */
function sacos(ctx: Ctx, x: number, y: number) {
  for (const [dx, dy] of [[0, 0], [4, 0], [2, -3]]) { R(ctx, O, x + dx - 1, y + dy - 1, 5, 5); R(ctx, '#d8c08a', x + dx, y + dy, 3, 3); R(ctx, '#b89c64', x + dx + 2, y + dy, 1, 3); R(ctx, '#f0dca8', x + dx, y + dy, 1, 1); }
}
/** Montón de troncos vistos de frente (círculos con anillos). */
function troncos(ctx: Ctx, x: number, y: number, n = 3) {
  const pos = n >= 6 ? [[0, 0], [4, 0], [8, 0], [2, -4], [6, -4], [4, -8]] : [[0, 0], [4, 0], [2, -4]];
  for (const [dx, dy] of pos) { R(ctx, O, x + dx - 1, y + dy - 1, 5, 5); R(ctx, '#c89a5a', x + dx, y + dy, 3, 3); R(ctx, '#8a5a2e', x + dx + 1, y + dy + 1, 1, 1); R(ctx, '#7a4e2a', x + dx + 2, y + dy, 1, 3); }
}
/** Tablones apilados. */
function tablas(ctx: Ctx, x: number, y: number, w = 8) {
  for (let i = 0; i < 3; i++) { R(ctx, O, x - 1, y - i * 2 - 1, w + 2, 3); R(ctx, '#d8a868', x, y - i * 2, w, 1); R(ctx, '#a8743e', x, y - i * 2 + 1, w, 0.5); }
}
/** Bloques de piedra tallada. */
function bloques(ctx: Ctx, x: number, y: number) {
  for (const [dx, dy, w] of [[0, 0, 5], [6, 0, 5], [3, -4, 5]] as const) { R(ctx, O, x + dx - 1, y + dy - 1, w + 2, 5); R(ctx, '#b8b0a2', x + dx, y + dy, w, 3); R(ctx, '#dcd4c6', x + dx, y + dy, w, 1); R(ctx, '#8a8274', x + dx + w - 1, y + dy, 1, 3); }
}
/** Surcos de cultivo con plantas (madurez según la era). */
function surcos(ctx: Ctx, k: Mat, x: number, y: number, w: number, h: number) {
  R(ctx, O, x - 1, y - 1, w + 2, h + 2); R(ctx, '#6e4e2a', x, y, w, h);
  const espiga = k.era === 5 ? '#9ae0a0' : '#e0c050', hoja = k.era === 5 ? '#4ab48a' : '#7aa83a';
  for (let yy = y + 1; yy < y + h; yy += 3) { R(ctx, '#4e341a', x, yy + 1, w, 1); for (let xx = x + 1; xx < x + w; xx += 2) { R(ctx, hoja, xx, yy, 1, 2); R(ctx, espiga, xx, yy - 1 + ((xx + yy) % 2), 1, 1); } }
}
/** Vagoneta sobre raíles. */
function vagoneta(ctx: Ctx, k: Mat, x: number, y: number) {
  R(ctx, O, x - 2, y + 4, 12, 1); for (let i = x - 2; i < x + 10; i += 2) R(ctx, '#6a4a2a', i, y + 5, 1, 1);
  R(ctx, O, x - 1, y - 1, 9, 6); R(ctx, k.era >= 3 ? k.metal[0] : k.madera[1], x, y, 7, 4); R(ctx, '#3a3836', x + 1, y - 1, 5, 1);
  for (const [dx, dy] of [[1, -2], [3, -3], [5, -2]]) R(ctx, '#8a8a90', x + dx, y + dy, 2, 2);
  R(ctx, O, x + 1, y + 4, 2, 2); R(ctx, O, x + 5, y + 4, 2, 2);
}

const BASE = {
  casa(ctx: Ctx, k: Mat) {
    suelo(ctx, 4, 36, 26);
    if (k.era === 1) { // choza redonda de troncos y paja
      pared(ctx, k, 6, 22, 22, 14);
      tejado(ctx, k, 4, 10, 26, 13);
      R(ctx, O, 15, 6, 4, 5); R(ctx, k.tejado[2], 16, 7, 2, 4);
      puerta(ctx, k, 15, 29, 4, 7);
      ventana(ctx, k, 9, 26, 3, 3); ventana(ctx, k, 22, 26, 3, 3);
      R(ctx, '#f0e8d0', 7, 18, 2, 1); R(ctx, '#f0e8d0', 25, 18, 2, 1); // huesos colgados
      return [16.5, 7];
    }
    pared(ctx, k, 5, 21, 24, 15);
    zocalo(ctx, k, 5, 34, 24, 2);
    const boca = chimenea(ctx, k, 22, 5, 8);
    tejado(ctx, k, 3, 9, 28, 13);
    puerta(ctx, k, 15, 28, 4, 6);
    ventana(ctx, k, 8, 25); ventana(ctx, k, 22, 25);
    if (k.era >= 3) farol(ctx, k, 12, 27);
    if (k.era === 5) luzEter(ctx, 16, 17);
    if (k.era === 4) { R(ctx, O, 6, 23, 22, 1); }
    return boca;
  },
  granja(ctx: Ctx, k: Mat) {
    suelo(ctx, 2, 37, 30);
    surcos(ctx, k, 2, 25, 18, 11);
    // granero
    pared(ctx, k, 2, 13, 17, 11, k.era === 2 ? ['#b04a34', '#d0684c', '#7e2e1e'] : k.pared);
    tejado(ctx, k, 1, 5, 19, 9);
    puerta(ctx, k, 12, 17, 5, 6);
    if (k.era >= 2) { R(ctx, '#f6ead2', 12, 17, 5, 1); R(ctx, '#f6ead2', 12, 17, 1, 6); R(ctx, '#f6ead2', 16, 17, 1, 6); R(ctx, '#f6ead2', 13, 19, 3, 1); }
    cartel(ctx, k, 2, 14, 'trigo', false);
    // a la derecha: lo que cambia con la era
    if (k.era === 1) { R(ctx, O, 24, 16, 1, 18); R(ctx, '#d8ccb0', 22, 16, 5, 1); R(ctx, '#a06a3a', 23, 30, 3, 6); sacos(ctx, 22, 33); }
    else if (k.era === 2) { R(ctx, O, 21, 10, 10, 26); R(ctx, '#c8a46a', 22, 11, 8, 24); for (let y = 13; y < 34; y += 3) R(ctx, '#a07a44', 22, y, 8, 1); R(ctx, '#d8c08a', 22, 9, 8, 2); sacos(ctx, 22, 33); }
    else if (k.era === 3) { // silo de ladrillo y tractor de vapor
      R(ctx, O, 21, 6, 10, 30); R(ctx, '#a8482e', 22, 7, 8, 28); for (let y = 9; y < 34; y += 2) R(ctx, '#782e1c', 22, y, 8, 1); R(ctx, '#4c5668', 21, 4, 10, 3);
      R(ctx, O, 20, 30, 10, 6); R(ctx, k.metal[0], 21, 31, 6, 3); rueda(ctx, k, 22, 35, 1.5); rueda(ctx, k, 27, 35, 2); R(ctx, '#3a3836', 25, 27, 2, 4);
    } else if (k.era === 4) { // silos de chapa y tractor
      for (const sx of [20, 26]) { R(ctx, O, sx, 4, 6, 32); R(ctx, '#a8aeb6', sx + 1, 5, 4, 30); R(ctx, '#d0d4da', sx + 1, 5, 1, 30); for (let y = 8; y < 34; y += 4) R(ctx, '#7a8088', sx + 1, y, 4, 1); R(ctx, '#5a5f66', sx, 3, 6, 2); }
      R(ctx, O, 9, 30, 10, 6); R(ctx, '#c83a2a', 10, 31, 7, 3); R(ctx, '#ffd870', 16, 31, 1, 1); R(ctx, O, 10, 34, 3, 3); R(ctx, O, 15, 34, 3, 3);
    } else { // invernadero de cristal y latón con luz de éter
      R(ctx, O, 19, 14, 13, 22); R(ctx, 'rgba(154,232,255,0.55)', 20, 15, 11, 20); for (let x = 20; x < 31; x += 3) R(ctx, k.metal[0], x, 15, 1, 20); R(ctx, k.metal[1], 19, 14, 13, 1);
      for (let x = 21; x < 30; x += 3) R(ctx, '#4ab48a', x + 1, 28, 1, 6); luzEter(ctx, 25, 18); tubo(ctx, k, 17, 22, 10, 3);
    }
    return;
  },
  aserradero(ctx: Ctx, k: Mat) {
    suelo(ctx, 2, 37, 30);
    // cobertizo abierto
    pared(ctx, k, 3, 17, 18, 19);
    tejado(ctx, k, 1, 9, 22, 9);
    R(ctx, O, 6, 22, 12, 13); R(ctx, '#2e2218', 7, 23, 10, 12); // hueco
    // la sierra según la era
    if (k.era === 1) { R(ctx, '#a06a3a', 8, 30, 8, 2); R(ctx, O, 8, 32, 1, 3); R(ctx, O, 15, 32, 1, 3); R(ctx, '#c89a5a', 7, 28, 10, 2); R(ctx, '#d8dde4', 11, 24, 1, 5); R(ctx, '#7a4e2a', 10, 23, 3, 1); }
    else {
      R(ctx, '#c89a5a', 7, 29, 10, 3); R(ctx, '#7a4e2a', 7, 31, 10, 1); // tronco en la mesa
      const c = k.era === 5 ? '#7fe0ff' : '#d8dde4';
      ctx.fillStyle = O; ctx.beginPath(); ctx.arc(12, 28, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c; ctx.beginPath(); ctx.arc(12, 28, 3.5, 0, Math.PI * 2); ctx.fill();
      for (let a = 0; a < 12; a++) R(ctx, c, Math.round(12 + Math.cos(a / 12 * 6.28) * 4.5), Math.round(28 + Math.sin(a / 12 * 6.28) * 4.5), 1, 1);
      R(ctx, O, 11, 27, 2, 2);
      if (k.era === 2) { R(ctx, O, 16, 25, 4, 1); R(ctx, k.madera[1], 17, 22, 1, 6); } // manivela
    }
    troncos(ctx, 22, 33, 6);
    tablas(ctx, 22, 23, 8);
    cartel(ctx, k, 22, 8, 'tronco');
    if (k.era >= 3) { const b = chimenea(ctx, k, 4, 2, 8); tubo(ctx, k, 19, 18, 8); if (k.era === 5) luzEter(ctx, 12, 20); return b; }
    return;
  },
  cantera(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 30);
    // pared de roca cortada al fondo
    R(ctx, O, 1, 8, 30, 24); R(ctx, '#9a9286', 2, 9, 28, 22);
    for (let y = 11; y < 30; y += 4) { R(ctx, '#7a7266', 2, y, 28, 1); for (let x = 3 + (y % 8 ? 0 : 3); x < 30; x += 6) R(ctx, '#7a7266', x, y - 3, 1, 3); }
    R(ctx, '#bcb4a6', 2, 9, 28, 1); R(ctx, '#6a6256', 2, 9, 1, 3); R(ctx, '#bcb4a6', 9, 13, 6, 1);
    R(ctx, '#5a8a3a', 2, 7, 28, 2); for (let x = 3; x < 30; x += 3) R(ctx, '#7ab44a', x, 6, 1, 1); // hierba arriba
    bloques(ctx, 3, 33);
    if (k.era === 1) { R(ctx, O, 18, 23, 1, 12); R(ctx, '#a9b0bb', 16, 22, 5, 2); bloques(ctx, 21, 33); }
    else { // grúa
      const m = k.era >= 3 ? k.metal : k.madera;
      R(ctx, O, 23, 6, 3, 31); R(ctx, m[0], 24, 7, 1, 30);
      R(ctx, O, 13, 5, 14, 3); R(ctx, m[0], 14, 6, 12, 1); R(ctx, O, 15, 8, 1, 14);
      R(ctx, O, 13, 21, 5, 4); R(ctx, '#b8b0a2', 14, 22, 3, 2);
      if (k.era >= 3) { R(ctx, O, 25, 28, 6, 8); R(ctx, k.metal[0], 26, 29, 4, 6); rueda(ctx, k, 28, 31, 2); }
      if (k.era === 4) R(ctx, '#c83a2a', 20, 30, 2, 4); // dinamita
      if (k.era === 5) luzEter(ctx, 15, 4);
    }
    cartel(ctx, k, 3, 13, 'piedra', false);
    return;
  },
  mina(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 30);
    // colina
    ctx.fillStyle = O; ctx.beginPath(); ctx.moveTo(0, 37); ctx.lineTo(7, 12); ctx.lineTo(16, 6); ctx.lineTo(26, 12); ctx.lineTo(32, 37); ctx.fill();
    ctx.fillStyle = '#8a7a62'; ctx.beginPath(); ctx.moveTo(2, 36); ctx.lineTo(8, 13); ctx.lineTo(16, 8); ctx.lineTo(25, 13); ctx.lineTo(30, 36); ctx.fill();
    R(ctx, '#a8987e', 8, 14, 3, 6); R(ctx, '#a8987e', 12, 10, 4, 3); R(ctx, '#6a5c48', 22, 16, 3, 10); R(ctx, '#5a8a3a', 13, 8, 6, 2);
    // boca con marco de madera
    R(ctx, O, 10, 20, 12, 17); R(ctx, '#140e0a', 12, 22, 8, 15);
    const m = k.era >= 4 ? k.metal : k.madera;
    R(ctx, m[0], 10, 20, 2, 17); R(ctx, m[0], 20, 20, 2, 17); R(ctx, m[1], 10, 20, 12, 2);
    if (k.era >= 3) { R(ctx, O, 23, 2, 1, 18); R(ctx, O, 29, 2, 1, 18); R(ctx, m[0], 23, 2, 7, 2); rueda(ctx, k, 26, 3, 2.5); } // castillete
    if (k.era >= 2) vagoneta(ctx, k, 3, 30);
    else { R(ctx, O, 4, 31, 5, 5); R(ctx, '#8a8a90', 5, 32, 3, 3); }
    if (k.era === 5) { luzEter(ctx, 16, 25); luzEter(ctx, 16, 30); }
    else if (k.era >= 3) { farol(ctx, k, 13, 24); farol(ctx, k, 19, 24); }
    cartel(ctx, k, 22, 25, 'pico', false);
    return;
  },
  almacen(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 30);
    pared(ctx, k, 2, 16, 28, 20);
    zocalo(ctx, k, 2, 34, 28, 2);
    tejado(ctx, k, 0, 7, 32, 10);
    // portón grande
    R(ctx, O, 9, 22, 14, 13); R(ctx, k.madera[0], 10, 23, 12, 12); for (let x = 11; x < 22; x += 2) R(ctx, k.madera[2], x, 23, 1, 12); R(ctx, k.madera[1], 10, 23, 12, 1);
    R(ctx, O, 15, 23, 2, 12);
    ventana(ctx, k, 4, 20, 3, 3); ventana(ctx, k, 25, 20, 3, 3);
    caja(ctx, k, 3, 31); barril(ctx, k, 25, 30); sacos(ctx, 1, 36);
    if (k.era >= 3) { R(ctx, O, 26, 1, 2, 10); R(ctx, O, 22, 1, 8, 2); R(ctx, k.metal[0], 23, 1, 6, 1); R(ctx, O, 23, 3, 1, 5); caja(ctx, k, 22, 8, 3, 2); }
    if (k.era === 5) luzEter(ctx, 16, 20);
    cartel(ctx, k, 12, 11, 'saco', false);
    return;
  },
  mercado(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 30);
    // edificio de fondo (lonja) a partir de la era 2
    if (k.era >= 2) { pared(ctx, k, 4, 8, 24, 16); tejado(ctx, k, 2, 2, 28, 7); ventana(ctx, k, 6, 13); ventana(ctx, k, 23, 13); }
    else { banderin(ctx, k, 4, 6, 14); banderin(ctx, k, 26, 8, 12); }
    // puestos con toldo a rayas
    const toldos: [number, string, string][] = [[2, '#c83a2a', '#f4ecd8'], [17, '#2e6ac8', '#f4ecd8']];
    for (const [x, c1, c2] of toldos) {
      R(ctx, O, x - 1, 21, 15, 5); for (let i = 0; i < 13; i++) R(ctx, i % 4 < 2 ? c1 : c2, x + i, 22, 1, 3);
      for (let i = 0; i < 13; i += 2) R(ctx, i % 4 < 2 ? c1 : c2, x + i, 25, 1, 1);
      R(ctx, O, x, 26, 1, 10); R(ctx, O, x + 12, 26, 1, 10);
      R(ctx, O, x, 30, 13, 6); R(ctx, k.madera[1], x + 1, 31, 11, 4); R(ctx, k.madera[2], x + 1, 34, 11, 1);
    }
    // mercancía
    for (const [x, c] of [[4, '#e04a3a'], [7, '#f0c030'], [10, '#7ac83a'], [19, '#d8783a'], [22, '#e8dcc0'], [25, '#9a5ac8']] as const) { R(ctx, O, x - 1, 28, 3, 3); R(ctx, c, x, 28, 2, 2); }
    if (k.era === 5) luzEter(ctx, 16, 20);
    cartel(ctx, k, 12, 11, 'moneda', false);
    return;
  },
  pesqueria(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 30);
    // agua delante y muelle
    R(ctx, '#2a6a9a', 0, 31, 32, 9); for (let x = 1; x < 32; x += 5) R(ctx, '#6ab4e0', x, 33 + (x % 3), 3, 1);
    R(ctx, O, 1, 28, 30, 4); R(ctx, k.madera[1], 2, 29, 28, 2); for (let x = 3; x < 30; x += 3) R(ctx, k.madera[2], x, 29, 1, 2);
    for (const x of [3, 14, 27]) { R(ctx, O, x, 31, 2, 6); R(ctx, k.madera[0], x, 31, 1, 5); }
    // caseta
    pared(ctx, k, 4, 14, 14, 14);
    tejado(ctx, k, 2, 7, 18, 8);
    puerta(ctx, k, 9, 21, 4, 7);
    // secadero de pescado
    R(ctx, O, 21, 14, 1, 14); R(ctx, O, 29, 14, 1, 14); R(ctx, k.madera[1], 21, 14, 9, 1);
    for (const x of [22, 25, 27]) { R(ctx, '#7ab4d8', x, 16, 2, 4); R(ctx, '#4a7a9a', x, 19, 2, 1); }
    // barca
    R(ctx, O, 18, 33, 12, 4); R(ctx, k.era >= 3 ? k.metal[0] : k.madera[1], 19, 33, 10, 2);
    if (k.era >= 3) { R(ctx, O, 26, 28, 2, 5); const b: [number, number] = [27, 28]; cartel(ctx, k, 7, 5, 'pez', false); return b; }
    cartel(ctx, k, 7, 5, 'pez', false);
    if (k.era === 5) luzEter(ctx, 20, 25);
    return;
  },
} satisfies Partial<Record<TipoEd, Fachada>>;
/** v0.99.53: casa de varias plantas (una familia por planta): crece al mejorarla. `pisos` = 2..4. */
export function casaAlta(ctx: Ctx, k: Mat, pisos: number): [number, number] {
  const base = 36, hp = 7, alto = 9 + hp * (pisos - 1), top = base - alto, th = 10 - pisos;
  suelo(ctx, 4, 36, 26);
  const boca = chimenea(ctx, k, 22, top - th - 3, 8);
  pared(ctx, k, 5, top, 24, alto);
  zocalo(ctx, k, 5, 34, 24, 2);
  for (let i = 1; i < pisos; i++) { // cornisa entre plantas, ventanas y jardineras
    const y = base - 9 - hp * (i - 1);
    R(ctx, O, 4, y - 1, 26, 2); R(ctx, k.era === 1 ? k.madera[1] : k.zocalo[1], 5, y, 24, 1);
    for (const x of [8, 15, 22]) ventana(ctx, k, x, y - 5, 3, 3, (x + i) % 3 !== 0);
    if (k.era >= 2) for (const x of [7, 21]) { R(ctx, O, x, y - 2, 5, 1); px(ctx, '#e04a8a', x + 1, y - 3); px(ctx, '#f0c030', x + 3, y - 3); px(ctx, '#7ac83a', x + 2, y - 3); }
  }
  tejado(ctx, k, 3, top - th + 1, 28, th);
  puerta(ctx, k, 15, 29, 4, 5);
  ventana(ctx, k, 8, 29, 3, 3); ventana(ctx, k, 22, 29, 3, 3);
  if (k.era === 1) for (let y = top + 2; y < 34; y += 2) R(ctx, k.madera[1], 29, y, 2, 1); // escala de mano
  if (k.era === 4) for (let i = 1; i < pisos; i++) { const y = base - 9 - hp * (i - 1); R(ctx, O, 29, y - 1, 3, 1); R(ctx, O, 30, y - hp, 1, hp); } // escalera de incendios
  if (k.era >= 3) farol(ctx, k, 13, 30);
  if (k.era === 5) luzEter(ctx, 16, top + 2);
  return boca;
}
const px = (ctx: Ctx, c: string, x: number, y: number) => R(ctx, c, x, y, 1, 1);

export const FACHADAS = { ...BASE, ...FACHADAS_MILITAR, ...FACHADAS_SERVICIOS, ...FACHADAS_INDUSTRIA, ...FACHADAS_BESTIAS };
export type TipoRehecho = keyof typeof FACHADAS;
export const REHECHOS = Object.keys(FACHADAS) as TipoRehecho[];
void valla;
