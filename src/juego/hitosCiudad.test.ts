import { describe, it, expect } from 'vitest';
import * as HC from './hitosCiudad';
import * as CF from './confort';
import * as E from './economia';
import * as ME from './mejorasEra';

describe('hitos de la ciudad (v0.99.55)', () => {
  it('suben de rango en orden y cada uno con premio', () => {
    expect(HC.rango(0)).toBe('Caserío');
    expect(HC.nuevos(10, 0)).toHaveLength(0);
    expect(HC.nuevos(45, 0).map((h) => h.rango)).toEqual(['Poblado', 'Aldea']);
    expect(HC.nuevos(45, 2)).toHaveLength(0);
    expect(HC.rango(2)).toBe('Aldea');
    for (let i = 1; i < HC.HITOS.length; i++) expect(HC.HITOS[i].pob).toBeGreaterThan(HC.HITOS[i - 1].pob);
  });
  it('la escuela da educación y su alcance crece con la era', () => {
    const e = E.nuevaEconomia();
    const casa = { id: 1, tipo: 'casa', x: 0, y: 0, nivel: 1, obra: 0, obraTotal: 1, factor: 1 } as E.Edificio;
    e.edificios.push(casa, { id: 2, tipo: 'escuela', x: 13, y: 0, nivel: 1, obra: 0, obraTotal: 1, factor: 1 } as E.Edificio);
    expect(CF.cubiertas(e, casa).educacion).toBe(false);
    e.era = 3;
    expect(CF.cubiertas(e, casa).educacion).toBe(true);
    expect(ME.valorEra('escuela', 5)).toBeGreaterThan(ME.valorEra('escuela', 1));
  });
  it('el molino hace producir más a las granjas cercanas, y más con la era', () => {
    const e = E.nuevaEconomia();
    const g = { id: 1, tipo: 'granja', x: 0, y: 0, nivel: 1, obra: 0, obraTotal: 1, factor: 1 } as E.Edificio;
    e.edificios.push(g);
    expect(E.bonoMolino(e, g)).toBe(1);
    e.edificios.push({ id: 2, tipo: 'molino', x: 4, y: 0, nivel: 1, obra: 0, obraTotal: 1, factor: 1 } as E.Edificio);
    const b1 = E.bonoMolino(e, g);
    expect(b1).toBeGreaterThan(1);
    e.era = 5;
    expect(E.bonoMolino(e, g)).toBeGreaterThan(b1);
  });
});
