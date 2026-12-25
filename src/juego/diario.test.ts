import { describe, it, expect } from 'vitest';
import * as DR from './diario';

const dia = (a: number, m: number, d: number, h = 12) => new Date(a, m - 1, d, h).getTime();
describe('v0.95 diario', () => {
  it('E103: los cofres del suelo se guardan, salvo los caducados o rotos', () => {
    const c = { id: 9, x: 1, y: 2, rareza: 2 as DR.Rareza, hasta: 1000 + 5000, origen: 'jefe' };
    expect(DR.normalizarCofres(JSON.parse(JSON.stringify([c, { ...c, hasta: 900 }, { ...c, x: null }, null])), 1000)).toEqual([{ ...c, id: 1 }]);
    expect(DR.normalizarCofres(undefined, 0)).toEqual([]);
  });
  it('E100: toda rareza acaba en una que existe (la capital topo pedía la 4 y rompía el dibujo y el premio)', () => {
    for (const n of [-1, 0, 2.4, 3, 4, 9, NaN]) {
      const r = DR.rarezaValida(n); expect(DR.COLOR_RAREZA[r]).toMatch(/^#/); expect(DR.NOMBRE_RAREZA[r]).toBeTruthy();
      expect(DR.premioCofre(r, 5, () => 0.5).rec.oro).toBeGreaterThan(0);
    }
    expect(DR.rarezaValida(4)).toBe(3);
  });
  it('3 encargos distintos por día, iguales para el mismo día', () => {
    const a = DR.encargosDe('2026-12-14', 3), b = DR.encargosDe('2026-12-14', 3);
    expect(a).toEqual(b);
    expect(new Set(a.map((e) => e.tipo)).size).toBe(3);
    expect(DR.encargosDe('2026-12-14', 1).some((e) => e.tipo === 'campamento')).toBe(false);
  });
  it('el progreso completa encargos y detecta los 3 hechos', () => {
    const d = DR.nuevo();
    DR.alDia(d, dia(2026, 12, 14), 2);
    for (const e of d.encargos) {
      const hechos = DR.progreso(d, e.tipo, e.meta + 5);
      expect(hechos).toContain(e);
    }
    expect(DR.todosHechos(d)).toBe(true);
    expect(DR.progreso(d, d.encargos[0].tipo)).toEqual([]);
  });
  it('los cofres de jefe son mejores y los premios suben con la rareza', () => {
    expect(DR.rarezaCofre('jefe', 1, 0.9)).toBe(2);
    expect(DR.rarezaCofre('campamento', 1, 0.9)).toBe(0);
    const r = () => 0.5;
    expect(DR.premioCofre(3, 1, r).rec.oro!).toBeGreaterThan(DR.premioCofre(0, 1, r).rec.oro! * 4);
    expect(DR.premioCofre(2, 1, r).items.reduce((a, x) => a + x[1], 0)).toBe(2);
  });
});
