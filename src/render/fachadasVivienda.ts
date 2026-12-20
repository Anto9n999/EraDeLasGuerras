// v0.99.343 — VIVIENDAS GRANDES. Bloque de pisos (cinco plantas, estrecho y alto) y mansión (ancha, con alas, pórtico y
// jardín). Los dos siguen siendo útiles en todas las eras: cambian de aspecto con la era (k.era) y mejoran de verdad
// (mejorasEra.ts). Cuatro vistas (k.lado: 0 frente, 1 derecha, 2 trasera, 3 izquierda).
import { type Ctx, type Mat, O, R, suelo, pared, zocalo, tejado, ventana, puerta, chimenea, farol, luzEter, banderin } from './kit';

const px = (ctx: Ctx, c: string, x: number, y: number) => R(ctx, c, x, y, 1, 1);
const circ = (ctx: Ctx, c: string, x: number, y: number, r: number) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
const LADRILLO: [string, string, string] = ['#a84a32', '#c8644a', '#7a3424'];
const HIERRO: [string, string, string] = ['#6a7078', '#8a929c', '#4a5058'];
const COBRE: [string, string, string] = ['#3a8a7a', '#5ab0a0', '#22604e'];

export const FACHADAS_VIVIENDA = {
  // BLOQUE DE PISOS: cinco plantas. Hierro: casa de vecinos con galerías de madera. Vapor: ladrillo con balcones de forja.
  // Industrial: hierro con escalera de incendios y depósito de agua en la azotea. Éter: torre de cobre con ventanas que brillan.
  bloque_pisos(ctx: Ctx, k: Mat): [number, number] {
    const lado = k.lado ?? 0, era = k.era, frente = lado === 0 || lado === 2;
    const pisos = 5, hp = 5, base = 36, top = base - 3 - hp * pisos; // top = 8
    const x0 = frente ? 4 : 7, w = frente ? 24 : 18;
    suelo(ctx, x0 - 1, 36, w + 2);
    const tono = era === 3 ? LADRILLO : era === 4 ? HIERRO : era >= 5 ? COBRE : k.pared;
    pared(ctx, k, x0, top + 2, w, base - top - 2, tono);
    zocalo(ctx, k, x0, 34, w, 2);
    // plantas: cornisa, ventanas y balcones
    for (let p = 0; p < pisos; p++) {
      const y = base - 3 - hp * (p + 1);
      R(ctx, O, x0 - 1, y + hp - 1, w + 2, 1);
      const cols = frente ? [x0 + 4, x0 + 11, x0 + 18] : [x0 + 4, x0 + 12];
      for (const [i, x] of cols.entries()) {
        if (p === 0 && frente && lado === 0 && i === 1) continue; // portal
        ventana(ctx, k, x, y + 1, 3, 2, ((x + p * 3) % 5) !== 0);
      }
      if (p > 0 && frente) {
        if (era <= 2) { R(ctx, k.madera[1], x0 + 1, y + 4, w - 2, 1); for (let x = x0 + 2; x < x0 + w - 1; x += 3) px(ctx, k.madera[2], x, y + 3); } // galería de madera
        else if (era === 3) for (const x of [x0 + 2, x0 + 16]) { R(ctx, O, x, y + 4, 6, 1); for (let i = 0; i < 6; i += 2) px(ctx, '#2a2a2a', x + i, y + 3); } // balcones de forja
        else if (era >= 5) { R(ctx, '#c8902c', x0, y + 5, w, 1); }
      }
    }
    // azotea
    if (era <= 2) tejado(ctx, k, x0 - 1, top - 4, w + 2, 7);
    else {
      R(ctx, O, x0 - 1, top + 1, w + 2, 2); R(ctx, k.zocalo[1], x0, top + 1, w, 1);
      if (era === 3) { for (const x of [x0 + 3, x0 + w - 6]) { R(ctx, O, x, top - 4, 4, 5); R(ctx, LADRILLO[1], x + 1, top - 3, 2, 4); } }
      if (era === 4) { // depósito de agua sobre patas
        const dx = frente ? x0 + w - 9 : x0 + 5;
        for (const x of [dx + 1, dx + 6]) R(ctx, O, x, top - 2, 1, 3);
        R(ctx, O, dx, top - 7, 8, 6); R(ctx, '#8a6a4a', dx + 1, top - 6, 6, 4); R(ctx, '#6a4a2a', dx + 1, top - 4, 6, 1); R(ctx, O, dx + 1, top - 8, 6, 1);
      }
      if (era >= 5) { R(ctx, O, x0 + w / 2 - 1, top - 5, 2, 6); R(ctx, '#c8902c', x0 + w / 2 - 1, top - 4, 1, 5); luzEter(ctx, x0 + w / 2 - 1, top - 6); }
    }
    // escalera de incendios (industrial) a un lado o detrás
    if (era === 4 && (lado === 2 || lado === 1)) { const ex = lado === 2 ? x0 + 8 : x0 + w - 4; for (let p = 1; p < pisos; p++) { const y = base - 3 - hp * p; R(ctx, O, ex, y + 4, 7, 1); R(ctx, O, ex + (p % 2 ? 1 : 5), y - 1, 1, hp); } }
    if (lado === 0) { puerta(ctx, k, x0 + 8, 29, 5, 7); if (era >= 3) farol(ctx, k, x0 + 15, 29); }
    else if (lado === 2) { R(ctx, O, x0 + 2, 32, 5, 3); R(ctx, '#d8d0c0', x0 + 3, 32, 3, 1); } // tendedero y cubos del patio
    return chimenea(ctx, k, frente ? x0 + w - 4 : x0 + 2, top - 5, 6, 2);
  },

  // MANSIÓN: cuerpo central con pórtico de columnas, dos alas, jardín con setos y fuente. Hierro: casa solariega de
  // entramado y tejas. Vapor: palacete con mansarda y buhardillas. Industrial: invernadero de cristal en un ala.
  // Éter: cúpula de cobre con luz de éter. Vista de lado: un ala larga con su jardín.
  mansion(ctx: Ctx, k: Mat): [number, number] {
    const lado = k.lado ?? 0, era = k.era, frente = lado === 0 || lado === 2;
    suelo(ctx, 0, 37, 32);
    // jardín delante: césped, setos y fuente
    R(ctx, '#4a7a2a', 1, 33, 30, 3); for (let x = 2; x < 30; x += 4) { R(ctx, O, x, 31, 3, 3); R(ctx, '#3a6a22', x, 31, 3, 2); }
    if (frente) {
      // alas
      for (const x of [1, 21]) { pared(ctx, k, x, 18, 10, 14); ventana(ctx, k, x + 2, 22, 2, 3); ventana(ctx, k, x + 6, 22, 2, 3); ventana(ctx, k, x + 2, 27, 2, 3, false); ventana(ctx, k, x + 6, 27, 2, 3); }
      // cuerpo central, más alto
      pared(ctx, k, 9, 12, 14, 20); zocalo(ctx, k, 1, 31, 30, 2);
      for (const x of [11, 19]) ventana(ctx, k, x, 15, 2, 3);
      // tejados según la era
      if (era <= 2) { tejado(ctx, k, 0, 14, 12, 5); tejado(ctx, k, 20, 14, 12, 5); tejado(ctx, k, 8, 6, 16, 7); }
      else if (era === 3) { // mansarda con buhardillas
        for (const x of [0, 20]) { R(ctx, O, x, 14, 12, 5); R(ctx, k.tejado[0], x + 1, 15, 10, 3); R(ctx, k.tejado[1], x + 1, 15, 10, 1); }
        R(ctx, O, 8, 5, 16, 8); R(ctx, k.tejado[0], 9, 6, 14, 6); R(ctx, k.tejado[1], 9, 6, 14, 1);
        for (const x of [11, 18]) { R(ctx, O, x - 1, 7, 5, 5); ventana(ctx, k, x, 8, 3, 3); }
      } else if (era === 4) { tejado(ctx, k, 0, 14, 12, 5); tejado(ctx, k, 8, 6, 16, 7);
        R(ctx, O, 20, 12, 12, 7); R(ctx, '#a8d8e8', 21, 13, 10, 5); for (let x = 22; x < 31; x += 3) R(ctx, '#e8f8ff', x, 13, 1, 5); R(ctx, '#5a8a3a', 21, 17, 10, 1); // invernadero
      } else { tejado(ctx, k, 0, 14, 12, 5); tejado(ctx, k, 20, 14, 12, 5);
        circ(ctx, O, 16, 11, 8); circ(ctx, COBRE[0], 16, 11, 7); R(ctx, COBRE[1], 11, 7, 3, 2); R(ctx, O, 8, 11, 16, 3); R(ctx, k.zocalo[0], 9, 11, 14, 2); luzEter(ctx, 15, 2); }
      banderin(ctx, k, 22, era === 5 ? 3 : 1, 6);
      if (lado === 0) {
        // pórtico: frontón y columnas
        R(ctx, O, 10, 21, 12, 2); R(ctx, '#e8e0d0', 11, 21, 10, 1);
        for (const x of [10, 14, 17, 21]) { R(ctx, O, x, 23, 2, 9); R(ctx, '#f0e8d8', x, 23, 1, 9); }
        puerta(ctx, k, 14, 26, 4, 6);
        circ(ctx, O, 6, 34, 3); circ(ctx, '#8ab8e0', 6, 34, 2); px(ctx, '#e8f8ff', 6, 31); // fuente
        if (era >= 3) { farol(ctx, k, 9, 26); farol(ctx, k, 23, 26); }
      } else { for (const x of [11, 15, 19]) ventana(ctx, k, x, 25, 2, 3); R(ctx, O, 13, 30, 6, 2); R(ctx, '#e8e0d0', 14, 30, 4, 1); } // trasera: terraza
    } else {
      // de lado: un ala larga con el cuerpo central asomando detrás
      pared(ctx, k, 8, 10, 16, 10); tejado(ctx, k, 7, 4, 18, 7);
      pared(ctx, k, 2, 18, 28, 14); zocalo(ctx, k, 2, 31, 28, 2);
      for (const x of [5, 11, 17, 23]) { ventana(ctx, k, x, 21, 2, 3); ventana(ctx, k, x, 26, 2, 3, x !== 11); }
      tejado(ctx, k, 1, 14, 30, 5);
      if (era === 4) { R(ctx, O, lado === 1 ? 22 : 2, 26, 8, 6); R(ctx, '#a8d8e8', lado === 1 ? 23 : 3, 27, 6, 4); } // invernadero
      if (era >= 5) luzEter(ctx, 15, 1);
      circ(ctx, O, lado === 1 ? 4 : 27, 34, 2); circ(ctx, '#8ab8e0', lado === 1 ? 4 : 27, 34, 1);
    }
    return chimenea(ctx, k, frente ? 4 : 20, 9, 7, 2);
  },
};
