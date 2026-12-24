/** La pantalla de título: las escenas grandes del juego van pasando de fondo, a píxel exacto. La cámara las recorre despacio y cada
 *  una se deshace en la siguiente con una trama de puntos, como en los juegos antiguos. */
import { hayLamina, lamina } from './arte';
import { MOV, mover } from './arteEscenas';

export const ESCENAS = ['esc_portada', 'esc_era1', 'esc_era2', 'esc_rei_draconis', 'esc_era3', 'esc_rei_tormenta', 'esc_era4', 'esc_dragon', 'esc_era5', 'esc_ataque', 'esc_era6'];
export const DURA = 11, FUNDE = 1.2;
/** Aumento entero con el que una escena de `aw`×`ah` tapa un hueco de `W`×`H`. */
export const aumento = (W: number, H: number, aw: number, ah: number) => Math.max(1, Math.ceil(Math.max(W / aw, H / ah) - 1e-6));
/** Cuánto se ha corrido la cámara (0 a `sobra`), en píxeles enteros del dibujo: sale despacio y llega despacio. */
export const camara = (p: number, sobra: number, vuelve: boolean) => { const v = 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, p))); return Math.round(sobra * (vuelve ? 1 - v : v)); };
/** Trama de 4×4 (Bayer): qué puntos se ven ya cuando la escena nueva va por `v` (0 a 1). */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const trama = (v: number) => BAYER.map((b) => b < v * 16);

/** Cómo se encuadra la portada (640×360) en una ventana de `W` de ancho y `H` visibles: aumento a píxel exacto (en pantallas finas
 *  valen también los medios y los tercios) y ancho de los postes de madera de los lados. Apaisada se ve de lado a lado, con el dragón, el
 *  zepelín y el Rey enteros; de pie llena el alto y la cámara la recorre. */
export function encuadre(W: number, H: number, dpr = 1): { k: number; poste: number } {
  const p = 1 / Math.max(1, Math.round(dpr)), sube = (v: number) => Math.ceil(v / p - 1e-6) * p;
  if (W < H * 1.25) return { k: Math.max(p, sube(Math.max(W / 640, H / 360))), poste: 0 };
  const alto = sube(W / 640), k = 640 * alto - W <= 12 * alto ? alto : Math.max(p, alto - p);
  return { k, poste: Math.max(0, Math.ceil((W - 640 * k) / 2)) };
}
/** La espera hasta que el mundo está listo: una escena y un cartel de madera, en vez de una pantalla lisa. */
export function pintarEspera(g: CanvasRenderingContext2D, W: number, H: number, dpr: number, t: number, texto: string) {
  g.save(); g.imageSmoothingEnabled = false; g.fillStyle = '#2a1810'; g.fillRect(0, 0, W, H);
  const n = 'esc_fundar', im = lamina(n);
  if (im) { const k = aumento(W, H, im.width, im.height); g.save(); g.translate(Math.round((W - im.width * k) / 2), Math.round((H - im.height * k) / 2)); g.scale(k, k); g.drawImage(im, 0, 0); if (MOV[n]) mover(g, im.width, im.height, MOV[n], t); g.restore(); }
  const u = Math.max(1, Math.round(dpr)) * 4, w = 76 * u, h = 15 * u, x = Math.round((W - w) / 2), y = Math.round(H / 2 - h / 2);
  for (const [c, m] of [['#1c110b', 3], ['#7a5230', 2], ['#1c110b', 0.5], ['#5a3a20', 0]] as [string, number][]) { g.fillStyle = c; g.fillRect(x - m * u, y - m * u, w + 2 * m * u, h + 2 * m * u); }
  g.fillStyle = '#ffe9a8'; g.font = `600 ${5.5 * u}px 'Pixelify Sans', ui-monospace, monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(texto, W / 2, y + h * 0.4);
  for (let i = 0; i < 5; i++) { g.fillStyle = Math.floor(t * 3) % 5 === i ? '#f0c040' : '#8a6a3c'; g.fillRect(Math.round(W / 2 + (i - 2) * 4 * u - u), y + h - 4 * u, 2 * u, 2 * u); }
  g.restore();
}

/** hasta dónde se ve la escena: el borde de la madera (en el móvil, el título también va en ella) */
const tope = (panel: HTMLElement) => { const t = panel.previousElementSibling as HTMLElement | null; return t && getComputedStyle(t).position === 'relative' ? t.offsetTop : panel.offsetTop; };
export function animarPortada(cv: HTMLCanvasElement, panel: HTMLElement, vivo: () => boolean) {
  const lista = ESCENAS.filter(hayLamina), g = cv.getContext('2d')!, tmp = document.createElement('canvas'), mas = document.createElement('canvas'); mas.width = mas.height = 4;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches; let t0 = performance.now(), ult = 0;
  /** pinta la escena `n` en un lienzo de w×h puntos de la pantalla; `kc` es el aumento de la portada en esos puntos */
  const pon = (c: CanvasRenderingContext2D, n: string, i: number, t: number, w: number, h: number, kc: number) => {
    const im = lamina(n); if (!im) return false; // aún se está bajando
    const por = n === 'esc_portada', k = por ? kc : aumento(w, h, im.width, im.height), sx = Math.max(0, im.width - w / k), sy = Math.max(0, im.height - h / k), pie = w < h * 1.25;
    // la portada, cuando no cabe a lo ancho, va del Rey al dragón y al zepelín; si le falta poco, quieta
    const x = sx < 20 ? Math.round(sx / 3) : camara(t / (DURA + FUNDE), sx, i % 2 === 1), y = por ? 0 : Math.round(sy * (pie ? 0.5 : 0.35));
    c.save(); c.imageSmoothingEnabled = false; c.scale(k, k); c.translate(-x, -y); c.drawImage(im, 0, 0); if (MOV[n]) mover(c, im.width, im.height, MOV[n], t + i * 7); c.restore(); return true;
  };
  const paso = (ahora: number) => {
    if (!vivo()) return; requestAnimationFrame(paso);
    if (document.hidden || ahora - ult < 70) return; ult = ahora; if (document.body.classList.contains('cargando')) t0 = ahora; // el paseo empieza al quitarse la pantalla de carga
    const W = innerWidth, H = Math.max(120, Math.min(innerHeight, tope(panel) + 8)), t = quieto ? 0 : (ahora - t0) / 1000, i = Math.floor(t / DURA), n = lista[i % lista.length], resto = t - i * DURA;
    const dpr = Math.max(1, Math.round(devicePixelRatio || 1)), e = encuadre(W, H, dpr), w = Math.round((W - 2 * e.poste) * dpr), h = Math.round(H * dpr), kc = Math.round(e.k * dpr);
    if (cv.width !== w || cv.height !== h) { cv.width = tmp.width = w; cv.height = tmp.height = h; cv.style.width = w / dpr + 'px'; cv.style.height = h / dpr + 'px'; cv.style.left = e.poste + 'px'; cv.parentElement!.style.setProperty('--poste', e.poste + 'px'); }
    if (resto > DURA - 4) lamina(lista[(i + 1) % lista.length]); // la siguiente se va bajando
    if (i > 0 && resto < FUNDE) {
      pon(g, lista[(i - 1) % lista.length], i - 1, resto + DURA, w, h, kc);
      const c = tmp.getContext('2d')!; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, w, h);
      if (!pon(c, n, i, resto, w, h, kc)) { t0 += 70; return; }
      const m = mas.getContext('2d')!; m.clearRect(0, 0, 4, 4); trama(resto / FUNDE).forEach((si, q) => { if (si) m.fillRect(q % 4, q >> 2, 1, 1); });
      c.save(); c.globalCompositeOperation = 'destination-in'; c.imageSmoothingEnabled = false; c.scale(kc, kc); c.fillStyle = c.createPattern(mas, 'repeat')!; c.fillRect(0, 0, w / kc + 1, h / kc + 1); c.restore(); g.drawImage(tmp, 0, 0);
    } else if (!pon(g, n, i, resto, w, h, kc)) t0 += 70;
  };
  requestAnimationFrame(paso);
}
/** La figura sin el aire de alrededor, para enseñarla grande a escala exacta. */
export function recortada(c: HTMLCanvasElement): HTMLCanvasElement {
  const w = c.width, h = c.height, d = c.getContext('2d', { willReadFrequently: true })!.getImageData(0, 0, w, h).data; let x0 = w, x1 = -1, y0 = h, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const o = document.createElement('canvas'); o.width = Math.max(1, x1 - x0 + 1); o.height = Math.max(1, y1 - y0 + 1); o.getContext('2d')!.drawImage(c, -x0, -y0); return o;
}
