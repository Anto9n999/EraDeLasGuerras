import { describe, it, expect } from 'vitest';
import * as V from './vidaCiudad';
const ed = (tipo: string, x: number, y: number, nivel = 1): V.Ed => ({ tipo, x, y, nivel });
describe('vida de la ciudad', () => {
  it('parques suben el suelo y fábricas lo bajan', () => {
    expect(V.valorSuelo([ed('parque', 1, 0)], 0, 0)).toBeGreaterThan(1);
    expect(V.valorSuelo([ed('fabrica', 1, 0)], 0, 0)).toBeLessThan(1);
    expect(V.valorSuelo([ed('parque', 50, 0)], 0, 0)).toBe(1);
  });
  it('el bono de suelo tiene tope', () => expect(V.bonoSuelo([ed('casa', 0, 0), ...Array.from({ length: 20 }, () => ed('coloso', 1, 0))])).toBeLessThanOrEqual(0.4));
  it('el turismo necesita dónde gastar', () => {
    const m = [ed('coloso', 0, 0), ed('teatro', 3, 0)];
    expect(V.turismo([...m, ed('posada', 5, 5)]).bonoOro).toBeGreaterThan(V.turismo(m).bonoOro);
  });
  it('la escuela escolariza niños y sube la producción', () => {
    const d = { edificios: [ed('escuela', 0, 0, 2)], poblacion: 100, felicidad: 60, crimen: 0, oro: 500 };
    const c = V.censo(d); expect(c.ninos + c.adultos + c.ancianos).toBe(100); expect(c.bonoProd).toBeGreaterThan(0);
    expect(V.censo({ ...d, edificios: [] }).nivel).toBe('Analfabeto');
  });
  it('hay rumores según la situación', () => {
    expect(V.rumores({ edificios: [], poblacion: 50, felicidad: 10, crimen: 60, oro: 5 }).length).toBeGreaterThan(2);
  });
});
