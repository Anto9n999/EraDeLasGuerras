// v0.99.535 (H114): LAS TROPAS DE ÉTER. Se entrenan en otro edificio (el Colegio del Éter) y hay que aprenderlas antes; nada lo decía, y se jugaba la última era
// entera con mosqueteros. Aquí se decide qué paso toca decir, sin repetir el que se ha dejado con «Ahora no». Lógica pura.
import * as C from './combate';
import { esEter } from './tropasEter';

export type Paso = 'construir' | 'aprender' | 'entrenar';
/** Con estos soldados de éter ya se sabe de qué va: no se dice más. */
export const BASTAN = 12;
/** La que se aconseja: de lejos, barata y sin módulos. */
export const PRIMERA: C.TipoU = 'fusilero_eter';
export interface Entrada { era: number; /** se puede levantar el Colegio ahora mismo */ sePuede: boolean; /** en pie */ hay: boolean; enObras: boolean; /** ya sabe entrenar alguna */ sabe: boolean; /** soldados del Rey, y los que se están entrenando */ tropas: readonly C.TipoU[]; cola: readonly C.TipoU[] }
export function paso(e: Entrada): Paso | null {
  if (e.era < 5 || (e.enObras && !e.hay) || [...e.tropas, ...e.cola].filter(esEter).length >= BASTAN) return null;
  if (!e.hay) return e.sePuede ? 'construir' : null;
  return e.sabe ? 'entrenar' : 'aprender';
}
/** La tropa de una era anterior que se está entrenando en el cuartel (a esa se la compara). */
export const vieja = (cola: readonly C.TipoU[]): C.TipoU | null => cola.find((t) => (C.DEFU[t].en ?? 'cuartel') === 'cuartel' && !C.MAQUINAS.has(t) && (C.DEFU[t].era ?? 1) < 5) ?? null;
/** Cuántas veces más daño por segundo hace la de éter. */
export const veces = (t: C.TipoU, nueva: C.TipoU = PRIMERA) => (C.DEFU[nueva].ataque / C.DEFU[nueva].cd) / (C.DEFU[t].ataque / C.DEFU[t].cd);
export const TITULO: Record<Paso, string> = { construir: 'Ya puedes tener soldados de éter', aprender: 'Aprende a entrenar soldados de éter', entrenar: 'Entrena soldados de éter' };
export function texto(p: Paso, v: C.TipoU | null, saber = ''): string {
  const t = v ?? 'mosquetero', k = veces(t), mas = k >= 2 ? `hace más del ${k >= 3 ? 'triple' : 'doble'} de daño que un ${C.DEFU[t].nombre.toLowerCase()}` : 'aguanta y pega más que tu tropa de siempre';
  return `${v ? `Sigues entrenando ${C.DEFU[v].nombre.toLowerCase()}s. ` : ''}Un fusilero de éter ${mas}. ${p === 'construir' ? 'Se entrenan en el Colegio del Éter, no en el cuartel.' : p === 'aprender' ? saber : 'Están en el Colegio del Éter, no en el cuartel.'}`.trim();
}
