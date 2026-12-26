import { describe, it, expect } from 'vitest';
import * as EX from './expediciones';

const yac = { clave: 'y:1:1', kind: 'hierro', riq: 2, x: 90, y: 0 };
const nueva = (fuerzas: number[], mineros = 5) => EX.nueva(1, yac, 'hierro', { x: 0, y: 0 }, fuerzas.map((f) => ({ tipo: 'lancero', fuerza: f })), mineros);

describe('expediciones mineras con tropas (v0.80)', () => {
  it('requisitos: escolta, mineros, población y máximo a la vez', () => {
    expect(EX.motivoNo(0, 0, 5, 50, 100)).toMatch(/soldado/);
    expect(EX.motivoNo(0, 2, 1, 50, 100)).toMatch(/mineros/);
    expect(EX.motivoNo(0, 2, 5, 6, 100)).toMatch(/te faltan? \d+/);
    expect(EX.motivoNo(EX.MAX_EXPEDICIONES, 2, 5, 50, 100)).toMatch(/Como mucho/);
    expect(EX.motivoNo(0, 2, 5, 50, 0)).toMatch(/agotado/);
    expect(EX.motivoNo(0, 2, 5, 50, 100)).toBeNull();
  });
  it('marcha, pica, vuelve y descuenta del yacimiento', () => {
    const x = nueva([50, 50]); let sacado = 0;
    expect(x.marcha).toBe(30);
    EX.avanzar(x, 30, 10, 1, 9999, () => 0, () => 1, 'v');
    expect(x.fase).toBe('mina');
    for (let i = 0; i < 100 && x.fase === 'mina'; i++) EX.avanzar(x, 1, 10, 1, 9999, (q) => { sacado += q; }, () => 1, 'v');
    expect(x.fase).toBe('vuelta');
    expect(x.carga).toBeCloseTo(sacado);
    expect(x.carga).toBeLessThanOrEqual(5 * EX.CARGA_MINERO + 0.01);
    expect(EX.avanzar(x, 30, 10, 1, 9999, () => 0, () => 1, 'v').terminada).toBe(true);
  });
  it('emboscadas: escolta fuerte las rechaza; débil pierde soldados y carga; sin escolta huyen', () => {
    const f = nueva([100]); f.carga = 40;
    expect(EX.emboscada(f, 50, () => 0.9)).toMatch(/rechaza/); expect(f.carga).toBe(40);
    const d = nueva([10, 10, 10]); d.carga = 40;
    expect(EX.emboscada(d, 60, () => 0.9)).toMatch(/Emboscada/);
    expect(d.tropas.length).toBeLessThan(3); expect(d.carga).toBe(20);
    const s = nueva([5]); s.carga = 40;
    EX.emboscada(s, 100, () => 0.9);
    expect(s.tropas.length).toBe(0); expect(s.mineros).toBeLessThan(5);
  });
  it('el peligro sube con el mineral raro y la distancia', () => {
    expect(EX.peligro(4, 100)).toBeGreaterThan(EX.peligro(1, 100));
    expect(EX.peligro(1, 500)).toBeGreaterThan(EX.peligro(1, 100));
  });
});
