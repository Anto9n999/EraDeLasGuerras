// v0.99.50 — EDIFICIOS REHECHOS con el kit (kit.ts): cada uno se dibuja según la era (materiales y piezas propias) y
// lleva un cartel con lo que es. Devuelven la boca de la chimenea, si echa humo. 32×40 px; el suelo está en y≈37.
import type { TipoEd } from '../juego/economia';
import { type Ctx, type Mat, O, R, suelo, pared, zocalo, tejado, ventana, puerta, chimenea, tubo, farol, banderin, cartel, valla, barril, caja, rueda, luzEter } from './kit';
import { FACHADAS_MILITAR } from './fachadasMilitar';
import { FACHADAS_SERVICIOS } from './fachadasServicios';
import { FACHADAS_INDUSTRIA } from './fachadasIndustria';
import { FACHADAS_HIELO } from './fachadasHielo';
import { FACHADAS_ETER } from './fachadasEter';
import { FACHADAS_INDUSTRIAL } from './fachadasIndustrial';
import { FACHADAS_CADENAS } from './fachadasCadenas';
import { FACHADAS_VIVIENDA } from './fachadasVivienda';
import { FACHADAS_ARBOL } from './fachadasArbol';
import { FACHADAS_BESTIAS } from './fachadasBestias';
import { FACHADAS_CIUDAD } from './fachadasCiudad';
import { FACHADAS_FE } from './fachadasFe';

export type Fachada = (ctx: Ctx, k: Mat) => [number, number] | void;

/** Sacos de grano. */
const P1 = (ctx: Ctx, c: string, x: number, y: number) => R(ctx, c, x, y, 1, 1);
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
  // v0.99.63: la granja es sobre todo CAMPO (dos tercios del solar), para que se vea a los labradores entre los surcos;
  // el granero y lo que cambia con la era quedan pequeños, al fondo
  granja(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 31);
    R(ctx, '#6a4a2a', 1, 18, 30, 19); // tierra de labor
    const cult = k.era === 5 ? ['#4ab48a', '#8af0c8'] : k.era >= 3 ? ['#c8a030', '#f0d060'] : ['#5a9a3a', '#8ac850'];
    for (let y = 19; y < 36; y += 3) { R(ctx, '#4a3018', 1, y + 2, 30, 1); for (let x = 2 + (y % 2); x < 30; x += 2) { R(ctx, cult[0], x, y, 1, 2); P1(ctx, cult[1], x, y); } }
    valla(ctx, k, 0, 35, 32);
    // granero al fondo a la izquierda
    pared(ctx, k, 2, 8, 14, 10, k.era === 2 ? ['#b04a34', '#d0684c', '#7e2e1e'] : k.pared);
    tejado(ctx, k, 1, 2, 16, 7);
    puerta(ctx, k, 7, 12, 4, 6);
    if (k.era >= 2) { R(ctx, '#f6ead2', 7, 12, 4, 1); R(ctx, '#f6ead2', 7, 12, 1, 6); R(ctx, '#f6ead2', 10, 12, 1, 6); }
    cartel(ctx, k, 12, 9, 'trigo', false);
    // al fondo a la derecha: lo que cambia con la era
    if (k.era === 1) { R(ctx, O, 22, 8, 1, 10); R(ctx, '#d8ccb0', 20, 8, 5, 1); sacos(ctx, 24, 14); }
    else if (k.era === 2) { R(ctx, O, 20, 4, 9, 14); R(ctx, '#c8a46a', 21, 5, 7, 12); for (let y = 7; y < 17; y += 3) R(ctx, '#a07a44', 21, y, 7, 1); R(ctx, '#d8c08a', 21, 3, 7, 2); }
    else if (k.era === 3) { R(ctx, O, 20, 1, 9, 17); R(ctx, '#a8482e', 21, 2, 7, 15); for (let y = 4; y < 17; y += 2) R(ctx, '#782e1c', 21, y, 7, 1); R(ctx, '#4c5668', 20, 0, 9, 2); }
    else if (k.era === 4) { for (const sx of [19, 25]) { R(ctx, O, sx, 0, 6, 18); R(ctx, '#a8aeb6', sx + 1, 1, 4, 16); R(ctx, '#d0d4da', sx + 1, 1, 1, 16); for (let y = 4; y < 17; y += 4) R(ctx, '#7a8088', sx + 1, y, 4, 1); } }
    else { R(ctx, O, 18, 6, 13, 12); R(ctx, 'rgba(154,232,255,0.55)', 19, 7, 11, 10); for (let x = 19; x < 30; x += 3) R(ctx, k.metal[0], x, 7, 1, 10); R(ctx, k.metal[1], 18, 6, 13, 1); luzEter(ctx, 24, 10); }
    if (k.era >= 3) { R(ctx, O, 23, 29, 8, 6); R(ctx, k.era === 4 ? '#c83a2a' : k.metal[0], 24, 30, 6, 3); R(ctx, O, 24, 33, 2, 2); R(ctx, O, 28, 33, 2, 2); } // tractor en la linde
    return;
  },
  // v0.99.64: GRANJA GANADERA: abajo, tres corrales cercados con pasto y paja (ahí main.ts pinta el ganado domesticado),
  // arriba el establo, que cambia con la era (majada de piedra → cortijo → vaquería de vapor → ordeño mecánico → granja de éter)
  ganaderia(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    // corrales: suelo de pasto con manchas de paja y un abrevadero en cada uno
    for (const [cx, cy, cw, ch] of [[1, 16, 15, 10], [16, 16, 15, 10], [1, 26, 30, 10]] as const) {
      R(ctx, '#6a9a3a', cx, cy, cw, ch); for (let x = cx + 1; x < cx + cw - 1; x += 3) R(ctx, '#88b84a', x, cy + 1 + (x % 4), 1, 1);
      R(ctx, '#d8b860', cx + 2, cy + ch - 3, 3, 1); R(ctx, '#c8a850', cx + cw - 6, cy + 2, 2, 1);
      R(ctx, O, cx + cw - 5, cy + ch - 3, 4, 2); R(ctx, '#4a8ab8', cx + cw - 4, cy + ch - 3, 2, 1); // abrevadero
    }
    // cercas: piedra seca en la 1.ª era, madera después, hierro desde el vapor, latón en el éter
    const cerca = k.era === 1 ? '#9a9284' : k.era === 2 ? k.madera[0] : k.era === 5 ? k.metal[1] : '#4a4c54';
    const tramo = (x: number, y: number, w: number) => { R(ctx, O, x, y, w, 1); R(ctx, cerca, x, y + 1, w, 1); for (let i = x; i < x + w; i += 3) R(ctx, O, i, y - 1, 1, 3); };
    tramo(0, 15, 32); tramo(0, 25, 32); tramo(0, 36, 32);
    for (const x of [0, 15, 31]) { R(ctx, O, x, 15, 1, 11); } R(ctx, O, 0, 25, 1, 12); R(ctx, O, 31, 25, 1, 12);
    if (k.era === 1) { // majada: muretes de piedra y chozo
      R(ctx, O, 3, 5, 12, 10); R(ctx, '#a49c8e', 4, 6, 10, 9); for (let y = 7; y < 15; y += 2) for (let x = 4 + (y % 4 === 1 ? 1 : 0); x < 14; x += 3) R(ctx, '#7e7668', x, y, 2, 1);
      R(ctx, O, 2, 1, 14, 5); R(ctx, '#c8a850', 3, 2, 12, 3); R(ctx, '#a88830', 3, 4, 12, 1); puerta(ctx, k, 7, 10, 4, 5);
      R(ctx, O, 19, 7, 10, 8); R(ctx, '#c8a850', 20, 8, 8, 6); for (let x = 20; x < 28; x += 2) R(ctx, '#a88830', x, 8, 1, 6); // almiar
    } else {
      pared(ctx, k, 2, 6, 20, 9, k.era === 2 ? ['#b04a34', '#d0684c', '#7e2e1e'] : k.pared);
      tejado(ctx, k, 1, 0, 22, 7);
      puerta(ctx, k, 9, 9, 6, 6); R(ctx, '#f6ead2', 9, 9, 6, 1); R(ctx, '#f6ead2', 9, 9, 1, 6); R(ctx, '#f6ead2', 14, 9, 1, 6); R(ctx, '#f6ead2', 9, 9, 6, 1);
      ventana(ctx, k, 4, 9); ventana(ctx, k, 17, 9);
      if (k.era === 2) { R(ctx, O, 24, 6, 6, 9); R(ctx, '#c8a850', 25, 7, 4, 7); }
      if (k.era === 3) { chimenea(ctx, k, 18, 0, 6); R(ctx, O, 24, 4, 6, 11); R(ctx, k.metal[0], 25, 5, 4, 9); for (let y = 6; y < 14; y += 3) R(ctx, k.metal[1], 25, y, 4, 1); } // caldera de la vaquería
      if (k.era === 4) { R(ctx, O, 24, 0, 7, 15); R(ctx, '#a8aeb6', 25, 1, 5, 13); R(ctx, '#d0d4da', 25, 1, 1, 13); tubo(ctx, k, 22, 10, 3); } // silo y ordeño
      if (k.era === 5) { R(ctx, O, 24, 3, 7, 12); R(ctx, 'rgba(154,232,255,0.55)', 25, 4, 5, 10); luzEter(ctx, 27, 8); }
    }
    cartel(ctx, k, 22, 16, 'vaca', false);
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
  // v0.99.63: CANTERA A CIELO ABIERTO rehecha: frente de roca en terrazas con los bloques marcados, el foso donde pican
  // los canteros (se les ve abajo) y la maquinaria de cada era (escala y cincel → rueda de grúa → grúa de vapor con
  // vagoneta → torre de acero con dinamita → grúa de latón que corta con un haz de éter)
  cantera(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    const roca = ['#a49c8e', '#c4bcae', '#7e7668', '#5e584e'];
    R(ctx, '#5a8a3a', 0, 3, 32, 3); for (let x = 1; x < 32; x += 3) R(ctx, '#7ab44a', x, 2, 1, 1); // hierba del borde
    // tres terrazas que bajan hacia el foso (cada una, un poco más adentro)
    const terraza = (x0: number, x1: number, y0: number, h: number) => {
      R(ctx, O, x0, y0, x1 - x0, h + 1); R(ctx, roca[0], x0 + 1, y0, x1 - x0 - 2, h); R(ctx, roca[1], x0 + 1, y0, x1 - x0 - 2, 1);
      for (let x = x0 + 2 + (y0 % 2) * 2; x < x1 - 2; x += 5) R(ctx, roca[2], x, y0 + 1, 1, h - 1); // juntas de los bloques
      R(ctx, roca[2], x0 + 1, y0 + h - 1, x1 - x0 - 2, 1);
    };
    terraza(0, 32, 6, 7); terraza(2, 30, 13, 6); terraza(4, 28, 19, 6);
    R(ctx, roca[3], 4, 25, 24, 1);
    // el foso
    R(ctx, '#8a8274', 3, 26, 26, 10); R(ctx, '#9a9284', 3, 26, 26, 1); for (let x = 5; x < 28; x += 4) R(ctx, '#7a7264', x, 30 + (x % 3), 2, 1); // gravilla
    // bloques cortados a la derecha, listos para llevar
    for (const [bx, by] of [[22, 31], [26, 31], [24, 28]] as const) { R(ctx, O, bx, by, 4, 4); R(ctx, roca[1], bx + 1, by + 1, 2, 2); R(ctx, roca[0], bx + 1, by + 2, 2, 1); }
    if (k.era === 1) { // escala de madera y cuñas
      R(ctx, k.madera[0], 6, 13, 1, 13); R(ctx, k.madera[0], 9, 13, 1, 13); for (let y = 15; y < 26; y += 3) R(ctx, k.madera[1], 6, y, 4, 1);
      R(ctx, '#a9b0bb', 14, 22, 1, 2); R(ctx, '#a9b0bb', 17, 22, 1, 2);
    } else {
      const m = k.era >= 3 ? k.metal : k.madera;
      R(ctx, O, 26, 0, 3, 28); R(ctx, m[0], 27, 1, 1, 27); // mástil
      R(ctx, O, 12, 0, 17, 3); R(ctx, m[0], 13, 1, 15, 1); R(ctx, O, 15, 3, 1, 16); // pluma y cable
      R(ctx, O, 13, 19, 5, 4); R(ctx, roca[1], 14, 20, 3, 2); // bloque colgando
      if (k.era === 2) { ctx.fillStyle = O; ctx.beginPath(); ctx.arc(28, 30, 5, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = k.madera[1]; ctx.beginPath(); ctx.arc(28, 30, 4, 0, Math.PI * 2); ctx.fill(); R(ctx, O, 24, 30, 8, 1); R(ctx, O, 28, 26, 1, 8); } // rueda de pisar
      if (k.era >= 3) { R(ctx, '#3a3836', 3, 34, 20, 1); R(ctx, O, 6, 30, 7, 4); R(ctx, k.metal[0], 7, 31, 5, 2); rueda(ctx, k, 8, 34, 1); rueda(ctx, k, 11, 34, 1); } // raíles y vagoneta
      if (k.era === 3) chimenea(ctx, k, 29, 14, 7);
      if (k.era === 4) { R(ctx, '#c83a2a', 19, 23, 1, 3); R(ctx, '#c83a2a', 21, 23, 1, 3); R(ctx, '#f0d060', 20, 22, 1, 1); for (let y = 4; y < 27; y += 4) R(ctx, m[1], 26, y, 3, 1); } // dinamita y celosía
      if (k.era === 5) { luzEter(ctx, 15, 2); R(ctx, '#9ae8ff', 15, 4, 1, 15); R(ctx, '#e8fbff', 15, 18, 1, 1); } // haz de éter que corta la roca
    }
    cartel(ctx, k, 1, 7, 'piedra', false);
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

/** los de comida del mar solo se dibujan en 3D (src/tres): aquí, de reserva, la pesquería */
const DEL_MAR = { almejero: BASE.pesqueria, mejillonera: BASE.pesqueria, ahumadero: BASE.pesqueria, langostera: BASE.pesqueria, ostreria: BASE.pesqueria, algario: BASE.pesqueria };
export const FACHADAS = { ...BASE, ...DEL_MAR, ...FACHADAS_MILITAR, ...FACHADAS_SERVICIOS, ...FACHADAS_INDUSTRIA, ...FACHADAS_BESTIAS, ...FACHADAS_CIUDAD, ...FACHADAS_FE, ...FACHADAS_HIELO, ...FACHADAS_ETER, ...FACHADAS_INDUSTRIAL, ...FACHADAS_CADENAS, ...FACHADAS_VIVIENDA, ...FACHADAS_ARBOL };
export type TipoRehecho = keyof typeof FACHADAS;
export const REHECHOS = Object.keys(FACHADAS) as TipoRehecho[];
void valla;
