import { describe, expect, it } from 'vitest';
import * as BA from './bosqueAserradero';
const nuevo = (): BA.Aserradero => ({ tipo: 'aserradero', x: 10, y: 10, nivel: 1, obra: 0, arboles: [] });
describe('el bosque del aserradero', () => {
  it('plantarSemilla gasta una y solo en una casilla libre de una parcela', () => {
    const b = nuevo(), eco: BA.ConSemillas = { edificios: [b] };
    BA.ponCasilla(b, 9, 10, false);
    expect(BA.plantarSemilla(eco, 9, 10)).toBe(false); // sin semillas
    eco.semillas = 2;
    expect(BA.plantarSemilla(eco, 30, 30)).toBe(false); expect(eco.semillas).toBe(2);
    expect(BA.plantarSemilla(eco, 9.6, 10.4)).toBe(true); expect(eco.semillas).toBe(1);
    expect(BA.plantarSemilla(eco, 9, 10)).toBe(false); expect(eco.semillas).toBe(1); // ya está plantada
  });
  it('sin árboles no hay madera; un brote cuenta cuando se hace grande', () => {
    const b = nuevo(); BA.ponCasilla(b, 9, 10, false);
    expect(BA.avanzar(b, 1000, 1)).toHaveLength(0); expect(BA.factorArboles(b)).toBe(0);
    BA.plantar(b, 9, 10); BA.avanzar(b, 100, 1); expect(BA.factorArboles(b)).toBe(0);
    BA.avanzar(b, 200, 1); expect(BA.factorArboles(b)).toBeGreaterThan(0);
  });
  it('se corta, queda el tocón y vuelve a crecer; llena, nunca faltan árboles hechos', () => {
    const b = nuevo(); expect(BA.rellenar(b, (x, y) => !(x >= 10 && x < 13 && y >= 10 && y < 12), () => true)).toBe(12);
    expect(BA.factorArboles(b)).toBe(1.5); let n = 0, tocon = false;
    for (let s = 0; s < 3000; s++) { n += BA.avanzar(b, 1, 1).length; tocon ||= BA.arbolesDe(b).some((a) => BA.faseDe(a) === 'tocon'); }
    expect(tocon).toBe(true); expect(n).toBeGreaterThanOrEqual(118); expect(BA.arbolesDe(b)).toHaveLength(12);
  });
  it('sin leñadores no se corta ni se replanta', () => {
    const b = nuevo(); BA.ponCasilla(b, 9, 10, true); expect(BA.avanzar(b, 900, 0)).toHaveLength(0);
    BA.avanzar(b, 300, 1); expect(BA.faseDe(BA.arbolesDe(b)[0])).toBe('tocon'); BA.avanzar(b, 900, 0); expect(BA.faseDe(BA.arbolesDe(b)[0])).toBe('tocon');
  });
  it('van seguidas: al quitar una se van las sueltas', () => {
    const b = nuevo(); expect(BA.ponCasilla(b, 7, 10, false)).toBe(false);
    BA.ponCasilla(b, 9, 10, false); BA.ponCasilla(b, 8, 10, false); BA.quitaCasilla(b, 9, 10); expect(b.arboles).toHaveLength(0);
  });
  it('partidas de antes: el aserradero ya puesto recibe árboles adultos y no baja de rendimiento', () => {
    const b = nuevo(); delete b.arboles; const libre = (x: number, y: number) => !(x >= 10 && x < 13 && y >= 10 && y < 12);
    expect(BA.adoptar(b, libre, (x) => x === 9)).toBe(true); expect(b.arboles).toHaveLength(12); expect(BA.factorArboles(b)).toBe(1.5); expect(BA.adoptar(b, libre, () => true)).toBe(false);
    const c = nuevo(); delete c.arboles; expect(BA.adoptar(c, (x, y) => x === 9 && y === 10, () => false)).toBe(false); expect(c.arboles).toBeUndefined(); expect(c.sinSitio).toBe(1); // sin hueco: la regla de antes
  });
  it('el guardabosques planta las casillas vacías', () => {
    const b = nuevo(); b.vivero = true; BA.ponCasilla(b, 9, 10, false); BA.avanzar(b, 61, 1); expect(BA.faseDe(BA.arbolesDe(b)[0])).toBe('brote');
  });
});
