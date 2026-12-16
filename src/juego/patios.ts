/** v0.99.98: CASA CON PATIO (lógica pura): cualquier casa puede ganar un patio que CRECE SOLO con el tiempo:
 *  huerto → gallinero → taller → colmena. Cada etapa da algo pequeño a la ciudad. */
export interface ConPatio { patio?: number; patioT?: number; obra: number; nivel: number }
export const ETAPAS = ['Sin patio', 'Huerto', 'Gallinero', 'Taller', 'Colmena y flores'] as const;
export const COSTE_PATIO = { madera: 40, piedra: 20 };
/** Segundos que tarda en pasar a la etapa siguiente. */
export const TIEMPO_ETAPA = 150;
export const hacerPatio = (b: ConPatio) => { if (!b.patio) { b.patio = 1; b.patioT = 0; return true; } return false; };
/** Hace crecer el patio. Devuelve true si cambió de etapa. */
export function crecer(b: ConPatio, dt: number): boolean {
  if (!b.patio || b.obra > 0 || b.patio >= 4) return false;
  b.patioT = (b.patioT ?? 0) + dt;
  if (b.patioT >= TIEMPO_ETAPA * b.patio) { b.patioT = 0; b.patio++; return true; }
  return false;
}
/** Lo que dan todos los patios por minuto. */
export function produccion(cs: ConPatio[]): { comida: number; oro: number; animo: number; patios: number } {
  let comida = 0, oro = 0, animo = 0, patios = 0;
  for (const b of cs) { const p = b.patio ?? 0; if (!p || b.obra > 0) continue; patios++;
    comida += (p >= 1 ? 0.3 : 0) + (p >= 2 ? 0.3 : 0); oro += (p >= 3 ? 0.4 : 0) + (p >= 4 ? 0.3 : 0); animo += p >= 4 ? 0.5 : p >= 2 ? 0.2 : 0; }
  return { comida, oro, animo: Math.min(8, Math.round(animo)), patios };
}
