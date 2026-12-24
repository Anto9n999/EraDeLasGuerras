/** v0.99.460 (D016): FUERZA RECOMENDADA. Cuántas tropas de tu era hacen falta para tomar una ciudad enemiga. Cuenta gruesa: cada tropa vale
 *  la raíz de su vida por el daño que hace por segundo (más si dispara de lejos) y se deja un margen por murallas y torres. Lógica pura. */
import { DEFU, type TipoU } from './combate';
export const valor = (t: TipoU) => { const d = DEFU[t]; return d ? Math.sqrt(d.vida * (d.ataque / d.cd)) * (d.alcance > 3 ? 1.35 : 1) : 0; };
/** un ejército normal de cada era */
export const MEZCLA: Record<number, TipoU[]> = { 1: ['lancero', 'arquero'], 2: ['espadachin', 'ballestero'], 3: ['mosquetero', 'mosquetero', 'espadachin'], 4: ['fusilero', 'fusilero', 'fusilero', 'fusilero', 'tanque'], 5: ['fusilero', 'fusilero', 'fusilero', 'tanque', 'mecha'] };
/** calibrado con los duelos medidos de D016: con esta cuenta, los que se perdían siempre salen por debajo y los que se ganaban, por encima */
export const MARGEN = 2.4;
export function recomendada(guardia: TipoU[], mult: number, era: number): number {
  const m = MEZCLA[Math.max(1, Math.min(5, era))], media = m.reduce((a, t) => a + valor(t), 0) / m.length, suya = guardia.reduce((a, t) => a + valor(t), 0) * mult;
  return Math.max(5, Math.ceil((suya * MARGEN) / media / 5) * 5);
}
