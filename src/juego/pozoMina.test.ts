import { describe, it, expect } from 'vitest';
import * as E from './economia';

describe('pozo de mina (v0.99.334)', () => {
  const ed = (id: number, colonia?: number) => ({ id, tipo: 'pozo_mina', x: 0, y: 0, nivel: 1, obra: 0, obraTotal: 1, asig: 0, factor: 1, ...(colonia !== undefined ? { colonia } : {}) }) as unknown as E.Edificio;
  it('la colonia solo está unida si hay pozo arriba y abajo', () => {
    const e = { edificios: [ed(1, 7)] } as unknown as E.Economia;
    expect(E.pozoUnido(e, 7)).toBe(false);
    e.edificios.push(ed(2));
    expect(E.pozoUnido(e, 7)).toBe(true);
    expect(E.pozoUnido(e, 8)).toBe(false);
    expect(E.POZO_MULT).toBeGreaterThan(1);
  });
  it('es de la Era Subterránea y está en el menú de minas', () => {
    expect(E.DEF.pozo_mina.era).toBe(4);
    expect(E.ORDEN_ED).toContain('pozo_mina');
  });
});
