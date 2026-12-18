import { describe, it, expect } from 'vitest';
import * as V from './volcanes';
describe('volcanes activos', () => {
  it('ciclo: calma → aviso → erupción, y el observatorio avisa antes', () => {
    const fs = new Set<string>(); let primera = -1;
    for (let t = 0; t < V.CICLO * 2; t += 30000) { const f = V.fase(10, 20, t).f; fs.add(f); if (f === 'erupcion' && primera < 0) primera = t; }
    expect([...fs].sort()).toEqual(['aviso', 'calma', 'erupcion']);
    let t = primera; while (V.fase(10, 20, t).f === 'erupcion') t += 1000;
    const antes = t + V.CICLO - V.DURA - 10 * 60 * 1000; // 10 min antes de la siguiente
    expect(V.fase(10, 20, antes).f).toBe('calma');
    expect(V.fase(10, 20, antes, true).f).toBe('aviso');
  });
  it('arden los cercanos, menos con bomberos', () => {
    const eds = [{ x: 1, y: 0 }, { x: 3, y: 0 }, { x: 5, y: 0 }, { x: 6, y: 0 }, { x: 30, y: 0 }];
    expect(V.quemados({ x: 0, y: 0 }, eds, 0).length).toBe(3);
    expect(V.quemados({ x: 0, y: 0 }, eds, 2)).toEqual([{ x: 1, y: 0 }]);
    expect(V.quemados({ x: 0, y: 0 }, eds, 5)).toEqual([]);
  });
  it('busca el volcán más cercano', () => {
    expect(V.volcanCerca(0, 0, 10, (x, y) => x === 6 && y === 0)).toEqual({ x: 6, y: 0 });
    expect(V.volcanCerca(0, 0, 10, () => false)).toBeNull();
  });
});
