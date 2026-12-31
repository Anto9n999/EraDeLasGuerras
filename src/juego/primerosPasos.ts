// v0.99.536 (H117): LOS PRIMEROS PASOS DEL REY. En la primera era, haciendo lo que pide la guía (yeso a 42 casillas), un wyvern de una zona errante mataba al Rey en
// el minuto 7 y se acababa la partida. En la primera era no salen bestias grandes en las zonas errantes cerca de casa, ni en ningún sitio camino de las vetas que se
// piden; y cuando hay una grande cerca (siempre), se dice antes de que llegue y se marca en el borde. Lógica pura.
import { BESTIA_GRANDE, CERCA_CASA } from './supervivencia';

interface P { x: number; y: number }
const dist = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);
/** Casillas a cada lado del camino a una veta, y alrededor de ella. */
export const CAMINO = 25;
export const esGrande = (vida: number) => vida >= BESTIA_GRANDE;
/** De un punto al tramo a-b. */
export function alTramo(p: P, a: P, b: P): number {
  const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l)) : 0;
  return dist(p, { x: a.x + dx * t, y: a.y + dy * t });
}
export type Suave = 'casa' | 'camino' | null;
/** Un nido de bestia grande más cerca del castillo que esto tampoco saca guardianes: quedaba a 25 casillas de la puerta. */
export const JUNTO = 35;
/** ¿Está ese sitio a salvo de bestias grandes? 'camino': ni nidos ni zonas; 'casa': solo las zonas (los nidos de cerca ya van de uno en uno). El camino es de casa a cada
 *  veta y de una veta a otra, que es como se recogen. */
export const suave = (era: number, p: P, casa: P, vetas: readonly P[]): Suave => { if (era > 1) return null; const d = dist(p, casa); if (d < JUNTO || vetas.some((v, i) => alTramo(p, casa, v) < CAMINO || vetas.some((w, j) => j > i && alTramo(p, v, w) < CAMINO))) return 'camino'; return d < CERCA_CASA ? 'casa' : null; };
/** v0.99.538: en esos mismos sitios las bestias pequeñas pegan más flojo: una sola mataba a los 3 lanceros si el Rey seguía andando. En la segunda era, como siempre. */
export const GOLPE_CHICA = 0.6;
export const golpeChica = (vida: number, sitio: Suave) => (sitio && !esGrande(vida) ? GOLPE_CHICA : 1);
/** Los caminos de esta ciudad se recuerdan: al coger el último mineral dejaba de faltar y, con el Rey aún allí, volvían a salir. */
export function recuerda(m: { k: string; l: P[] }, casa: P, vetas: readonly P[]): P[] { const k = `${casa.x},${casa.y}`; if (m.k !== k) { m.k = k; m.l = []; } for (const v of vetas) if (!m.l.some((o) => o.x === v.x && o.y === v.y)) m.l = [...m.l, { x: v.x, y: v.y }].slice(-8); return m.l; }
/** Ya estaba en la partida: se va si nadie la ve (más lejos que esto del Rey); si no, se queda tranquila mientras no le peguen. */
export const SIN_VERLA = 22;
/** Hasta dónde se avisa de una bestia grande, y se marca en el borde. */
export const VE = 16, MARCA = 20;
/** En las eras siguientes, una veta con una bestia grande a esta distancia cuenta como si estuviera más lejos. */
export const PELIGRO = 18, RODEO = 60;
/** A partir de este nivel el Rey ya sabe cuidarse: solo se marca. */
export const NIVEL_AVISO = 8;
export interface Fiera extends P { id: number; vida: number; tras?: boolean }
/** Las que se marcan, de la más urgente a la menos: las que ya van a por el Rey, sean como sean, y las grandes que están cerca. */
export const marcar = <T extends Fiera>(l: readonly T[], rey: P, n = 3): T[] => l.filter((u) => dist(u, rey) < MARCA && (u.tras || esGrande(u.vida))).sort((a, b) => +!!b.tras - +!!a.tras || dist(a, rey) - dist(b, rey)).slice(0, n);
export const aviso = (nombre: string, hembra: boolean, sinFamilia: boolean) => `Cuidado: ${hembra ? 'una' : 'un'} ${nombre.toLowerCase()} muy cerca. Es demasiado fuerte: da un rodeo o vuelve a casa.${sinFamilia ? ' Si el Rey muere sin familia, se acaba la partida.' : ''}`;
