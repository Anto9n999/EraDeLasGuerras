import { describe, it, expect } from 'vitest';
import { T } from '../mundo/mundo';
import { bajada, danoCaida, alturaSalto } from './salto';
// una meseta (nivel 3) al norte; el borde de roca en y 10 y 11; abajo, nivel 1
const tipo = (_x: number, y: number) => { const j = Math.floor(y); return j === 10 || j === 11 ? T.ACANTILADO : T.PRADERA; }, nivel = (_x: number, y: number) => (Math.floor(y) <= 11 ? 3 : 1), pisa = (x: number, y: number) => tipo(x, y) !== T.ACANTILADO;
describe('tirarse por un acantilado (v0.99.412)', () => {
  it('desde arriba se cae al otro lado del borde', () => { const s = bajada(5.5, 9.6, 0, 1, tipo, nivel, pisa)!; expect(s.caida).toBe(2); expect(s.y).toBeGreaterThan(12); expect(s.y).toBeLessThan(13); expect(pisa(s.x, s.y)).toBe(true); });
  it('desde abajo no se puede subir, y lejos del borde no se salta', () => { expect(bajada(5.5, 12.4, 0, -1, tipo, nivel, pisa)).toBeNull(); expect(bajada(5.5, 7, 0, 1, tipo, nivel, pisa)).toBeNull(); expect(bajada(5.5, 9.6, 1, 0, tipo, nivel, pisa)).toBeNull(); });
  it('si abajo no se puede pisar, no salta', () => expect(bajada(5.5, 9.6, 0, 1, tipo, nivel, (x, y) => y < 12 && pisa(x, y))).toBeNull());
  it('caer poco no duele; caer mucho, sí, pero nunca mata', () => { expect(danoCaida(2)).toBe(0); expect(danoCaida(4)).toBeGreaterThan(0); expect(danoCaida(10)).toBeLessThan(0.5); expect(danoCaida(4, true)).toBe(0); });
  it('empieza y acaba a la altura del suelo', () => { expect(alturaSalto(0, 100, 20, 30)).toBeCloseTo(100); expect(alturaSalto(1, 100, 20, 30)).toBeCloseTo(20); });
});
