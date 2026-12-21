import { describe, it, expect } from 'vitest';
import * as LG from './lugares';
const todo = () => true;
describe('lugares', () => {
  it('son deterministas y caen dentro de su celda', () => {
    let n = 0;
    for (let ci = 0; ci < 20; ci++) for (let cj = 0; cj < 20; cj++) {
      const a = LG.lugarBase(ci, cj, todo), b = LG.lugarBase(ci, cj, todo);
      expect(a).toEqual(b);
      if (a) { n++; expect(Math.floor(a.x / LG.CELDA_LUG)).toBe(ci); expect(Math.floor(a.y / LG.CELDA_LUG)).toBe(cj); }
    }
    expect(n).toBeGreaterThan(150); expect(n).toBeLessThan(290);
    expect(LG.lugarBase(3, 3, () => false)).toBeNull();
  });
  it('hay una estatua del Primer Rey por zona, en su zona, y un trono aparte', () => {
    const e = LG.especiales(todo);
    for (const z of [1, 2, 3, 4, 5]) { expect(e.estatuas[z]).not.toBeNull(); expect(e.estatuas[z]!.zona).toBe(z); }
    expect(e.trono).not.toBeNull(); expect(e.porClave.get(e.trono!.clave)).toBe('trono');
    const l = e.estatuas[1]!; const [ci, cj] = l.clave.split(':').slice(1).map(Number);
    expect(LG.lugarDe(ci, cj, todo, e)!.tipo).toBe('estatua_rey');
  });
  it('los trozos del mapa', () => {
    const s = LG.nuevo();
    expect(LG.ganarTrozo(s, 2)).toBe(true); expect(LG.ganarTrozo(s, 2)).toBe(false); expect(LG.ganarTrozo(s, 9)).toBe(false);
    for (const z of [1, 3, 4, 5]) LG.ganarTrozo(s, z);
    expect(LG.mapaCompleto(s)).toBe(true);
    expect(LG.normalizar({ trozos: [3, 3, 7, 1] }).trozos).toEqual([1, 3]);
  });
});
