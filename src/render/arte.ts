/** v0.99.423: ARTE EN PIXEL ART DIBUJADO APARTE (retratos de 128×128 y láminas de escenas), en `public/arte/`.
 *  Se genera con `scripts/arte.py` (ver allí modelo, licencia y pasos). Lo que no tenga dibujo aquí sigue usando el hecho por código,
 *  y si la imagen no carga (sin conexión) también: el juego nunca se queda sin cara. */
import INDICE from './arteIndice.json';
export const T = 128;
const idx = INDICE as { /** huella de cada hoja: si cambia un dibujo, el navegador la vuelve a pedir */ v?: string; vf?: string; cols: number; retratos: string[]; laminas: string[]; /** [clave, centro de la cabeza respecto al medio, altura de la cabeza] */ figuras?: [string, number, number][]; figCols?: number; /** v0.99.436: capas del retrato del Rey, en orden, y la huella de su hoja */ rey?: string[]; vr?: string };
const pos = new Map(idx.retratos.map((k, i) => [k, i])), lams = new Set(idx.laminas);
const BASE = import.meta.env.BASE_URL ?? './';
let hoja: HTMLImageElement | null = null, espera: Promise<void> | null = null;
const imagen = (u: string) => new Promise<HTMLImageElement | null>((si) => { const i = new Image(); i.onload = () => si(i); i.onerror = () => si(null); i.src = u; });

/** Carga la hoja de retratos (una vez). Nunca falla ni bloquea más de `max` ms. */
export function cargarArte(max = 6000): Promise<void> {
  if (typeof Image === 'undefined') return Promise.resolve();
  espera ??= imagen(`${BASE}arte/retratos.webp?v=${idx.v ?? idx.retratos.length}`).then((i) => { hoja = i; });
  if (idx.rey && !hojaR) void (pideR ??= imagen(`${BASE}arte/rey.webp?v=${idx.vr}`).then((i) => { hojaR = i; }));
  return Promise.race([Promise.all([espera, pideR]).then(() => undefined), new Promise<void>((si) => setTimeout(si, max))]);
}
let hojaR: HTMLImageElement | null = null, pideR: Promise<void> | null = null;
/** v0.99.436: pinta una capa del retrato del Rey (peinado, barba, corona…). Devuelve si la había. */
export function capaRey(g: CanvasRenderingContext2D, n: string): boolean { const i = idx.rey?.indexOf(n) ?? -1; if (i < 0 || !hojaR) return false; g.imageSmoothingEnabled = false; g.drawImage(hojaR, (i % 8) * T, Math.floor(i / 8) * T, T, T, 0, 0, T, T); return true; }
export const hayCapasRey = () => !!hojaR;
export const arteListo = () => !!hoja;
export const hayRetrato = (clave: string) => pos.has(clave);
/** Pinta el retrato `clave` (o el de respaldo sin emoción) en `g`. Devuelve si había dibujo. */
export function pintarRetrato(g: CanvasRenderingContext2D, clave: string, emo = 'normal'): boolean {
  const i = pos.get(emo === 'normal' ? clave : `${clave}#${emo}`) ?? pos.get(clave); if (i === undefined || !hoja) return false;
  g.imageSmoothingEnabled = false; g.drawImage(hoja, (i % idx.cols) * T, Math.floor(i / idx.cols) * T, T, T, 0, 0, T, T); return true;
}
/** Láminas de escena (se cargan al pedirlas). `null` mientras no están o si no existen. */
const lam = new Map<string, HTMLImageElement | null>();
export const hayLamina = (n: string) => lams.has(n);
export const urlLamina = (n: string) => (lams.has(n) ? `${BASE}arte/${n}.webp` : '');
export function lamina(n: string): HTMLImageElement | null {
  if (!lams.has(n)) return null;
  if (!lam.has(n)) { lam.set(n, null); void imagen(urlLamina(n)).then((i) => lam.set(n, i)); }
  return lam.get(n) ?? null;
}

/** v0.99.427: figuras de cuerpo entero (salas del palacio), en una hoja aparte que solo se carga al entrar. */
export const figTam = { w: 256, h: 480 };
const figs = new Map((idx.figuras ?? []).map((f, i) => [f[0], { i, cx: f[1], cy: f[2] }]));
let hojaF: HTMLImageElement | null = null, pidiendo = false;
export const hayFigura = (k: string) => figs.has(k);
export function figura(k: string): { hoja: HTMLImageElement; x: number; y: number; cx: number; cy: number } | null {
  const f = figs.get(k); if (!f) return null;
  if (!hojaF) { if (!pidiendo) { pidiendo = true; void imagen(`${BASE}arte/figuras.webp?v=${idx.vf ?? figs.size}`).then((i) => { hojaF = i; }); } return null; }
  const n = idx.figCols ?? 8; return { hoja: hojaF, x: (f.i % n) * figTam.w, y: Math.floor(f.i / n) * figTam.h, cx: f.cx, cy: f.cy };
}
