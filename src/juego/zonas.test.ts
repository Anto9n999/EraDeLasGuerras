import { describe, it, expect } from 'vitest';
import * as E from './economia';
import * as ZN from './zonas';

describe('zonas de viviendas (v0.72)', () => {
  it('se pintan y se borran casillas', () => {
    const e = E.nuevaEconomia();
    expect(ZN.pintar(e, 10.3, 5.8)).toBe(true);
    expect(ZN.pintar(e, 10, 5)).toBe(false);
    expect(ZN.enZona(e, 10.9, 5.1)).toBe(true);
    expect(ZN.borrar(e, 10, 5)).toBe(true);
    expect(ZN.enZona(e, 10, 5)).toBe(false);
  });
  it('los huecos de 2×2 enteros dentro de la zona, de más cerca a más lejos del castillo', () => {
    const e = E.nuevaEconomia();
    for (let x = 0; x < 3; x++) for (let y = 0; y < 2; y++) ZN.pintar(e, 100 + x, 100 + y); // franja de 3×2
    ZN.pintar(e, 120, 120);
    const h = ZN.huecos(e, 103, 100);
    expect(h).toEqual([[101, 100], [100, 100]]);
  });
  it('hacen falta casas cuando casi no quedan plazas y no hay otra en obras', () => {
    const e = E.nuevaEconomia(); e.poblacion = 18;
    expect(ZN.faltanCasas(e, 20)).toBe(false); // sin zona
    ZN.pintar(e, 1, 1);
    expect(ZN.faltanCasas(e, 20)).toBe(true);
    expect(ZN.faltanCasas(e, 30)).toBe(false);
    e.edificios.push({ id: 1, tipo: 'casa', x: 0, y: 0, nivel: 1, obra: 5, obraTotal: 8, factor: 1 });
    expect(ZN.faltanCasas(e, 20)).toBe(false);
  });
});
