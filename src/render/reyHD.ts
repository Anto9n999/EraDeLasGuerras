// El REY en el hueco cuadrado de 16×16 casillas de siempre: cuevas, salas del castillo, menús y creador. La figura es la de figuras/rey.ts, la misma del mapa, sin arma.
// [dir][fotograma]: dir 0 de frente, 1 de espaldas, 2 a la derecha, 3 a la izquierda; fotogramas: 0 quieto (y paso), 1 el otro paso, 2 y 3 las dos zancadas.
import type { PielRey } from './sprites';
import { perezosa } from './hd';
import { fichaRey, reyCuadro, type AspectoRey } from './figuras/rey';
export type AspectoHD = AspectoRey;
const cache = new Map<string, HTMLCanvasElement[][]>(), FR = [['reposo', 0], ['andar', 1], ['andar', 0], ['andar', 2]] as const;
export function reyHD(k: PielRey, sk: number, a: AspectoHD): HTMLCanvasElement[][] {
  const clave = `${sk}|${JSON.stringify(a)}`; let v = cache.get(clave); if (v) return v;
  const o = fichaRey(sk, k, a); v = [0, 1, 2, 3].map((dir) => { const l: HTMLCanvasElement[] = []; FR.forEach(([q, i], fr) => perezosa(l, fr, () => reyCuadro(o, dir, q, i))); return l; });
  if (cache.size > 30) cache.clear(); cache.set(clave, v); return v;
}
