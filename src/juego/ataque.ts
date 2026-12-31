// v0.99.457: lo que se recuerda de un ataque a la ciudad (horda, Rey Rival, asalto de una historia, fase del asedio final).
// Antes cada tipo de ataque reiniciaba solo parte y se guardaba nada: recargar borraba la horda (C003) y el Rival solo robaba la primera vez (C005).
import type { Suceso, Unidad } from './combate';

export interface Ataque { activo: boolean; imperio: string | null; saqueado: boolean; avisado: boolean; /** fracción de los almacenes que queda por llevarse (fuerzaHorda.ts) */ queda: number; muertos: number; /** v0.99.530 (H104): los que han caído en la calle (refugio.ts) */ calle?: import('./refugio').Calle; rival: number | null; historia: boolean; /** v0.99.501 (H075): soldados caídos defendiendo la ciudad */ caidos?: number; /** H074: atacantes que han llegado a los almacenes y cuántos vinieron (asaltos de historia) */ entran?: number; total?: number; /** v0.99.502 (H078): el Rey ya ha caído defendiendo la ciudad en este ataque */ rey?: boolean }
export const nuevo = (): Ataque => ({ activo: false, imperio: null, saqueado: false, avisado: false, queda: 1, muertos: 0, rival: null, historia: false });
/** Empieza un ataque: nada de lo que robó o hizo el anterior cuenta para este. */
export const empezar = (imperio: string | null = null): Ataque => ({ ...nuevo(), activo: true, imperio });

/** Enemigos que se guardan con la partida: los que atacan la ciudad. Los del asedio final no (su fase vuelve a empezar) ni los rebeldes. */
export const seGuarda = (u: Pick<Unidad, 'horda' | 'asedioFinal' | 'rebelde' | 'vida'>) => !!u.horda && !u.asedioFinal && !u.rebelde && u.vida > 0;
/** Lo guardado, solo si de verdad queda alguien atacando (sin contar a los monstruos de la noche, que se van solos al amanecer). */
export function normalizar(d: Partial<Ataque> | undefined, unidades: readonly Unidad[]): Ataque {
  const queda = unidades.some(esAtacante);
  if (!d?.activo || !queda) return queda ? empezar(unidades.find(esAtacante)?.imperio ?? null) : nuevo();
  const r = { ...nuevo(), ...d, activo: true };
  if (!(r.queda > 0 && r.queda <= 1)) r.queda = 1;
  if (r.rival !== null && !unidades.some((u) => u.id === r.rival)) r.rival = null;
  return r;
}
/** Lo que se cargó y main.ts todavía no ha recogido. */
export const cargado: { v: Ataque | null } = { v: null };

/** Los que cuentan para que la horda siga en pie: un monstruo nocturno suelto no es una horda (C014). */
export const esAtacante = (u: Pick<Unidad, 'horda' | 'nocturno'>) => !!u.horda && !u.nocturno;
/** ¿Han saqueado en este fotograma? Se mira ANTES de cerrar la horda: el último en llegar también cuenta (C008). */
/** v0.99.501 (H074): un asalto de historia se pierde si se llevan una parte de verdad (un cuarto, o casi todo lo que podían llevarse si es menos)
 *  o si llega a los almacenes un cuarto de los que vinieron; no por un solo ladrón.
 *  `nuevos`: fracción de cada saqueo de este mismo fotograma, que aún no está descontada de `queda`. */
export const PARTE_PERDIDA = 0.25;
/** cuántos tienen que llegar a los almacenes para perder el asalto: se le dice al jugador en cuanto entra el primero */
export const limiteEntran = (total: number) => Math.max(total <= 3 ? 1 : 2, Math.ceil(total * PARTE_PERDIDA));
export function asaltoPerdido(queda: number, nuevos: readonly number[], suelo: number, entran: number, total: number): boolean {
  if (entran > 0 && entran >= limiteEntran(total)) return true;
  const q = Math.max(suelo, nuevos.reduce((a, f) => a * (1 - f), queda)); return q < 1 && 1 - q >= Math.min(PARTE_PERDIDA, (1 - suelo) * 0.9) - 1e-9;
}
/** v0.99.501 (H075): cómo acaba una horda rechazada: «perfecta», solo si no ha muerto nadie */
export function textoRechazo(vecinos: number, soldados: number, /** v0.99.502: también ha caído el Rey */ rey = false): string {
  const s = !soldados ? 'ha caído tu Rey' : `${soldados === 1 ? 'ha caído un soldado' : `han caído ${soldados} soldados`}${rey ? ' y tu Rey' : ''}`;
  if (!vecinos && !soldados && !rey) return '¡Horda rechazada, defensa perfecta!';
  if (!vecinos) return `¡Horda rechazada! Ningún vecino ha muerto; ${s}.`;
  return `¡Horda rechazada! Pero ${vecinos === 1 ? 'ha muerto un vecino' : `han muerto ${vecinos} vecinos`}${soldados || rey ? ` y ${s}` : ''}: con más torres y tropa habrían sido menos.`;
}
export const huboSaqueo = (s: readonly Pick<Suceso, 'tipo'>[]) => s.some((x) => x.tipo === 'saqueo');
/** v0.99.537: si se marchan sin encontrar camino más de los que han caído, no es una defensa: ni premio ni racha (se podía cobrar escondiéndose). */
export const seFueSola = (matados: number, cansados: number) => cansados > matados;
export const TEXTO_SOLA = 'La horda no ha encontrado por dónde llegar y se ha marchado. Sin combate no hay premio.';
