/** v0.99.252 (petición del usuario): el ESTRECHO DE LAS OLAS. Para pasar del continente a las Tierras Reinadas (Z3) hay que
 *  cruzar el Estrecho del Confín, un mar de olas enormes. Solo se cruza con capitanes formados en la Escuela de Capitanes
 *  de Navío y con la Carta de Mareas completa (sus fragmentos los guardan los capitanes piratas del Poniente).
 *  Sin eso, el oleaje echa atrás al Rey. Las partidas que ya habían pisado la Z3 no quedan bloqueadas. */
import { ANCHO_VIEJO } from '../mundo/mundo';

export const FRAGMENTOS = 3;
/** Franja de olas: desde aquí hacia el este empieza el oleaje del Estrecho. */
export const OLAS_X0 = ANCHO_VIEJO - 700;
export const TOPE_X = ANCHO_VIEJO - 340; // hasta donde llega el Rey sin poder cruzar
export interface EstadoPaso { mareas: number; cruzado: boolean }
export const nuevo = (): EstadoPaso => ({ mareas: 0, cruzado: false });
export const normalizar = (x?: Partial<EstadoPaso> | null): EstadoPaso => ({ mareas: Math.max(0, Math.min(FRAGMENTOS, x?.mareas ?? 0)), cruzado: !!x?.cruzado });
export const enOlas = (x: number) => x >= OLAS_X0 && x < ANCHO_VIEJO;
/** Qué falta para cruzar (null = se puede). */
export function motivoNo(e: EstadoPaso, escuela: boolean): string | null {
  if (e.cruzado) return null;
  const falta: string[] = [];
  if (!escuela) falta.push('una Escuela de Capitanes de Navío en tu ciudad');
  if (e.mareas < FRAGMENTOS) falta.push(`la Carta de Mareas completa (tienes ${e.mareas}/${FRAGMENTOS} fragmentos: sácaselos en el Calabozo a los capitanes piratas del Poniente)`);
  return falta.length ? `🌊 Las olas del Estrecho del Confín te echan atrás. Para cruzar a las Tierras Reinadas hace falta ${falta.join(' y ')}.` : null;
}
/** Empuje del oleaje: devuelve la x a la que vuelve el Rey (o null si no hay que tocarla). */
export const empuje = (e: EstadoPaso, escuela: boolean, x: number): number | null => (x > TOPE_X && x < ANCHO_VIEJO + 400 && motivoNo(e, escuela) ? TOPE_X : null);
/** Un capitán pirata vencido suelta un fragmento (devuelve true si era nuevo). */
export function darFragmento(e: EstadoPaso): boolean { if (e.mareas >= FRAGMENTOS) return false; e.mareas++; return true; }
