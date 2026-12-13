import { describe, it, expect } from 'vitest';
import * as E from './economia';
const c: E.Ciudad = { nombre: 'P', x: 0, y: 0, radio: 14, nivel: 1 };
const ed = (eco: E.Economia, tipo: E.TipoEd, x = 0, asig?: number): E.Edificio => { const b: E.Edificio = { id: eco.sigId++, tipo, x, y: 0, nivel: 1, obra: 0, obraTotal: 1, factor: 1, asig }; eco.edificios.push(b); return b; };
describe('trabajadores asignados y logística', () => {
  it('sin asignar no produce; con trabajadores sí', () => {
    const eco = E.nuevaEconomia(); eco.poblacion = 20;
    const g = ed(eco, 'granja', 0, 0);
    const base = E.tasas(eco, c).comida;
    expect(E.asignar(eco, g.id, 99)).toBe(true);
    expect(g.asig).toBe(E.puestos(g));
    expect(E.tasas(eco, c).comida).toBeGreaterThan(base + 20);
  });
  it('no se asignan más ciudadanos de los que hay', () => {
    const eco = E.nuevaEconomia(); eco.poblacion = 2;
    const g = ed(eco, 'granja', 0, 0); ed(eco, 'aserradero', 0, 0);
    E.asignar(eco, g.id, 99);
    expect(E.asignados(eco)).toBeLessThanOrEqual(2);
    eco.poblacion = 0; E.ajustarAsignacion(eco);
    expect(E.asignados(eco)).toBe(0);
  });
  it('repartir solos llena puestos con los libres', () => {
    const eco = E.nuevaEconomia(); eco.poblacion = 50;
    ed(eco, 'granja', 0, 0); ed(eco, 'aserradero', 0, 0);
    E.repartirAuto(eco);
    expect(E.libres(eco)).toBeLessThan(50);
    expect(eco.edificios.every((b) => b.asig === E.puestos(b))).toBe(true);
  });
  it('lejos del almacén se rinde menos; un almacén cerca lo arregla', () => {
    const eco = E.nuevaEconomia(); eco.poblacion = 50;
    const g = ed(eco, 'granja', 60, 3);
    const lejos = E.logistica(eco, c, g);
    expect(lejos).toBeLessThan(1);
    ed(eco, 'almacen', 58, 0);
    expect(E.logistica(eco, c, g)).toBe(1);
  });
  it('la cochera alarga el alcance y mejora con la era', () => {
    const eco = E.nuevaEconomia(); eco.poblacion = 50;
    const g = ed(eco, 'granja', 70, 3);
    const sin = E.logistica(eco, c, g);
    ed(eco, 'cochera', 0, 0);
    const era1 = E.logistica(eco, c, g);
    expect(era1).toBeGreaterThan(sin);
    eco.era = 3;
    expect(E.logistica(eco, c, g)).toBeGreaterThanOrEqual(era1);
  });
});
