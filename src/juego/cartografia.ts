// v0.99.359 — CASA DEL CARTÓGRAFO (idea 12): compra los mapas que el Rey dibuja al explorar y vende pistas. Funciones puras.

/** Oro por cada zona nueva del mapa (32×32 casillas) desde la última venta. */
export const ORO_ZONA = 0.8;
export const precioMapas = (zonasNuevas: number, era: number, valor: number) =>
  Math.max(0, Math.round(zonasNuevas * ORO_ZONA * (1 + 0.25 * (Math.max(1, era) - 1)) * valor));

export type Pista = 'mazmorra' | 'sellada' | 'tesoro';
export const PISTAS: Record<Pista, { nombre: string; desc: string; base: number }> = {
  mazmorra: { nombre: 'Mapa de mazmorra', desc: 'Marca en tu mapa la mazmorra sin descubrir más cercana.', base: 80 },
  sellada: { nombre: 'Mapa de mazmorra sellada', desc: 'Marca una mazmorra sellada y dice qué llave la abre y dónde se encuentra.', base: 150 },
  tesoro: { nombre: 'Rumor de tesoro', desc: 'Marca un cofre enterrado cerca del Rey (dura 20 minutos).', base: 120 },
};
export const PISTA_IDS = Object.keys(PISTAS) as Pista[];
export const precioPista = (p: Pista, era: number) => PISTAS[p].base * Math.max(1, era);
/** Hasta dónde busca el cartógrafo (casillas desde el Rey). */
export const alcance = (valor: number) => Math.round(400 * valor);

/** La más cercana de la lista que cumple `vale`, o null. */
export function masCercana<T extends { x: number; y: number }>(l: T[], x: number, y: number, vale: (t: T) => boolean): T | null {
  let mejor: T | null = null, dm = Infinity;
  for (const t of l) { if (!vale(t)) continue; const d = Math.hypot(t.x - x, t.y - y); if (d < dm) { dm = d; mejor = t; } }
  return mejor;
}
