import { describe, it, expect } from 'vitest';
import * as E from './economia';
import * as MT from './mantenimiento';
import * as HB from './habitantes';

const ciudad = { x: 100, y: 100, radio: 10, nivel: 1, nombre: 'x' } as E.Ciudad;
const ed = (id: number, tipo: E.TipoEd, asig?: number): E.Edificio => ({ id, tipo, x: 100 + id * 3, y: 100, nivel: 1, obra: 0, obraTotal: 1, factor: 1, asig });

describe('clases de ciudadanos (v0.54)', () => {
  it('ingenieros, domadores y nobles salen de sus edificios', () => {
    expect(HB.oficioDe('taller')).toBe('ingeniero');
    expect(HB.oficioDe('establo')).toBe('domador');
    expect(HB.oficioDe('trono')).toBe('noble');
    expect(HB.oficioDe('granja')).toBe('campo');
    const e = E.nuevaEconomia();
    e.edificios.push(ed(1, 'taller', 3), ed(2, 'criadero', 2), ed(3, 'banco', 4), ed(4, 'granja', 5));
    expect(E.contarClases(e)).toEqual({ ingeniero: 3, domador: 2, noble: 4 });
    const f = E.efectosClases(e);
    expect(f.desgaste).toBeCloseTo(0.85); expect(f.crias).toBeCloseTo(0.1); expect(f.oro).toBeCloseTo(0.12);
  });
  it('los efectos tienen tope', () => {
    const e = E.nuevaEconomia();
    e.edificios.push(ed(1, 'fabrica', 40), ed(2, 'corral', 40), ed(3, 'ayuntamiento', 40));
    const f = E.efectosClases(e);
    expect(f.desgaste).toBe(0.5); expect(f.crias).toBe(0.5); expect(f.oro).toBe(0.25);
  });
  it('los ingenieros gastan menos los edificios y los nobles cobran más impuestos', () => {
    const sin = E.nuevaEconomia(), con = E.nuevaEconomia();
    sin.poblacion = con.poblacion = 50;
    sin.edificios.push(ed(1, 'granja', 2)); con.edificios.push(ed(1, 'granja', 2), ed(2, 'taller', 10), ed(3, 'trono', 0), ed(4, 'banco', 5));
    sin.rec.madera = con.rec.madera = 0;
    MT.mantener(sin, 600); MT.mantener(con, 600);
    expect(sin.edificios[0].desgaste).toBeCloseTo(10);
    expect(con.edificios[0].desgaste).toBeCloseTo(5);
    sin.edificios.push(ed(4, 'banco', 0)); // mismo banco, sin nobles: solo cambia la clase
    expect(E.tasas(con, ciudad).oro).toBeGreaterThan(E.tasas(sin, ciudad).oro);
  });
});
