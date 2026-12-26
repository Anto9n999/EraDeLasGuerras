/** v0.99.427: las salas del palacio con la gente dentro: esposas y consortes en el salón, hijos en la sala de la familia.
 *  El fondo y cada figura son dibujos de `public/arte/` (figuras.webp, por claves); aquí solo se colocan, se animan un poco y se pinta la corona.
 *  Los hijos están dibujados con el pelo AZUL puro a propósito: se cambia por el color de pelo de su madre. */
import { figura, figTam, hayCapasRey, hayFigura, lamina, pintarRetrato, hayRetrato, T } from './arte';
import { cabezaRey, claveRey, type DatosRetrato } from './retratoRey';
import type { Hijo } from '../juego/hijos';
import { BEBE_S, esBebe } from '../juego/hijos';
export interface Persona { id: string; clave: string; pelo?: string; /** v0.99.436: color de la ropa (dibujada en verde puro) */ ropa?: string; reina?: boolean; luto?: boolean; /** v0.99.494 (H012): el Rey con la cara que le ha puesto el jugador */ cara?: DatosRetrato }
type C2 = CanvasRenderingContext2D;
/** Con la misma rejilla que los retratos a su tamaño (128): la cara de cada figura es la de su retrato, píxel a píxel. */
export const ANCHO = 1152, ALTO = 600;
/** Ancho en pantalla (px de CSS) para que cada píxel del dibujo caiga en un número entero de píxeles reales: en pantallas anchas, lo mayor que quepa de alto; en el móvil, cerca de 400 de alto y se desliza. */
export function anchoSala(W: number, H: number, dpr: number): number {
  const alto = (k: number) => (ALTO * k) / dpr; let mejor = 1;
  for (let k = 1; k <= 8; k++) if (W < 700 ? Math.abs(alto(k) - 400) < Math.abs(alto(mejor) - 400) : alto(k) <= Math.max(300, H * 0.8)) mejor = k;
  return (ANCHO * mejor) / dpr;
}
const tiene = (k: string) => hayFigura(k) || hayRetrato(k);

const semilla = (t: string) => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; };
/** Dibujo de una dama de la corte: algunas procedencias tienen dos, y cada nombre lleva siempre el mismo. */
export function claveCorte(origen: string, nombre: string): string {
  if (origen === 'arcana') return 'arcana'; if (origen.startsWith('norte_')) return 'norte:' + origen.slice(6);
  const b = `corte:${origen}`; return tiene(b + '_b') && semilla(nombre) % 2 ? b + '_b' : b;
}
/** Bebé el primer tercio de su infancia, luego niño, y mayor a los 18. */
/** El Rey en persona, si ya hay dibujo: va el primero (en el centro, junto a la Reina). */
export const elRey = (a: DatosRetrato): Persona[] => (hayFigura('rey') ? [{ id: 'rey', clave: 'rey', pelo: a.pelo ?? '#5a3a22', ropa: a.ropa ?? '#b8322e', reina: true, cara: a }] : []);
/** Dónde cae el cuadro del retrato (128) sobre la figura del Rey: son el mismo dibujo. */
const CARA = { x: 64, y: 15 };
/** Le tiñe las manos con su piel. ANTES que la ropa: mientras la túnica sigue en verde puro no se confunde con piel (con una túnica roja salían dos cuadros oscuros). */
function ponerManos(c: C2, w: number, a: DatosRetrato) {
  const n = parseInt((a.piel ?? '#f0c8a0').slice(1, 7), 16), P = [(n >> 16) & 255, (n >> 8) & 255, n & 255], y0 = 246, im = c.getImageData(0, y0, w, 46), d = im.data;
  for (let i = 0; i < d.length; i += 4) { const x = (i / 4) % w, r = d[i], g = d[i + 1], b = d[i + 2]; if (!d[i + 3] || (x > 82 && x < 172) || r < 90 || r < g || g < b || r - b < 40) continue; const q = (r * 0.3 + g * 0.6 + b * 0.1) / 210; for (let j = 0; j < 3; j++) d[i + j] = Math.min(255, P[j] * Math.pow(q, [0.72, 1.05, 1.15][j])); }
  c.putImageData(im, 0, y0);
}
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
/** Lo mismo con la ropa, dibujada en verde puro (el Rey, que viste del color que elige el jugador). */
export function tenirRopa(d: Uint8ClampedArray, color: string) {
  const n = parseInt(color.slice(1, 7), 16), P = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  for (let i = 0; i < d.length; i += 4) { const r = d[i], g = d[i + 1], b = d[i + 2]; if (!d[i + 3] || g < 40 || g < r * 1.08 || g < b * 1.5) continue; const k = g / 236; for (let j = 0; j < 3; j++) d[i + j] = k <= 1 ? P[j] * k : P[j] + (255 - P[j]) * Math.min(0.4, (k - 1) * 0.9); }
}
/** Retrato de un hijo a 128, o null si aún no hay dibujo. */
export function retratoHijoArte(h: Hijo, pelo: string): HTMLCanvasElement | null {
  const k = claveHijo(h); if (!hayRetrato(k)) return null;
  const z = document.createElement('canvas'); z.width = z.height = T; const c = z.getContext('2d', { willReadFrequently: true })!; if (!pintarRetrato(c, k)) return null;
  const im = c.getImageData(0, 0, T, T); tenir(im.data, pelo); c.putImageData(im, 0, 0); return z;
}
/** Fila hasta la que se tiñe el pelo: más abajo, lo azul es un pantalón. */
const CINTURA = 270;
const hechas = new Map<string, HTMLCanvasElement>();
function cuerpo(p: Persona): HTMLCanvasElement | null {
  const k = p.clave + '|' + (p.pelo ?? '') + (p.ropa ?? '') + (p.luto ? '|l' : '') + (p.cara ? claveRey() : ''), y = hechas.get(k); if (y) return y;
  const f = figura(p.clave); if (!f) return null; const z = document.createElement('canvas'); z.width = figTam.w; z.height = figTam.h; const c = z.getContext('2d', { willReadFrequently: true })!;
  c.drawImage(f.hoja, f.x, f.y, figTam.w, figTam.h, 0, 0, figTam.w, figTam.h);
  const cara = p.cara ? cabezaRey(p.cara) : null; if (cara) ponerManos(c, z.width, p.cara!); // null: la hoja del retrato aún no ha llegado
  if (p.pelo || p.ropa || p.luto) { const im = c.getImageData(0, 0, z.width, z.height), d = im.data; if (p.pelo) tenir(p.clave === 'hijo:bebe' ? d : d.subarray(0, z.width * CINTURA * 4), p.pelo); if (p.ropa) tenirRopa(d, p.ropa); if (p.luto) for (let i = 0; i < d.length; i += 4) { const l = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; for (let j = 0; j < 3; j++) d[i + j] = (l * 0.62 + d[i + j] * 0.38) * (j === 2 ? 0.88 : 0.78); } c.putImageData(im, 0, 0); }
  if (cara) { c.clearRect(0, 0, z.width, 78); c.drawImage(cara, CARA.x, CARA.y); }
  hechas.set(k, z); return z;
}
/** Cuántas figuras caben a la vez sin taparse las caras; si hay más, se enseñan por grupos. */
export const POR_SALA = 7;
/** Grupo `pag` de la gente: el Rey y la Reina salen siempre; los demás se reparten. */
export function grupo(g: Persona[], pag: number): { gente: Persona[]; pag: number; total: number } {
  if (g.length <= POR_SALA) return { gente: g, pag: 0, total: 1 };
  const fijos = g.filter((p) => p.reina).slice(0, 2), resto = g.filter((p) => !fijos.includes(p)), k = POR_SALA - fijos.length, total = Math.ceil(resto.length / k), n = ((pag % total) + total) % total;
  return { gente: [...fijos, ...resto.slice(n * k, (n + 1) * k)], pag: n, total };
}
/** Dónde va cada una: la primera en el centro y las demás hacia los lados, una sí y una no un paso más atrás. */
export function colocar(n: number): { x: number; y: number }[] {
  const paso = Math.min(210, (ANCHO - 170) / Math.max(1, n));
  return Array.from({ length: n }, (_, i) => { const o = i % 2 ? -(i + 1) / 2 : i / 2; return { x: Math.round(ANCHO / 2 + (o + (n % 2 ? 0 : 0.5)) * paso), y: ALTO - 6 - (n > 2 && Math.abs(Math.round(o - (n % 2 || o >= 0 ? 0 : -1))) % 2 ? 16 : 0) }; });
}
/** Corona posada en la cabeza (x = centro, y = punta de la cabeza): de oro la del Rey, de plata la de la Reina. Las que ya llevan la suya en el dibujo no se ponen otra encima. */
const CORONA = ['....o.......o.......o....', '...oYo.....oYo.....oYo...', '...oyo....oYyyo....oyo...', '..oYyyo..oYyyyyo..oYygo..', '..oYyyyooYyyyyyyooYyygo..', '..oYyyyyyyyyyyyyyyyyggo..', '..oYybByyyyrRyyyyybBggo..', '..oYybbyyyyrryyyyybbggo..', '..ogggggggggggggggggggo..', '...ooooooooooooooooooo...'];
const TONO: Record<string, string> = { o: '#3a2408', Y: '#fff0a0', y: '#f2c230', g: '#b87a14', r: '#d8304a', R: '#ff9aa8', b: '#2f78c8', B: '#a8dcff' };
const PLATA: Record<string, string> = { ...TONO, o: '#262a38', Y: '#ffffff', y: '#cfd8ea', g: '#8490aa' };
const LLEVA_CORONA = new Set(['dama:marfil', 'dama:corona', 'norte:escarcha', 'arcana']);
const corona = (c: C2, x: number, y: number, T = PLATA) => CORONA.forEach((f, j) => { for (let i = 0; i < f.length; i++) { // cada cuadro se parte en cuatro redondeando las esquinas (Scale2x)
  const m = f[i], a = CORONA[j - 1]?.[i] ?? '.', b = f[i + 1] ?? '.', d = f[i - 1] ?? '.', e = CORONA[j + 1]?.[i] ?? '.';
  [d === a && d !== e && a !== b ? a : m, a === b && a !== d && b !== e ? b : m, e === d && e !== b && d !== a ? d : m, b === e && b !== a && e !== d ? b : m].forEach((q, k) => { if (q !== '.') { c.fillStyle = T[q]; c.fillRect(x - 25 + i * 2 + (k & 1), y - 8 + j * 2 + (k >> 1), 1, 1); } });
} });
/** La corona de plata suelta (50×20), para la carta de la Reina. */
let urlC = ''; export function coronaReina(): string { if (!urlC) { const z = document.createElement('canvas'); z.width = 50; z.height = 20; corona(z.getContext('2d')!, 25, 8); urlC = z.toDataURL(); } return urlC; }
/** Pinta la sala con su gente. Devuelve false si el fondo aún no se ha cargado. */
export function pintarSala(lz: HTMLCanvasElement, fondo: string, gente: Persona[], t: number): boolean {
  const i = lamina(fondo); if (!i) return false; if (lz.width !== ANCHO || lz.height !== ALTO) { lz.width = ANCHO; lz.height = ALTO; }
  const c = lz.getContext('2d')!; c.imageSmoothingEnabled = false; c.drawImage(i, 0, 0, ANCHO, ALTO); const sitio = colocar(gente.length);
  gente.map((p, k) => ({ p, s: sitio[k], k })).sort((a, b) => a.s.y - b.s.y || b.k - a.k).forEach(({ p, s, k }) => {
    const z = cuerpo(p); if (!z) return; const x = s.x - (z.width >> 1), y = s.y - z.height, sube = Math.sin(t * 1.6 + k * 1.9) > 0.2 ? 1 : 0, corte = Math.round(z.height * 0.62);
    const an = p.clave.startsWith('hijo:n') ? 60 : 76; c.fillStyle = 'rgba(40,24,40,.28)'; for (let d = -8; d <= 5; d++) { const m = Math.round(an * Math.sqrt(1 - ((d + 1.5) / 7.5) ** 2)); c.fillRect(s.x - m, s.y - 4 + d, m * 2, 1); } // sombra en el suelo
    c.drawImage(z, 0, corte, z.width, z.height - corte, x, y + corte, z.width, z.height - corte); c.drawImage(z, 0, 0, z.width, corte, x, y + sube, z.width, corte); // respiran
    if (p.reina && !LLEVA_CORONA.has(p.clave) && !(p.cara && hayCapasRey())) { // la suya ya la lleva en el retrato
      const f = figura(p.clave)!; corona(c, s.x + f.cx, y + f.cy + sube, p.clave === 'rey' ? TONO : PLATA); }
  });
  return true;
}
/** Quién hay en ese punto de la sala (x, y de 0 a 1). */
export function quienEn(gente: Persona[], fx: number, fy: number): Persona | null {
  const L = colocar(gente.length); let m: Persona | null = null, mejor = 85; gente.forEach((p, k) => { const d = Math.abs(L[k].x - fx * ANCHO); if (d < mejor && fy * ALTO < L[k].y + 4 && fy * ALTO > L[k].y - figTam.h) { mejor = d; m = p; } }); return m;
}
