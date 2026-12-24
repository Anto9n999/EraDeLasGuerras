// v0.99.457: lo que se recuerda de un ataque a la ciudad (horda, Rey Rival, asalto de una historia, fase del asedio final).
// Antes cada tipo de ataque reiniciaba solo parte y se guardaba nada: recargar borraba la horda (C003) y el Rival solo robaba la primera vez (C005).
import type { Suceso, Unidad } from './combate';

export interface Ataque { activo: boolean; imperio: string | null; saqueado: boolean; avisado: boolean; /** fracción de los almacenes que queda por llevarse (fuerzaHorda.ts) */ queda: number; muertos: number; rival: number | null; historia: boolean }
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
export const huboSaqueo = (s: readonly Pick<Suceso, 'tipo'>[]) => s.some((x) => x.tipo === 'saqueo');
