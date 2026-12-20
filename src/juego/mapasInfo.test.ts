import { describe, it, expect } from 'vitest';
import * as MI from './mapasInfo';

const base = (ed: MI.Fuente[] = [], extra: Partial<MI.Entrada> = {}): MI.Entrada => ({ x0: 0, y0: 0, w: 30, h: 30, tipoEn: () => 5, nivelEn: (x) => (x < 15 ? 1 : 3), edificios: ed, ...extra });
const en = (a: Float32Array, x: number, y: number) => a[y * 30 + x];

describe('mapas de información (v0.99.175)', () => {
  it('la forja calienta y ensucia el aire; el parque embellece y el ruido afea', () => {
    const e = base([{ tipo: 'forja', x: 4, y: 4, nivel: 1 }, { tipo: 'parque', x: 22, y: 22, nivel: 1 }]);
    const t = MI.calcular('temperatura', e), a = MI.calcular('aire', e), b = MI.calcular('belleza', e);
    expect(en(t, 5, 5)).toBeGreaterThan(en(t, 25, 5));
    expect(en(a, 5, 5)).toBeGreaterThan(0); expect(en(a, 25, 25)).toBe(0);
    expect(en(b, 23, 23)).toBeGreaterThan(en(b, 5, 5));
  });
  it('en el norte hace frío bajo cero y la caldera lo arregla', () => {
    const e = base([], { y0: -2000, calderas: [{ x: 10, y: -1990, grados: 40 }] });
    const t = MI.calcular('temperatura', e);
    expect(en(t, 29, 29)).toBeLessThan(0);
    expect(en(t, 10, 10)).toBeGreaterThan(0);
  });
  it('relieve, tráfico y precio', () => {
    const e = base([{ tipo: 'parque', x: 9, y: 9, nivel: 2 }, { tipo: 'fabrica', x: 25, y: 25, nivel: 3 }], { carga: (x, y) => (y === 5 ? x : -1), castillo: { x: 10, y: 10 } });
    expect(en(MI.calcular('relieve', e), 20, 0)).toBe(3);
    const tr = MI.calcular('trafico', e);
    expect(en(tr, 7, 5)).toBe(7); expect(Number.isNaN(en(tr, 7, 6))).toBe(true);
    const p = MI.calcular('precio', e);
    expect(en(p, 10, 8)).toBeGreaterThan(en(p, 26, 26));
    expect(MI.multImpuesto(0)).toBe(1); expect(MI.multImpuesto(100)).toBeCloseTo(1.3);
    expect(MI.texto('temperatura', -12.4)).toBe('-12 °C');
    expect(MI.color('trafico', 0, 12)).toEqual([60, 200, 90]);
  });
});

describe('sitios preferidos (v0.99.343)', () => {
  const llano = () => 1;
  it('junto al río suma y lejos no', () => {
    const tipo = (x: number) => (x === 3 ? 3 : 5); // una columna de río en x = 3
    expect(MI.ventajasSitio(tipo, llano, 1, 0).map((r) => r.id)).toContain('rio');
    expect(MI.ventajasSitio(tipo, llano, 20, 0).map((r) => r.id)).not.toContain('rio');
    expect(MI.confortSitio(MI.sumaSitio(MI.ventajasSitio(tipo, llano, 1, 0)))).toBe(1);
  });
  it('en lo alto de un acantilado hay vistas; al pie, sombra', () => {
    const tipo = (x: number) => (x === 0 ? 18 : 5), nivel = (x: number) => (x <= 0 ? 2 : 1); // meseta a la izquierda
    expect(MI.ventajasSitio(tipo, nivel, -1, 0).map((r) => r.id)).toContain('acantilado');
    expect(MI.ventajasSitio(tipo, nivel, 2, 0).map((r) => r.id)).toContain('pie');
  });
  it('la ciénaga resta', () => {
    const r = MI.ventajasSitio(() => 14, llano, 0, 0);
    expect(MI.sumaSitio(r)).toBeLessThan(0); expect(MI.confortSitio(MI.sumaSitio(r))).toBe(-1);
  });
});
