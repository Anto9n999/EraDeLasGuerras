import { describe, it, expect } from 'vitest';
import * as AE from './aeropuerto';

describe('aeropuerto boreal', () => {
  it('la pista sale por el lado correcto y nunca tapa el edificio ni la puerta', () => {
    for (let rot = 0; rot < 4; rot++) {
      const b = { tipo: 'aeropuerto', x: 100, y: 100, rot }, p = AE.pistaDe(b);
      const [w, h] = rot % 2 ? [3, 6] : [6, 3];
      expect(p.w * p.h).toBe(AE.PISTA_LARGO * AE.PISTA_ANCHO);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) expect(AE.enPista(b, b.x + i, b.y + j)).toBe(false);
      // la puerta (fila de debajo) queda libre
      for (let i = 0; i < w; i++) expect(AE.enPista(b, b.x + i, b.y + h)).toBe(false);
      // la pista toca el edificio
      const toca = [[p.x - 1, p.y], [p.x + p.w, p.y], [p.x, p.y + p.h], [p.x, p.y - 1]].some(([x, y]) => x >= b.x && x < b.x + w && y >= b.y && y < b.y + h);
      const tocaV = rot % 2 === 1 && p.y + p.h === b.y;
      expect(toca || tocaV).toBe(true);
    }
  });
  it('sólo el aeropuerto tiene pista', () => {
    expect(AE.enPista({ tipo: 'hangar', x: 0, y: 0 }, 6, 1)).toBe(false);
    expect(AE.enPista({ tipo: 'aeropuerto', x: 0, y: 0 }, 6, 1)).toBe(true);
  });
  it('convoy: más cruceros, más carga; sin escolta pierde una parte, con escolta llega entero', () => {
    expect(AE.multConvoy(0)).toBe(0);
    expect(AE.multConvoy(1)).toBe(1);
    expect(AE.multConvoy(9)).toBe(2);
    expect(AE.escoltaNecesaria(3)).toBe(2);
    const sin = AE.cargaConvoy({ cuarzo: 100 }, 1, 0), con = AE.cargaConvoy({ cuarzo: 100 }, 1, 1);
    expect(sin.perdido).toBe(true); expect(sin.llega.cuarzo).toBe(70);
    expect(con.perdido).toBe(false); expect(con.llega.cuarzo).toBe(100);
    expect(AE.cargaConvoy({ cuarzo: 100 }, 0, 0).llega).toEqual({});
  });
});
