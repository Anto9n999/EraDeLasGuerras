import { describe, it, expect } from 'vitest';
import * as TP from './trenPolar';
import * as RH from './reinosHielo';

describe('tren polar (v0.99.155)', () => {
  it('sin locomotora no arranca; vacío va rápido y con demasiado peso se para', () => {
    const t = TP.nuevoTrenPolar();
    expect(TP.arrancaPolar(t)).toBe(false);
    t.loco = true;
    expect(TP.cicloPolar(t)).toBe(TP.LOCO_POLAR.t0);
    t.vagones = ['mercancias', 'mercancias', 'mercancias'];
    expect(TP.cicloPolar(t)).toBeGreaterThan(TP.LOCO_POLAR.t0);
    t.vagones = ['blindado', 'blindado', 'blindado', 'blindado', 'artillado'];
    expect(TP.arrancaPolar(t)).toBe(false);
  });
  it('recoge por turnos de varias colonias hasta la capacidad', () => {
    const a = { marfil: 10, petroleo: 3 }, b = { escarcha: 10 };
    const out = TP.recoger([a, b], 12);
    expect(Object.values(out).reduce((x, y) => x + (y ?? 0), 0)).toBe(12);
    expect(out.escarcha).toBeGreaterThanOrEqual(4);
    expect(TP.recoger([{ marfil: 2 }], 20)).toEqual({ marfil: 2 });
  });
  it('colonos aceleran las colonias (tope 3 coches) y las cisternas sólo traen petróleo con la colonia del mamut', () => {
    const t = { ...TP.nuevoTrenPolar(), loco: true, vagones: ['colonos', 'colonos', 'colonos', 'colonos', 'cisterna'] as TP.TipoVagonPolar[] };
    expect(TP.multColonias(t)).toBe(1.75);
    expect(TP.petroleoViaje(t, false)).toBe(0);
    expect(TP.petroleoViaje(t, true)).toBe(2);
    const c: RH.ColoniaHielo = { reino: 'mamut', x: 0, y: -9000, alm: {}, t: 0 };
    RH.producirColonia(c, RH.PERIODO_COLONIA * 1000, 2);
    expect(c.alm.marfil).toBe(2);
  });
  it('los blindados bajan el riesgo de asalto y la escolta rechaza más', () => {
    const t = { ...TP.nuevoTrenPolar(), loco: true, vagones: ['mercancias', 'mercancias'] as TP.TipoVagonPolar[] };
    const sin = TP.riesgoPolar(t);
    expect(sin).toBeGreaterThan(0);
    t.vagones.push('blindado');
    expect(TP.riesgoPolar(t)).toBeCloseTo(sin / 3);
    expect(TP.asaltoPolar(t, 0, 0.4)).toBe('rechazado');
    expect(TP.asaltoPolar(t, 0.99, 0)).toBe('nada');
  });
  it('normaliza partidas viejas y quita vagones raros', () => {
    expect(TP.normalizarTrenPolar(undefined)).toEqual({ loco: false, vagones: [], prox: 0 });
    expect(TP.normalizarTrenPolar({ loco: true, vagones: ['mercancias', 'xx' as never] }).vagones).toEqual(['mercancias']);
  });
});
