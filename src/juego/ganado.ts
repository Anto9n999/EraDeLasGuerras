// v0.99.64 — GRANJAS GANADERAS Y DOMESTICACIÓN.
// El ganado no aparece de la nada: el Rey tiene que DOMESTICAR antes a su antepasado salvaje (acercarse con comida y
// pulsar E junto a un uro, un muflón, un jabalí…). Cada especie domesticada se puede criar desde entonces en las granjas
// ganaderas, que tienen corrales propios: un cercado por especie, con sus animales a la vista.
// Funciones puras (sin DOM).
import { azar } from '../mundo/mundo';
import { FAUNA, PRODUCE_GRANJA, type IdFauna } from './fauna';

/** De qué animal salvaje viene cada especie de ganado. */
export const ANTEPASADO: Partial<Record<IdFauna, IdFauna>> = {
  vaca: 'uro', buey: 'uro', oveja: 'muflon', cabra: 'cabra_montes', cerdo: 'jabali',
  gallina: 'gallo_bankiva', gallo: 'gallo_bankiva', pato: 'anade', ganso: 'ansar',
  caballo: 'caballo_salvaje', burro: 'asno_salvaje', perro: 'lobo', gato: 'gato_montes',
  conejo_casero: 'conejo', pavo_casero: 'pavo', alpaca: 'llama',
};
export const GANADO_DOMESTICABLE = Object.keys(ANTEPASADO) as IdFauna[];
/** Animales salvajes que se pueden domesticar. */
export const DOMESTICABLES = [...new Set(Object.values(ANTEPASADO))] as IdFauna[];
export const esDomesticable = (id: IdFauna) => DOMESTICABLES.includes(id);
/** El ganado que sale de domesticar un animal salvaje. */
export const ganadoDe = (salvaje: IdFauna) => GANADO_DOMESTICABLE.filter((g) => ANTEPASADO[g] === salvaje);

/** Lo que cuesta cada intento (comida para ganárselo). */
export const COMIDA_DOMAR = 25;
/** Probabilidad de que un intento salga bien: los pequeños se dejan antes que los grandes; los ariscos, menos. */
export function probDomar(id: IdFauna, bonus = 0) {
  const tam = FAUNA[id].tam;
  const arisco = id === 'gato_montes' || id === 'lobo' || id === 'jabali' ? 0.12 : 0;
  return Math.max(0.1, Math.min(0.9, 0.55 - tam * 0.12 - arisco + bonus));
}
/** Devuelve el ganado que se gana al domesticar (vacío si ya lo tenías todo). */
export function domesticar(salvaje: IdFauna, ya: readonly string[]): IdFauna[] {
  return ganadoDe(salvaje).filter((g) => !ya.includes(g));
}

// ---------------- La granja ganadera ----------------
/** Corrales de una granja ganadera (v0.99.66: en su parcela, cercados de 2×2 casillas): 3 al principio y 5 desde el nivel 2. */
export const corrales = (nivel: number) => (nivel >= 2 ? 5 : 3);
/** Animales por corral: crece con el nivel y con la era (mejores establos). */
export const porCorral = (nivel: number, era: number) => Math.min(6, 2 + Math.floor(era / 2) + (nivel - 1));
/** Qué especie va en cada corral de una granja (de entre las domesticadas; siempre la misma para la misma granja). */
export function corralesDe(idEdificio: number, nivel: number, domesticados: readonly string[]): IdFauna[] {
  const lista = GANADO_DOMESTICABLE.filter((g) => domesticados.includes(g));
  if (!lista.length) return [];
  const orden = lista.map((id, i) => ({ id, k: azar(idEdificio, i, 9301) })).sort((a, b) => a.k - b.k).map((a) => a.id);
  const n = corrales(nivel);
  return Array.from({ length: Math.min(n, Math.max(orden.length, 1)) }, (_, i) => orden[i % orden.length]);
}
/** Producción por minuto de una granja ganadera (cada animal da el doble que suelto en una granja: está bien cuidado). */
export function produceGanaderia(idEdificio: number, nivel: number, era: number, domesticados: readonly string[], mult = 1) {
  const g = { comida: 0, oro: 0, defensa: 0, animales: 0 };
  const pc = porCorral(nivel, era);
  for (const id of corralesDe(idEdificio, nivel, domesticados)) {
    const p = PRODUCE_GRANJA[id];
    g.animales += pc;
    if (!p) continue;
    g.comida += (p.comida ?? 0) * pc * 2 * mult; g.oro += (p.oro ?? 0) * pc * 2 * mult; g.defensa += (p.defensa ?? 0) * pc;
  }
  return g;
}
