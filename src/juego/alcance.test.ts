import { describe, expect, it } from 'vitest';
import * as ALC from './alcance';

describe('v0.99.498 (H704): los obreros tienen que poder llegar a la puerta', () => {
  const cerco = (x: number, y: number) => Math.max(Math.abs(x - 100), Math.abs(y - 100)); // un hoyo de 9×9 rodeado de barranco
  const pisable = (x: number, y: number) => cerco(x, y) !== 5 && cerco(x, y) !== 6;
  it('dentro de un hoyo no llegan; fuera sí; si el castillo está en el mismo hoyo, también', () => {
    const a = ALC.crear(pisable, () => [{ x: 0, y: 0 }]); expect(a.llega(100, 100)).toBe(false); expect(a.llega(120, 100)).toBe(true);
    expect(ALC.crear(pisable, () => [{ x: 98, y: 98 }]).llega(102, 102)).toBe(true);
  });
  it('si se abre un paso, vale al olvidar lo mirado; y lo mirado no se repite', () => {
    let paso = false, n = 0; const a = ALC.crear((x, y) => (n++, pisable(x, y) || (paso && y === 100)), () => []); expect(a.llega(100, 100)).toBe(false);
    const antes = n; a.llega(101, 100); expect(n - antes).toBeLessThan(40); paso = true; expect(a.llega(100, 100)).toBe(false); a.olvidar(); expect(a.llega(100, 100)).toBe(true);
  });
  it('no cuenta el suelo que tapará el propio edificio', () => { expect(ALC.crear((x, y) => x === 5 && y === 5, () => [{ x: 5.5, y: 5.5 }]).llega(5.5, 5.5, () => true)).toBe(false); });
  it('H103: una puerta encerrada dice qué la cierra; abierta, nada', () => {
    const cajas: [number, number, number, number, number][] = [[59, 54, 43, 2, 2], [55, 56, 45, 2, 2], [67, 54, 46, 2, 2], [69, 51, 45, 3, 2]], ed = (x: number, y: number) => cajas.find(([, a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h)?.[0] ?? null;
    const muro = (x: number, y: number) => x === 53 && y === 44, pis = (x: number, y: number) => ed(x, y) === null && !muro(x, y), r = ALC.rincon(55, 45.2, pis, ed)!;
    expect(r.casillas.sort()).toEqual([[54, 45], [55, 45]]); expect(r.cierran.sort()).toEqual([55, 59, 67, 69]); expect(ALC.rincon(53.5, 42.5, pis, ed)).toBeNull();
  });
});
