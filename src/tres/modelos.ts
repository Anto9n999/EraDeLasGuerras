// JUEGO 3D: todos los modelos de la Era Tribal. Solo se usa al hornear (scripts/hornear3d.mjs), no viaja en la página.
import { Escena, azar, liso, type Tinta } from '../render/iso/modelo';
import { FUEGOS, P, antorcha, arbol, cantera, choza, esAgua as agua, granero, hoguera, lenador, lenos, nivel as nivelM, palo, pino, ponerMapa, ruido, salon, terreno, tipi, totem, trigal, W } from '../render/iso/tribal';
import { mata, tabla, viga } from '../render/iso/casas';
import { ESCALERAS, LADO, esAgua, nivel } from './mapa';
export { P, LADO, esAgua, nivel };

/** tierra pisada, sin manchas grandes para que no se note que se repite */
const grava: Tinta = (x, y) => { const g = ruido(x / 7, y / 6, 11), q = azar(x / 2, y / 2, 12); return azar(x / 5, y / 4, 14) > 0.975 ? { m: P.piedra, t: 0.4 } : { m: P.barro, t: 0.4 + (g > 0.68 ? 0.45 : g < 0.28 ? -0.4 : 0) + (q > 0.93 ? 0.7 : q < 0.07 ? -0.8 : 0) }; };
export interface Modelo { n: string; e: Escena; fuegos: number[][]; humos: number[][]; icono?: boolean }
export function modelos(): Modelo[] {
  ponerMapa({ agua: esAgua, nivel, escaleras: ESCALERAS, caminos: new Set(), plaza: () => false, firme: grava, peldano: P.madera, sinPenas: () => false, cerrado: () => false, lado: LADO }); void agua; void nivelM;
  const L: Modelo[] = [], m = (n: string, f: (e: Escena) => void, icono = false, humos: number[][] = []) => { FUEGOS.length = 0; const e = new Escena(); f(e); L.push({ n, e, fuegos: FUEGOS.map((q) => [...q]), humos, icono }); };
  m('suelo', terreno);
  m('jefe', (e) => salon(e, 3, 0)); m('hoguera', hoguera, false, [[0, 0, 24]]); m('almacen', (e) => granero(e, 4), true); m('lenador', (e) => lenador(e, 6), true); m('cantera', (e) => cantera(e, 9), true); m('totem', (e) => totem(e, 0), true); m('antorcha', (e) => antorcha(e, 0, 0, 0), true);
  [5, 8, 11].forEach((s, i) => m('choza' + i, (e) => choza(e, s), !i)); m('tienda0', (e) => tipi(e, 2), true); m('tienda1', (e) => tipi(e, 7, P.cal, P.azul)); m('tienda2', (e) => tipi(e, 4, P.barro, P.verde));
  for (let k = 0; k < 2; k++) m('granja' + k, (e) => e.en([-W(0) - 48, -W(0) - 72, 0], 0, () => trigal(e, 0, 0, 2, 3, 0, k ? 'trigo' : 'huerta', 2 + k)), !k);
  for (let k = 0; k < 4; k++) { m('pino' + k, (e) => pino(e, 0, 0, 0, k * 7 + 3, 1 + k * 0.13)); m('arbol' + k, (e) => arbol(e, 0, 0, 0, k * 11 + 5, 1.05 + k * 0.13)); m('mata' + k, (e) => mata(e, [0, 0, 0], 4.8 + k * 0.8, k * 5 + 1, k % 2 ? 5 : 0)); }
  for (let k = 0; k < 3; k++) m('hierba' + k, (e) => { for (let i = 0; i < 3; i++) { const x = (azar(i, k, 5) - 0.5) * 26, y = (azar(i, k, 6) - 0.5) * 26; e.objeto(); if (i || k === 0) for (const d of [-1.2, 1.2]) e.caja([x + d, y - d, 0], [x + d + 0.7, y - d + 0.7, 3.4], () => liso(P.hierba, 0.9)); else e.bola([x, y, 2.4], 1.3, liso(k === 1 ? P.flor : P.oro, 1), false); } });
  for (let k = 0; k < 2; k++) m('penasco' + k, (e) => { for (let i = 0; i < 6; i++) { const a = i * 1.1 + k, d = i ? 11 : 0, r = i ? 8 + azar(i, k, 7) * 4 : 15; e.objeto(); e.bola([Math.cos(a) * d, Math.sin(a) * d, r * 0.45], r, (u, v) => ({ m: P.piedra, t: azar(u >> 1, v >> 1, i + k) > 0.75 ? -0.6 : v > 13 && i % 2 === 0 ? 0.6 : 0.2 })); } });
  // senderos: 16 bordes según qué vecinas también son sendero (1 -x, 2 +x, 4 -y, 8 +y), con cuatro dibujos cada uno
  for (let b = 0; b < 16; b++) for (let k = 0; k < 4; k++) m(`senda${b}_${k}`, (e) => { const s: Tinta = (u, v) => { let d = 99; if (!(b & 1)) d = Math.min(d, u); if (!(b & 2)) d = Math.min(d, 48 - u); if (!(b & 4)) d = Math.min(d, v); if (!(b & 8)) d = Math.min(d, 48 - v); return d < 3 + ruido((u + k * 90) / 5, (v + b * 60) / 5, 7) * 6 ? null : grava(u + k * 200 + 4000, v + k * 77 + 4000); }; e.objeto(); e.cara([-24, -24, 0.4], [48, 0, 0], [0, 48, 0], [0, 0, 1], s, false); }, b === 15 && !k);
  for (const [n, p, t] of [['si', P.hierba, 6], ['no', P.roja, 4]] as const) m(n, (e) => { e.objeto(); e.cara([-24, -24, 0.9], [48, 0, 0], [0, 48, 0], [0, 0, 1], (u, v) => { const d = Math.min(u, v, 48 - u, 48 - v); return d < 1 ? null : d < 3 ? { m: p, t, fijo: true } : (Math.floor(u) + Math.floor(v)) % 2 ? null : { m: p, t: t - 1, fijo: true }; }, false); });
  m('flecha', (e) => { e.objeto(); e.cara([-24, -24, 1.2], [48, 0, 0], [0, 48, 0], [0, 0, 1], (u, v) => { const x = Math.abs(u - 24), d = v - 6; return d < 0 || d > 24 || (d < 11 ? x > 4 : x > 25 - d) ? null : { m: P.oro, t: d < 1.5 || (d < 11 ? x > 2.6 : x > 23.4 - d) ? 1 : 4, fijo: true }; }, false); });
  // andamio de las obras
  for (const [w, h] of [[1, 1], [2, 2], [2, 3], [3, 2]]) m(`obra${w}${h}`, (e) => { const X = w * 24 - 5, Y = h * 24 - 5, H = w === 1 ? 26 : 44; e.objeto(); for (const x of [-X, X]) for (const y of [-Y, Y]) palo(e, [x, y, 0], [x, y, H], 1.6, viga(x + y)); for (const z of w === 1 ? [18] : [20, 38]) { e.objeto(); for (const y of [-Y, Y]) palo(e, [-X - 3, y, z], [X + 3, y, z], 1.2, viga(z)); for (const x of [-X, X]) palo(e, [x, -Y - 3, z + 2], [x, Y + 3, z + 2], 1.2, viga(z + 1)); }
    if (w > 1) { e.objeto(); e.caja([-X, Y - 10, 21.5], [X, Y - 1, 23], (c) => (c === 'z' ? tabla(P.clara, 3, 5) : liso(P.madera))); lenos(e, -X + 4, Y + 6, 18, 1); } });
  return L;
}
