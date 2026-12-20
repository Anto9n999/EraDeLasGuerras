/** v0.92: OFRENDAS DEL CASTILLO. Cada mejora del castillo (del nivel 2 al 15) pide, además del coste de siempre,
 *  una ofrenda de minerales concretos que se gastan al mejorar. Entre todas las mejoras se piden los 100 minerales:
 *  para llegar al castillo máximo hay que haberlos encontrado todos. Los comunes primero; los de las cuevas, al final.
 *  (Los animales y las plantas se piden en la armería y el recetario: armeria.ts y recetario.ts.) */
import * as MI from './minerales';

export const PRIMER_NIVEL = 2, ULTIMO_NIVEL = 15;
const NIVELES = Array.from({ length: ULTIMO_NIVEL - PRIMER_NIVEL + 1 }, (_, i) => PRIMER_NIVEL + i);

export interface Ofrenda { minerales: [string, number][] }

/** Cuántas unidades de cada mineral, según su dureza (los comunes se piden más). */
export const CANTIDAD_TIER = [5, 5, 4, 4, 3, 3, 2, 2, 1, 1];

const minOrden = MI.IDS_MINERALES.filter((i) => !MI.MINERALES[i].zona).sort((a, b) => MI.MINERALES[a].tier - MI.MINERALES[b].tier);
export const OFRENDAS: Record<number, Ofrenda> = Object.fromEntries(NIVELES.map((n, k) => {
  const desde = Math.round((minOrden.length * k) / NIVELES.length), hasta = Math.round((minOrden.length * (k + 1)) / NIVELES.length);
  return [n, { minerales: minOrden.slice(desde, hasta).map((id) => [id, CANTIDAD_TIER[MI.MINERALES[id].tier]] as [string, number]) }];
}));

export interface Falta { minerales: [string, number, number][] }
/** Lo que falta de la ofrenda para subir el castillo al nivel `nivel` (vacío = completa). */
export function falta(nivel: number, eq: MI.Equipo): Falta {
  return { minerales: (OFRENDAS[nivel]?.minerales ?? []).filter(([id, n]) => MI.tiene(eq, id) < n).map(([id, n]) => [id, MI.tiene(eq, id), n]) };
}
export const completa = (f: Falta) => !f.minerales.length;
export const cuentaFalta = (f: Falta) => f.minerales.length;
/** Entrega la ofrenda: gasta los minerales. */
export function entregar(nivel: number, eq: MI.Equipo) {
  for (const [id, n] of OFRENDAS[nivel]?.minerales ?? []) eq.minerales[id] = Math.max(0, MI.tiene(eq, id) - n);
}
/** Nivel de castillo (pendiente) cuya ofrenda pide este mineral, para marcarlo en la mochila. */
export function nivelQuePideMineral(id: string, nivelActual: number): number | null {
  for (let n = Math.max(PRIMER_NIVEL, nivelActual + 1); n <= ULTIMO_NIVEL; n++) if (OFRENDAS[n].minerales.some(([m]) => m === id)) return n;
  return null;
}
