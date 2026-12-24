import { describe, expect, it } from 'vitest';
import { aumento, camara, encuadre, trama } from './portada';

describe('portada', () => {
  it('la escena tapa siempre su hueco, a escala entera', () => {
    for (const [W, H] of [[1366, 560], [390, 430], [844, 250], [2560, 1100]]) { const k = aumento(W, H, 576, 228); expect(Number.isInteger(k)).toBe(true); expect(576 * k).toBeGreaterThanOrEqual(W); expect(228 * k).toBeGreaterThanOrEqual(H); }
  });
  it('la cámara no se sale del dibujo', () => {
    for (const p of [-1, 0, 0.3, 1, 2]) for (const v of [true, false]) { const x = camara(p, 200, v); expect(x).toBeGreaterThanOrEqual(0); expect(x).toBeLessThanOrEqual(200); }
    expect(camara(0, 200, false)).toBe(0); expect(camara(1, 200, false)).toBe(200);
  });
  it('la trama empieza vacía y acaba llena', () => { expect(trama(0).some(Boolean)).toBe(false); expect(trama(1).every(Boolean)).toBe(true); expect(trama(0.5).filter(Boolean).length).toBe(8); });
  it('apaisada, la portada se ve de lado a lado y sin deformar', () => {
    for (const [W, H, d] of [[1366, 640, 1], [1920, 950, 1], [2560, 1300, 1], [844, 240, 3], [844, 240, 1], [1440, 780, 2]]) { const { k, poste } = encuadre(W, H, d); expect(Math.abs(k * d - Math.round(k * d))).toBeLessThan(1e-6); expect((W - 2 * poste) / k).toBeGreaterThanOrEqual(628 - 1); expect(poste).toBeLessThan(W * 0.16); }
  });
  it('de pie llena el hueco', () => { const { k, poste } = encuadre(390, 420, 3); expect(poste).toBe(0); expect(360 * k).toBeGreaterThanOrEqual(420); });
});
