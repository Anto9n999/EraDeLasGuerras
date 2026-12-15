import { describe, it, expect } from 'vitest';
import * as RT from './retos';
import * as NC from './nocturnos';
describe('modo reto', () => {
  it('reglas solo al principio, abandonar es definitivo', () => {
    const e = RT.nuevo();
    expect(RT.motivoNoElegir(e, 1, 1)).toBeNull();
    expect(RT.motivoNoElegir(e, 5, 1)).toMatch(/principio|empezar/);
    RT.alternar(e, 'pobreza'); RT.alternar(e, 'hordas_dobles'); expect(e.reglas).toEqual(['pobreza', 'hordas_dobles']);
    expect(RT.multHorda(e)).toBe(2); expect(RT.multOro(e)).toBe(-0.4);
    expect(RT.premioEra(e, 3)).toEqual({ oro: 1800, esquirlas: 2 }); expect(RT.premioEra(e, 3)).toBeNull();
    RT.abandonar(e); expect(e.reglas).toEqual([]); expect(RT.motivoNoElegir(e, 1, 1)).toMatch(/Abandonaste/);
  });
  it('noche larga y luna frecuente', () => {
    expect(RT.luzReto(13)).toBe(1); expect(RT.luzReto(20)).toBe(0); expect(RT.luzReto(8)).toBe(0); expect(RT.luzReto(10)).toBe(0.5);
    expect(NC.esLunaRoja(5, 5)).toBe(true); expect(NC.esLunaRoja(5)).toBe(false); expect(NC.diasHastaLuna(7, 5)).toBe(3);
  });
});
