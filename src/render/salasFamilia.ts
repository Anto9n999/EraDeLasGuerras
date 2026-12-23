/** v0.99.427: las salas del palacio con la gente dentro: esposas y consortes en el salón, hijos en la sala de la familia.
 *  El fondo y cada figura son dibujos de `public/arte/` (figuras.webp, por claves); aquí solo se colocan, se animan un poco y se pinta la corona.
 *  Los hijos están dibujados con el pelo AZUL puro a propósito: se cambia por el color de pelo de su madre. */
import { figura, figTam, hayFigura, lamina, pintarRetrato, hayRetrato, T } from './arte';
import type { Hijo } from '../juego/hijos';
import { BEBE_S, esBebe } from '../juego/hijos';
export interface Persona { id: string; clave: string; pelo?: string; reina?: boolean; luto?: boolean }
type C2 = CanvasRenderingContext2D;
export const ANCHO = 576, ALTO = 228;
const tiene = (k: string) => hayFigura(k) || hayRetrato(k);

const semilla = (t: string) => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; };
/** Dibujo de una dama de la corte: algunas procedencias tienen dos, y cada nombre lleva siempre el mismo. */
export function claveCorte(origen: string, nombre: string): string {
  if (origen === 'arcana') return 'arcana'; if (origen.startsWith('norte_')) return 'norte:' + origen.slice(6);
  const b = `corte:${origen}`; return tiene(b + '_b') && semilla(nombre) % 2 ? b + '_b' : b;
}
/** Bebé el primer tercio de su infancia, luego niño, y mayor a los 18. */
export const etapa = (h: Hijo): 'bebe' | 'nino' | 'mayor' => (!esBebe(h) ? 'mayor' : h.bebe! > (BEBE_S * 2) / 3 ? 'bebe' : 'nino');
export function claveHijo(h: Hijo): string {
  const e = etapa(h); if (e === 'bebe') return 'hijo:bebe';
  return e === 'nino' ? `hijo:${h.mujer ? 'nina' : 'nino'}${1 + (h.id % 2)}` : `hijo:${h.mujer ? 'dama' : 'joven'}${1 + (h.id % 3)}`;
}
/** Cambia el pelo azul puro por `color`, guardando sus luces y sombras. Devuelve si era pelo. */
export function tenir(d: Uint8ClampedArray, color: string) {
  const n = parseInt(color.slice(1, 7), 16), P = [(n >> 16) & 255, (n >> 8) & 255, n & 255], lp = Math.max(24, P[0] * 0.3 + P[1] * 0.59 + P[2] * 0.11);
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2]; if (!d[i + 3] || b < 40 || b < r * 1.45 || b - r < 34 || g > b * 1.08 || (g > b * 0.89 && b - r < 90)) continue; // azul y sus brillos celestes; los grises y verdes no
    const l = (r * 0.3 + g * 0.45 + b * 0.25) / 92, k = l < 1 ? l : 1 + (l - 1) * 0.55; for (let j = 0; j < 3; j++) { const v = P[j] * k; d[i + j] = v > 255 ? 255 : v + (l > 1.25 ? (255 - v) * Math.min(0.4, (l - 1.25) * 0.4) : 0) + (l < 0.6 ? lp * 0.02 : 0); }
  }
}
/** Retrato de un hijo a 128, o null si aún no hay dibujo. */
export function retratoHijoArte(h: Hijo, pelo: string): HTMLCanvasElement | null {
  const k = claveHijo(h); if (!hayRetrato(k)) return null;
  const z = document.createElement('canvas'); z.width = z.height = T; const c = z.getContext('2d', { willReadFrequently: true })!; if (!pintarRetrato(c, k)) return null;
  const im = c.getImageData(0, 0, T, T); tenir(im.data, pelo); c.putImageData(im, 0, 0); return z;
}
const hechas = new Map<string, HTMLCanvasElement>();
function cuerpo(p: Persona): HTMLCanvasElement | null {
  const k = p.clave + '|' + (p.pelo ?? '') + (p.luto ? '|l' : ''), y = hechas.get(k); if (y) return y;
  const f = figura(p.clave); if (!f) return null; const z = document.createElement('canvas'); z.width = figTam.w; z.height = figTam.h; const c = z.getContext('2d', { willReadFrequently: true })!;
  c.drawImage(f.hoja, f.x, f.y, figTam.w, figTam.h, 0, 0, figTam.w, figTam.h);
  if (p.pelo || p.luto) { const im = c.getImageData(0, 0, z.width, z.height), d = im.data; if (p.pelo) tenir(d, p.pelo); if (p.luto) for (let i = 0; i < d.length; i += 4) { const l = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) * 0.72; d[i] = l * 0.95; d[i + 1] = l; d[i + 2] = l * 1.12; } c.putImageData(im, 0, 0); }
  hechas.set(k, z); return z;
}
/** Dónde va cada una: filas de como mucho ocho, la Reina en medio de la de delante; las de detrás, más arriba y entre medias. */
export function colocar(n: number): { x: number; y: number }[] {
  const porFila = n <= 7 ? Math.max(1, n) : n <= 16 ? 8 : Math.ceil(n / Math.ceil(n / 11)), filas = Math.max(1, Math.ceil(n / porFila)), r: { x: number; y: number }[] = [];
  for (let f = 0, k = 0; f < filas; f++) { const m = Math.min(porFila, n - k), paso = Math.min(84, (ANCHO - 90) / Math.max(1, m)), orden = Array.from({ length: m }, (_, i) => (i % 2 ? -(i + 1) / 2 : i / 2)); // del centro hacia fuera
    for (const o of orden) { r.push({ x: Math.round(ANCHO / 2 + (o + (m % 2 ? 0 : 0.5)) * paso + (f % 2 ? paso / 2 : 0)), y: ALTO - 8 - f * 26 }); k++; } }
  return r;
}
const corona = (c: C2, x: number, y: number) => { const R = (q: string, a: number, b: number, w: number, h: number) => { c.fillStyle = q; c.fillRect(x + a, y + b, w, h); };
  R('#3a2408', -8, 1, 17, 8); R('#3a2408', -8, -3, 5, 5); R('#3a2408', -2, -5, 5, 7); R('#3a2408', 4, -3, 5, 5); R('#f2c230', -7, 2, 15, 6); R('#f2c230', -7, -2, 3, 5); R('#f2c230', -1, -4, 3, 7); R('#f2c230', 5, -2, 3, 5);
  R('#fff0a0', -7, -2, 1, 8); R('#fff0a0', -1, -4, 1, 5); R('#b87a14', -7, 7, 15, 1); R('#d8304a', 0, 4, 2, 2); R('#4a9ae0', -5, 4, 2, 2); R('#4a9ae0', 4, 4, 2, 2); };
/** Pinta la sala con su gente. Devuelve false si el fondo aún no se ha cargado. */
export function pintarSala(lz: HTMLCanvasElement, fondo: string, gente: Persona[], t: number): boolean {
  const i = lamina(fondo); if (!i) return false; if (lz.width !== ANCHO || lz.height !== ALTO) { lz.width = ANCHO; lz.height = ALTO; }
  const c = lz.getContext('2d')!; c.imageSmoothingEnabled = false; c.drawImage(i, 0, 0, ANCHO, ALTO); const sitio = colocar(gente.length);
  gente.map((p, k) => ({ p, s: sitio[k], k })).sort((a, b) => a.s.y - b.s.y || b.k - a.k).forEach(({ p, s, k }) => {
    const z = cuerpo(p); if (!z) return; const x = s.x - (z.width >> 1), y = s.y - z.height, sube = Math.sin(t * 1.6 + k * 1.9) > 0.2 ? 1 : 0, corte = Math.round(z.height * 0.62);
    const an = p.clave === 'hijo:bebe' ? 26 : 32; c.fillStyle = 'rgba(40,24,40,.28)'; c.fillRect(s.x - an, s.y - 4, an * 2, 4); c.fillRect(s.x - an + 5, s.y - 6, an * 2 - 10, 8); // sombra en el suelo
    c.drawImage(z, 0, corte, z.width, z.height - corte, x, y + corte, z.width, z.height - corte); c.drawImage(z, 0, 0, z.width, corte, x, y + sube, z.width, corte); // respiran
    if (p.reina) { const f = figura(p.clave)!; corona(c, s.x + f.cx, y + f.cy + sube - 6); }
  });
  return true;
}
/** Quién hay en ese punto de la sala (x, y de 0 a 1). */
export function quienEn(gente: Persona[], fx: number, fy: number): Persona | null {
  const L = colocar(gente.length); let m: Persona | null = null, mejor = 40; gente.forEach((p, k) => { const d = Math.abs(L[k].x - fx * ANCHO); if (d < mejor && fy * ALTO < L[k].y + 4 && fy * ALTO > L[k].y - figTam.h) { mejor = d; m = p; } }); return m;
}
