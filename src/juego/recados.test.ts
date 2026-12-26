import { describe, it, expect } from 'vitest';
import * as E from './economia';
import * as RC from './recados';

const ed = (id: number, tipo: E.TipoEd, x: number, y: number, extra: Partial<E.Edificio> = {}): E.Edificio => ({ id, tipo, x, y, nivel: 1, obra: 0, obraTotal: 1, factor: 1, ...extra } as E.Edificio);
const libre = () => true;

describe('v0.99 ciudad viva', () => {
  it('un vecino va a por agua a la fuente que cubre su casa y vuelve a casa', () => {
    const e = E.nuevaEconomia();
    e.edificios.push(ed(1, 'casa', 0, 0), ed(2, 'fuente', 4, 0));
    const r = RC.nuevo(e, 1, () => 0.1)!;
    expect(r.nec).toBe('agua');
    let l = [r];
    for (let i = 0; i < 400 && l.length; i++) l = RC.actualizar(l, 0.1, libre);
    expect(l.length).toBe(0); // fue, se quedó un rato y volvió
  });
  it('sin servicios cerca nadie sale a dar vueltas sin motivo', () => {
    const e = E.nuevaEconomia();
    e.edificios.push(ed(1, 'casa', 0, 0), ed(2, 'fuente', 40, 0));
    expect(RC.nuevo(e, 1, () => 0.1)).toBeNull();
  });
  it('los parados buscan trabajo solos: primero en la granja si falta comida', () => {
    const e = E.nuevaEconomia();
    e.poblacion = 3;
    e.edificios.push(ed(1, 'aserradero', 0, 0, { asig: 0 }), ed(2, 'granja', 4, 0, { asig: 0 }));
    const t = { comida: -5, madera: 0, piedra: 0, hierro: 0, carbon: 0, cobre: 0, laton: 0, acero: 0, eter: 0, oro: 0 };
    expect(E.buscarTrabajo(e, t)!.tipo).toBe('granja');
  });
  it('respetan el tope puesto a mano', () => {
    const e = E.nuevaEconomia();
    e.poblacion = 10;
    e.edificios.push(ed(1, 'granja', 0, 0, { asig: 1, tope: 1 }));
    const t = { comida: -5, madera: 0, piedra: 0, hierro: 0, carbon: 0, cobre: 0, laton: 0, acero: 0, eter: 0, oro: 0 };
    expect(E.buscarTrabajo(e, t)).toBeNull();
  });
});
describe('v0.99.502 (H080)', () => {
  it('todo recado dice lo que hace, también las visitas y la escuela', () => {
    for (const nec of ['agua', 'comida', 'fe', 'ocio', 'educacion', 'ronda', 'visita'] as const) expect(RC.queHace({ nec, fase: 'ida' })).toMatch(/^[a-z]/);
    expect(RC.queHace({ nec: 'visita', fase: 'alli' })).toBe('va de visita'); expect(RC.queHace({ nec: 'visita', fase: 'vuelta' })).toBe('vuelve a casa');
    expect(RC.queHace({ nec: 'raro' as never, fase: 'ida' })).toBe('paseando');
  });
});
