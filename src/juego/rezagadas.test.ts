import { describe, it, expect } from 'vitest';
import * as RZG from './rezagadas';
const casa = { x: 0, y: 0, radio: 15 };
const u = (x: number, extra: Partial<RZG.Rezagada> = {}): RZG.Rezagada => ({ id: 1, bando: 'rey', vida: 10, x, y: 0, ...extra });
const pasa = (l: RZG.Rezagada[], rey: { x: number; y: number }, seg: number, mover = 0) => { let salen = 0, llegan = 0; for (let t = 0; t < seg; t++) { const r = RZG.tick(l, rey, casa, 1); salen += r.salen.length; llegan += r.llegan.length; for (const q of l) q.x -= mover; } return { salen, llegan }; };
describe('tropas rezagadas (C004)', () => {
  it('atascadas a miles de casillas vuelven a casa una vez', () => { expect(pasa([u(28000)], { x: 5, y: 0 }, RZG.PACIENCIA + 241)).toEqual({ salen: 1, llegan: 1 }); });
  it('si van acercándose, se las deja andar', () => { expect(pasa([u(2000)], { x: 5, y: 0 }, 300, 2)).toEqual({ salen: 0, llegan: 0 }); });
  it('ni las de casa ni las que están en el sitio de su orden', () => {
    expect(pasa([u(20), u(3000, { orden: { x: 3000, y: 5 } })], { x: 9000, y: 0 }, 400)).toEqual({ salen: 0, llegan: 0 });
  });
  it('si el Rey vuelve a por ellas, dejan de regresar', () => { const l = [u(3000)]; pasa(l, { x: 0, y: 0 }, 40); expect(l[0].lejos?.llega).toBeDefined(); pasa(l, { x: 2950, y: 0 }, 1); expect(l[0].lejos).toBeUndefined(); });
});
