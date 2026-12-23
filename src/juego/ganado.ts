// v0.99.64 — GRANJAS GANADERAS Y DOMESTICACIÓN.
// El ganado no aparece de la nada (pedido del usuario): se COMPRA por parejas en la granja ganadera o el Rey lo CAPTURA
// (acercarse con comida y pulsar E junto a un uro, un muflón, un jabalí…) y lo lleva andando hasta los corrales. Allí, con
// comida, sitio y ganaderos, se reproduce. El jugador decide en cada corral cuántos se guardan: los que sobran se sacrifican.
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
/** un corral con su rebaño. `n` animales, `guarda` cuántos se quedan para criar, `cria` y `mata` segundos acumulados */
export interface Corral { id: IdFauna; n: number; guarda: number; cria?: number; mata?: number }
export interface Ganadera { tipo: string; id: number; nivel: number; obra: number; corral?: Corral[] }
/** animales que caben en un corral */
export const aforo = (nivel: number) => 4 + 2 * Math.min(5, nivel);
/** segundos por cría de cada pareja, segundos entre sacrificios y comida que gasta cada animal por minuto */
export const CRIA_S = 420, MATA_S = 40, PIENSO = 0.2;
/** cuántos animales puede llevar el Rey detrás a la vez, y a qué distancia de los corrales entran */
export const MAX_ARREO = 4, DIST_CORRAL = 5;
/** precio en oro de una pareja */
export const precioPareja = (id: IdFauna) => 20 + Math.round(FAUNA[id].tam * 6) * 10;
/** comida que da cada animal sacrificado */
export const carneDe = (id: IdFauna) => Math.round(6 + FAUNA[id].tam * 10);
/** los que se venden y los que salen de capturar */
export const enVenta = GANADO_DOMESTICABLE;
export const criaDe = (salvaje: IdFauna): IdFauna => ganadoDe(salvaje)[0];
export const cabeEn = (b: Ganadera, id: IdFauna): number => { const c = b.corral?.find((q) => q.id === id); return c ? aforo(b.nivel) - c.n : (b.corral?.length ?? 0) < corrales(b.nivel) ? aforo(b.nivel) : 0; };
/** mete animales; devuelve cuántos han entrado */
export function meter(b: Ganadera, id: IdFauna, n: number): number {
  const q = Math.min(n, cabeEn(b, id)); if (q <= 0) return 0;
  const c = (b.corral ??= []).find((x) => x.id === id); if (c) c.n += q; else b.corral.push({ id, n: q, guarda: 4 });
  return q;
}
export function ponerGuarda(b: Ganadera, i: number, v: number) { const c = b.corral?.[i]; if (c) c.guarda = Math.max(0, Math.min(aforo(b.nivel), v)); }
/** Pasa el tiempo en los corrales: crían si hay pareja, sitio, comida y ganaderos; los que pasan de `guarda` se sacrifican. Devuelve la carne. */
export function pasar(b: Ganadera, dt: number, hayComida: boolean, atendidos: boolean): { carne: number; nacen: IdFauna[] } {
  const r = { carne: 0, nacen: [] as IdFauna[] }; if (!b.corral || !atendidos) return r;
  const max = aforo(b.nivel);
  for (const c of b.corral) {
    if (hayComida && c.n >= 2 && c.n < max) { c.cria = (c.cria ?? 0) + dt * Math.floor(c.n / 2); while (c.cria >= CRIA_S && c.n < max) { c.cria -= CRIA_S; c.n++; r.nacen.push(c.id); } if (c.n >= max) c.cria = 0; }
    if (c.n > c.guarda) { c.mata = (c.mata ?? 0) + dt; while (c.mata >= MATA_S && c.n > c.guarda) { c.mata -= MATA_S; c.n--; r.carne += carneDe(c.id); } } else c.mata = 0;
  }
  if (b.corral.some((c) => c.n <= 0)) b.corral = b.corral.filter((c) => c.n > 0);
  return r;
}
/** Leche, huevos y lana por minuto de una granja ganadera, y la comida que gasta. Vacía no da nada. */
export function produceGanaderia(b: Ganadera, mult = 1) {
  const g = { comida: 0, oro: 0, defensa: 0, animales: 0, pienso: 0 };
  for (const c of b.corral ?? []) {
    const p = PRODUCE_GRANJA[c.id]; g.animales += c.n; g.pienso += c.n * PIENSO; if (!p) continue;
    g.comida += (p.comida ?? 0) * c.n * mult; g.oro += (p.oro ?? 0) * c.n * mult; g.defensa += (p.defensa ?? 0) * c.n;
  }
  return g;
}
/** carne por minuto que saldrá de un corral mientras críe y se sacrifique lo que sobra */
export const carneMin = (c: Corral, nivel: number) => (c.n >= 2 && c.guarda < aforo(nivel) ? (Math.floor(Math.min(c.n, c.guarda + 1) / 2) * 60 / CRIA_S) * carneDe(c.id) : 0);
/** Partidas de antes: cada granja ganadera se queda con los animales que ya tenía a la vista (al menos una pareja por corral). */
export function adoptar(b: Ganadera, era: number, domesticados: readonly string[]): boolean {
  if (b.tipo !== 'ganaderia' || b.corral) return false;
  b.corral = []; for (const id of new Set(corralesDe(b.id, b.nivel, domesticados))) meter(b, id, Math.max(4, porCorral(b.nivel, era)));
  return b.corral.length > 0;
}
