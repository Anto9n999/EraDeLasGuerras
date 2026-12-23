/** v0.99.410: EL HUECO. A la derecha de las cuevas de la Z5 hay un sitio reservado del subsuelo donde se monta la mazmorra (o la cueva) en la que
 *  entra el Rey: es mundo de verdad, con su suelo, sus paredes y sus choques, así que dentro se ve, se anda y se lucha como en cualquier otra parte.
 *  Solo hay una a la vez; al salir se borra. Códigos de casilla como en subterraneo.ts: 0 pared, 1 a 20 suelo, 21 salida, 22 agua, 23 lava. */
import { SUBT_W } from './subterraneo';
export const ANCHO = 384, X = SUBT_W + 64, Y = 64;
export interface Capa { w: number; h: number; t: Uint8Array; /** bioma (0 a 19) que da el suelo, la roca y la luz */ bioma: number; /** levantada por manos: paredes rectas y suelo liso */ obra: boolean; /** pavimento de lo levantado (clase de suelo de sombreado.ts): 21 losas, 24 tablones, 25 chapas */ piso?: number;
  /** v0.99.415: un sitio habitado y barrido (el castillo): sin escombros, cristales ni plantas */ limpio?: boolean;
  casa?: Casa;
  /** resplandor en el suelo: casilla (y * w + x) → [cálido, frío] de 0 a 1 */ luz: Map<number, [number, number]>;
  /** casillas con muebles, puertas o trampas: ahí no crece nada */ quieto?: Set<number> }
let capa: Capa | null = null;
/** paredes de casa (el castillo): suelo, canto de los muros, yeso, zócalo y remate. Con esto los muros son de una casilla y detrás hay jardín, no roca */
export interface Casa { suelo: string; canto: string; yeso: string; zocalo: string; remate: string; rustica: boolean }
export const casaEn = (x: number): Casa | null => (x >= SUBT_W ? capa?.casa ?? null : null);
export const poner = (c: Capa | null) => { capa = c; };
export const actual = () => capa;
/** código de una casilla (x del mundo, y desde el principio del subsuelo) */
export function codigo(x: number, y: number): number { if (!capa) return 0; const i = x - X, j = y - Y; return i < 0 || j < 0 || i >= capa.w || j >= capa.h ? 0 : capa.t[j * capa.w + i]; }
export function luz(x: number, y: number): [number, number] | undefined { return capa?.luz.get((y - Y) * capa.w + x - X); }
export const quieta = (x: number, y: number) => !!capa?.quieto?.has((y - Y) * capa.w + x - X);
/** ¿esa casilla es de una mazmorra levantada (no de una gruta natural)? */
export const deObra = (x: number) => x >= SUBT_W && !!capa?.obra;
