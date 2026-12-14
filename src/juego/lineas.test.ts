import { describe, it, expect } from 'vitest';
import * as E from './economia';
import * as K from './caminos';
import * as LN from './lineas';

const linea = (s: Set<number>, x0: number, x1: number, y: number) => { for (let x = x0; x <= x1; x++) s.add(K.clave(x, y)); };
const ed = (id: number, tipo: E.TipoEd, x: number, y: number, nivel = 1): E.Edificio => ({ id, tipo, x, y, nivel, obra: 0, obraTotal: 1, factor: 1 });

describe('transporte público (v0.74)', () => {
  it('cada era su vehículo, con más plazas y más rápido', () => {
    expect(LN.VEHICULOS.map((v) => v.nombre)).toContain('Diligencia de caballos');
    for (let i = 1; i < 5; i++) { expect(LN.VEHICULOS[i].plazas).toBeGreaterThan(LN.VEHICULOS[i - 1].plazas); expect(LN.VEHICULOS[i].vel).toBeGreaterThan(LN.VEHICULOS[i - 1].vel); }
    expect(LN.numVehiculos(1)).toBe(0); expect(LN.numVehiculos(2)).toBe(1); expect(LN.numVehiculos(6)).toBe(3);
  });
  it('el recorrido sigue los caminos y vuelve a la primera parada; sin camino entre paradas no hay línea', () => {
    const s = new Set<number>(); linea(s, 0, 10, 0);
    const r = LN.recorrido(s, [K.clave(0, 0), K.clave(10, 0)])!;
    expect(r.length).toBe(20);
    expect(LN.recorrido(s, [K.clave(0, 0), K.clave(10, 5)])).toBeNull();
  });
  it('la línea necesita una parada junto al castillo; los edificios cercanos a una parada la usan', () => {
    const s = new Set<number>(); linea(s, 0, 30, 0);
    const e = E.nuevaEconomia();
    e.edificios.push(ed(1, 'mina', 28, 1, 3), ed(2, 'granja', 14, 8));
    e.paradas = [K.clave(29, 0)];
    expect(LN.servicio(e, s, { x: 1, y: 1 }).activa).toBe(false);
    e.paradas.push(K.clave(25, 0));
    expect(LN.servicio(e, s, { x: 1, y: 1 }).motivo).toMatch(/castillo/);
    e.paradas.push(K.clave(2, 0));
    const sv = LN.servicio(e, s, { x: 1, y: 1 });
    expect(sv.activa).toBe(true);
    expect(sv.viajeros.get(1)).toBeGreaterThan(0);
    expect(sv.viajeros.has(2)).toBe(false); // la granja queda lejos de las paradas
    // un edificio atascado que va en la línea rinde más
    expect(LN.vialConLinea(0.6, e.edificios[0], sv.viajeros.get(1)!)).toBeGreaterThan(0.6);
  });
});
