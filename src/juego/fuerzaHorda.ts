// Fuerza de las hordas según lo que ha crecido la ciudad (y no solo según el tiempo). Lógica pura.
import { segundosHasta } from './economia';
import { ENTRE_HORDAS, PRIMERA_HORDA } from './combate';

/** Hasta qué oleada cuenta la fuerza de la horda: la que le tocaría a una ciudad con esos vecinos que hubiera crecido sin parar, y un poco menos.
 *  Así quien va al ritmo previsto no lo nota, y si la ciudad se queda atrás o mengua, la horda también. */
export const topeOleada = (vecinos: number) => 2 + Math.round(0.9 * Math.max(0, 1 + (segundosHasta(vecinos) - PRIMERA_HORDA) / ENTRE_HORDAS));
/** v0.99.500: desde la TERCERA horda, si el ejército dobla o más a los que vienen, vienen algunos más (hasta un 35 %). Nunca en las dos primeras ni con un Rey sin heredero. */
export const REFUERZO_MAX = 0.35;
export const refuerzo = (oleada: number, enemigos: number, soldados: number, conHeredero: boolean) =>
  oleada < 3 || !conHeredero || enemigos <= 0 ? 1 : 1 + Math.min(REFUERZO_MAX, Math.max(0, (soldados / enemigos - 1) * REFUERZO_MAX));
/** Lo menos que deja una horda en los almacenes, por muchos que lleguen al castillo (antes cada uno se llevaba un 6 % y una horda grande lo vaciaba todo). */
export const DEJA = 0.65;
/** v0.99.458 (D014): las primeras hordas roban menos: hay que dar tiempo a aprender a defenderse */
export const dejaDe = (oleada: number) => (oleada <= 2 ? 0.85 : oleada <= 5 ? 0.75 : DEJA);
/** `queda`: fracción que quedaba tras los saqueos anteriores de esta horda. Devuelve por cuánto se multiplica ahora lo guardado y lo que queda. */
export function saquear(queda: number, frac: number, deja = DEJA) { const q = Math.max(deja, queda * (1 - frac)); return { mult: q / queda, queda: q }; }
/** v0.99.500: las invasiones de temporada (+2, en minuto y medio) no caen sobre quien solo ha visto una horda: la segunda llegaba 4 min después de la primera y arrasaba 8 lanceros. */
export const hayInvasion = (oleadas: number) => oleadas >= 2;
