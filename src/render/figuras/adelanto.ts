// FIGURAS POR ADELANTADO. Cada pose de un soldado o de un vecino se dibuja la primera vez que se ve, y eso daba tirones al empezar las
// batallas. En cuanto se sabe que alguien va a salir, otro hilo dibuja sus poses; cuando el juego las pide, ya están. Si alguna no ha
// llegado, se dibuja aquí como siempre: el resultado es el mismo punto por punto.
import { marcar, marcarVis, densidad, asientoDe, visDe } from '../hd';

export interface Ficha { w: number; h: number; d: Uint8ClampedArray; k: number; asiento?: number; vis?: [number, number] }
/** lo más que se guarda sin estrenar */
export const MAX_BYTES = 48e6;
const listas = new Map<string, Ficha>(), pedidas = new Set<string>(), tarde = new Set<string>();
const cola: { k: string; ps: string[]; prio: number }[] = []; let bytes = 0, vuelo = 0, hilo: Worker | null | undefined;
export const cuenta = { hechas: 0, usadas: 0, tarde: 0, mal: '' };

export function fichaDe(c: HTMLCanvasElement): Ficha {
  return { w: c.width, h: c.height, d: c.getContext('2d', { willReadFrequently: true })!.getImageData(0, 0, c.width, c.height).data as Uint8ClampedArray, k: densidad(c), asiento: asientoDe(c), vis: visDe(c) };
}
function abre(): Worker | null {
  if (hilo !== undefined) return hilo;
  if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') return (hilo = null);
  try {
    const w = new Worker(new URL('./hiloFiguras.ts', import.meta.url), { type: 'module' }); hilo = w;
    w.onmessage = (e: MessageEvent<{ q?: string; f?: Ficha; mal?: string; fin?: string }>) => {
      const { q, f, mal, fin } = e.data; if (mal) cuenta.mal = mal;
      if (q && f && !tarde.has(q)) { listas.set(q, f); bytes += f.d.length; cuenta.hechas++; }
      if (fin !== undefined) { vuelo--; sigue(); }
    };
    w.onerror = () => { w.terminate(); hilo = null; cola.length = 0; }; // el navegador no deja: cada pose, al verse
  } catch { hilo = null; }
  return hilo ?? null;
}
/** tandas encargadas a la vez: con una sola, el hilo se quedaba parado hasta el siguiente fotograma del juego */
const A_LA_VEZ = 2;
function sigue() {
  if (vuelo >= A_LA_VEZ || !cola.length || bytes > MAX_BYTES) return; const w = abre(); if (!w) { cola.length = 0; return; }
  let m = 0; for (let i = 1; i < cola.length; i++) if (cola[i].prio > cola[m].prio) m = i;
  const e = cola[m]; e.ps = e.ps.filter((p) => !tarde.has(e.k + '#' + p)); const ps = e.ps.splice(0, 4); if (!e.ps.length) cola.splice(m, 1); // de cuatro en cuatro, para no repetir las que ya se dibujaron aquí
  if (!ps.length) { sigue(); return; } vuelo++; w.postMessage({ k: e.k, ps }); sigue();
}
/** Encarga las poses de una figura (una sola vez; si se vuelve a pedir con más prisa, se adelanta en la cola). `prio`: primero lo que pelea. */
export function encarga(k: string, ps: string[], prio: number) {
  if (pedidas.has(k)) { if (prio > 0) { const e = cola.find((q) => q.k === k); if (e && e.prio < prio) e.prio = prio; } return; }
  if (abre() === null) return; pedidas.add(k); cola.push({ k, ps, prio }); sigue();
}
/** La pose si ya ha llegado; si no, null y se dibuja aquí. Cada una se recoge una vez: quien la pide la guarda. */
export function recoge(k: string, p: string): HTMLCanvasElement | null {
  if (!pedidas.has(k)) return null; const q = k + '#' + p, f = listas.get(q);
  if (!f) { if (!tarde.has(q)) { tarde.add(q); cuenta.tarde++; } return null; }
  listas.delete(q); bytes -= f.d.length; cuenta.usadas++;
  const c = document.createElement('canvas'); c.width = f.w; c.height = f.h;
  c.getContext('2d', { willReadFrequently: true })!.putImageData(new ImageData(f.d as Uint8ClampedArray<ArrayBuffer>, f.w, f.h), 0, 0);
  marcar(c, f.k, f.asiento); if (f.vis) marcarVis(c, f.vis); sigue(); return c;
}
/** desde cuándo se espera cada pose encargada */
const desde = new Map<string, number>(), ESPERA = 400;
/** ¿Está la pose encargada y a punto de llegar? Mientras, quien la pide sigue con la que tenía. Pasado un rato, no: se dibuja aquí. */
export function espera(k: string, p: string): boolean {
  if (!hilo || !pedidas.has(k)) return false; const q = k + '#' + p; if (listas.has(q) || tarde.has(q)) { desde.delete(q); return false; }
  const t = performance.now(), d = desde.get(q); if (d === undefined) { desde.set(q, t); return true; } if (t - d < ESPERA) return true; desde.delete(q); return false;
}
