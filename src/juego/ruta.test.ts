import { describe, it, expect } from 'vitest';
import { buscarRuta, lineaLibre } from './ruta';

// Un muro en x = 10 de y = 0 a y = 19, con un hueco (escalera) en y = 15.
const muro = (x: number, y: number) => {
  const X = Math.floor(x), Y = Math.floor(y);
  if (X < 0 || Y < 0 || X > 40 || Y > 40) return false;
  return !(X === 10 && Y <= 19 && Y !== 15);
};

describe('rutas', () => {
  it('sin obstáculos va en línea recta', () => {
    expect(lineaLibre(1, 1, 8, 8, muro)).toBe(true);
    expect(buscarRuta(1.5, 1.5, 8.5, 8.5, muro)).toEqual([[8.5, 8.5]]);
  });
  it('rodea un muro pasando por el hueco', () => {
    expect(lineaLibre(5, 5, 15, 5, muro)).toBe(false);
    const r = buscarRuta(5.5, 5.5, 15.5, 5.5, muro)!;
    expect(r).not.toBeNull();
    expect(r.at(-1)).toEqual([15.5, 5.5]);
    // todos los tramos son caminables y pasan por la casilla del hueco
    let px = 5.5, py = 5.5;
    for (const [x, y] of r) { expect(lineaLibre(px, py, x, y, muro)).toBe(true); px = x; py = y; }
    expect(r.some(([x, y]) => Math.floor(y) >= 14 && Math.floor(y) <= 16 && Math.abs(x - 10.5) < 2)).toBe(true);
  });
  it('si no hay camino devuelve null', () => {
    const cerrado = (x: number, y: number) => Math.floor(x) !== 10 && x >= 0 && y >= 0 && x < 40 && y < 40;
    expect(buscarRuta(5.5, 5.5, 15.5, 5.5, cerrado, 3000, false)).toBeNull();
    // en modo parcial se acerca todo lo que puede
    expect(buscarRuta(5.5, 5.5, 15.5, 5.5, cerrado, 3000)!.at(-1)![0]).toBe(9.5);
  });
});
