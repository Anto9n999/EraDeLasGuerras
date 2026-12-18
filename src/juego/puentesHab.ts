/** v0.99.189: PUENTES HABITADOS (mapa mental): sobre las casillas de puente se pueden levantar casas y tiendas, como en las
 *  ciudades partidas por un río. El camino sigue pasando por el medio. Casa: +4 de vivienda; tienda: +2 % de oro.
 *  Necesita un puente de al menos 2 casillas. Módulo puro. */
export type Hab = 'casa' | 'tienda';
export interface PuenteHab { k: number; t: Hab }
export const COSTE: Record<Hab, { madera: number; piedra: number; oro: number }> = { casa: { madera: 60, piedra: 40, oro: 20 }, tienda: { madera: 40, piedra: 30, oro: 60 } };
export const VIVIENDA = 4, ORO = 0.02, MAX = 24;
/** Qué se construiría al pulsar E en esa casilla: nada → casa → tienda (o null si ya es tienda). */
export const siguiente = (l: PuenteHab[], k: number): Hab | null => { const h = l.find((q) => q.k === k); return !h ? 'casa' : h.t === 'casa' ? 'tienda' : null; };
/** Por qué no se puede (o null). `vecinos` = cuántas casillas de puente tocan a esta. */
export function motivo(l: PuenteHab[], k: number, esPuente: boolean, vecinos: number): string | null {
  if (!esPuente) return 'Solo sobre un puente.';
  if (vecinos < 1) return 'El puente es demasiado corto: hacen falta al menos 2 casillas.';
  if (!siguiente(l, k)) return 'Ya hay una tienda aquí.';
  if (!l.some((q) => q.k === k) && l.length >= MAX) return `Como mucho ${MAX} casas y tiendas sobre puentes.`;
  return null;
}
export function construir(l: PuenteHab[], k: number): Hab | null {
  const s = siguiente(l, k); if (!s) return null;
  const h = l.find((q) => q.k === k); if (h) h.t = s; else l.push({ k, t: s });
  return s;
}
export const vivienda = (l: PuenteHab[] = []) => l.filter((q) => q.t === 'casa').length * VIVIENDA;
export const bonoOro = (l: PuenteHab[] = []) => l.filter((q) => q.t === 'tienda').length * ORO;
