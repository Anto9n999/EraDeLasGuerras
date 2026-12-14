// v0.72 — ZONAS (idea del usuario: Cities Skylines). Pintas casillas como «zona de viviendas» con la herramienta de
// caminos y la ciudad levanta casas sola en ellas cuando a los vecinos les falta sitio (pagando su madera, como si
// la pusieras tú). Lógica pura: qué casillas están en zona, qué huecos de 2×2 caben y si hacen falta casas.
import type { Economia } from './economia';
import { clave, deClave } from './caminos';

/** s entre un intento de construir y el siguiente. */
export const ESPERA_ZONA = 8;
/** Se construye otra casa cuando quedan menos de estas plazas libres. */
export const MARGEN_PLAZAS = 3;

const cache = new WeakMap<number[], { n: number; s: Set<number> }>();
function conjunto(e: Economia) {
  const l = e.zonas ?? [];
  let c = cache.get(l);
  if (!c || c.n !== l.length) { c = { n: l.length, s: new Set(l) }; cache.set(l, c); }
  return c.s;
}
export const enZona = (e: Economia, x: number, y: number) => !!e.zonas?.length && conjunto(e).has(clave(Math.floor(x), Math.floor(y)));
export function pintar(e: Economia, x: number, y: number) {
  if (enZona(e, x, y)) return false;
  (e.zonas ??= []).push(clave(Math.floor(x), Math.floor(y)));
  return true;
}
export function borrar(e: Economia, x: number, y: number) {
  const l = e.zonas ?? [], i = l.indexOf(clave(Math.floor(x), Math.floor(y)));
  if (i < 0) return false;
  l.splice(i, 1);
  return true;
}
/** Esquinas (arriba-izquierda) de los huecos de 2×2 que están enteros dentro de la zona, de más cerca a más lejos de (cx, cy). */
export function huecos(e: Economia, cx: number, cy: number): [number, number][] {
  const s = conjunto(e), out: [number, number][] = [];
  for (const k of e.zonas ?? []) {
    const [x, y] = deClave(k);
    if (s.has(clave(x + 1, y)) && s.has(clave(x, y + 1)) && s.has(clave(x + 1, y + 1))) out.push([x, y]);
  }
  return out.sort((a, b) => Math.hypot(a[0] - cx, a[1] - cy) - Math.hypot(b[0] - cx, b[1] - cy));
}
/** ¿Hace falta otra casa? Cuando casi no quedan plazas y no hay ya una casa en obras. */
export function faltanCasas(e: Economia, vivienda: number) {
  if (!e.zonas?.length) return false;
  if (e.edificios.some((b) => b.tipo === 'casa' && b.obra > 0)) return false;
  return vivienda - Math.floor(e.poblacion) < MARGEN_PLAZAS;
}
