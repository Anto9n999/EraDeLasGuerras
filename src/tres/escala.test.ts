import { describe, expect, it } from 'vitest';
import * as ESC from './escala';
describe('zoom continuo de la vista 3D', () => {
  it('va y vuelve entre el zoom del juego y los píxeles por casilla, sin saltos', () => { let antes = 0; for (let s = 2; s < 300; s *= 1.07) { const k = ESC.pixeles(s); expect(k).toBeGreaterThan(antes); expect(ESC.zoomDe(k) / s).toBeCloseTo(1, 1); antes = k; } });
  it('la cámara se puede tumbar casi igual a cualquier distancia, sin zonas que obliguen a mirar desde arriba ni saltos', () => { let antes = ESC.altoMinimo(900, 0.05); for (let k = 0.05; k < 400; k *= 1.05) { const a = ESC.altoMinimo(900, k); expect(a).toBeLessThan(0.3); expect(a).toBeGreaterThan(0.1); expect(Math.abs(a - antes)).toBeLessThan(0.02); antes = a; } expect(ESC.altoMinimo(900, 90)).toBeLessThan(ESC.altoMinimo(900, 12)); });
  it('la cámara arranca y frena poco a poco y acaba parada, igual a 30 que a 144 fotogramas por segundo', () => { const corre = (fps: number) => { let v = 0, x = 0; for (let i = 0; i < fps; i++) { v = ESC.empuje(v, 900, 1 / fps); x += v / fps; } const p = v; for (let i = 0; i < fps * 2; i++) { v = ESC.empuje(v, 0, 1 / fps); x += v / fps; } return { p, v, x }; }, a = corre(30), b = corre(144); expect(a.p).toBeGreaterThan(880); expect(a.v).toBe(0); expect(b.v).toBe(0); expect(Math.abs(a.x - b.x) / b.x).toBeLessThan(0.05); });
});
