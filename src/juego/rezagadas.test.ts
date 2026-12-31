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
  it('si el Rey muere lejos, los que iban con él se dan la vuelta ya, tardando lo suyo (H111)', () => {
    const l = [u(52000), u(52030, { orden: { x: 52030, y: 0 } }), u(20), u(40000)], r = RZG.sinRey(l, { x: 52010, y: 0 }, casa); expect(r).toEqual({ n: 2, min: 4 });
    expect(pasa(l.slice(0, 3), { x: 0, y: 0 }, 230)).toEqual({ salen: 0, llegan: 0 }); expect(pasa(l.slice(0, 3), { x: 0, y: 0 }, 12)).toEqual({ salen: 0, llegan: 2 });
    expect(RZG.sinRey([u(100)], { x: 100, y: 0 }, casa).n).toBe(0); // cerca de casa vuelven andando
    const v = [u(52000)]; RZG.sinRey(v, { x: 52000, y: 0 }, casa); pasa(v, { x: 51950, y: 0 }, 1); expect(v[0].lejos).toBeUndefined(); // si vuelve a por ellos, se quedan
  });
  it('si el Rey vuelve a por ellas, dejan de regresar', () => { const l = [u(3000)]; pasa(l, { x: 0, y: 0 }, 40); expect(l[0].lejos?.llega).toBeDefined(); pasa(l, { x: 2950, y: 0 }, 1); expect(l[0].lejos).toBeUndefined(); });
  it('v0.99.533: con el Rey bajo techo, las que ya volvían siguen llegando y nadie más se da la vuelta', () => {
    const l = [u(52000), u(3000)]; RZG.sinRey(l.slice(0, 1), { x: 52000, y: 0 }, casa); let n = 0; for (let t = 0; t < 300; t++) { const r = RZG.tick(l, { x: -6000, y: 37000 }, casa, 1, true); n += r.llegan.length; expect(r.salen.length).toBe(0); }
    expect(n).toBe(1); expect(l[1].lejos).toBeUndefined();
  });
});
