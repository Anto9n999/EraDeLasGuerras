// v0.99.62 — DIBUJOS de los 60 barcos enemigos (juego/barcosEnemigos.ts). Pixel art con el estilo de vehiculos.ts:
// la CLASE da la forma (largo, palos, velas, remos, castillos, chimeneas, bandas de cañones) y la HERMANDAD los colores
// y el adorno (coral, tentáculos, latón, éter). Los de la Z3 son acorazados steampunk con los colores de su reino.
// Todos miran a la derecha y llevan espuma que se mueve (2 fotogramas).
import { type Ctx, R, P, circ, hacer, chimenea, remaches } from './vehiculos';
import type { TipoU } from '../juego/combate';
import * as BE from '../juego/barcosEnemigos';

const O = '#1a120c';
function casco(c: Ctx, x0: number, x1: number, y0: number, y1: number, col: string, luz: string, quilla: string, fr: number) {
  c.fillStyle = col; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y0); c.lineTo(x1 - 4, y1); c.lineTo(x0 + 2, y1); c.closePath(); c.fill();
  R(c, luz, x0 + 1, y0, x1 - x0 - 2, 1); R(c, quilla, x0 + 2, y1 - 2, x1 - x0 - 6, 2);
  for (let x = x0 + 2 + fr * 2; x < x1 - 4; x += 4) P(c, '#d8f0ff', x, y1);
  R(c, '#d8f0ff', x1 - 5 + fr, y1 - 1, 2, 1);
}
const oscuro = (hex: string, f: number) => { const n = parseInt(hex.slice(1), 16), k = (v: number) => Math.max(0, Math.min(255, Math.round(v * f))); return `rgb(${k(n >> 16)},${k((n >> 8) & 255)},${k(n & 255)})`; };
function vela(c: Ctx, tipo: 'latina' | 'cuadrada', x: number, top: number, alto: number, col: string, fr: number, rota: boolean, maxW = 12) {
  if (tipo === 'latina') { c.fillStyle = col; c.beginPath(); c.moveTo(x + 1, top); c.lineTo(x + 1, top + alto); c.lineTo(x + 7 + fr, top + alto); c.closePath(); c.fill(); R(c, oscuro(col, 0.75), x + 1, top + alto - 1, 6 + fr, 1); return; }
  // dos velas cuadradas (gavia arriba, más estrecha, y trinquete abajo), con sus vergas
  const w = Math.max(5, Math.min(maxW, Math.round(alto * 0.8))), h1 = Math.max(2, Math.floor(alto * 0.32)), h2 = Math.max(3, Math.floor(alto * 0.4));
  const sail = (yy: number, ww: number, hh: number) => { const xx = x - Math.floor(ww / 2); R(c, '#4a2c14', xx - 1, yy, ww + 2, 1); R(c, col, xx + fr, yy + 1, ww, hh); R(c, oscuro(col, 0.75), xx + fr, yy + hh, ww, 1); R(c, oscuro(col, 1.12), xx + fr, yy + 1, 1, hh); };
  sail(top + 1, w - 2, h1); sail(top + h1 + 3, w, h2);
  if (rota) { P(c, 'rgba(0,0,0,0.55)', x + 1 + fr, top + h1 + 5); P(c, 'rgba(0,0,0,0.55)', x - 2 + fr, top + 3); }
}
function z2(t: BE.TipoZ2, forma?: BE.Forma) {
  const { c: idc, clase, herm } = BE.partesZ2(t), f = forma ?? clase.forma, { w, h } = f, idh = BE.partesZ2(t).h;
  return (c: Ctx, fr: number) => {
    const y0 = h - 10, y1 = h - 2, alpha = f.fantasma ? 0.78 : 1;
    c.globalAlpha = alpha;
    const cascoCol = f.fantasma ? '#3a5a4a' : f.hierro ? '#4a4e58' : herm.casco;
    casco(c, 1, w - 1, y0, y1, cascoCol, oscuro(cascoCol, 1.4), oscuro(cascoCol, 0.6), fr);
    if (f.castillos) { R(c, cascoCol, 1, y0 - 5, 8, 5); R(c, oscuro(cascoCol, 1.4), 1, y0 - 5, 8, 1); R(c, cascoCol, w - 9, y0 - 3, 6, 3); R(c, oscuro(cascoCol, 1.4), w - 9, y0 - 3, 6, 1); P(c, '#ffd890', 3, y0 - 3); P(c, '#ffd890', 6, y0 - 3); }
    // bandas de cañones
    for (let b = 0; b < f.bandas; b++) { const yy = y0 + 2 + b * 2; if (yy > y1 - 3) break; for (let x = 5; x < w - 7; x += 4) { R(c, O, x, yy, 2, 1); P(c, '#6a707c', x + 1, yy); } }
    if (f.remos) for (let x = 6; x < w - 8; x += 3) R(c, '#a8703a', x - (fr ? 1 : 0), y1 - 1, 1, 3);
    // palos y velas
    const palos = f.palos, sep = Math.floor((w - 12) / Math.max(1, palos)), alto = Math.max(8, y0 - 4);
    for (let i = 0; i < palos; i++) {
      const x = 6 + Math.floor(sep / 2) + i * sep, top = y0 - alto + (i === Math.floor(palos / 2) ? 0 : 2);
      R(c, '#4a2c14', x, top, 1, y0 - top);
      if (f.vela !== 'ninguna') vela(c, f.vela, x, top, alto - 3, f.fantasma ? '#a8d8b8' : herm.vela, fr, idh === 'negra' || f.fantasma === true, sep - 2);
      if (i === palos - 1) { R(c, '#4a2c14', x, top - 3, 1, 3); R(c, herm.bandera, x + 1, top - 3 + fr, 4, 2); P(c, herm.adorno, x + 2, top - 3 + fr); } // bandera con calavera
    }
    for (let k = 0; k < f.chimeneas; k++) chimenea(c, Math.floor(w / 2) + k * 5 - 2, y0 - 7, 7, '#2c3038', '#8a6420');
    if (f.chimeneas && fr) { P(c, '#c8c0b0', Math.floor(w / 2), y0 - 10); P(c, '#9a9488', Math.floor(w / 2) - 1, y0 - 11); }
    // cañón de proa
    R(c, O, w - 7, y0 - 2, 5, 2); R(c, '#6a707c', w - 7, y0 - 2, 5, 1);
    // adornos de la hermandad
    if (idh === 'coral') for (let x = 4; x < w - 6; x += 5) { P(c, herm.adorno, x, y1 - 3); P(c, herm.adorno, x + 1, y1 - 4); }
    if (idh === 'kraken') { c.fillStyle = herm.adorno; c.beginPath(); c.moveTo(w - 3, y0); c.quadraticCurveTo(w + 1, y0 - 4, w - 2, y0 - 7 + fr); c.lineTo(w - 3, y0 - 6 + fr); c.quadraticCurveTo(w - 1, y0 - 3, w - 5, y0); c.fill(); }
    if (idh === 'negra') { R(c, herm.adorno, 2, y0 + 1, w - 8, 1); }
    if (idh === 'eter') for (let x = 6; x < w - 8; x += 6) { circ(c, '#1a3040', x, y0 + 4, 1.2); P(c, fr ? '#c8f4ff' : '#5fc8f0', x, y0 + 4); }
    if (idh === 'sal') P(c, '#f0f0e8', w - 4, y0 + 1);
    if (f.llamas) for (let x = 5; x < w - 6; x += 4) { R(c, '#ff8a30', x, y0 - 3 - ((x + fr) % 3), 2, 3 + ((x + fr) % 3)); P(c, '#ffd060', x, y0 - 1); }
    if (f.fantasma) for (let x = 4; x < w - 4; x += 7) P(c, fr ? '#8affc8' : '#4ae0a0', x, y0 - 2);
    c.globalAlpha = 1;
    void idc;
  };
}
function z3(t: BE.TipoZ3, jefe = false) {
  const { g, est, r } = BE.partesZ3(t), ins = g === 'insignia', w = jefe ? 74 : ins ? 60 : 44, h = jefe ? 46 : ins ? 38 : 30;
  return { w, h, f: (c: Ctx, fr: number) => {
    const y0 = h - 13, y1 = h - 2;
    casco(c, 1, w - 1, y0, y1, est.casco, est.luz, oscuro(est.casco, 0.6), fr);
    R(c, est.detalle, 3, y0 + 3, w - 10, 1); remaches(c, 4, w - 8, y0 + 6, oscuro(est.luz, 1.3), 3);
    // superestructura y puente
    const sx = Math.floor(w * 0.3), sw = Math.floor(w * 0.36);
    R(c, oscuro(est.casco, 1.2), sx, y0 - 6, sw, 6); R(c, est.luz, sx, y0 - 6, sw, 1);
    for (let x = sx + 2; x < sx + sw - 2; x += 3) { R(c, O, x, y0 - 4, 2, 2); P(c, est.detalle, x, y0 - 4); }
    R(c, oscuro(est.casco, 1.3), sx + Math.floor(sw / 3), y0 - 11, Math.floor(sw / 2), 5); R(c, est.luz, sx + Math.floor(sw / 3), y0 - 11, Math.floor(sw / 2), 1);
    for (let k = 0; k < (ins ? 3 : 2); k++) chimenea(c, sx + 2 + k * 5, y0 - 13, 7, '#2c3038', est.detalle);
    // torretas con cañones a proa y popa
    const torre = (x: number, l: number) => { R(c, O, x, y0 - 4, 7, 4); R(c, est.luz, x + 1, y0 - 4, 5, 1); R(c, O, x + 6, y0 - 3, l, 2); R(c, '#9aa0aa', x + 6, y0 - 3, l, 1); P(c, est.detalle, x + 5 + l, y0 - 3); };
    torre(w - 18, 8); torre(4, 5); if (ins) { torre(w - 25, 6); torre(11, 4); }
    // seña del reino
    if (r === 'eter') { circ(c, est.detalle, sx + Math.floor(sw / 2), y0 - 14, 2); P(c, fr ? '#ffffff' : '#c8f4ff', sx + Math.floor(sw / 2), y0 - 15); }
    if (r === 'brea') for (let x = 6; x < w - 10; x += 7) { R(c, '#ff8a30', x, y1 - 3, 2, 1 + fr); }
    if (r === 'ceniza') { c.fillStyle = '#6a6060'; c.beginPath(); c.moveTo(w - 3, y0 + 2); c.lineTo(w + 0, y0 + 6); c.lineTo(w - 4, y0 + 8); c.fill(); P(c, '#ff5a20', w - 3, y0 + 5); } // espolón
    if (r === 'laton') for (let x = 4; x < w - 6; x += 2) P(c, '#f2c230', x, y0 + 1);
    if (r === 'corona') { R(c, '#f2c230', sx + Math.floor(sw / 2) - 2, y0 - 15, 5, 2); P(c, '#f2c230', sx + Math.floor(sw / 2) - 2, y0 - 16); P(c, '#f2c230', sx + Math.floor(sw / 2), y0 - 16); P(c, '#f2c230', sx + Math.floor(sw / 2) + 2, y0 - 16); }
    R(c, '#4a2c14', sx + sw - 3, y0 - 20, 1, 9); R(c, est.luz, sx + sw - 2, y0 - 20 + fr, 5, 3); P(c, est.detalle, sx + sw - 1, y0 - 19 + fr); // bandera
  } };
}
/** Sprites de los 60 barcos enemigos. */
export function crearBarcosEnemigos(): Partial<Record<TipoU, HTMLCanvasElement[]>> {
  const out: Partial<Record<TipoU, HTMLCanvasElement[]>> = {};
  for (const t of BE.TIPOS_Z2) { const f = BE.partesZ2(t).clase.forma; out[t] = hacer(f.w + 2, f.h, z2(t)); }
  for (const t of BE.TIPOS_Z3) { const d = z3(t); out[t] = hacer(d.w + 2, d.h, d.f); }
  // v0.99.64: jefes de mar: más grandes, con franja de oro y gallardete de jefe (calavera coronada o estandarte real)
  const coronar = (c: Ctx, w: number, h: number, fr: number, col: string) => {
    R(c, '#f2c230', 3, h - 8, w - 10, 1); R(c, '#f2c230', 3, h - 5, w - 12, 1);
    const x = Math.floor(w * 0.55); R(c, '#2a1a0c', x, 0, 1, h - 16); R(c, col, x + 1, 1 + fr, 8, 4); R(c, '#f2c230', x + 1, 1 + fr, 8, 1); P(c, '#f2c230', x + 4, 3 + fr); P(c, '#ffffff', x + 5, 3 + fr);
  };
  for (const h of BE.ORDEN_HERM) {
    const f: BE.Forma = { w: 56, h: 44, palos: 3, vela: 'cuadrada', chimeneas: h === 'eter' || h === 'negra' ? 1 : 0, bandas: 3, castillos: true }, base = z2(`z2_navio_${h}`, f);
    out[`jefe_z2_${h}`] = hacer(f.w + 2, f.h, (c, fr) => { base(c, fr); coronar(c, f.w, f.h, fr, BE.HERMANDADES[h].bandera); });
  }
  for (const r of BE.ORDEN_REINOS_Z3) { const d = z3(`z3_${r}_insignia`, true); out[`jefe_z3_${r}`] = hacer(d.w + 2, d.h, (c, fr) => { d.f(c, fr); coronar(c, d.w, d.h, fr, BE.ARMADAS_Z3[r].detalle); }); }
  return out;
}
