// v0.99.363 — COLECCIONES POR ZONA (idea 5): en cada una de las 5 zonas, conocer la fauna, las plantas y los minerales
// de esa zona da premios: al 50 % oro y, al 90 % («completa»), una mejora pequeña y PERMANENTE que vale en esa zona:
// fauna → más daño del Rey, plantas → más velocidad del Rey, minerales → más experiencia. Funciones puras.
import { T } from '../mundo/mundo';

export type Cat = 'fauna' | 'flora' | 'minerales';
export const CATS: Cat[] = ['fauna', 'flora', 'minerales'];
export const NOMBRE_CAT: Record<Cat, string> = { fauna: 'fauna', flora: 'plantas', minerales: 'minerales' };
export const UMBRALES = [0.5, 0.9] as const;
export const BONO: Record<Cat, number> = { fauna: 0.08, flora: 0.06, minerales: 0.1 };
export const TEXTO_BONO: Record<Cat, string> = { fauna: 'daño del Rey', flora: 'velocidad del Rey', minerales: 'experiencia' };
const Z2: number[] = [T.ISLA_ACANTILADO, T.ISLA_VOLCANICA, T.BOSQUE_SUMERGIDO, T.PILAR, T.PRADO_MARINO, T.ARRECIFE, T.MAR_BRAVO];
const Z3: number[] = [T.CENIZA, T.BOSQUE_ARCANO, T.CRISTALES, T.BREA, T.CHATARRAL, T.CALZADA, T.GRIETA_DRAGONES, T.CANON, T.BOSQUE_PILARES];
const Z4: number[] = [T.MAR_HELADO, T.BOSQUE_ESCARCHA, T.GEISERES, T.TURBERA_HELADA, T.AGUJAS_HIELO, T.ESTEPA_MAMUT, T.ICEBERG, T.MONTANA_HIELO];
const Z5: number[] = [T.HIELO_GRUESO, T.DESIERTO_NEVADO, T.PRADO_UNICORNIO, T.HIELO_ROSA];
/** Zona propia de un terreno (los biomas comunes cuentan como del Continente). */
export const zonaTerreno = (t: number) => (Z2.includes(t) ? 2 : Z3.includes(t) ? 3 : Z4.includes(t) ? 4 : Z5.includes(t) || (t >= 53 && t <= 76) ? 5 : 1);
export const zonasDe = (terrenos: readonly number[]) => [...new Set(terrenos.map(zonaTerreno))];

export interface Item { clave: string; zonas: number[] }
export type Listas = Record<number, Record<Cat, string[]>>;
/** Reparte las entradas del Libro por zona y categoría. */
export function repartir(items: { cat: Cat; clave: string; zonas: number[] }[]): Listas {
  const L: Listas = {};
  for (const z of [1, 2, 3, 4, 5]) L[z] = { fauna: [], flora: [], minerales: [] };
  for (const it of items) for (const z of it.zonas) L[z]?.[it.cat].push(it.clave);
  return L;
}
export const claveHito = (z: number, c: Cat, u: number) => `${z}:${c}:${u}`;
/** Hitos nuevos alcanzados (aún no cobrados). */
export function nuevos(L: Listas, sabe: (k: string) => boolean, cobrados: Record<string, 1>): { z: number; c: Cat; u: number; n: number; total: number }[] {
  const out: { z: number; c: Cat; u: number; n: number; total: number }[] = [];
  for (const z of [1, 2, 3, 4, 5]) for (const c of CATS) {
    const l = L[z][c]; if (l.length < 4) continue;
    const n = l.filter(sabe).length;
    UMBRALES.forEach((u, i) => { if (n / l.length >= u && !cobrados[claveHito(z, c, i)]) out.push({ z, c, u: i, n, total: l.length }); });
  }
  return out;
}
/** Bono permanente que vale en la zona `z` para la categoría `c` (0 si aún no está completa). */
export const bonoZona = (cobrados: Record<string, 1>, z: number, c: Cat) => (cobrados[claveHito(z, c, 1)] ? BONO[c] : 0);
export const oroHito = (z: number, u: number) => (u === 0 ? 300 : 1200) * z;
