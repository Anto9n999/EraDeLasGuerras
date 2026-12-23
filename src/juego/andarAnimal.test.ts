import { describe, expect, it } from 'vitest';
import { andar, mirar, nervios, type Andar } from './andarAnimal';

const nuevo = (x = 0, y = 0): Andar => ({ x, y, hx: x, hy: y, flip: false });
describe('cómo andan los animales', () => {
  it('llega a su sitio y se para sin temblar', () => {
    const a = nuevo(); for (let i = 0; i < 300; i++) andar(a, 5, 2, 1.5, 1 / 30, () => true);
    expect(Math.hypot(a.x - 5, a.y - 2)).toBeLessThan(0.1); expect(andar(a, 5, 2, 1.5, 1 / 30, () => true)).toBeLessThan(0.01);
  });
  it('rodea una pared y nunca la pisa', () => {
    const pisa = (x: number, y: number) => !(x > 2 && x < 3 && y > -0.9 && y < 0.7), a = nuevo(); let giros = 0, f = a.flip;
    for (let i = 0; i < 600; i++) { const x = a.x; andar(a, 6, 0, 1.6, 1 / 30, pisa); mirar(a, a.x < x, 1 / 30); expect(pisa(a.x, a.y)).toBe(true); if (a.flip !== f) { giros++; f = a.flip; } }
    expect(a.x).toBeGreaterThan(5.5); expect(giros).toBeLessThanOrEqual(3);
  });
  it('ante una muralla larga desiste sin temblar', () => {
    const pisa = (x: number) => x < 2, a = nuevo(); let giros = 0, f = a.flip;
    for (let i = 0; i < 900; i++) { const x = a.x, lejos = a.hx === 0; andar(a, lejos ? 8 : a.hx, lejos ? 0 : a.hy, 1.6, 1 / 30, pisa); mirar(a, a.x < x, 1 / 30); if (a.flip !== f) { giros++; f = a.flip; } }
    expect(a.hx).not.toBe(0); expect(giros).toBeLessThanOrEqual(12);
  });
  it('encerrado, se rinde y se queda allí tranquilo', () => {
    const a = nuevo(); for (let i = 0; i < 120; i++) andar(a, 9, 9, 1.6, 1 / 30, (x, y) => Math.abs(x) < 0.15 && Math.abs(y) < 0.15);
    expect(Math.abs(a.x)).toBeLessThan(0.15); expect(a.hx).toBeCloseTo(a.x, 1);
  });
  it('con el Rey justo en el límite no cambia de idea a cada instante', () => {
    const a = nuevo(); let cambios = 0, e = '';
    for (let i = 0; i < 600; i++) { const n = nervios(a, 5.5 + Math.sin(i / 3) * 0.6, 5.5, false, 1 / 30); if (n !== e) { cambios++; e = n; } }
    expect(cambios).toBeLessThanOrEqual(2);
    a.x = 6; expect(nervios(a, 20, 5.5, false, 0.1)).toBe('quieto'); expect(a.hx).toBe(6); // ese sitio pasa a ser su casa
    for (let i = 0; i < 40; i++) nervios(a, 20, 5.5, false, 0.1); expect(nervios(a, 20, 5.5, false, 0.1)).toBe('tranquilo');
  });
  it('no parpadea al mirar a un lado y a otro', () => { const a = nuevo(); let n = 0; for (let i = 0; i < 100; i++) { const f = a.flip; mirar(a, i % 2 === 0, 1 / 30); if (a.flip !== f) n++; } expect(n).toBe(0); });
});
