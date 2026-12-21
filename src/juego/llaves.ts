/** v0.99.357 (idea 19 de PROPUESTA_EXPLORAR): MAZMORRAS SELLADAS. No todas: una de cada cuatro mazmorras fijas está
 *  sellada con un emblema. Para abrirla hace falta la llave de su zona, y esa llave NUNCA está en la misma zona:
 *  sale de los jefes de las mazmorras (y de los cofres enterrados) de OTRA zona. Así cada zona te manda a otra.
 *  Al abrirla se gasta la llave y la mazmorra queda abierta para siempre; su primer jefe da un premio grande.
 *  Lógica pura. */
export type ZonaLl = 1 | 2 | 3 | 4;
export const LLAVES: Record<ZonaLl, { nombre: string; donde: ZonaLl; color: string }> = {
  1: { nombre: 'Llave de coral', donde: 2, color: '#f07a8a' },
  2: { nombre: 'Llave de ámbar', donde: 3, color: '#e8a040' },
  3: { nombre: 'Llave de escarcha', donde: 4, color: '#9ad8ff' },
  4: { nombre: 'Llave de raíz', donde: 1, color: '#8ac04a' },
};
export const NOMBRE_ZONA: Record<ZonaLl, string> = { 1: 'el Continente', 2: 'el Mar del Poniente', 3: 'las Tierras Reinadas', 4: 'el Norte helado' };
export interface Llaves { tengo: Partial<Record<ZonaLl, number>>; abiertas: Record<string, 1> }
export const nuevo = (): Llaves => ({ tengo: {}, abiertas: {} });
export const normalizar = (l?: Partial<Llaves>): Llaves => ({ tengo: { ...(l?.tengo ?? {}) }, abiertas: { ...(l?.abiertas ?? {}) } });
export const esZona = (z: number): z is ZonaLl => z >= 1 && z <= 4;
/** ¿Está sellada? Una de cada cuatro mazmorras fijas (nunca las errantes), según su semilla. */
export function sellada(m: { semilla: number; errante?: unknown }): boolean {
  if (m.errante) return false;
  const h = Math.imul((m.semilla | 0) ^ 0x5bd1e995, 0x27d4eb2d) >>> 0;
  return (h >>> 7) % 4 === 0;
}
/** ¿Se puede entrar? (abierta antes, o no sellada) */
export const abierta = (l: Llaves, clave: string, m: { semilla: number; errante?: unknown }) => !sellada(m) || l.abiertas[clave] === 1;
export const cuantas = (l: Llaves, z: ZonaLl) => l.tengo[z] ?? 0;
/** Intenta abrir con la llave de su zona: la gasta y la deja abierta. Devuelve true si se ha abierto. */
export function abrir(l: Llaves, clave: string, zona: ZonaLl): boolean {
  if (l.abiertas[clave]) return true;
  if (cuantas(l, zona) <= 0) return false;
  l.tengo[zona] = cuantas(l, zona) - 1; l.abiertas[clave] = 1; return true;
}
/** Qué llave puede salir en una zona (la de la zona que la tiene escondida aquí). */
export const llaveQueSaleEn = (zonaAqui: ZonaLl): ZonaLl => (Object.keys(LLAVES).map(Number) as ZonaLl[]).find((z) => LLAVES[z].donde === zonaAqui)!;
export const PROB_JEFE = 0.35, PROB_COFRE = 0.25;
/** Tira por una llave al vencer un jefe (o abrir un cofre enterrado) en `zonaAqui`. Devuelve la zona de la llave o null. */
export function tirar(l: Llaves, zonaAqui: number, prob: number, r: number): ZonaLl | null {
  if (!esZona(zonaAqui) || r >= prob) return null;
  const z = llaveQueSaleEn(zonaAqui); l.tengo[z] = cuantas(l, z) + 1; return z;
}
/** Premio extra del primer jefe de una mazmorra sellada. */
export const premioSellada = (nivel: number) => ({ oro: 600 + nivel * 300, fama: 8 });
