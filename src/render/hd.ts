// v0.99.386: dibujos con el doble de píxeles. El lienzo mide el doble, pero en el mundo ocupa lo mismo: quien lo pinta pregunta su
// medida con `tam`, y quien fabrica un lienzo a partir de otro (animaciones, bardas, tintes) pasa la marca con `hereda`.
interface Marca { k: number; asiento?: number; /** [ancho, alto] de la figura sin el aire del lienzo ni el arma levantada: para sombras, letreros y barras */ vis?: [number, number] }
const marcas = new WeakMap<object, Marca>();
type Lienzo = { width: number; height: number };
/** Marca un lienzo con k píxeles por cada uno del juego; `asiento` = altura del lomo (fracción desde el suelo). */
export function marcar<T extends object>(c: T, k: number, asiento?: number): T { marcas.set(c, { k, asiento }); return c; }
export function marcarVis<T extends object>(c: T, vis: [number, number]): T { const m = marcas.get(c); marcas.set(c, { ...(m ?? { k: 1 }), vis }); return c; }
export const densidad = (c: object) => marcas.get(c)?.k ?? 1;
export const visDe = (c: object) => marcas.get(c)?.vis;
export const asientoDe = (c: object) => marcas.get(c)?.asiento;
/** [ancho, alto] en píxeles del juego. */
export const tam = (c: Lienzo): [number, number] => { const k = densidad(c); return [c.width / k, c.height / k]; };
export function hereda<T extends object>(de: object, a: T): T { const m = marcas.get(de); if (m && a !== de) marcas.set(a, m); return a; }
export const an = (c: Lienzo) => c.width / densidad(c);
export const al = (c: Lienzo) => c.height / densidad(c);
/** Propiedad que se dibuja la primera vez que alguien la mira (cientos de animales que quizá nunca salgan no cuestan nada al cargar). */
export function perezosa<T extends object, K extends keyof T>(o: T, k: K, f: () => T[K]) {
  Object.defineProperty(o, k, { configurable: true, enumerable: true, get() { const v = f(); Object.defineProperty(o, k, { value: v, writable: true, configurable: true, enumerable: true }); return v; }, set(v: T[K]) { Object.defineProperty(o, k, { value: v, writable: true, configurable: true, enumerable: true }); } });
}
/** v0.99.410: el mismo dibujo con el doble de píxeles (contornos redondeados, Scale2x) y con volumen: luz arriba a la izquierda, sombra abajo a la derecha
 *  y una textura suave. Para las criaturas que se ven grandes. */
export function fino(c: HTMLCanvasElement, veces = 1): HTMLCanvasElement {
  let s = c; for (let v = 0; v < veces; v++) { const w = s.width, h = s.height, a = s.getContext('2d')!.getImageData(0, 0, w, h), A = new Uint32Array(a.data.buffer), d = document.createElement('canvas'); d.width = w * 2; d.height = h * 2; const g = d.getContext('2d')!, o = g.createImageData(w * 2, h * 2), O = new Uint32Array(o.data.buffer), L = (x: number, y: number) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : A[y * w + x]);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = L(x, y), n = L(x, y - 1), e = L(x + 1, y), q = L(x - 1, y), b = L(x, y + 1), k = (y * 2 * w + x) * 2; O[k] = q === n && q !== b && n !== e ? n : p; O[k + 1] = n === e && n !== q && e !== b ? e : p; O[k + w * 2] = b === q && b !== e && q !== n ? q : p; O[k + w * 2 + 1] = e === b && e !== n && b !== q ? b : p; }
    const W = w * 2, luz = (i: number) => (O[i] >>> 24 ? 0.3 * (o.data[i * 4] + o.data[i * 4 + 1] + o.data[i * 4 + 2]) : -1), D = o.data, base = Float32Array.from({ length: O.length }, (_, i) => luz(i));
    for (let y = 1; y < h * 2 - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (base[i] < 42) continue; const osc = (j: number) => base[j] < base[i] * 0.72, f = (osc(i - W) || osc(i - 1) ? 1.13 : 1) * (osc(i + W) || osc(i + 1) ? 0.84 : 1) * (1 + ((((x * 73 + y * 179 + ((x * y) >> 1)) * 2654435761) >>> 24) % 9 - 4) / 90); for (let k = 0; k < 3; k++) D[i * 4 + k] = Math.min(255, D[i * 4 + k] * f); }
    g.putImageData(o, 0, 0); s = d; }
  return marcar(s, densidad(c) * 2 ** veces);
}
/** ancho y alto de lo que se ve de la figura (sin el aire de su lienzo) */
export const anV = (c: Lienzo) => marcas.get(c)?.vis?.[0] ?? an(c);
export const alV = (c: Lienzo) => marcas.get(c)?.vis?.[1] ?? al(c);
/** El dibujo sin el aire de alrededor, para las fichas y los botones (los que ya van justos salen igual). */
const fotos = new WeakMap<HTMLCanvasElement, string>();
const tamFoto = new WeakMap<HTMLCanvasElement, [number, number]>();
/** <img> de una figura para una casilla de `caja` puntos: ampliada un número entero de veces (1×, 2×…); solo si no cabe se reduce. */
export function fotoEnCaja(c: HTMLCanvasElement, caja: number): string {
  const u = foto(c), [w, h] = tamFoto.get(c) ?? [c.width, c.height], m = Math.max(w, h), n = m > caja ? caja / m : Math.floor(caja / m);
  return `<img src="${u}" alt="" width="${Math.round(w * n)}" height="${Math.round(h * n)}"${n < 1 ? ' style="image-rendering:auto"' : ''}>`;
}
export function foto(c: HTMLCanvasElement): string {
  let u = fotos.get(c); if (u) return u;
  if (!marcas.get(c)?.vis) u = c.toDataURL();
  else {
    const w = c.width, h = c.height, d = c.getContext('2d', { willReadFrequently: true })!.getImageData(0, 0, w, h).data; let x0 = w, x1 = 0, y0 = h, y1 = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const o = document.createElement('canvas'); o.width = Math.max(1, x1 - x0 + 1); o.height = Math.max(1, y1 - y0 + 1); o.getContext('2d')!.drawImage(c, -x0, -y0); u = o.toDataURL(); tamFoto.set(c, [o.width, o.height]);
  }
  fotos.set(c, u); return u;
}
