import { describe, expect, it } from 'vitest';
import { capasRey, colorearRey } from './retratoRey';
describe('retrato del Rey por capas (v0.99.436)', () => {
  const C = { pelo: '#c04a20', ropa: '#2a5a9a', piel: '#d8a070', ojos: '#3a78c8', metal: '#e8b020' };
  it('cada color clave toma el color elegido, y lo demás no se toca', () => {
    const d = new Uint8ClampedArray([0, 0, 128, 255, 0, 128, 0, 255, 128, 0, 128, 255, 128, 128, 0, 255, 0, 128, 128, 255, 255, 250, 230, 255, 26, 14, 20, 255, 0, 0, 128, 0]); colorearRey(d, C);
    expect([...d.slice(0, 20)]).toEqual([192, 74, 32, 255, 42, 90, 154, 255, 216, 160, 112, 255, 58, 120, 200, 255, 232, 176, 32, 255]); expect([...d.slice(20)]).toEqual([255, 250, 230, 255, 26, 14, 20, 255, 0, 0, 128, 0]);
  });
  it('las sombras son más oscuras y las luces más claras que el color elegido', () => {
    const d = new Uint8ClampedArray([0, 0, 60, 255, 0, 0, 128, 255, 0, 0, 230, 255]); colorearRey(d, C); expect(d[0]).toBeLessThan(d[4]); expect(d[4]).toBeLessThan(d[8]); expect(d[2]).toBeLessThan(d[10]);
  });
  it('las capas van en orden: peinado, marca, barba, complemento y corona (cuernos y diadema la sustituyen)', () => {
    expect(capasRey({})).toEqual(['pelo:corto', 'corona']); expect(capasRey({ peinado: 'largo', barba: 'barba', marca: 'pecas', complemento: 'parche' })).toEqual(['pelo:largo', 'marca:pecas', 'barba:barba', 'comp:parche', 'corona']); expect(capasRey({ complemento: 'cuernos' })).toEqual(['pelo:corto', 'comp:cuernos']);
  });
});

describe('la cabeza del Rey para la sala del trono (v0.99.494, H012)', () => {
  it('se queda con pelo, piel y ojos, y suelta el fondo y la ropa', async () => {
    const { mascaraCabeza } = await import('./retratoRey'); const T = 32, d = new Uint8ClampedArray(T * T * 4);
    const pon = (x: number, y: number, c: number[]) => d.set([...c, 255], (y * T + x) * 4);
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) pon(x, y, y > 24 ? [0, 128, 0] : [240, 220, 180]); // cortina y túnica
    for (let y = 6; y < 16; y++) for (let x = 10; x < 22; x++) pon(x, y, y < 9 ? [0, 0, 128] : [128, 0, 128]);
    pon(13, 12, [255, 255, 255]); // el blanco del ojo, rodeado de piel
    const m = mascaraCabeza(d, T), en = (x: number, y: number) => m[y * T + x] > 0;
    expect([en(12, 7), en(12, 11), en(13, 12)]).toEqual([true, true, true]); expect([en(2, 2), en(5, 12), en(15, 28)]).toEqual([false, false, false]);
  });
});
