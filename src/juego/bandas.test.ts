import { describe, it, expect } from 'vitest';
import * as BD from './bandas';
describe('bandas y mafias', () => {
  it('nacen con pobreza, crimen y poca policía; se previenen con policía', () => {
    expect(BD.caldo(30, 60, 0, 200)).toBe(true);
    expect(BD.caldo(30, 60, 5, 200)).toBe(false);
    expect(BD.caldo(70, 60, 0, 200)).toBe(false);
    const s = BD.nuevasBandas(); let nace = false;
    for (let t = 0; t < 200 && !nace; t++) nace = BD.tick(s, 1, t, true);
    expect(nace).toBe(true);
  });
  it('vencerla da botín y un respiro', () => {
    const s = BD.nuevasBandas(); s.activa = { x: 0, y: 0, robado: 400 };
    expect(BD.vencer(s, 100)).toBe(200);
    expect(BD.tick(s, 1000, 200, true)).toBe(false);
    expect(s.vencidas).toBe(1);
  });
});
