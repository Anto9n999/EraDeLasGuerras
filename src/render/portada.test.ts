import { describe, expect, it } from 'vitest';
import { aumento, camara, trama } from './portada';

describe('portada', () => {
  it('la escena tapa siempre su hueco, a escala entera', () => {
    for (const [W, H] of [[1366, 560], [390, 430], [844, 250], [2560, 1100]]) { const k = aumento(W, H, 576, 228); expect(Number.isInteger(k)).toBe(true); expect(576 * k).toBeGreaterThanOrEqual(W); expect(228 * k).toBeGreaterThanOrEqual(H); }
  });
  it('la cámara no se sale del dibujo', () => {
    for (const p of [-1, 0, 0.3, 1, 2]) for (const v of [true, false]) { const x = camara(p, 200, v); expect(x).toBeGreaterThanOrEqual(0); expect(x).toBeLessThanOrEqual(200); }
    expect(camara(0, 200, false)).toBe(0); expect(camara(1, 200, false)).toBe(200);
  });
  it('la trama empieza vacía y acaba llena', () => { expect(trama(0).some(Boolean)).toBe(false); expect(trama(1).every(Boolean)).toBe(true); expect(trama(0.5).filter(Boolean).length).toBe(8); });
});
