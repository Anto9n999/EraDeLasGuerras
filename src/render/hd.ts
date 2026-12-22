// v0.99.386: dibujos con el doble de píxeles. El lienzo mide el doble, pero en el mundo ocupa lo mismo: quien lo pinta pregunta su
// medida con `tam`, y quien fabrica un lienzo a partir de otro (animaciones, bardas, tintes) pasa la marca con `hereda`.
interface Marca { k: number; asiento?: number }
const marcas = new WeakMap<object, Marca>();
type Lienzo = { width: number; height: number };
/** Marca un lienzo con k píxeles por cada uno del juego; `asiento` = altura del lomo (fracción desde el suelo). */
export function marcar<T extends object>(c: T, k: number, asiento?: number): T { marcas.set(c, { k, asiento }); return c; }
export const densidad = (c: object) => marcas.get(c)?.k ?? 1;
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
