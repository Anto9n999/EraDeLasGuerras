// v0.99.64 — ICONOS del arsenal del Rey (16×16): la forma sale del tipo de arma o armadura y el color del material.
import { lienzo } from './sprites';
import { R, P } from './vehiculos';
import * as AR from '../juego/arsenalRey';
import { iconoArma32 } from './iconosArmas';
import { iconoArmadura32 } from './iconosArmaduras';
import { ESPECIES } from '../mundo/arboles';
import { MINERALES } from '../juego/minerales';
import { PIEZA } from '../juego/armeria';

const cache = new Map<string, string>();
export function iconoPieza(id: string): string {
  const v = cache.get(id);
  if (v) return v;
  // v0.99.73: las armas, con el dibujo nuevo a 32×32; las armaduras (y lo que no tenga diseño), el de 16×16 ampliado
  const p = AR.PIEZA_REY[id], M = AR.colorMat(p.material), mango = p.madera != null ? ESPECIES[p.madera].tronco : '#6a4424';
  const nuevo = p.hueco === 'arma' ? iconoArma32(p.tipo, { M: M.color, L: M.luz, W: mango }) : iconoArmadura32(p.tipo, { M: M.color, L: M.luz, W: mango }); // v0.99.74: armaduras también
  const { c, ctx } = lienzo(32, 32), O = '#1a120c';
  ctx.imageSmoothingEnabled = false;
  if (nuevo) ctx.drawImage(nuevo, 0, 0); else ctx.drawImage(icono16(p), 0, 0, 32, 32);
  if (p.rareza >= 4) { const cr = AR.COLOR_RAREZA_ARS[p.rareza]; R(ctx, '#ffffff', 28, 27, 1, 3); R(ctx, '#ffffff', 27, 28, 3, 1); P(ctx, cr, 26, 26); P(ctx, cr, 30, 30); P(ctx, cr, 30, 26); P(ctx, cr, 26, 30); } // destello
  if (p.receta) { const m2 = MINERALES[p.receta.minerales[1][0]]?.color ?? '#fff'; R(ctx, O, 0, 0, 8, 8); R(ctx, M.color, 1, 1, 6, 6); R(ctx, m2, 3, 3, 2, 2); R(ctx, m2, 5, 1, 2, 2); R(ctx, m2, 1, 5, 2, 2); } // v0.99.67: sello de la aleación
  const url = c.toDataURL();
  cache.set(id, url);
  return url;
}
function icono16(p: AR.PiezaRey): HTMLCanvasElement {
  const M = AR.colorMat(p.material), { c, ctx } = lienzo(16, 16), col = M.color, luz = M.luz, O = '#1a120c', mango = p.madera != null ? ESPECIES[p.madera].tronco : '#5a3a20'; // v0.99.67: mango de la madera de fusión
  const diag = (x0: number, y0: number, n: number, cc: string) => { for (let i = 0; i < n; i++) P(ctx, cc, x0 + i, y0 - i); };
  switch (p.tipo) {
    case 'espada': diag(4, 11, 9, col); diag(5, 11, 8, luz); R(ctx, mango, 2, 12, 2, 2); R(ctx, col, 3, 10, 3, 1); R(ctx, col, 5, 12, 1, 3); break;
    case 'sable': for (let i = 0; i < 9; i++) P(ctx, i < 5 ? luz : col, 4 + i, 11 - i + (i > 5 ? 1 : 0)); R(ctx, mango, 2, 12, 2, 2); R(ctx, '#c8902c', 3, 10, 3, 1); break;
    case 'hacha': diag(3, 13, 10, mango); R(ctx, col, 9, 2, 4, 6); R(ctx, luz, 12, 2, 1, 6); R(ctx, O, 9, 2, 1, 6); break;
    case 'maza': diag(3, 13, 8, mango); R(ctx, col, 9, 2, 5, 5); R(ctx, luz, 10, 3, 2, 2); P(ctx, col, 11, 1); P(ctx, col, 14, 4); P(ctx, col, 8, 4); P(ctx, col, 11, 7); break;
    case 'lanza': diag(2, 14, 11, mango); R(ctx, col, 12, 1, 3, 3); P(ctx, luz, 13, 1); P(ctx, luz, 14, 2); break;
    case 'martillo': diag(3, 13, 9, mango); R(ctx, col, 8, 1, 7, 4); R(ctx, luz, 8, 1, 7, 1); R(ctx, O, 8, 4, 7, 1); break;
    case 'arco': for (let i = 0; i < 12; i++) P(ctx, col, 4 + Math.round(Math.sin((i / 11) * Math.PI) * 5), 2 + i); R(ctx, '#e8e0c8', 4, 2, 1, 12); R(ctx, luz, 9, 7, 1, 2); break;
    case 'mosquete': diag(3, 12, 11, col); diag(3, 13, 4, mango); diag(4, 13, 4, mango); R(ctx, '#c8902c', 7, 8, 2, 1); P(ctx, luz, 13, 2); break;
    // ---- v0.99.65: las 20 armas de la armería de guerra ----
    case 'espada_larga': diag(3, 12, 11, col); diag(4, 12, 10, luz); R(ctx, mango, 1, 13, 2, 2); R(ctx, col, 2, 11, 4, 1); R(ctx, col, 4, 12, 1, 3); break;
    case 'sable_caballeria': for (let i = 0; i < 10; i++) P(ctx, i < 6 ? luz : col, 4 + i, 11 - i + (i > 6 ? 1 : 0)); R(ctx, mango, 2, 12, 2, 2); R(ctx, '#c8902c', 2, 10, 4, 1); R(ctx, '#c8902c', 2, 10, 1, 4); break;
    case 'florete': diag(5, 10, 10, luz); R(ctx, col, 3, 10, 3, 3); P(ctx, O, 4, 11); R(ctx, mango, 1, 13, 2, 2); break;
    case 'ropera': diag(5, 10, 10, luz); for (const [x, y] of [[2, 9], [3, 8], [6, 12], [7, 13], [3, 12], [6, 9]]) P(ctx, col, x, y); R(ctx, col, 4, 10, 2, 2); R(ctx, mango, 1, 13, 2, 2); break;
    case 'daga': diag(6, 10, 5, luz); diag(7, 10, 4, col); R(ctx, col, 4, 10, 4, 1); R(ctx, mango, 4, 11, 2, 3); break;
    case 'cuchillas': diag(3, 11, 6, luz); for (let i = 0; i < 6; i++) P(ctx, col, 7 + i, 5 + i); R(ctx, mango, 2, 12, 2, 2); R(ctx, mango, 12, 12, 2, 2); break;
    case 'hacha_batalla': diag(3, 13, 10, mango); R(ctx, col, 8, 1, 6, 7); R(ctx, luz, 13, 1, 1, 7); R(ctx, luz, 8, 1, 1, 7); R(ctx, O, 10, 3, 2, 3); break;
    case 'mandoble': for (let i = 0; i < 11; i++) { P(ctx, col, 4 + i, 11 - i); P(ctx, luz, 5 + i, 11 - i); P(ctx, col, 4 + i, 10 - i); } R(ctx, col, 1, 11, 6, 1); R(ctx, mango, 1, 13, 3, 2); break;
    case 'alabarda': diag(2, 14, 12, mango); R(ctx, col, 10, 3, 3, 5); P(ctx, luz, 12, 4); R(ctx, col, 13, 0, 2, 3); P(ctx, col, 8, 5); break;
    case 'pica': diag(1, 15, 13, mango); R(ctx, col, 13, 1, 2, 2); P(ctx, luz, 15, 0); break;
    case 'guadana': R(ctx, mango, 7, 3, 1, 12); for (let i = 0; i < 8; i++) P(ctx, i < 4 ? luz : col, 8 + i, 2 + Math.round(Math.sin((i / 7) * 2.2) * 3)); R(ctx, col, 6, 2, 3, 2); break;
    case 'maza_armas': diag(3, 13, 8, mango); R(ctx, col, 9, 2, 5, 5); R(ctx, luz, 10, 3, 2, 2); for (const [x, y] of [[11, 1], [14, 4], [8, 4], [11, 7], [14, 1], [8, 1]]) P(ctx, col, x, y); break;
    case 'martillo_pesado': diag(3, 14, 9, mango); R(ctx, col, 7, 0, 9, 6); R(ctx, luz, 7, 0, 9, 1); R(ctx, O, 7, 5, 9, 1); R(ctx, O, 11, 1, 1, 4); break;
    case 'mangual': R(ctx, mango, 2, 10, 2, 5); for (let i = 0; i < 4; i++) P(ctx, '#a0a4ac', 4 + i, 9 - i); R(ctx, col, 9, 2, 5, 5); R(ctx, luz, 10, 3, 2, 2); for (const [x, y] of [[11, 1], [14, 4], [11, 7], [8, 4]]) P(ctx, O, x, y); break;
    case 'latigo': R(ctx, mango, 1, 12, 3, 2); for (let i = 0; i < 12; i++) P(ctx, i % 3 ? col : luz, 4 + i, 11 - Math.round(i * 0.6 + Math.sin(i * 0.9) * 2)); break;
    case 'arco_largo': for (let i = 0; i < 14; i++) P(ctx, col, 4 + Math.round(Math.sin((i / 13) * Math.PI) * 6), 1 + i); R(ctx, '#e8e0c8', 4, 1, 1, 14); R(ctx, luz, 10, 7, 1, 2); break;
    case 'ballesta': R(ctx, mango, 2, 7, 12, 2); for (let i = 0; i < 11; i++) P(ctx, col, 9 + Math.round(Math.sin((i / 10) * Math.PI) * 3), 2 + i); R(ctx, '#e8e0c8', 9, 2, 1, 11); R(ctx, luz, 12, 7, 3, 1); break;
    case 'mosquete_largo': for (let i = 0; i < 13; i++) P(ctx, col, 2 + i, 13 - i); diag(2, 14, 5, mango); diag(3, 14, 5, mango); R(ctx, '#c8902c', 6, 9, 2, 1); P(ctx, luz, 14, 1); break;
    case 'trabuco': diag(3, 12, 8, col); diag(3, 13, 4, mango); diag(4, 13, 4, mango); R(ctx, col, 10, 2, 4, 3); R(ctx, O, 11, 3, 2, 1); break;
    case 'lanzallamas': R(ctx, col, 1, 6, 4, 8); R(ctx, luz, 2, 7, 1, 6); R(ctx, '#5a5a60', 5, 9, 6, 2); R(ctx, '#ff8a2a', 11, 7, 3, 5); R(ctx, '#ffe060', 12, 8, 3, 3); P(ctx, '#ff4a1a', 15, 9); break;
    // ---- v0.99.66: 10 armas más ----
    case 'katana': for (let i = 0; i < 11; i++) P(ctx, i < 7 ? luz : col, 4 + i, 11 - i + (i > 8 ? 1 : 0)); R(ctx, '#1a120c', 1, 12, 3, 3); R(ctx, '#c8902c', 3, 10, 3, 3); P(ctx, '#b8322e', 2, 13); break;
    case 'tridente': diag(2, 14, 10, mango); R(ctx, col, 10, 1, 1, 5); R(ctx, col, 13, 4, 1, 5); R(ctx, col, 10, 4, 4, 1); diag(11, 4, 4, luz); break;
    case 'boomerang': for (let i = 0; i < 7; i++) { P(ctx, col, 3 + i, 4 + i); P(ctx, col, 3 + i, 12 - i + 0); } R(ctx, luz, 4, 5, 1, 1); R(ctx, luz, 4, 11, 1, 1); R(ctx, mango, 9, 8, 2, 1); break;
    case 'jabalinas': diag(2, 13, 11, mango); diag(4, 15, 11, mango); R(ctx, col, 12, 1, 2, 2); R(ctx, col, 14, 3, 2, 2); break;
    case 'garras': for (const dx of [0, 3, 6]) for (let i = 0; i < 6; i++) P(ctx, i < 3 ? luz : col, 5 + dx + Math.round(i * 0.4), 2 + i); R(ctx, mango, 4, 8, 9, 5); R(ctx, O, 4, 12, 9, 1); break;
    case 'cimitarra': for (let i = 0; i < 10; i++) P(ctx, i < 6 ? luz : col, 4 + i, 11 - Math.round(i * 0.8 + Math.sin(i / 3) * 1.5)); R(ctx, col, 4, 12, 2, 1); R(ctx, '#c8902c', 2, 10, 4, 1); R(ctx, mango, 2, 12, 2, 2); break;
    case 'baston_guerra': diag(1, 14, 14, mango); R(ctx, col, 1, 13, 2, 2); R(ctx, col, 13, 1, 2, 2); P(ctx, luz, 14, 1); break;
    case 'chakram': ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(8, 8, 5, 0, Math.PI * 2); ctx.stroke(); P(ctx, luz, 8, 3); P(ctx, luz, 3, 8); P(ctx, luz, 13, 8); P(ctx, luz, 8, 13); break;
    case 'pistola_eter': R(ctx, col, 4, 6, 9, 3); R(ctx, luz, 5, 6, 7, 1); R(ctx, mango, 4, 9, 3, 5); R(ctx, '#9ae8ff', 12, 5, 3, 5); P(ctx, '#ffffff', 13, 7); break;
    case 'canon_mano': R(ctx, O, 2, 5, 13, 6); R(ctx, col, 3, 6, 11, 4); R(ctx, luz, 3, 6, 11, 1); R(ctx, O, 13, 4, 2, 8); R(ctx, mango, 4, 10, 3, 4); break;
    // ---- v0.99.71: 18 armas más ----
    case 'espada_bastarda': diag(4, 11, 10, col); diag(5, 11, 9, luz); R(ctx, col, 2, 9, 5, 1); R(ctx, mango, 1, 12, 3, 3); P(ctx, '#c8902c', 0, 15); break;
    case 'estoque': diag(5, 10, 11, luz); R(ctx, '#c8902c', 3, 9, 4, 1); R(ctx, '#c8902c', 3, 9, 1, 3); R(ctx, mango, 2, 12, 2, 2); break;
    case 'falcata': for (let i = 0; i < 8; i++) P(ctx, i < 4 ? luz : col, 5 + i, 10 - i + (i > 4 ? i - 4 : 0)); R(ctx, col, 6, 9, 3, 2); R(ctx, mango, 2, 11, 4, 2); P(ctx, '#c8902c', 2, 10); break;
    case 'hoz_guerra': diag(2, 14, 6, mango); for (let i = 0; i < 7; i++) P(ctx, i < 4 ? luz : col, 8 + Math.round(Math.sin((i / 6) * Math.PI) * 3) - 1, 2 + i); R(ctx, col, 7, 8, 2, 1); break;
    case 'kusarigama': R(ctx, mango, 2, 10, 2, 5); R(ctx, col, 3, 8, 4, 2); R(ctx, luz, 3, 8, 3, 1); for (let i = 0; i < 6; i++) P(ctx, '#8a8f98', 5 + i, 9 - i + (i % 2)); R(ctx, '#4a4e58', 11, 2, 3, 3); break;
    case 'maza_estrella': diag(2, 14, 7, mango); R(ctx, O, 8, 3, 6, 6); R(ctx, col, 9, 4, 4, 4); R(ctx, luz, 9, 4, 2, 1); for (const [x, y] of [[11, 1], [15, 6], [11, 10], [6, 6], [14, 2], [7, 3]]) P(ctx, luz, x, y); break;
    case 'rompeespadas': diag(5, 11, 7, col); for (let i = 0; i < 6; i += 2) P(ctx, luz, 7 + i, 8 - i); R(ctx, '#c8902c', 3, 10, 4, 1); R(ctx, mango, 2, 12, 2, 2); break;
    case 'hacha_arrojadiza': diag(3, 13, 7, mango); R(ctx, O, 8, 3, 5, 5); R(ctx, col, 9, 3, 4, 4); R(ctx, luz, 12, 3, 1, 4); for (let i = 0; i < 3; i++) P(ctx, '#e8e0c8', 2 + i * 2, 4); break;
    case 'honda_guerra': R(ctx, '#8a6a4a', 3, 2, 1, 6); R(ctx, '#8a6a4a', 8, 2, 1, 6); R(ctx, '#6a4424', 3, 8, 6, 2); R(ctx, O, 5, 9, 3, 3); R(ctx, col, 5, 9, 2, 2); P(ctx, luz, 5, 9); break;
    case 'arco_compuesto': for (let i = 0; i < 13; i++) P(ctx, i < 3 || i > 9 ? luz : col, 9 + Math.round(Math.sin((i / 12) * Math.PI) * 4 - (i < 2 || i > 10 ? 1 : 0)), 1 + i); R(ctx, '#e8e0c8', 9, 2, 1, 11); R(ctx, mango, 12, 6, 2, 3); break;
    case 'lanza_justa': for (let i = 0; i < 9; i++) R(ctx, i < 3 ? col : luz, 6 + i, 9 - i, Math.max(1, 3 - (i >> 2)), 1); R(ctx, col, 3, 10, 5, 4); R(ctx, luz, 3, 10, 5, 1); diag(1, 15, 3, mango); break;
    case 'partesana': diag(2, 14, 9, mango); R(ctx, O, 9, 2, 5, 6); R(ctx, col, 10, 3, 3, 4); R(ctx, luz, 11, 1, 1, 3); R(ctx, col, 9, 6, 1, 2); R(ctx, col, 13, 4, 1, 2); break;
    case 'bisarma': diag(1, 15, 11, mango); R(ctx, O, 10, 1, 5, 7); R(ctx, col, 11, 2, 3, 5); R(ctx, luz, 13, 2, 1, 5); P(ctx, luz, 15, 1); break;
    case 'martillo_vapor': diag(2, 14, 7, mango); R(ctx, O, 7, 2, 8, 7); R(ctx, col, 8, 3, 6, 5); R(ctx, luz, 8, 3, 6, 1); R(ctx, '#3a3229', 10, 5, 2, 2); P(ctx, '#ffffff', 15, 1); P(ctx, '#e8e8f0', 14, 0); break;
    case 'sierra_vapor': R(ctx, mango, 2, 9, 5, 4); R(ctx, '#5a5a60', 6, 9, 3, 2); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(11, 7, 4, 0, Math.PI * 2); ctx.fill(); for (let k = 0; k < 8; k++) P(ctx, luz, 11 + Math.round(Math.cos(k * 0.8) * 5), 7 + Math.round(Math.sin(k * 0.8) * 5)); R(ctx, O, 10, 6, 2, 2); break;
    case 'ballesta_repeticion': R(ctx, mango, 2, 8, 12, 2); for (let i = 0; i < 9; i++) P(ctx, col, 10 + Math.round(Math.sin((i / 8) * Math.PI) * 2), 4 + i); R(ctx, '#6a4424', 6, 4, 4, 4); R(ctx, O, 6, 4, 4, 1); R(ctx, luz, 12, 8, 3, 1); break;
    case 'hoja_tesla': diag(4, 11, 9, col); diag(5, 11, 8, luz); R(ctx, '#c8902c', 2, 10, 4, 2); R(ctx, mango, 1, 12, 2, 2); for (const [x, y] of [[13, 0], [14, 2], [12, 3], [9, 4]]) P(ctx, '#9ae8ff', x, y); break;
    case 'abanico_guerra': for (let k = 0; k < 6; k++) { const a = Math.PI * (1.05 + k * 0.16); for (let r = 2; r < 8; r++) P(ctx, r > 5 ? luz : col, 8 + Math.round(Math.cos(a) * -r), 12 + Math.round(Math.sin(a) * r)); } R(ctx, mango, 7, 11, 3, 3); break;
    // ---- v0.99.72: cañones de vapor, varas de éter y 6 más ----
    case 'canon_vapor': R(ctx, O, 1, 5, 14, 6); R(ctx, col, 2, 6, 12, 4); R(ctx, luz, 2, 6, 12, 1); R(ctx, O, 13, 4, 2, 8); R(ctx, '#3a3229', 3, 10, 4, 4); R(ctx, '#3a3229', 9, 10, 4, 4); R(ctx, '#c8902c', 4, 11, 2, 2); R(ctx, '#e8e8f0', 3, 2, 2, 3); P(ctx, '#ffffff', 2, 1); break;
    case 'canon_vapor_metralla': R(ctx, O, 1, 6, 10, 5); R(ctx, col, 2, 7, 8, 3); R(ctx, O, 10, 4, 4, 9); R(ctx, col, 11, 5, 3, 7); R(ctx, '#ff8a2a', 15, 6, 1, 1); R(ctx, '#ffd04a', 15, 9, 1, 1); R(ctx, '#ff8a2a', 14, 12, 1, 1); R(ctx, mango, 3, 10, 3, 4); R(ctx, '#e8e8f0', 2, 3, 2, 3); break;
    case 'canon_vapor_rotativo': for (let i = 0; i < 3; i++) { R(ctx, O, 4, 4 + i * 3, 11, 2); R(ctx, i === 1 ? luz : col, 5, 4 + i * 3, 10, 1); } R(ctx, O, 1, 3, 5, 10); R(ctx, '#c8902c', 2, 4, 3, 8); R(ctx, mango, 2, 12, 3, 3); R(ctx, '#e8e8f0', 0, 1, 2, 2); break;
    case 'vara_eter': case 'vara_escarcha': case 'vara_vacio': case 'vara_tormenta': case 'vara_luz': {
      const orbe = { vara_eter: '#7fe0ff', vara_escarcha: '#c8f4ff', vara_vacio: '#6a2a9a', vara_tormenta: '#f2e04a', vara_luz: '#ffffff' }[p.tipo as 'vara_eter']!;
      diag(2, 15, 9, col); diag(3, 15, 8, luz); R(ctx, O, 9, 2, 5, 5); R(ctx, orbe, 10, 3, 3, 3); P(ctx, '#ffffff', 10, 3); R(ctx, col, 8, 6, 2, 1); R(ctx, col, 13, 1, 1, 2);
      if (p.tipo === 'vara_tormenta') { P(ctx, orbe, 15, 0); P(ctx, orbe, 14, 8); P(ctx, orbe, 7, 1); }
      if (p.tipo === 'vara_escarcha') { P(ctx, orbe, 15, 4); P(ctx, orbe, 8, 0); }
      if (p.tipo === 'vara_vacio') { P(ctx, '#c47aff', 15, 2); P(ctx, '#c47aff', 8, 8); }
      if (p.tipo === 'vara_luz') { R(ctx, '#fff4c0', 14, 0, 2, 1); R(ctx, '#fff4c0', 15, 0, 1, 2); }
      break; }
    case 'hacha_doble': diag(2, 14, 11, mango); R(ctx, O, 8, 2, 7, 6); R(ctx, col, 9, 3, 2, 4); R(ctx, col, 12, 3, 2, 4); R(ctx, luz, 9, 3, 1, 4); R(ctx, luz, 13, 3, 1, 4); break;
    case 'espada_dentada': diag(4, 11, 9, col); for (let i = 0; i < 9; i += 2) P(ctx, luz, 5 + i, 9 - i); for (let i = 1; i < 9; i += 2) P(ctx, O, 6 + i, 11 - i); R(ctx, '#c8902c', 2, 10, 4, 1); R(ctx, mango, 2, 12, 2, 2); break;
    case 'tonfas': R(ctx, col, 3, 2, 2, 11); R(ctx, luz, 3, 2, 1, 11); R(ctx, col, 5, 5, 3, 2); R(ctx, col, 10, 3, 2, 11); R(ctx, luz, 10, 3, 1, 11); R(ctx, col, 12, 6, 3, 2); break;
    case 'lanza_ignea': diag(2, 14, 9, mango); R(ctx, O, 9, 3, 4, 4); R(ctx, col, 10, 4, 2, 2); R(ctx, luz, 12, 1, 2, 3); P(ctx, '#ff8a2a', 14, 0); P(ctx, '#ffd04a', 15, 1); P(ctx, '#ff4a1a', 13, 0); break;
    case 'pistola_vapor': R(ctx, O, 3, 5, 11, 4); R(ctx, col, 4, 6, 9, 2); R(ctx, luz, 4, 6, 9, 1); R(ctx, '#c8902c', 6, 4, 3, 2); R(ctx, mango, 4, 9, 3, 5); R(ctx, '#e8e8f0', 7, 1, 2, 2); break;
    case 'arpon_vapor': R(ctx, O, 1, 8, 8, 4); R(ctx, col, 2, 9, 6, 2); R(ctx, mango, 2, 11, 3, 3); diag(8, 9, 6, '#8a8f98'); R(ctx, luz, 13, 2, 2, 2); P(ctx, luz, 12, 2); P(ctx, luz, 14, 4); for (let i = 0; i < 4; i++) P(ctx, '#5a5a60', 4 + i, 13 + (i % 2)); break;
    default: { // armaduras: un peto con la forma de su tipo
      R(ctx, col, 3, 3, 10, 11); R(ctx, luz, 4, 3, 8, 1); R(ctx, O, 7, 3, 2, 2); R(ctx, col, 1, 3, 2, 4); R(ctx, col, 13, 3, 2, 4); // hombreras
      if (p.tipo === 'cota' || p.tipo === 'escamas') for (let y = 5; y < 14; y += 2) for (let x = 4 + (y % 4 ? 1 : 0); x < 12; x += 2) P(ctx, p.tipo === 'escamas' ? luz : O, x, y);
      if (p.tipo === 'gambeson') for (let y = 5; y < 14; y += 3) R(ctx, O, 3, y, 10, 1);
      if (p.tipo === 'brigantina') for (let y = 5; y < 14; y += 3) for (let x = 5; x < 12; x += 3) P(ctx, '#f0d078', x, y);
      if (p.tipo === 'coraza' || p.tipo === 'placas') { R(ctx, luz, 5, 5, 2, 7); R(ctx, O, 3, 9, 10, 1); }
      if (p.tipo === 'placas') { R(ctx, O, 3, 12, 10, 1); R(ctx, luz, 1, 3, 2, 1); R(ctx, luz, 13, 3, 2, 1); }
      // v0.99.65: armaduras de guerra: la marca de su especialidad
      const t = p.tipo;
      if (t === 'anillas' || t === 'cota_guerra' || t === 'escamas_guerra') for (let y = 5; y < 14; y += 2) for (let x = 4 + (y % 4 ? 1 : 0); x < 12; x += 2) P(ctx, t === 'escamas_guerra' ? luz : O, x, y);
      if (t === 'gambeson_guerra' || t === 'acolchada') for (let y = 5; y < 14; y += t === 'acolchada' ? 2 : 3) R(ctx, O, 3, y, 10, 1);
      if (t === 'brigantina_guerra' || t === 'blindaje_vapor') for (let y = 5; y < 14; y += 3) for (let x = 5; x < 12; x += 3) P(ctx, '#f0d078', x, y);
      if (t === 'coraza_guerra' || t === 'placas_guerra' || t === 'placas_gruesas' || t === 'blindaje_vapor') { R(ctx, luz, 5, 5, 2, 7); R(ctx, O, 3, 9, 10, 1); }
      if (t === 'placas_gruesas') { R(ctx, O, 3, 12, 10, 1); R(ctx, O, 3, 6, 10, 1); }
      if (t === 'ignifuga' || t === 'salamandra') { R(ctx, '#e8502a', 6, 8, 4, 5); R(ctx, '#ffc040', 7, 9, 2, 3); }
      if (t === 'manto_runico' || t === 'traje_aislante') { R(ctx, '#9ae8ff', 7, 6, 2, 6); R(ctx, '#9ae8ff', 5, 8, 6, 1); }
      if (t === 'traje_aislante') { R(ctx, '#c8902c', 3, 11, 10, 1); R(ctx, '#c8902c', 12, 5, 1, 6); }
      if (t === 'pelliza') { R(ctx, '#f4f0e8', 3, 3, 10, 2); R(ctx, '#f4f0e8', 3, 12, 10, 2); }
      if (t === 'cuero_tachonado') for (let y = 5; y < 14; y += 3) for (let x = 4; x < 13; x += 3) P(ctx, '#e8d8a0', x, y);
      if (t === 'espejo') { R(ctx, '#ffffff', 5, 5, 6, 6); R(ctx, '#c8f4ff', 6, 6, 4, 4); }
      if (t === 'trinchera') { R(ctx, O, 3, 6, 10, 1); R(ctx, O, 3, 9, 10, 1); R(ctx, O, 3, 12, 10, 1); R(ctx, luz, 1, 2, 14, 1); }
      if (t === 'sombras') { R(ctx, '#2a2234', 2, 3, 12, 12); R(ctx, '#4a3a5a', 3, 4, 10, 2); R(ctx, col, 7, 3, 2, 2); }
      if (t === 'puas') for (const [x, y] of [[0, 2], [15, 2], [2, 7], [13, 7], [7, 1], [3, 14], [12, 14]]) P(ctx, '#e8e8f0', x, y);
    }
  }
  return c;
}

// Las piezas de siempre y las de trofeos: con el dibujo de su clase (una lanza no se dibuja como una espada).
const CLASE_BASE: Record<string, [string, string]> = {
  lanza_colmillo: ['lanza', 'hueso'], espada_hierro: ['espada', 'hierro'], espada_laton: ['espada_larga', 'laton'], hoja_eter: ['espada_bastarda', 'eter'],
  armadura_escamas: ['escamas', 'bronce'], coraza_fosil: ['armadura_hueso', 'hueso'], cota: ['cota', 'hierro'], coraza_laton: ['coraza', 'laton'], armadura_eter: ['placas', 'eter'],
};
const TROFEO_ARMA = ['lanza', 'hacha', 'arco', 'maza', 'espada', 'alabarda', 'ballesta', 'mandoble', 'tridente', 'arpon_vapor', 'espada_larga', 'hoja_tesla'];
const TROFEO_ARMADURA = ['jubon_seda', 'placas', 'cota', 'coraza', 'gambeson', 'escamas', 'anillas', 'brigantina', 'coraza_vapor', 'placas_gruesas', 'manto_runico', 'capa_eter'];
/** El dibujo de cualquier arma o armadura del Rey (null si no tiene, como los amuletos). */
export function iconoArmaRey(id: string): string | null {
  if (AR.PIEZA_REY[id]) return iconoPieza(id);
  const v = cache.get(id); if (v) return v;
  const m = /^tr_(arma|armadura)_(\d+)$/.exec(id);
  const d = m ? [(m[1] === 'arma' ? TROFEO_ARMA : TROFEO_ARMADURA)[+m[2]], PIEZA[id]?.minerales[0][0] ?? 'hierro'] : CLASE_BASE[id];
  if (!d) return null;
  const c = AR.colorMat(d[1]), col = { M: c.color, L: c.luz, W: '#6a4424' }, dib = iconoArma32(d[0], col) ?? iconoArmadura32(d[0], col);
  if (!dib) return null;
  const u = dib.toDataURL(); cache.set(id, u); return u;
}
