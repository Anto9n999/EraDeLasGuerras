import { describe, it, expect } from 'vitest';
import * as MD from './mando';

describe('v0.99.5 cadena de mando', () => {
  it('cada formación da un puesto distinto a cada soldado', () => {
    for (const f of MD.ORDEN_FORMACIONES) for (const n of [1, 5, 12, 30]) {
      const p = MD.posiciones(f, n, 100, 100, 0);
      expect(p.length).toBe(n);
      const claves = new Set(p.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`));
      expect(claves.size).toBe(n);
    }
  });
  it('la cuña tiene la punta hacia donde marchan y la V las alas', () => {
    const cuna = MD.posiciones('cuna', 6, 0, 0, 0); // mirando a la derecha (+x)
    expect(cuna[0][0]).toBe(Math.max(...cuna.map((q) => q[0])));
    const v = MD.posiciones('v', 7, 0, 0, 0);
    expect(v[0][0]).toBe(Math.min(...v.map((q) => q[0])));
  });
  it('la línea es ancha y la columna larga', () => {
    const ancho = (p: [number, number][]) => Math.max(...p.map((q) => q[1])) - Math.min(...p.map((q) => q[1]));
    const largo = (p: [number, number][]) => Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0]));
    const l = MD.posiciones('linea', 10, 0, 0, 0), c = MD.posiciones('columna', 10, 0, 0, 0);
    expect(ancho(l)).toBeGreaterThan(largo(l));
    expect(largo(c)).toBeGreaterThan(ancho(c));
  });
  it('los oficiales mandan según su rango, y no se repiten soldados entre compañías', () => {
    const m = MD.nuevo();
    const a = MD.crear(m, 'sargento', [1, 2, 3, 4, 5, 6, 7, 8]);
    expect(a.miembros.length).toBe(6);
    const b = MD.crear(m, 'capitan', [5, 6, 9]);
    expect(a.miembros).not.toContain(5);
    expect(b.miembros).toEqual([5, 6, 9]);
    expect(MD.efecto(b).ataque).toBeGreaterThan(MD.efecto(a).ataque);
    expect(MD.siguiente('sargento')!.id).toBe('teniente');
    expect(MD.siguiente('mariscal')).toBeNull();
    MD.ascender(a, 'teniente'); expect(a.rango).toBe('teniente');
  });
  it('no se puede nombrar sin los requisitos', () => {
    const gen = MD.rango('general');
    expect(MD.motivoNoNombrar(gen, 3, () => true, 5000)).toMatch(/nivel/);
    expect(MD.motivoNoNombrar(gen, 20, () => false, 5000)).toMatch(/Academia/);
    expect(MD.motivoNoNombrar(gen, 20, () => true, 10)).toMatch(/oro/);
    expect(MD.motivoNoNombrar(gen, 20, () => true, 5000)).toBeNull();
  });
});
