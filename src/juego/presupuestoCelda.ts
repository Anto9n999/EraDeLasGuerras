/** v0.99.371: PRESUPUESTO DE BÚSQUEDAS DEL MAPA. Los santuarios, tesoros, pasos y solares de maravilla se buscan por celdas
 *  (deterministas y recordadas); la primera vez que se mira una celda hay que generar el terreno de alrededor y eso daba
 *  tirones al avanzar rápido. Mientras se dibuja, el juego pone un límite de tiempo: las celdas nuevas que no caben se
 *  miran en los fotogramas siguientes (están fuera de la pantalla, no se nota). Sin límite (pruebas, lógica), todo a la vez. */
export const PC = { hasta: Infinity, incompleto: false, /** mirando una celda que se va a recordar */ enCelda: false, /** buscar también en la niebla */ niebla: false };
/** ¿Queda tiempo para mirar una celda nueva? Si no, lo apunta (para no dar por buena una lista a medias). */
export function quedaTiempo(): boolean {
  if (PC.hasta === Infinity || performance.now() < PC.hasta) return true;
  PC.incompleto = true;
  return false;
}
/** Ejecuta f con un límite de ms para las celdas nuevas; dice si el resultado está completo. */
export function conPresupuesto<T>(ms: number, f: () => T): { v: T; completo: boolean } {
  const antes = PC.hasta; PC.hasta = performance.now() + ms; PC.incompleto = false;
  try { const v = f(); return { v, completo: !PC.incompleto }; } finally { PC.hasta = antes; }
}

/** Lo lanza quien mira terreno que aún no está calculado (main.ts): la celda se deja para luego y otro hilo hace ese trozo.
 *  oscuro: es que cae en la niebla; no hace falta volver a por ella hasta que se descubra. */
export const FALTA = { oscuro: false };
/** la comprobación de main.ts (lanza FALTA), para los módulos que leen el terreno por su cuenta */
export const TERRENO: { mira: ((x: number, y: number) => unknown) | null } = { mira: null };
/** Mira una celda nueva y la guarda. Devuelve false si no quedaba tiempo o si su terreno no ha llegado todavía. */
export function mirarCelda<T>(cache: Map<string, T>, k: string, f: () => T): boolean {
  if (!quedaTiempo()) return false;
  PC.enCelda = true;
  try { cache.set(k, f()); return true; } catch (e) { if (e !== FALTA) throw e; if (!FALTA.oscuro) PC.incompleto = true; return false; } finally { PC.enCelda = false; }
}

// ---- Dónde mira cada búsqueda (para que los otros hilos adelanten ese terreno; ver render/cargaTrozos.ts) ----
import { azar } from '../mundo/mundo';
/** Una búsqueda por celdas: tamaño de celda, borde, semilla (s: si hay algo; s+1 y s+2: el centro), probabilidad,
 *  hasta dónde mira alrededor del centro (radio) y cuánto puede salirse de su celda (margen). */
export interface Busqueda { id: string; celda: number; borde: number; s: number; prob: number; radio: number; margen: number; yMax?: number }
export const BUSQUEDAS: Busqueda[] = [];
export function registrar(b: Busqueda): Busqueda { if (!BUSQUEDAS.some((x) => x.id === b.id)) BUSQUEDAS.push(b); return b; }
/** Centro desde el que busca una celda (null si en esa celda no hay nada). La usan las búsquedas mismas: una sola fórmula. */
export function centroCelda(b: Busqueda, i: number, j: number): [number, number] | null {
  if (azar(i, j, b.s) > b.prob) return null;
  return [i * b.celda + b.borde + Math.floor(azar(i, j, b.s + 1) * (b.celda - 2 * b.borde)), j * b.celda + b.borde + Math.floor(azar(i, j, b.s + 2) * (b.celda - 2 * b.borde))];
}
