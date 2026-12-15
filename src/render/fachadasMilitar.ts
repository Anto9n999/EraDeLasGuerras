// v0.99.51 — EDIFICIOS MILITARES rehechos con el kit (kit.ts): cuartel, torre, campo de tiro, arsenal, ballesta,
// cuerpo de guardia, puesto, trampa, cañón, tesla, academia y foso. Cada era con sus materiales y su arma, y un cartel.
import type { TipoEd } from '../juego/economia';
import { type Ctx, type Mat, O, R, suelo, pared, zocalo, tejado, ventana, puerta, chimenea, tubo, farol, banderin, cartel, barril, caja, rueda, luzEter } from './kit';
import type { Fachada } from './fachadas';

const px = (ctx: Ctx, c: string, x: number, y: number) => R(ctx, c, x, y, 1, 1);

/** Almenas sobre un muro (estacas afiladas en la era tribal). */
export function almenas(ctx: Ctx, k: Mat, x: number, y: number, w: number) {
  if (k.era === 1) {
    for (let i = 0; i < w - 1; i += 3) { R(ctx, O, x + i, y - 3, 3, 4); R(ctx, k.madera[1], x + i + 1, y - 2, 1, 3); px(ctx, O, x + i + 1, y - 4); }
    return;
  }
  const t = k.era === 4 ? k.metal : k.era === 5 ? k.zocalo : k.zocalo;
  R(ctx, O, x, y - 1, w, 2); R(ctx, t[0], x + 1, y - 1, w - 2, 1);
  for (let i = 0; i <= w - 4; i += 6) { R(ctx, O, x + i, y - 5, 4, 5); R(ctx, t[0], x + i + 1, y - 4, 2, 4); R(ctx, t[1], x + i + 1, y - 4, 2, 1); }
  R(ctx, O, x + w - 4, y - 5, 4, 5); R(ctx, t[0], x + w - 3, y - 4, 2, 4); R(ctx, t[1], x + w - 3, y - 4, 2, 1);
  if (k.era === 5) R(ctx, k.metal[0], x + 1, y, w - 2, 1);
}
/** Saetera (ranura para disparar). */
const saetera = (ctx: Ctx, x: number, y: number) => { R(ctx, O, x, y, 1, 4); R(ctx, O, x - 1, y + 1, 3, 1); };
/** Muñeco de entrenamiento de paja. */
function muneco(ctx: Ctx, k: Mat, x: number, y: number) {
  R(ctx, O, x + 1, y, 1, 10); R(ctx, O, x - 2, y + 2, 7, 3); R(ctx, '#d8b860', x - 1, y + 3, 5, 1);
  R(ctx, O, x - 1, y - 3, 5, 4); R(ctx, '#d8b860', x, y - 2, 3, 2); px(ctx, '#7a4e2a', x + 1, y - 2);
  R(ctx, O, x - 1, y + 5, 5, 4); R(ctx, k.era >= 3 ? k.adorno[0] : '#d8b860', x, y + 5, 3, 3);
}
/** Diana redonda sobre un caballete. */
function diana(ctx: Ctx, x: number, y: number, r: number, metal = false) {
  R(ctx, O, x - 1, y + r - 1, 1, 6); R(ctx, O, x + 1, y + r - 1, 1, 6);
  const anillos = metal ? ['#3e434c', '#b8c0c8', '#3e434c', '#f4c850'] : ['#f4ecd8', '#d84a3a', '#f4ecd8', '#d84a3a'];
  ctx.fillStyle = O; ctx.beginPath(); ctx.arc(x, y, r + 1, 0, Math.PI * 2); ctx.fill();
  anillos.forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r * (1 - i / 4), 0, Math.PI * 2); ctx.fill(); });
  R(ctx, O, x - 1, y - 1, 1, 1);
}
/** Lanzas o fusiles apoyados en un soporte. */
function armero(ctx: Ctx, k: Mat, x: number, y: number, n = 4) {
  R(ctx, O, x - 1, y + 6, n * 2 + 2, 2); R(ctx, k.madera[1], x, y + 6, n * 2, 1);
  for (let i = 0; i < n; i++) {
    const xx = x + i * 2;
    if (k.era <= 2) { R(ctx, k.madera[0], xx, y - 2, 1, 9); R(ctx, '#d8dde4', xx, y - 4, 1, 2); px(ctx, O, xx, y - 5); }
    else { R(ctx, O, xx, y - 1, 1, 8); R(ctx, k.madera[1], xx, y + 3, 1, 3); px(ctx, k.metal[1], xx, y - 1); }
  }
}
/** Montón de balas de cañón. */
function balas(ctx: Ctx, x: number, y: number) {
  for (const [dx, dy] of [[0, 0], [3, 0], [6, 0], [1.5, -3], [4.5, -3], [3, -6]]) { R(ctx, O, x + dx - 1, y + dy - 1, 4, 4); R(ctx, '#3a3e46', x + dx, y + dy, 2, 2); px(ctx, '#8a909a', x + dx, y + dy); }
}
/** Sacos terreros (era industrial). */
function terreros(ctx: Ctx, x: number, y: number, w: number) {
  for (let i = 0; i < w; i += 4) { R(ctx, O, x + i - 1, y - 1, 5, 4); R(ctx, '#b8a878', x + i, y, 3, 2); R(ctx, '#d8c898', x + i, y, 3, 1); }
}

export const FACHADAS_MILITAR = {
  cuartel(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 30);
    if (k.era === 1) { // empalizada con la cabaña de los guerreros detrás
      pared(ctx, k, 6, 12, 20, 12); tejado(ctx, k, 4, 4, 24, 9);
      for (let x = 0; x < 32; x += 3) { R(ctx, O, x, 20, 3, 17); R(ctx, k.madera[0], x + 1, 21, 1, 16); R(ctx, k.madera[1], x + 1, 21, 1, 3); px(ctx, O, x + 1, 19); }
      R(ctx, k.madera[2], 0, 25, 32, 1); R(ctx, k.madera[2], 0, 32, 32, 1);
      R(ctx, O, 12, 24, 8, 13); R(ctx, '#2e2218', 13, 25, 6, 12); R(ctx, k.madera[1], 12, 24, 8, 1); // portón abierto
      banderin(ctx, k, 3, 8, 12); banderin(ctx, k, 28, 8, 12);
      cartel(ctx, k, 21, 23, 'espada', false);
      R(ctx, '#ff9a2a', 9, 30, 2, 2); px(ctx, '#ffe07a', 9, 30); R(ctx, k.madera[2], 9, 32, 1, 4); // antorcha
      return;
    }
    pared(ctx, k, 3, 14, 26, 22);
    zocalo(ctx, k, 3, 34, 26, 2);
    let boca: [number, number] | undefined;
    if (k.era === 2) almenas(ctx, k, 3, 14, 26);
    else { boca = chimenea(ctx, k, 24, 2, 8); tejado(ctx, k, 1, 7, 30, 8); }
    // portón con arco y herrajes
    R(ctx, O, 12, 25, 8, 11); R(ctx, k.madera[0], 13, 26, 6, 10); R(ctx, k.madera[2], 15, 26, 2, 10);
    R(ctx, k.era >= 3 ? k.metal[0] : '#3a3836', 13, 28, 6, 1); R(ctx, k.era >= 3 ? k.metal[0] : '#3a3836', 13, 33, 6, 1);
    R(ctx, k.zocalo[1], 12, 24, 8, 1);
    cartel(ctx, k, 11, 15, 'espada', false);
    if (k.era === 2) { saetera(ctx, 6, 19); saetera(ctx, 25, 19); }
    else { ventana(ctx, k, 5, 19, 4, 4); ventana(ctx, k, 23, 19, 4, 4); }
    banderin(ctx, k, 4, k.era === 2 ? 2 : 1, 8); banderin(ctx, k, 27, k.era === 2 ? 2 : 1, 8);
    if (k.era === 3) { farol(ctx, k, 10, 27); farol(ctx, k, 21, 27); tubo(ctx, k, 29, 12, 20); }
    if (k.era === 4) { terreros(ctx, 0, 35, 10); terreros(ctx, 22, 35, 10); }
    if (k.era === 5) { luzEter(ctx, 10, 27); luzEter(ctx, 22, 27); }
    else if (k.era === 2) muneco(ctx, k, 27, 27);
    return boca;
  },
  torre(ctx: Ctx, k: Mat) {
    suelo(ctx, 6, 37, 20);
    if (k.era === 1) { // atalaya de troncos con plataforma de arqueros
      for (const x of [8, 23]) { R(ctx, O, x - 1, 12, 3, 25); R(ctx, k.madera[0], x, 13, 1, 24); }
      R(ctx, O, 9, 18, 14, 1); R(ctx, O, 9, 27, 14, 1); for (let i = 0; i < 9; i++) { px(ctx, k.madera[2], 9 + i * 1.5, 18 + i); px(ctx, k.madera[2], 22 - i * 1.5, 18 + i); }
      R(ctx, O, 5, 9, 22, 5); R(ctx, k.madera[1], 6, 10, 20, 3); for (let x = 7; x < 26; x += 3) R(ctx, k.madera[2], x, 10, 1, 3);
      tejado(ctx, k, 7, 1, 18, 7);
      R(ctx, O, 13, 6, 5, 4); R(ctx, '#7a9a4a', 14, 7, 3, 3); R(ctx, '#e8c8a0', 14, 5, 3, 2); // arquero
      R(ctx, O, 19, 4, 1, 6); px(ctx, O, 18, 3); px(ctx, O, 18, 10);
      cartel(ctx, k, 11, 27, 'arco', false);
      return;
    }
    pared(ctx, k, 8, 10, 16, 27);
    zocalo(ctx, k, 7, 34, 18, 2);
    almenas(ctx, k, 7, 10, 18);
    puerta(ctx, k, 14, 29, 4, 6);
    cartel(ctx, k, 11, 15, 'arco', false);
    if (k.era === 2) { saetera(ctx, 10, 26); saetera(ctx, 21, 26); // ballesta en lo alto
      R(ctx, O, 9, 2, 14, 2); R(ctx, k.madera[1], 10, 2, 12, 1); px(ctx, O, 8, 4); px(ctx, O, 23, 4); R(ctx, O, 15, 1, 2, 5); R(ctx, '#d8dde4', 15, 0, 2, 1);
      banderin(ctx, k, 24, 0, 8); return; }
    if (k.era === 3) { // cúpula de cobre con mosquetes
      ctx.fillStyle = O; ctx.beginPath(); ctx.arc(16, 6, 6, Math.PI, 0); ctx.fill(); ctx.fillStyle = k.metal[0]; ctx.beginPath(); ctx.arc(16, 6, 5, Math.PI, 0); ctx.fill();
      R(ctx, k.metal[1], 13, 2, 2, 1); R(ctx, O, 15, -1, 2, 2); ventana(ctx, k, 10, 23, 2, 3); ventana(ctx, k, 20, 23, 2, 3);
      R(ctx, O, 3, 4, 7, 1); R(ctx, O, 22, 4, 7, 1); return; }
    if (k.era === 4) { // reflector y ametralladora sobre chapa remachada
      R(ctx, O, 11, 2, 10, 4); R(ctx, k.metal[0], 12, 3, 8, 2); R(ctx, O, 3, 3, 9, 2);
      R(ctx, O, 18, -1, 7, 5); R(ctx, '#fff2a0', 19, 0, 5, 3); R(ctx, 'rgba(255,240,160,0.3)', 24, 0, 8, 4);
      saetera(ctx, 10, 26); saetera(ctx, 21, 26); return; }
    // éter: cristal flotante que dispara rayos
    R(ctx, O, 14, 4, 4, 2); R(ctx, k.metal[0], 15, 4, 2, 1);
    ctx.fillStyle = O; ctx.beginPath(); ctx.moveTo(16, -1); ctx.lineTo(20, 3); ctx.lineTo(16, 7); ctx.lineTo(12, 3); ctx.fill();
    ctx.fillStyle = '#7fe0ff'; ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(19, 3); ctx.lineTo(16, 6); ctx.lineTo(13, 3); ctx.fill();
    px(ctx, '#ffffff', 15, 2); luzEter(ctx, 10, 25); luzEter(ctx, 22, 25);
    return;
  },
  campo_tiro(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 30);
    R(ctx, O, 0, 27, 32, 10); R(ctx, '#b89a60', 1, 28, 30, 8); for (let x = 2; x < 31; x += 4) px(ctx, '#9a7e48', x, 30 + (x % 3));
    // caseta con armas
    pared(ctx, k, 1, 14, 13, 14); tejado(ctx, k, 0, 8, 15, 7);
    R(ctx, O, 4, 19, 7, 9); R(ctx, '#2e2218', 5, 20, 5, 8); armero(ctx, k, 5, 21, 3);
    cartel(ctx, k, 16, 4, 'diana');
    // dianas
    if (k.era === 1) { // balas de paja con dianas pintadas
      for (const [x, y] of [[19, 22], [26, 26]]) { R(ctx, O, x - 4, y - 4, 9, 9); R(ctx, '#d8b860', x - 3, y - 3, 7, 7); R(ctx, '#b89838', x - 3, y + 2, 7, 1); R(ctx, '#d84a3a', x - 1, y - 1, 3, 3); px(ctx, '#f4ecd8', x, y); }
    } else if (k.era === 4) { diana(ctx, 20, 21, 4, true); diana(ctx, 27, 25, 3, true); terreros(ctx, 15, 35, 16); }
    else { diana(ctx, 20, 21, 4); diana(ctx, 27, 25, 3); }
    R(ctx, O, 17, 27, 1, 1); R(ctx, k.era >= 3 ? '#3a3836' : k.madera[1], 15, 31, 5, 1); // flecha / casquillo en el suelo
    if (k.era >= 2) { R(ctx, O, 14, 29, 1, 5); R(ctx, '#e8e0d0', 12, 29, 3, 1); } // marca de tiro
    if (k.era === 5) { luzEter(ctx, 20, 14); luzEter(ctx, 27, 19); }
    if (k.era === 3) return chimenea(ctx, k, 10, 3, 6);
    return;
  },
  arsenal(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 30);
    pared(ctx, k, 2, 13, 28, 23);
    zocalo(ctx, k, 2, 34, 28, 2);
    tejado(ctx, k, 0, 5, 32, 9);
    // portón reforzado
    R(ctx, O, 11, 21, 12, 14); R(ctx, k.madera[0], 12, 22, 10, 13); R(ctx, k.madera[2], 16, 22, 2, 13);
    const herr = k.era >= 3 ? k.metal[2] : '#3a3836'; for (const y of [24, 28, 32]) R(ctx, herr, 12, y, 10, 1);
    for (const x of [13, 20]) px(ctx, k.metal[1], x, 28);
    cartel(ctx, k, 3, 16, 'escudo', false);
    ventana(ctx, k, 25, 17, 3, 3);
    // lanzas o fusiles fuera, y munición
    armero(ctx, k, 24, 27, 3);
    if (k.era >= 3) balas(ctx, 4, 33); else { barril(ctx, k, 3, 31); barril(ctx, k, 7, 31); }
    if (k.era === 1) { R(ctx, '#c8a070', 4, 6, 6, 4); R(ctx, '#c8a070', 22, 6, 6, 4); R(ctx, O, 4, 10, 6, 1); R(ctx, O, 22, 10, 6, 1); } // pieles tendidas
    if (k.era === 4) { R(ctx, '#c83a2a', 4, 26, 5, 2); R(ctx, '#f4ecd8', 5, 26, 3, 1); } // franja de peligro
    if (k.era === 5) { luzEter(ctx, 17, 18); }
    if (k.era >= 3) return chimenea(ctx, k, 25, 1, 7);
    return;
  },
  ballesta(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 30);
    // plataforma
    if (k.era === 1) { R(ctx, O, 3, 26, 26, 11); R(ctx, k.madera[0], 4, 27, 24, 9); for (let x = 5; x < 28; x += 3) R(ctx, k.madera[2], x, 27, 1, 9); R(ctx, k.madera[1], 4, 27, 24, 1); }
    else { pared(ctx, k, 3, 26, 26, 11, k.zocalo); almenas(ctx, k, 3, 26, 26); }
    // arco (brazos) y caja
    const brazo = k.era === 1 ? k.madera[1] : k.era === 5 ? k.metal[0] : '#8a909a';
    ctx.strokeStyle = O; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(3, 18); ctx.quadraticCurveTo(16, 8, 29, 18); ctx.stroke();
    ctx.strokeStyle = brazo; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(3, 18); ctx.quadraticCurveTo(16, 8, 29, 18); ctx.stroke();
    ctx.strokeStyle = '#e8e0d0'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(3.5, 18); ctx.lineTo(16, 21); ctx.lineTo(28.5, 18); ctx.stroke();
    R(ctx, O, 13, 13, 6, 12); R(ctx, k.madera[0], 14, 14, 4, 10); R(ctx, k.madera[1], 14, 14, 1, 10);
    R(ctx, O, 15, 6, 2, 9); R(ctx, k.era === 5 ? '#7fe0ff' : '#d8dde4', 15, 4, 2, 3); // virote
    if (k.era === 5) luzEter(ctx, 16, 5);
    if (k.era === 3) { R(ctx, O, 21, 18, 7, 8); R(ctx, k.metal[0], 22, 19, 5, 6); R(ctx, k.metal[1], 22, 19, 1, 6); rueda(ctx, k, 9, 22, 2); const b: [number, number] = [24, 18]; cartel(ctx, k, 11, 27, 'ballesta', false); return b; }
    if (k.era === 4) { R(ctx, O, 19, 13, 6, 9); R(ctx, '#5a5f66', 20, 14, 4, 7); for (let y = 15; y < 21; y += 2) R(ctx, '#d8dde4', 20, y, 4, 1); } // cargador de virotes
    cartel(ctx, k, 11, 27, 'ballesta', false);
    return;
  },
  cuerpo_guardia(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 30);
    pared(ctx, k, 2, 16, 19, 20);
    if (k.era > 1) zocalo(ctx, k, 2, 34, 19, 2);
    tejado(ctx, k, 0, 9, 23, 8);
    puerta(ctx, k, 13, 28, 4, 6);
    cartel(ctx, k, 3, 19, 'casco', false);
    // garita con el guardia
    R(ctx, O, 22, 18, 9, 19); R(ctx, k.era === 1 ? k.madera[0] : k.era === 5 ? k.pared[0] : k.adorno[0], 23, 19, 7, 17); R(ctx, '#2e2218', 24, 22, 5, 13);
    R(ctx, O, 21, 15, 11, 4); R(ctx, k.tejado[0], 22, 16, 9, 2);
    R(ctx, '#e8c8a0', 25, 25, 3, 3); R(ctx, k.era >= 4 ? '#3e434c' : '#8a909a', 25, 23, 3, 2); R(ctx, k.adorno[0], 25, 28, 3, 6); R(ctx, O, 29, 21, 1, 13); px(ctx, '#d8dde4', 29, 20);
    if (k.era === 1) { R(ctx, O, 6, 32, 6, 4); R(ctx, '#ff9a2a', 7, 30, 4, 3); R(ctx, '#ffe07a', 8, 31, 2, 1); } // hoguera
    else { ventana(ctx, k, 6, 23, 3, 3); farol(ctx, k, 11, 26); }
    if (k.era === 5) luzEter(ctx, 26, 17);
    if (k.era >= 3) return chimenea(ctx, k, 4, 4, 6);
    return;
  },
  puesto(ctx: Ctx, k: Mat) {
    suelo(ctx, 3, 37, 26);
    // caseta en la base
    pared(ctx, k, 3, 26, 12, 10); tejado(ctx, k, 2, 21, 14, 6);
    R(ctx, O, 7, 30, 4, 6); R(ctx, '#2e2218', 8, 31, 2, 5);
    // mástil o torre fina
    if (k.era === 1) { for (const x of [18, 27]) { R(ctx, O, x - 1, 8, 3, 29); R(ctx, k.madera[0], x, 9, 1, 28); } for (let y = 12; y < 34; y += 6) { R(ctx, k.madera[2], 18, y, 10, 1); } }
    else pared(ctx, k, 18, 9, 10, 28);
    R(ctx, O, 15, 5, 16, 5); R(ctx, k.madera[1], 16, 6, 14, 3); // garita de vigía
    ctx.fillStyle = O; ctx.beginPath(); ctx.moveTo(14, 6); ctx.lineTo(23, -1); ctx.lineTo(32, 6); ctx.fill();
    ctx.fillStyle = k.tejado[0]; ctx.beginPath(); ctx.moveTo(16, 5); ctx.lineTo(23, 0.5); ctx.lineTo(30, 5); ctx.fill();
    if (k.era === 2) banderin(ctx, k, 22, -4, 5);
    if (k.era === 3) { R(ctx, O, 25, 6, 7, 2); R(ctx, k.metal[0], 26, 6, 5, 1); } // catalejo
    if (k.era === 4) { R(ctx, O, 25, 5, 5, 4); R(ctx, '#fff2a0', 26, 6, 3, 2); R(ctx, 'rgba(255,240,160,0.3)', 29, 4, 3, 6); }
    if (k.era === 5) { luzEter(ctx, 23, 7); R(ctx, 'rgba(127,224,255,0.25)', 26, 5, 6, 4); }
    cartel(ctx, k, 3, 8, 'ojo');
    return;
  },
  trampa(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 30);
    R(ctx, O, 2, 25, 28, 12); R(ctx, '#2a1e14', 3, 26, 26, 10); R(ctx, '#5a4028', 3, 26, 26, 1);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) {
      const x = 5 + i * 4 + j * 2, y = 30 + j * 4;
      if (k.era === 4) continue;
      const c = k.era === 1 ? k.madera[1] : k.era === 5 ? '#7fe0ff' : '#c8ccd4';
      R(ctx, O, x - 1, y - 4, 3, 5); R(ctx, c, x, y - 4, 1, 4); px(ctx, k.era === 5 ? '#ffffff' : '#f4f4f4', x, y - 5);
      if (k.era === 3 && j === 1) { R(ctx, k.metal[0], x - 1, y, 3, 1); }
    }
    if (k.era === 4) { // alambre de espino y minas
      for (let x = 3; x < 29; x += 2) { px(ctx, '#8a909a', x, 28 + (x % 4 === 1 ? 1 : 0)); px(ctx, '#8a909a', x, 32 + (x % 4 === 3 ? 1 : 0)); }
      for (const x of [8, 18, 25]) { R(ctx, O, x - 1, 33, 4, 2); R(ctx, '#4a4e56', x, 33, 2, 1); px(ctx, '#ff4a3a', x, 32); }
    }
    if (k.era === 3) { rueda(ctx, k, 28, 24, 2); tubo(ctx, k, 2, 18, 8, 3); }
    if (k.era === 5) luzEter(ctx, 16, 24);
    // poste de aviso
    R(ctx, O, 24, 12, 2, 14); R(ctx, k.madera[1], 24, 13, 1, 12);
    cartel(ctx, k, 20, 6, 'hueso', false);
    return;
  },
  canon(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 30);
    pared(ctx, k, 2, 22, 28, 15, k.zocalo); almenas(ctx, k, 2, 22, 28);
    // cañón inclinado hacia arriba, sobre su cureña con rueda
    const tubo1 = k.era === 4 ? '#4a4f58' : k.era === 5 ? k.metal[0] : '#a8762e', luz = k.era === 4 ? '#8a909a' : k.era === 5 ? k.metal[1] : '#e0a85a';
    const linea = (w: number, c: string, dx = 0, dy = 0) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(25 + dx, 17 + dy); ctx.lineTo(6 + dx, 8 + dy); ctx.stroke(); };
    R(ctx, O, 15, 15, 13, 6); R(ctx, k.madera[0], 16, 16, 11, 4); // cureña
    linea(8, O); linea(6, tubo1); linea(1.2, luz, -0.5, -2);
    for (const t of [0.35, 0.7]) { ctx.strokeStyle = k.era === 5 ? k.adorno[0] : O; ctx.lineWidth = 1; ctx.beginPath(); const cx = 25 - 19 * t, cy = 17 - 9 * t; ctx.moveTo(cx - 1.3, cy + 2.8); ctx.lineTo(cx + 1.3, cy - 2.8); ctx.stroke(); }
    ctx.fillStyle = O; ctx.beginPath(); ctx.arc(5.5, 7.8, 3.6, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#141010'; ctx.beginPath(); ctx.arc(5.5, 7.8, 2, 0, Math.PI * 2); ctx.fill(); // boca
    ctx.fillStyle = O; ctx.beginPath(); ctx.arc(26.5, 18, 2.2, 0, Math.PI * 2); ctx.fill(); // culata
    // rueda de radios
    ctx.fillStyle = O; ctx.beginPath(); ctx.arc(19, 21, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = k.madera[1]; ctx.beginPath(); ctx.arc(19, 21, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = O; ctx.beginPath(); ctx.arc(19, 21, 3.3, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = k.madera[0]; ctx.beginPath(); ctx.arc(19, 21, 2.5, 0, Math.PI * 2); ctx.fill();
    R(ctx, O, 15, 20.5, 8, 1); R(ctx, O, 18.5, 17, 1, 8); R(ctx, k.metal[1], 18, 20, 2, 2);
    balas(ctx, 4, 32);
    if (k.era === 4) { R(ctx, O, 9, 11, 2, 9); R(ctx, '#5a5f66', 9, 12, 1, 7); } // escudo de acero
    if (k.era === 5) { luzEter(ctx, 5, 8); R(ctx, 'rgba(127,224,255,0.3)', 0, 3, 5, 9); }
    cartel(ctx, k, 19, 26, 'canon', false);
    return;
  },
  tesla(ctx: Ctx, k: Mat) {
    suelo(ctx, 5, 37, 22);
    pared(ctx, k, 8, 27, 16, 10);
    if (k.era === 4) { ctx.strokeStyle = O; ctx.lineWidth = 1; for (const [a, b] of [[9, 23], [23, 9]]) { ctx.beginPath(); ctx.moveTo(a, 27); ctx.lineTo(b, 9); ctx.stroke(); } R(ctx, O, 9, 18, 14, 1); }
    // bobina: columna con espiras de cobre
    R(ctx, O, 12, 9, 8, 19); R(ctx, '#d8d0c0', 13, 10, 6, 17);
    for (let y = 11; y < 27; y += 2) R(ctx, k.era === 5 ? k.metal[0] : '#c47a3a', 13, y, 6, 1);
    // esfera
    const bola = k.era === 5 ? '#9ae8ff' : k.metal[1];
    ctx.fillStyle = O; ctx.beginPath(); ctx.arc(16, 6, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = k.era === 5 ? '#3a8ad8' : '#8a909a'; ctx.beginPath(); ctx.arc(16, 6, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = bola; ctx.beginPath(); ctx.arc(15, 5, 2.5, 0, Math.PI * 2); ctx.fill(); px(ctx, '#ffffff', 14, 4);
    // chispas
    const ch = k.era === 5 ? '#bff4ff' : '#fff27a';
    for (const [x, y, dx] of [[9, 3, -1], [23, 4, 1], [10, 10, -1], [22, 10, 1]]) { R(ctx, ch, x, y, 1, 1); R(ctx, ch, x + dx, y + 1, 1, 1); R(ctx, ch, x, y + 2, 1, 1); R(ctx, ch, x + dx * 2, y + 3, 1, 1); }
    if (k.era === 5) luzEter(ctx, 16, 31);
    cartel(ctx, k, 20, 28, 'rayo', false);
    return;
  },
  academia(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 30);
    pared(ctx, k, 2, 15, 28, 21);
    zocalo(ctx, k, 1, 34, 30, 2);
    // frontón clásico
    ctx.fillStyle = O; ctx.beginPath(); ctx.moveTo(0, 16); ctx.lineTo(16, 5); ctx.lineTo(32, 16); ctx.fill();
    ctx.fillStyle = k.era === 4 ? k.zocalo[0] : k.tejado[0]; ctx.beginPath(); ctx.moveTo(2, 15); ctx.lineTo(16, 6.5); ctx.lineTo(30, 15); ctx.fill();
    R(ctx, O, 0, 15, 32, 2); R(ctx, k.zocalo[1], 1, 15, 30, 1);
    // columnas
    for (const x of [3, 9, 20, 26]) { R(ctx, O, x - 1, 17, 5, 17); R(ctx, '#ece4d4', x, 17, 3, 17); R(ctx, '#bcb2a0', x + 2, 17, 1, 17); R(ctx, '#ffffff', x, 17, 1, 17); }
    puerta(ctx, k, 14, 27, 4, 7);
    cartel(ctx, k, 11, 7, 'estrella', false);
    banderin(ctx, k, 1, 0, 8); banderin(ctx, k, 30, 0, 8);
    if (k.era === 4) { R(ctx, O, 8, 24, 2, 3); R(ctx, '#ffd870', 22, 22, 2, 2); }
    if (k.era === 5) { luzEter(ctx, 16, 3); luzEter(ctx, 12, 24); luzEter(ctx, 19, 24); }
    else farol(ctx, k, 12, 25);
    return;
  },
  foso(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    // orillas de tierra y la zanja
    R(ctx, O, 0, 14, 32, 23); R(ctx, '#7a5a34', 0, 15, 32, 22); R(ctx, '#9a7a4a', 0, 15, 32, 2);
    const agua = k.era === 1 ? '#3a2a1a' : k.era === 5 ? '#3ab4d8' : '#2a6a9a';
    R(ctx, O, 1, 21, 30, 12); R(ctx, agua, 2, 22, 28, 10);
    if (k.era > 1) for (let x = 3; x < 30; x += 5) R(ctx, k.era === 5 ? '#bff4ff' : '#6ab4e0', x, 24 + (x % 3) * 2, 3, 1);
    // estacas en el borde
    for (let x = 2; x < 31; x += 4) { R(ctx, O, x - 1, 16, 3, 6); R(ctx, k.era >= 4 ? '#8a909a' : k.madera[1], x, 16, 1, 5); px(ctx, O, x, 15); }
    if (k.era === 3) { for (const x of [1, 27]) { R(ctx, O, x, 18, 5, 16); R(ctx, k.metal[0], x + 1, 19, 3, 14); } rueda(ctx, k, 3.5, 17, 2.5); return [29, 18] as [number, number]; }
    if (k.era === 4) for (let x = 1; x < 31; x += 2) { px(ctx, '#c8ccd4', x, 13 + (x % 4 === 1 ? 1 : 0)); px(ctx, O, x + 1, 14); }
    if (k.era === 5) { luzEter(ctx, 8, 27); luzEter(ctx, 23, 27); }
    return;
  },
  muralla(ctx: Ctx, k: Mat) { // puerta fortificada: dos torres y el portón con rastrillo
    suelo(ctx, 0, 37, 32);
    pared(ctx, k, 7, 14, 18, 22, k.era === 1 ? k.madera : k.zocalo); almenas(ctx, k, 7, 14, 18);
    for (const x of [0, 22]) { pared(ctx, k, x, 8, 10, 28, k.era === 1 ? k.madera : k.zocalo); almenas(ctx, k, x, 8, 10); saetera(ctx, x + 5, 16); }
    R(ctx, O, 11, 21, 10, 15); R(ctx, '#1e1610', 12, 22, 8, 14);
    for (let x = 12; x < 20; x += 2) R(ctx, k.era >= 3 ? k.metal[2] : '#4a4440', x, 22, 1, 10); for (let y = 24; y < 32; y += 3) R(ctx, k.era >= 3 ? k.metal[2] : '#4a4440', 12, y, 8, 1);
    banderin(ctx, k, 4, 0, 8); banderin(ctx, k, 27, 0, 8);
    if (k.era >= 3) { farol(ctx, k, 10, 24); farol(ctx, k, 21, 24); }
    if (k.era === 4) { R(ctx, O, 9, 10, 14, 2); R(ctx, '#5a5f66', 10, 10, 12, 1); }
    if (k.era === 5) { luzEter(ctx, 5, 22); luzEter(ctx, 27, 22); }
    cartel(ctx, k, 12, 13, 'escudo', false);
    return;
  },
} satisfies Partial<Record<TipoEd, Fachada>>;
void caja;
