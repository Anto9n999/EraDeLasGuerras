import { describe, it, expect } from 'vitest';
import * as VC from './vecindario';

const base: VC.Contexto = { faltan: [], categoria: 'Casa', felicidad: 70, hambre: false, frio: false, humo: 0, horda: false, parado: false, fiesta: false };
describe('v0.99.2 vecinos', () => {
  it('v0.99.383: el dibujo de cada vecino va con su nombre y su era', () => {
    const dellas = new Set([3, 4, 5, 6, 11]), vistas = new Set<number>();
    for (let era = 1; era <= 5; era++) for (let i = 0; i < 400; i++) for (const campo of [false, true]) {
      const c = VC.claseVecino(i, era, campo); vistas.add(c);
      expect(dellas.has(c)).toBe(VC.esElla(i)); if (era < 4) expect(c).not.toBe(10);
    }
    expect(vistas.size).toBe(12);
  });
  it('cada vecino tiene siempre el mismo nombre, con el apodo en su género', () => {
    expect(VC.nombre(42)).toBe(VC.nombre(42));
    for (let i = 0; i < 200; i++) { const n = VC.nombre(i); if (/^(Berta|Urraca|Sancha) /.test(n)) expect(n).toMatch(/ la /); if (/^(Aldo|Ciro|Pelayo) /.test(n)) expect(n).toMatch(/ el /); }
  });
  it('el hambre y la horda pasan por delante de todo', () => {
    expect(VC.pensar({ ...base, hambre: true, faltan: ['agua'] }, 0.9).icono).toBe('🍞');
    expect(VC.pensar({ ...base, horda: true }, 0.9).icono).toBe('😱');
  });
  it('piensa en lo que le falta a su casa y, si no le falta nada, está contento', () => {
    expect(VC.pensar({ ...base, faltan: ['agua'] }, 0.1).icono).toBe('💧');
    expect(VC.pensar(base, 0.5).malo).toBe(false);
  });
});
