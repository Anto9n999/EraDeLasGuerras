/** v0.99.28: fortalezas de los clanes de la horda. Cada clan tiene una en el mapa, guarnecida por sus 10 guerreros
 *  (dos de cada) y su caudillo. Arrasarla acaba con ese clan para siempre: ya no manda más hordas. */
import { azar } from '../mundo/mundo';
import * as HO from './hordas';
import type { Campamento, TipoU } from './combate';

export interface Fortaleza { clan: string; ci: number; clave: string; x: number; y: number; era: number }
export const claveFort = (clan: string) => `fortaleza:${clan}`;
/** Sitio de la fortaleza de cada clan: en un anillo alrededor del centro (los clanes de eras altas, más lejos), en tierra firme. */
export function fortalezaDe(ci: number, pisable: (x: number, y: number) => boolean, centro = 8192): Fortaleza | null {
  const cl = HO.CLANES[ci];
  if (!cl) return null;
  const ang = (ci / HO.CLANES.length) * Math.PI * 2 + azar(ci, 7, 9301) * 0.5, R = 900 + cl.era * 550 + azar(ci, 7, 9302) * 300;
  for (let k = 0; k < 400; k++) {
    const a = ang + (k % 20) * 0.03 * (k % 2 ? 1 : -1), rr = R + Math.floor(k / 20) * 25;
    const x = Math.round(centro + Math.cos(a) * rr), y = Math.round(centro + Math.sin(a) * rr);
    if ([[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3]].every(([dx, dy]) => pisable(x + dx, y + dy))) return { clan: cl.id, ci, clave: claveFort(cl.id), x, y, era: cl.era };
  }
  return null;
}
export function todas(pisable: (x: number, y: number) => boolean, centro = 8192): Fortaleza[] {
  return HO.CLANES.map((_, ci) => fortalezaDe(ci, pisable, centro)).filter((f): f is Fortaleza => !!f);
}
/** C021: fuerza de la guarnición según la era del clan (medida contra un ejército normal de esa era). */
const FUERZA_ERA = [0.7, 1.7, 2.9, 4, 5];
/** Guarnición: dos de cada guerrero del clan y el caudillo; mucho más fuerte que una horda. */
export function guarnicion(f: Fortaleza): { tipos: TipoU[]; vars: number[]; mult: number } {
  const tipos: TipoU[] = [], vars: number[] = [];
  HO.PAPELES.forEach((p, pi) => { const n = p.id === 'caudillo' ? 1 : 2; for (let i = 0; i < n; i++) { tipos.push(p.base); vars.push(f.ci * HO.PAPELES.length + pi); } });
  return { tipos, vars, mult: FUERZA_ERA[Math.max(1, Math.min(5, f.era)) - 1] };
}
export function comoCampamento(f: Fortaleza): Campamento & { vars: number[] } {
  const g = guarnicion(f);
  return { clave: f.clave, x: f.x, y: f.y, nivel: 4, guardia: g.tipos, vars: g.vars, mult: g.mult };
}
/** v0.99.535 (H116): los últimos que se alejan de ella la dan por perdida: no hay que perseguirlos por el mapa para que cuente. Tienen que estar de verdad lejos (su correa
 *  es de 16) y sin nadie tuyo cerca: a los que te persiguen, o a los que te llevas detrás, hay que vencerlos. `d`: a la fortaleza; `tuyo`: al Rey o al soldado más cercano. */
export const ULTIMOS = 3, LEJOS = 20, SOLO = 22;
export const abandona = (quedan: number, d: number, tuyo: number) => quedan <= ULTIMOS && d > LEJOS && tuyo > SOLO;
/** El caudillo no abandona nunca: si se queda solo por ahí, vuelve a su fortaleza y hay que vencerlo. */
export const esCaudillo = (v?: number) => v !== undefined && HO.VARIANTES[v]?.papel.id === 'caudillo';
export const premio = (f: Fortaleza) => ({ oro: 600 * f.era, hierro: 120 * f.era, piedra: 200 });
/** «al noreste, a 1200 casillas» desde un punto. */
export function rumbo(desde: { x: number; y: number }, f: { x: number; y: number }): string {
  const dx = f.x - desde.x, dy = f.y - desde.y, d = Math.round(Math.hypot(dx, dy));
  const ang = (Math.atan2(-dy, dx) * 180) / Math.PI, dirs = ['este', 'noreste', 'norte', 'noroeste', 'oeste', 'suroeste', 'sur', 'sureste'];
  return `al ${dirs[((Math.round(ang / 45) % 8) + 8) % 8]}, a ${d} casillas`;
}
