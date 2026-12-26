// Lo que el juego PIDE se tiene que poder hacer: si el tutorial o el objetivo mandan levantar un edificio que aún no tocaba
// por habitantes, se abre en ese momento; y el primer cuartel terminado enseña a sus lanceros. Sin DOM.
import * as SAB from './arbolSaber';
import type { Saber } from './economia';

/** Edificio que nombra cada objetivo de la guía (guia.ts) o paso del tutorial (tutorial.ts). */
export const EDIFICIO_DE: Record<string, string> = { casa: 'casa', granja: 'granja', aserradero: 'aserradero', cuartel: 'cuartel', era2: 'plaza', investigar: 'biblioteca', cria: 'incubadora', navegar: 'puerto', era3: 'biblioteca', era4: 'biblioteca', era5: 'biblioteca', maravilla: 'fosil' };
/** Los primeros pasos no esperan a tener más vecinos; los demás dicen cuántos faltan. */
const SE_ABREN = new Set(['aserradero', 'cuartel']);

/** Puntos del árbol que hay que abrir ya para poder cumplir lo que se pide. */
export function hayQueAbrir(paso: string | undefined, tutorial: string | undefined, hayCuartel: boolean): string[] {
  const l: string[] = [];
  for (const p of [paso, tutorial]) if (p && SE_ABREN.has(p)) l.push('ed:' + EDIFICIO_DE[p]);
  if (hayCuartel) l.push('tr:lancero');
  return l;
}
/** Los abre (con lo que piden antes). Devuelve los que no se sabían. */
export function abrir(s: Saber, ids: string[]): string[] {
  const nuevos = ids.filter((id) => SAB.NODO_S[id] && !s.ap.includes(id));
  if (nuevos.length) s.ap = [...new Set([...s.ap, ...nuevos.flatMap((id) => SAB.antepasados(id))])];
  return nuevos;
}
/** Vecinos que faltan para el edificio que pide el objetivo (0 si ya se puede). */
export function vecinosQueFaltan(s: Saber | undefined, paso: string, pob: number): number {
  const id = 'ed:' + EDIFICIO_DE[paso], h = SAB.HITOS[SAB.HITO_DE[id]];
  return !s || !h || s.ap.includes(id) ? 0 : Math.max(0, h.pob - Math.floor(pob));
}
/** v0.99.501 (H070): vecinos que faltan para que se abra un edificio (Infinity: es de una era que aún no ha llegado). */
export function vecinosPara(s: Saber | undefined, t: string, pob: number, era: number): number {
  const id = 'ed:' + t, h = SAB.HITOS[SAB.HITO_DE[id]];
  return !s || !h || s.ap.includes(id) ? 0 : h.era > era ? Infinity : Math.max(1, h.pob - Math.floor(pob));
}
/** v0.99.496 (H009e): lo que pide el objetivo ya se está levantando (y no hay otro terminado): no se pide «Levanta un…» otra vez. */
export const enObras = (t: string, eds: { tipo: string; obra: number; nivel: number }[]) => { const l = eds.filter((b) => b.tipo === t); return l.length > 0 && l.every((b) => b.obra > 0 && b.nivel <= 1); };
