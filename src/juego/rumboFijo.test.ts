import { describe, it, expect } from 'vitest';
import * as RF from './rumboFijo';
describe('la flecha que se queda (H118)', () => {
  it('sigue hasta llegar', () => { expect(RF.llego({ x: 0, y: 0 }, { x: 0, y: 40 })).toBe(false); expect(RF.llego({ x: 0, y: 36 }, { x: 0, y: 40 })).toBe(true); });
  it('señala el castillo solo de lejos, y una vez', () => {
    const c = { x: 0, y: 0, radio: 14 }; expect(RF.aCasa({ x: 20, y: 0 }, c, [])).toBe(false); expect(RF.aCasa({ x: 40, y: 0 }, c, [null, { x: 80, y: 0 }])).toBe(true); expect(RF.aCasa({ x: 40, y: 0 }, c, [{ x: 2, y: 3 }])).toBe(false);
  });
  it('v0.99.538 (H126): la veta sin explorar lleva su clave para descubrirla al llegar; la vista, no', () => {
    expect(RF.destino({ x: 3, y: 4, clave: 'v' }, 'Arcilla', false)).toEqual({ x: 3.5, y: 4.5, nombre: 'Arcilla', clave: 'v' }); expect(RF.destino({ x: 3, y: 4, clave: 'v' }, 'Arcilla', true).clave).toBeUndefined();
  });
});
