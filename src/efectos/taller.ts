// EFECTOS DE COMBATE, el taller: guarda los fotogramas ya dibujados y encarga los que faltan a otro hilo, primero lo del Rey y los
// jefes y lo que toca antes. Pedir un dibujo nunca para el juego: si aún no está, se devuelve null y el motor pinta algo sencillo.
import { hace, type Encargo, type Obra } from './obras';
import type { Vista } from './formas';

export interface Foto { c: CanvasImageSource | null; x: number; y: number; w: number; h: number }
interface Espera extends Encargo { prio: number; /** cuándo hará falta (performance.now) */ para: number; /** a qué vista del suelo pertenece ('' = a todas) */ v: string }
const MAX_PUNTOS = 8e6, MAX_COLA = 700, A_LA_VEZ = 8;
/** sin hilo aparte: milisegundos por fotograma del juego para dibujar aquí */
export const MS_AQUI = 3.5;
const fotos = new Map<string, Foto>(); let puntos = 0;
const cola = new Map<string, Espera>(), fuera = new Set<string>();
export const cuenta = { hechos: 0, msHilo: 0, msAqui: 0, mal: 0 };

let hilo: Worker | null | undefined;
type Vuelta = { k: string; c: ImageBitmap | null; x: number; y: number; w: number; h: number; ms: number; mal?: string };
function abre(): Worker | null {
  if (hilo !== undefined) return hilo;
  if (typeof Worker === 'undefined' || typeof createImageBitmap === 'undefined') return (hilo = null);
  try {
    const w = new Worker(new URL('./hilo.ts', import.meta.url), { type: 'module' }); hilo = w;
    w.onmessage = (e: MessageEvent<Vuelta>) => { const d = e.data; fuera.delete(d.k); if (d.mal) { cuenta.mal++; guarda(d.k, { c: null, x: 0, y: 0, w: 1, h: 1 }); } else { cuenta.hechos++; cuenta.msHilo += d.ms; guarda(d.k, { c: d.c, x: d.x, y: d.y, w: d.w, h: d.h }); } manda(); };
    w.onerror = () => { w.terminate(); hilo = null; fuera.clear(); }; // el navegador no deja: se dibuja aquí, poco a poco
  } catch { hilo = null; }
  return hilo ?? null;
}
function guarda(k: string, f: Foto) { fotos.set(k, f); puntos += f.w * f.h; for (const [q, v] of fotos) { if (puntos <= MAX_PUNTOS || q === k) break; fotos.delete(q); puntos -= v.w * v.h; } }
/** el siguiente que toca: más importante primero; a igual importancia, el que hace falta antes y aún llega a tiempo */
export function elige<Q extends { prio: number; para: number }>(l: Iterable<Q>, ahora: number): Q | null {
  let m: Q | null = null, mt = false; for (const e of l) { const t = e.para >= ahora; if (!m || e.prio > m.prio || (e.prio === m.prio && (t !== mt ? t : e.para < m.para))) { m = e; mt = t; } } return m;
}
function manda() { const h = abre(); if (!h) return; while (fuera.size < A_LA_VEZ && cola.size) { const e = elige(cola.values(), performance.now())!; cola.delete(e.k); fuera.add(e.k); h.postMessage({ k: e.k, o: e.o, p: e.p, i: e.i, V: e.V } satisfies Encargo); } }

export const hay = (k: string) => fotos.has(k);
/** el dibujo si está hecho; si no, lo encarga y devuelve null */
export function foto(k: string, o: Obra, p: number, i: number, V: Vista, prio: number, v = '', para = performance.now()): Foto | null {
  const q = fotos.get(k); if (q) { fotos.delete(k); fotos.set(k, q); return q; }
  if (fuera.has(k)) return null;
  const e = cola.get(k); if (e) { if (prio > e.prio) e.prio = prio; if (para < e.para) e.para = para; return null; }
  if (cola.size >= MAX_COLA) { let peor: Espera | null = null; for (const z of cola.values()) if (!peor || z.prio < peor.prio) peor = z; if (!peor || peor.prio >= prio) return null; cola.delete(peor.k); }
  cola.set(k, { k, o, p, i, V: { ...V }, prio, para, v }); return null;
}
/** una vez por fotograma. `v`: la vista de ahora; lo encargado para otra ya no sirve */
export function trabaja(v: string) {
  for (const e of cola.values()) if (e.v && e.v !== v) cola.delete(e.k);
  if (abre()) { manda(); return; }
  const t0 = performance.now(); let ms = 0;
  while (cola.size && ms < MS_AQUI) {
    const e = elige(cola.values(), t0)!; cola.delete(e.k); const t = hace(e); let c: HTMLCanvasElement | null = null;
    if (t.puntos()) { c = document.createElement('canvas'); c.width = t.w; c.height = t.h; c.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(t.d.buffer as ArrayBuffer, 0, t.w * t.h * 4), t.w, t.h), 0, 0); }
    guarda(e.k, { c, x: t.x0, y: t.y0, w: t.w, h: t.h }); cuenta.hechos++; ms = performance.now() - t0;
  }
  cuenta.msAqui += ms;
}
export const estado = () => ({ guardados: fotos.size, cola: cola.size + fuera.size, megas: +((puntos * 4) / 1048576).toFixed(1), hilo: !!hilo });
/** para comparar en las pruebas: con hilo aparte o sin él */
export function sinHilo() { if (hilo) hilo.terminate(); hilo = null; fuera.clear(); fotos.clear(); puntos = 0; }
