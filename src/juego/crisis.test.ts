import { describe, it, expect } from 'vitest';
import * as CR from './crisis';

const foto = (o: Partial<CR.Foto> = {}): CR.Foto => ({ pob: 50, dia: 5, estacion: 'verano', tiene: () => false, nivelAlmacen: 1, ...o });

describe('crisis de temporada', () => {
  it('no hay crisis al principio ni en ciudades pequeñas', () => {
    const e = CR.nuevo();
    expect(CR.tick(e, foto({ dia: 1 }), CR.CADA_S * 2, () => 0)).toBeNull();
    expect(CR.tick(e, foto({ pob: 10 }), CR.CADA_S * 2, () => 0)).toBeNull();
    expect(e.activa).toBeNull();
  });
  it('empieza una de la estación, dura y acaba sola', () => {
    const e = CR.nuevo();
    const r = CR.tick(e, foto(), CR.CADA_S, () => 0);
    expect(r?.suceso).toBe('empieza');
    expect(CR.CRISIS[e.activa!.id].estaciones).toContain('verano');
    expect(CR.efectos(e).comida).toBeLessThan(0);
    expect(CR.tick(e, foto(), 10_000)?.suceso).toBe('acaba');
    expect(e.superadas).toBe(1);
    expect(CR.efectos(e).comida).toBe(0);
  });
  it('los edificios adecuados la suavizan a la mitad y el remedio la acaba', () => {
    const e = CR.nuevo();
    e.activa = { id: 'plaga', queda: 100, suave: CR.suavizada('plaga', foto({ tiene: (t) => t === 'biblioteca' })) };
    expect(e.activa.suave).toBe(true);
    expect(CR.efectos(e).comida).toBeCloseTo(-0.2);
    expect(CR.remediar(e)).toBe(true);
    expect(e.activa).toBeNull();
    expect(CR.perdidaInicial('ratas', 1000, false)).toBe(250);
    expect(CR.suavizada('ratas', foto({ nivelAlmacen: 2 }))).toBe(true);
  });
});
