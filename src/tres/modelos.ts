// VISTA 3D: los modelos (Era Tribal). Solo se usa al hornear (scripts/hornear3d.mjs); no viaja en la página.
// Medidas: una casilla = 48 unidades. Cada modelo está centrado en (0,0), con la puerta hacia +y (el sur del mapa).
import { Escena, azar, liso } from '../render/iso/modelo';
import { FUEGOS, P, antorcha, arbol, cantera, choza, granero, hoguera, lenador, lenos, palo, pino, ruido, salon, tipi, totem, trigal, W } from '../render/iso/tribal';
import { mata, silleria, tabla, viga } from '../render/iso/casas';
export { P };
export const ESC = 42; // lo que sube cada nivel del terreno

export interface Modelo { n: string; e: Escena; fuegos: number[][]; humos: number[][] }
export function modelos(): Modelo[] {
  const L: Modelo[] = [], m = (n: string, f: (e: Escena) => void, humos: number[][] = []) => { FUEGOS.length = 0; const e = new Escena(); f(e); L.push({ n, e, fuegos: FUEGOS.map((q) => [...q]), humos }); };
  m('salon', (e) => salon(e, 3, 0)); m('hoguera', hoguera, [[0, 0, 24]]); m('granero', (e) => granero(e, 4)); m('lenador', (e) => lenador(e, 6)); m('cantera', (e) => cantera(e, 9)); m('totem', (e) => totem(e, 0)); m('antorcha', (e) => antorcha(e, 0, 0, 0));
  [5, 8, 11].forEach((s, i) => m('choza' + i, (e) => choza(e, s))); m('tienda0', (e) => tipi(e, 2)); m('tienda1', (e) => tipi(e, 7, P.cal, P.azul)); m('tienda2', (e) => tipi(e, 4, P.barro, P.verde));
  for (let k = 0; k < 2; k++) m('granja' + k, (e) => e.en([-W(0) - 48, -W(0) - 48, 0], 0, () => trigal(e, 0, 0, 2, 2, 0, k ? 'trigo' : 'huerta', 2 + k)));
  m('fardos', (e) => { lenos(e, 0, -10, 26, 3); for (let i = 0; i < 5; i++) { e.objeto(); e.bola([-8 + (i % 3) * 8, 14 + (i > 2 ? 7 : 0), 5], 5.4, (u, v) => ({ m: i % 2 ? P.barro : P.cuero, t: v < 4 ? 0.8 : azar(u, v, i) > 0.8 ? -0.6 : 0 })); } });
  for (let k = 0; k < 4; k++) { m('pino' + k, (e) => pino(e, 0, 0, 0, k * 7 + 3, 1 + k * 0.13)); m('arbol' + k, (e) => arbol(e, 0, 0, 0, k * 11 + 5, 1.05 + k * 0.13)); m('mata' + k, (e) => mata(e, [0, 0, 0], 4.8 + k * 0.8, k * 5 + 1, k % 2 ? 5 : 0)); }
  for (let k = 0; k < 2; k++) m('roca' + k, (e) => { for (let i = 0; i < 4; i++) { const a = i * 1.7 + k, d = i ? 7 : 0, r = i ? 4 + azar(i, k, 7) * 3 : 9; e.objeto(); e.bola([Math.cos(a) * d, Math.sin(a) * d, r * 0.45], r, (u, v) => ({ m: P.piedra, t: azar(u >> 1, v >> 1, i + k) > 0.75 ? -0.6 : v > 13 && i % 2 === 0 ? 0.6 : 0.2 })); } });
  // acantilados: un tramo de una casilla de ancho y un nivel de alto que mira a +y; con hierba (v) o de roca pelada (r), y con remate arriba (1) o sin él (0)
  const muro = silleria(P.piedra, 31, 10.5, -1.6);
  for (const g of ['v', 'r']) for (const rem of [0, 1]) for (let k = 0; k < 3; k++) m(`pared${g}${rem}${k}`, (e) => { const verde = g === 'v' && !!rem; e.objeto(); e.cara([-24, 0, ESC], [48, 0, 0], [0, 0, -ESC], [0, 1, 0], (u, v) => { if (verde && v < 3 + ruido(u / 5 + k * 20, k, 32) * 7) return { m: P.hierba, t: v < 1.2 ? 1.1 : v < 3 ? 0.2 : -0.6 }; const c = muro(u + 2000 + k * 48, v + k * 31)!, q = ruido(u / 9, v / 15, 33 + k); return { m: P.piedra, t: c.t * 0.9 + (q > 0.65 ? 0.5 : q < 0.3 ? -0.5 : 0) + (rem && v < 1.5 ? 0.9 : 0) }; });
    for (let i = 0; i < 4; i++) { if (azar(i, k, 50 + rem) > 0.45) continue; const u = -22 + i * 12, w = 8 + azar(i, k, 51) * 8, d = 2.5 + azar(k, i, 52) * 5, h = ESC * (0.25 + azar(i, k, 53) * 0.55), mu = verde && azar(i, k, 54) > 0.4; e.objeto(); e.caja([u, 0, 0], [Math.min(24, u + w), d, h], (c) => (s, t) => (c === 'z' ? { m: mu ? P.hierba : P.piedra, t: mu ? 0 : 0.5 } : mu && t < 2 + ruido(s / 3, k, 55) * 3 ? { m: P.hierba, t: 0 } : { m: P.piedra, t: muro(s + i * 40, t + k * 5)!.t * 0.8 + 0.2 })); } });
  m('cascada', (e) => { e.objeto(); e.marca = 2; e.cara([-24, 1.5, ESC], [48, 0, 0], [0, 0, -ESC], [0, 1, 0], (u, v) => { const q = ruido(u / 3.2, v / 40, 43); return { m: P.agua, t: v > ESC - 7 ? 6 : v < 3 ? 5 : q > 0.66 ? 5.6 : q > 0.4 ? 4.4 : 3.4, fijo: true }; }); e.marca = 0; });
  // marcas de las casillas al colocar un edificio, y flecha de la puerta
  for (const [n, p, t] of [['si', P.hierba, 6], ['no', P.roja, 4]] as const) m(n, (e) => { e.objeto(); e.cara([-24, -24, 0.9], [48, 0, 0], [0, 48, 0], [0, 0, 1], (u, v) => { const d = Math.min(u, v, 48 - u, 48 - v); return d < 1 ? null : d < 3 ? { m: p, t, fijo: true } : (Math.floor(u) + Math.floor(v)) % 2 ? null : { m: p, t: t - 1, fijo: true }; }, false); });
  m('flecha', (e) => { e.objeto(); e.cara([-24, -24, 1.2], [48, 0, 0], [0, 48, 0], [0, 0, 1], (u, v) => { const x = Math.abs(u - 24), d = v - 6; return d < 0 || d > 24 || (d < 11 ? x > 4 : x > 25 - d) ? null : { m: P.oro, t: d < 1.5 || (d < 11 ? x > 2.6 : x > 23.4 - d) ? 1 : 4, fijo: true }; }, false); });
  // andamio de las obras, según lo que ocupa el edificio
  for (const [w, h] of [[2, 2], [3, 2], [5, 4], [6, 4]]) m(`obra${w}${h}`, (e) => { const X = w * 24 - 5, Y = h * 24 - 5, H = 44; e.objeto(); for (const x of [-X, X]) for (const y of [-Y, Y]) palo(e, [x, y, 0], [x, y, H], 1.6, viga(x + y)); for (const z of [20, 38]) { e.objeto(); for (const y of [-Y, Y]) palo(e, [-X - 3, y, z], [X + 3, y, z], 1.2, viga(z)); for (const x of [-X, X]) palo(e, [x, -Y - 3, z + 2], [x, Y + 3, z + 2], 1.2, viga(z + 1)); }
    e.objeto(); e.caja([-X, Y - 10, 21.5], [X, Y - 1, 23], (c) => (c === 'z' ? tabla(P.clara, 3, 5) : liso(P.madera))); lenos(e, -X + 4, Y + 6, 18, 1); });
  return L;
}
