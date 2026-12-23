import { describe, expect, it } from 'vitest';
import { lado } from './armada';
import { distSegmento } from './lineas';

describe('barcos atracados y vías (vista 3D)', () => {
  it('el barco se pone donde hay tres casillas de agua, alternando el lado', () => {
    const mar = (x: number) => x !== 5; // muelle recto de norte a sur en x = 5
    expect(lado(5, 9, 0, mar)[0]).toBeLessThan(0);
    expect(lado(5, 9, 1, mar)[0]).toBeGreaterThan(0);
  });
  it('si a un lado hay tierra, va al otro; y si no cabe a los lados, delante', () => {
    expect(lado(5, 9, 0, (x) => x > 5)[0]).toBeGreaterThan(0);
    expect(lado(5, 9, 0, (_x, y) => y > 9)).toEqual([0, 1.4]);
    expect(lado(5, 9, 0, () => false)).toEqual([0, 1.9]);
  });
  it('distancia a un tramo de vía, también más allá de sus puntas', () => {
    expect(distSegmento(5, 2, 0, 0, 10, 0)).toBe(2);
    expect(distSegmento(13, 4, 0, 0, 10, 0)).toBe(5);
    expect(distSegmento(3, 4, 0, 0, 0, 0)).toBe(5);
  });
});
