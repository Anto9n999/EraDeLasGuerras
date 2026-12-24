import { describe, expect, it } from 'vitest';
import * as M from './mercado';
import * as E from './economia';

describe('Mercado global', () => {
  it('es igual para todos a la misma hora y se queda en el rango', () => {
    const t = Date.UTC(2026, 11, 13, 12, 0);
    for (const r of E.RECURSOS) {
      expect(M.factorGlobal(r, t)).toBe(M.factorGlobal(r, t + 1000));
      for (let n = 0; n < 500; n++) {
        const f = M.factorEn(r, n);
        expect(f).toBeGreaterThanOrEqual(M.MIN);
        expect(f).toBeLessThanOrEqual(M.MAX);
      }
    }
    expect(M.factorGlobal('oro', t)).toBe(1);
  });
  it('los precios se mueven con el tiempo y no todos a la vez', () => {
    const vals = new Set<number>();
    for (let n = 0; n < 50; n++) vals.add(M.factorEn('hierro', n));
    expect(vals.size).toBeGreaterThan(10);
    expect(M.factorEn('hierro', 100)).not.toBe(M.factorEn('madera', 100));
  });
  it('comprar y vender usan la cotización', () => {
    const eco = E.nuevaEconomia(), c: E.Ciudad = { nombre: 'P', x: 0, y: 0, radio: 14, nivel: 1 };
    eco.rec.oro = 1000;
    const antes = eco.rec.oro;
    expect(E.comerciar(eco, c, 'hierro', 50, true, 0.6)).toBe(true);
    expect(antes - eco.rec.oro).toBe(90); // 3 × 50 × 0,6
  });
  it('dice cuánto falta y la tendencia', () => {
    expect(M.minutosParaCambio(0)).toBe(10);
    expect(['▲', '▼', '=']).toContain(M.tendencia('comida', Date.now()));
    expect(M.etiqueta(0.7)).toBe('barato');
    expect(M.etiqueta(1.3)).toBe('caro');
  });
  it('la tendencia, con palabras (I041)', () => { expect([M.rumbo('▲'), M.rumbo('▼'), M.rumbo('=')]).toEqual(['subiendo', 'bajando', '']); });
});
