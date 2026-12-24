import { urlObjeto } from './objetos/indice';
// v0.99.224 — ICONOS DE HABILIDAD del HUD del Rey (estilo Diablo): 24×24 con contorno, luces y sombras, más detalle
// que los iconos de la interfaz (12×12). Y el RATÓN dibujado para las acciones que van con clic.
type R = (x: number, y: number, w: number, h: number, c: string) => void;
const K = '#1a100a';
function lienzo(w: number, h: number, dib: (r: R, p: (x: number, y: number, c: string) => void, lin: (x0: number, y0: number, x1: number, y1: number, c: string, g?: number) => void) => void, contorno = true): string {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!;
  const r: R = (x, y, ww, hh, col) => { g.fillStyle = col; g.fillRect(x, y, ww, hh); };
  const p = (x: number, y: number, col: string) => r(x, y, 1, 1, col);
  const lin = (x0: number, y0: number, x1: number, y1: number, col: string, gr = 1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) r(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), gr, gr, col); };
  dib(r, p, lin);
  if (contorno) { // contorno oscuro de 1 px
    const im = g.getImageData(0, 0, w, h), d = im.data, a = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 120, m: number[] = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!a(x, y) && (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1))) m.push(x, y);
    g.fillStyle = K; for (let i = 0; i < m.length; i += 2) g.fillRect(m[i], m[i + 1], 1, 1);
  }
  return c.toDataURL();
}
const cache = new Map<string, string>();
/** el dibujo de una acción de la barra del Rey (objetos/gestos.ts), a 48×48 o a 32×32 */
export const iconoHab = (id: string, L: 32 | 48 = 48): string => urlObjeto('hab_' + id, L) ?? '';
/** Ratón pixel (9×13) con el botón izquierdo o derecho encendido. */
export function iconoRaton(boton: 'izq' | 'der'): string {
  const k = `raton_${boton}`; let u = cache.get(k);
  if (!u) {
    u = lienzo(9, 13, (r) => {
      r(1, 1, 7, 11, '#e8dcc0'); r(1, 1, 7, 1, '#fffaf0'); r(7, 2, 1, 10, '#a89878'); r(1, 11, 7, 1, '#a89878');
      r(boton === 'izq' ? 1 : 5, 1, 3, 5, '#e8402a'); r(boton === 'izq' ? 1 : 5, 1, 3, 1, '#ff8a6a'); r(4, 1, 1, 5, '#6a5a40'); r(1, 6, 7, 1, '#6a5a40');
    });
    cache.set(k, u);
  }
  return u;
}
