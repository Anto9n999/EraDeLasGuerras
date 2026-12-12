import { describe, it, expect } from 'vitest';
import * as D from './diplomacia';

const rec = { comida: 1000, madera: 800, piedra: 400, hierro: 100, oro: 300 };

describe('diplomacia', () => {
  it('las propuestas no cambian nada; aceptar sí', () => {
    expect(D.relacionTras('paz', 'proponer-alianza')).toBe('paz');
    expect(D.relacionTras('paz', 'aceptar-alianza')).toBe('alianza');
    expect(D.relacionTras('alianza', 'romper-alianza')).toBe('paz');
    expect(D.relacionTras('alianza', 'declarar-guerra')).toBe('guerra');
    expect(D.relacionTras('guerra', 'proponer-paz')).toBe('guerra');
    expect(D.relacionTras('guerra', 'aceptar-paz')).toBe('paz');
    expect(D.relacionTras('guerra', 'romper-alianza')).toBe('guerra');
  });

  it('regalos: solo lo que tienes y algo de verdad', () => {
    expect(D.regaloValido(rec, { madera: 100 })).toBe(true);
    expect(D.regaloValido(rec, { madera: 900 })).toBe(false);
    expect(D.regaloValido(rec, { oro: -5 })).toBe(false);
    expect(D.regaloValido(rec, {})).toBe(false);
  });
});

describe('asaltos', () => {
  it('con mucha más fuerza se gana casi siempre, con mucha menos casi nunca', () => {
    let gana = 0, pierde = 0;
    for (let i = 0; i < 200; i++) {
      if (D.resolverAsalto(300, 60, i / 200).exito) gana++;
      if (D.resolverAsalto(40, 200, i / 200).exito) pierde++;
    }
    expect(gana).toBeGreaterThan(190);
    expect(pierde).toBe(0);
  });
  it('el botín nunca pasa del 25 % y solo se pierden recursos', () => {
    for (let i = 0; i <= 10; i++) {
      const r = D.resolverAsalto(10000, 1, i / 10);
      expect(r.fraccion).toBeLessThanOrEqual(D.BOTIN_MAX);
    }
    const b = D.botinDe(rec, 0.25);
    expect(b).toEqual({ comida: 250, madera: 200, piedra: 100, hierro: 25, oro: 75 });
  });
  it('reglas para poder asaltar', () => {
    const base = { relacion: 'guerra' as D.Relacion, enLinea: true, distancia: 5, radio: 14, ultimoAsalto: 0, fundada: 0, ahora: 1e9, fuerza: 100 };
    expect(D.motivoNoAsalto(base)).toBeNull();
    expect(D.motivoNoAsalto({ ...base, relacion: 'paz' })).toMatch(/guerra/);
    expect(D.motivoNoAsalto({ ...base, relacion: 'alianza' })).toMatch(/guerra/);
    expect(D.motivoNoAsalto({ ...base, enLinea: false })).toMatch(/conectado/);
    expect(D.motivoNoAsalto({ ...base, distancia: 40 })).toMatch(/Acércate/);
    expect(D.motivoNoAsalto({ ...base, fundada: base.ahora - 60000 })).toMatch(/protegida/);
    expect(D.motivoNoAsalto({ ...base, ultimoAsalto: base.ahora - 60000 })).toMatch(/descansan/);
    expect(D.motivoNoAsalto({ ...base, fuerza: 3 })).toMatch(/ejército/);
  });
  it('la fuerza crece con las tropas', () => {
    const l = [{ tipo: 'lancero' as const, vida: 45 }, { tipo: 'hondero' as const, vida: 30 }];
    expect(D.fuerzaDe(l)).toBeGreaterThan(D.fuerzaDe(l.slice(0, 1)));
    expect(D.fuerzaDe([])).toBe(0);
  });
});
