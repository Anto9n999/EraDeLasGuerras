import { describe, it, expect } from 'vitest';
import * as MO from './modelos';
import * as LN from './lineas';
import * as C from './combate';

describe('modelos de transporte (v0.99.54)', () => {
  it('cada era tiene su clásico y al menos otro modelo de línea', () => {
    for (let era = 1; era <= 5; era++) {
      expect(MO.clasico('linea', era).era).toBe(era);
      expect(MO.LINEA.filter((m) => m.era === era).length).toBeGreaterThanOrEqual(2);
    }
  });
  it('el clásico mantiene la capacidad de siempre y los otros cambian de verdad', () => {
    expect(LN.capacidadLinea(1, 2)).toBe(10 * LN.ROTACION);
    const largo = LN.capacidadLinea(1, 2, { linea: 'carro_largo' }), base = LN.capacidadLinea(1, 2);
    expect(largo).not.toBe(base);
    expect(LN.capacidadLinea(3, 4, { linea: 'omnibus_dos' })).toBeGreaterThan(LN.capacidadLinea(3, 4));
  });
  it('un modelo de otra era no se puede usar todavía', () => {
    expect(MO.elegido('linea', 1, { linea: 'aerobus' }).id).toBe('carreta');
    expect(MO.elegido('barco', 2, { barco: 'galeon' }).id).toBe('galeon');
    expect(MO.elegido('barco', 1, { barco: 'galeon' }).id).toBe('coca');
  });
  it('barcos y trenes: los rápidos llegan antes con menos carga y los pesados al revés', () => {
    const rap = MO.BARCO.find((m) => m.id === 'carabela')!, pes = MO.BARCO.find((m) => m.id === 'galeon')!;
    expect(rap.cada).toBeLessThan(180); expect(rap.carga).toBeLessThan(1);
    expect(pes.cada).toBeGreaterThan(180); expect(pes.carga).toBeGreaterThan(1);
    expect(MO.disponibles('tren', 4).length).toBe(3);
  });
  it('el mantenimiento depende del modelo', () => {
    const e = { lineas: [[1, 2, 3, 4]], era: 5, modelos: { linea: 'aerobus' } } as never;
    expect(LN.mantenimiento(e)).toBe(2 * 6);
  });
  it('máquinas de guerra nuevas con prestaciones distintas', () => {
    const l = C.DEFU.tanque_ligero, p = C.DEFU.tanque_pesado;
    expect(l.vel).toBeGreaterThan(p.vel); expect(p.vida).toBeGreaterThan(l.vida);
    expect(C.DEFU.obus.alcance).toBeGreaterThan(C.DEFU.artilleria.alcance);
    for (const t of ['obus', 'lanzallamas_vapor', 'tanque_ligero', 'tanque_pesado'] as const) { expect(C.ENTRENABLES).toContain(t); expect(C.MAQUINAS.has(t)).toBe(true); }
  });
});
