import { describe, expect, it } from 'vitest';
import * as ESC from './escala';
describe('zoom continuo de la vista 3D', () => {
  it('va y vuelve entre el zoom del juego y los píxeles por casilla, sin saltos', () => { let antes = 0; for (let s = 2; s < 300; s *= 1.07) { const k = ESC.pixeles(s); expect(k).toBeGreaterThan(antes); expect(ESC.zoomDe(k) / s).toBeCloseTo(1, 1); antes = k; } });
  it('de lejos la cámara no se puede tumbar tanto como de cerca', () => { expect(ESC.altoMinimo(900, 12)).toBeGreaterThan(ESC.altoMinimo(900, 90)); expect(ESC.altoMinimo(900, 90)).toBeLessThan(ESC.ALTO_MAXIMO); });
});
