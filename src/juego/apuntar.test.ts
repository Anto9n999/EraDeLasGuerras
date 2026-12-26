import { describe, expect, it } from 'vitest';
import { elegir } from './apuntar';

describe('v0.99.499 (H048): a quién va el golpe', () => {
  const r = { x: 0, y: 0 }, atras = { x: -1, y: 0 }, delante = { x: 1.6, y: 0 }, E: [number, number] = [1, 0];
  it('sin dirección (botón del móvil), pega al que tiene pegado a la espalda', () => { expect(elegir([atras], r, E, 1.8, true)!.u).toBe(atras); expect(elegir([delante, atras], r, E, 1.8, true)!.u).toBe(atras); });
  it('a igual distancia, el de delante; y a la espalda, solo si llega', () => { const d = { x: 1, y: 0 }; expect(elegir([atras, d], r, E, 1.8, true)!.u).toBe(d); expect(elegir([{ x: -3, y: 0 }], r, E, 1.8, true)).toBeNull(); });
  it('con dirección (ratón), igual que antes: lo de la espalda no cuenta', () => { expect(elegir([atras], r, E, 1.8)).toBeNull(); expect(elegir([atras, delante], r, E, 1.8)!.u).toBe(delante); });
});
