// Qué árbol se ve en cada casilla de la vista 3D: los del mapa y los de las arboledas de adorno. Lo usan la vista, para plantarlos, y el Rey, para talarlos.
import * as M from '../mundo/mundo';
import { T } from '../mundo/mundo';
import * as MP from '../render/mapa';
import { PIEDRAS, type Piedra } from '../juego/piedras';
import { FRONDOSOS, arboleda, ruido } from './relieve';

type Colores = [string, string, string];
export const ESPESOS = new Set<number>([T.BOSQUE, T.SELVA, T.TAIGA, T.SECUOYAS]);
/** arboledas de adorno: casillas sin nada en el mapa donde la vista 3D planta un árbol. Devuelve cuál (o 'mata'), para dibujarlo y para poder talarlo */
export function arbolSuelto(x: number, y: number): string | null {
  if (M.esPicada(x, y)) return null; // donde se ha picado una piedra no brota un árbol
  const s = M.sueloEn(x, y), n = M.nivelEn(x, y); if (!FRONDOSOS.has(s) || n >= 7) return null; const arb = arboleda(x, y); if (arb <= (ESPESOS.has(s) ? 0.47 : 0.6)) return null;
  const k = (arb - 0.45) * 1.7, giro = Math.floor(M.azar(x, y, 85) * 4); if (M.azar(x, y, 83) >= k * (ESPESOS.has(s) ? 1 : 0.7)) return null; if (M.azar(x, y, 84) >= 0.5) return 'mata' + (giro & 3);
  const pi = s === T.TAIGA || s === T.SECUOYAS || (s !== T.SELVA && ruido(x / 9, y / 9, 734) > 0.55); return (pi ? 'pino' : 'arbol') + (giro & 3);
}
/** el árbol que se ve en esa casilla: su modelo y colores (null si no hay ninguno que se pueda talar) */
export function arbolVisto(x: number, y: number): { m: string; t?: Colores; suelto: boolean } | null {
  const c = MP.decoEn(x, y); if (c) { const mapa = M.hayArbol(M.tipoEn(x, y), x, y), a = (mapa || c.m.startsWith('a_')) && c.m !== 'p_tocon', dado = M.azar(x, y, 84); return a && c.m ? { m: c.t ? c.m + (dado < 0.5 ? 0 : 1) : c.m + Math.floor(dado * (c.m === 'secuoya' ? 3 : 4)), t: c.t ?? undefined, suelto: !mapa } : null; }
  if (M.esAgua(M.tipoEn(x, y)) || M.estaDespejado(x, y) || M.esUrbano(x, y) || M.esTocon(x, y)) return null; const m = arbolSuelto(x, y); return m && !m.startsWith('mata') ? { m, suelto: true } : null;
}
/** la piedra que se ve en esa casilla y se puede picar (juego/piedras.ts), o null */
export function piedraVista(x: number, y: number): Piedra | null {
  if (y >= M.Y_SUP || M.esPicada(x, y)) return null; const c = MP.decoEn(x, y); return (c && PIEDRAS[c.m]) || null;
}
/** v0.99.459 (P003): lo que no es un árbol pero también se corta con el hacha, de un golpe: matas, plantas secas, cactus y troncos quemados */
export const MATAS: Record<string, { nombre: string; madera: number }> = { mata: { nombre: 'Matorral', madera: 1 }, p_seca: { nombre: 'Matojo seco', madera: 1 }, p_cactus: { nombre: 'Cactus', madera: 1 }, p_chumbera: { nombre: 'Chumbera', madera: 1 }, f_quemado: { nombre: 'Árbol quemado', madera: 4 } };
export function mataVista(x: number, y: number): { nombre: string; madera: number } | null {
  if (y >= M.Y_SUP || M.esPicada(x, y)) return null; const c = MP.decoEn(x, y); if (c) return MATAS[c.m] ?? null;
  if (M.esAgua(M.tipoEn(x, y)) || M.estaDespejado(x, y) || M.esUrbano(x, y) || M.esTocon(x, y)) return null; return arbolSuelto(x, y)?.startsWith('mata') ? MATAS.mata : null;
}
