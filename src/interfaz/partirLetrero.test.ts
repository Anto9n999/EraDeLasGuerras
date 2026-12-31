import { describe, it, expect } from 'vitest';
import { partir, pila, chocan } from './partirLetrero';
const mide = (t: string) => t.length * 7;
describe('letreros en pantalla estrecha (H119)', () => {
  const t = 'Necesita 3 trabajadores y no tienes ninguno libre (te faltan 3): rendirá menos hasta que lleguen';
  it('todo cabe en el ancho y no se pierde ninguna palabra', () => { const l = partir(t, 366, mide); expect(l.length).toBe(2); expect(l.every((x) => mide(x) <= 366)).toBe(true); expect(l.join(' ')).toBe(t); });
  it('lo que ya cabe no se toca, y no queda una palabra suelta', () => { expect(partir('Granja', 366, mide)).toEqual(['Granja']); expect(Math.min(...partir(t, 600, mide).map((x) => x.length))).toBeGreaterThan(30); });
  it('se apilan hacia arriba, sin salirse por el techo', () => { expect(pila(3, 200, 20, 90)).toEqual([160, 180, 200]); expect(pila(3, 110, 20, 90)).toEqual([100, 120, 140]); expect(chocan({ x0: 0, y0: 0, x1: 10, y1: 10 }, { x0: 5, y0: 9, x1: 20, y1: 20 })).toBe(true); });
});
