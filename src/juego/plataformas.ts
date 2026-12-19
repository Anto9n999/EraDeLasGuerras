// v0.99.298 — PLATAFORMAS EN SECUOYAS (lógica pura).
// En el bosque de secuoyas (Z1, lejos del inicio) se puede levantar una plataforma de tablones sobre las ramas bajas de un
// árbol gigante. Cuando está terminada, ENCIMA se construyen casas, almacenes, torres de vigía y tabernas (los edificios de
// la lista EN_PLATAFORMA): tienen que caber enteros dentro de la plataforma. Se dibujan elevados (ALTURA casillas).
import { T } from '../mundo/mundo';

export const TIPO_PLATAFORMA = 'plataforma_secuoya';
export const LADO_PLATAFORMA = 4; // 4×4 casillas
/** Cuánto se levanta lo que va encima, en casillas. */
export const ALTURA = 2;
/** Edificios que se pueden construir encima de una plataforma. */
export const EN_PLATAFORMA: ReadonlySet<string> = new Set(['casa', 'almacen', 'torre', 'taberna']);
export interface Rect { x: number; y: number; w: number; h: number }
export interface EdP { id: number; tipo: string; x: number; y: number; obra: number; rot?: number }

const dentro = (a: Rect, p: Rect) => a.x >= p.x && a.y >= p.y && a.x + a.w <= p.x + p.w && a.y + a.h <= p.y + p.h;
const solapa = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
export const rectPlataforma = (b: { x: number; y: number }): Rect => ({ x: b.x, y: b.y, w: LADO_PLATAFORMA, h: LADO_PLATAFORMA });

/** ¿Se puede levantar una plataforma aquí? Las 16 casillas tienen que ser de secuoyas (o ya despejadas bajo otra obra) y al menos una con árbol. */
export function motivoSitioPlataforma(x: number, y: number, tipoEn: (x: number, y: number) => number, hayArbol: (t: number, x: number, y: number) => boolean, estaDespejado: (x: number, y: number) => boolean): string | null {
  let arboles = 0;
  for (let j = 0; j < LADO_PLATAFORMA; j++) for (let i = 0; i < LADO_PLATAFORMA; i++) {
    const t = tipoEn(x + i, y + j);
    if (t !== T.SECUOYAS && !estaDespejado(x + i, y + j)) return 'La plataforma solo se levanta en el bosque de secuoyas, sobre las ramas de un árbol gigante.';
    if ((t === T.SECUOYAS && hayArbol(t, x + i, y + j)) || (t !== T.SECUOYAS && estaDespejado(x + i, y + j))) arboles++; // un claro hecho por una obra cuenta
  }
  return arboles >= 1 ? null : 'Busca una secuoya: la plataforma se apoya en el tronco de un árbol gigante (en la zona hay claros sin árbol).';
}
/** La plataforma TERMINADA que contiene por completo este rectángulo (o null). */
export function plataformaQueContiene(edificios: readonly EdP[], r: Rect, ignorar = -999): EdP | null {
  return edificios.find((b) => b.tipo === TIPO_PLATAFORMA && b.obra <= 0 && b.id !== ignorar && dentro(r, rectPlataforma(b))) ?? null;
}
/** ¿Toca el rectángulo una plataforma sin caber entera en ella? (se avisa al jugador) */
export function tocaPlataformaSinCaber(edificios: readonly EdP[], r: Rect): EdP | null {
  return edificios.find((b) => b.tipo === TIPO_PLATAFORMA && solapa(r, rectPlataforma(b)) && !dentro(r, rectPlataforma(b))) ?? null;
}
/** La plataforma sobre la que está un edificio ya construido (o null). */
export function plataformaDe(edificios: readonly EdP[], b: { id: number; tipo: string; x: number; y: number }, tam: [number, number]): EdP | null {
  if (!EN_PLATAFORMA.has(b.tipo)) return null;
  return plataformaQueContiene(edificios, { x: b.x, y: b.y, w: tam[0], h: tam[1] });
}
/** Edificios (que no son la plataforma) construidos encima de ella. */
export function encimaDe(edificios: readonly EdP[], plat: { x: number; y: number }, tam: (b: EdP) => [number, number]): EdP[] {
  const p = rectPlataforma(plat);
  return edificios.filter((b) => b.tipo !== TIPO_PLATAFORMA && EN_PLATAFORMA.has(b.tipo) && dentro({ x: b.x, y: b.y, w: tam(b)[0], h: tam(b)[1] }, p));
}
/** Orden de dibujo: lo que va encima de una plataforma se pinta después que ella (su base queda por delante del suelo de la plataforma). */
export const claveY = (b: { y: number; tipo: string }, alto: number, plat: { y: number } | null) => plat ? plat.y + LADO_PLATAFORMA + 0.2 + (b.y - plat.y) * 0.01 : b.y + alto;
