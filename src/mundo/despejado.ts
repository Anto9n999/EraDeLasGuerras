// EL REINO DESPEJADO (v0.99.414, pedido del usuario): donde se puede edificar, y un poco más, no quedan estructuras del juego
// (campamentos, nidos, cuevas, mazmorras, ruinas, torres, tesoros…). Las ciudades y lo que es de otros jugadores no se tocan.
/** casillas de margen alrededor de lo edificable */
export const MARGEN = 10;
let zona: { x: number; y: number; r: number } | null = null;
export function ponerReino(x?: number, y?: number, radio = 0) { zona = x === undefined || y === undefined ? null : { x, y, r: radio + MARGEN }; }
export const enReino = (x: number, y: number) => !!zona && (x - zona.x) ** 2 + (y - zona.y) ** 2 < zona.r * zona.r;
/** quita de una lista lo que cae dentro del reino (si no cae nada, devuelve la misma lista) */
export const fuera = <T extends { x: number; y: number }>(l: T[]): T[] => (zona && l.some((q) => enReino(q.x, q.y)) ? l.filter((q) => !enReino(q.x, q.y)) : l);
