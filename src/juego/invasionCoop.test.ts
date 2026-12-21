import { describe, it, expect } from 'vitest';
import * as I from './invasionCoop';
import * as EG from './eventosGlobales';

describe('invasión cooperativa', () => {
  it('los tramos suben y el premio se acumula', () => {
    expect(I.TRAMOS.map((t) => t.meta)).toEqual([10, 30, 60, 120]);
    expect(I.tramosAlcanzados(9)).toBe(0);
    expect(I.tramosAlcanzados(10)).toBe(1);
    expect(I.tramosAlcanzados(500)).toBe(4);
    expect(I.premioDe(0, 1)).toEqual({ oro: 400 });
    expect(I.premioDe(1, 3)).toEqual({ oro: 4200, hierro: 1100 });
    expect(I.premioDe(3, 3)).toEqual({});
  });
  it('el bloque coincide con el del evento global', () => {
    for (let b = 100; b < 400; b++) {
      const g = EG.globalEn(I.inicioBloque(b) + 60000);
      if (g) { expect(g.desde).toBe(I.inicioBloque(b)); expect(I.bloqueDe(g.desde)).toBe(b); expect(I.bloqueDe(g.hasta - 1)).toBe(b); }
    }
  });
  it('cuándo se cobra y cuándo se puede aportar', () => {
    const b = 200, ini = I.inicioBloque(b);
    expect(I.sePuedeCobrar(b, ini + 5 * 60000)).toBe(false);
    expect(I.sePuedeCobrar(b, ini + EG.DURACION_G)).toBe(true);
    expect(I.sePuedeCobrar(b, ini + 3 * EG.BLOQUE_G)).toBe(false);
    expect(I.motivoNoAportar(ini + 60000, 0)).toBeNull();
    expect(I.motivoNoAportar(ini + 31 * 60000, 0)).toMatch(/terminó/);
    expect(I.motivoNoAportar(ini + 60000, I.MAX_APORTE)).toMatch(/máximo/);
  });
  it('texto de progreso', () => {
    expect(I.textoProgreso(4, 1)).toBe('4/10 hordas · tú 1');
    expect(I.textoProgreso(200, 7)).toMatch(/todos los tramos/);
  });
});
