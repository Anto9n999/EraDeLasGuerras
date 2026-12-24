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

export function animarPortada(cv: HTMLCanvasElement, panel: HTMLElement, vivo: () => boolean) {
  const lista = ESCENAS.filter(hayLamina), g = cv.getContext('2d')!, tmp = document.createElement('canvas'), mas = document.createElement('canvas'); mas.width = mas.height = 4;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches; let t0 = performance.now(), ult = 0;
  const pon = (c: CanvasRenderingContext2D, n: string, i: number, t: number, w: number, h: number) => {
    const im = lamina(n); if (!im) return false; // aún se está bajando
    const x = -camara(t / (DURA + FUNDE), Math.max(0, im.width - w), i % 2 === 1), y = -Math.round(Math.max(0, im.height - h) * 0.3);
    c.save(); c.translate(x, y); c.drawImage(im, 0, 0); if (MOV[n]) mover(c, im.width, im.height, MOV[n], t + i * 7); c.restore(); return true;
  };
  const paso = (ahora: number) => {
    if (!vivo()) return; requestAnimationFrame(paso);
    if (document.hidden || ahora - ult < 70) return; ult = ahora; if (document.body.classList.contains('cargando')) t0 = ahora; // el paseo empieza al quitarse la pantalla de carga
    const W = innerWidth, H = Math.max(120, Math.min(innerHeight, panel.offsetTop + 8)), t = quieto ? 0 : (ahora - t0) / 1000, i = Math.floor(t / DURA), n = lista[i % lista.length], resto = t - i * DURA;
    // la portada es más alta que las demás escenas: mandan las otras, para que el píxel no cambie de tamaño al pasar
    const k = Math.max(aumento(W, H, 576, 228), 1), w = Math.ceil(W / k), h = Math.ceil(H / k);
    if (cv.width !== w || cv.height !== h) { cv.width = tmp.width = w; cv.height = tmp.height = h; cv.style.width = w * k + 'px'; cv.style.height = h * k + 'px'; }
    if (resto > DURA - 4) lamina(lista[(i + 1) % lista.length]); // la siguiente se va bajando
    if (i > 0 && resto < FUNDE) {
      pon(g, lista[(i - 1) % lista.length], i - 1, resto + DURA, w, h);
      const c = tmp.getContext('2d')!; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, w, h);
      if (!pon(c, n, i, resto, w, h)) { t0 += 70; return; }
      const m = mas.getContext('2d')!; m.clearRect(0, 0, 4, 4); trama(resto / FUNDE).forEach((si, q) => { if (si) m.fillRect(q % 4, q >> 2, 1, 1); });
      c.globalCompositeOperation = 'destination-in'; c.fillStyle = c.createPattern(mas, 'repeat')!; c.fillRect(0, 0, w, h); g.drawImage(tmp, 0, 0);
    } else if (!pon(g, n, i, resto, w, h)) t0 += 70;
  };
  requestAnimationFrame(paso);
}
