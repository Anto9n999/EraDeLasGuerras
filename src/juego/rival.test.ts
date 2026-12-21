import { describe, it, expect } from 'vitest';
import * as RV from './rival';
describe('Rey Rival', () => {
  it('tiene nombre fijo por semilla y avisa antes de atacar', () => {
    const r = RV.nuevo('Melinas'); expect(RV.nuevo('Melinas').nombre).toBe(r.nombre);
    expect(RV.tick(r, 10, true)).toBeNull(); expect(RV.tick(r, RV.PRIMERO_S, true)).toBe('carta');
    expect(RV.tick(r, RV.CARTA_ANTES_S, false)).toBeNull(); expect(RV.tick(r, 0, true)).toBe('asalto');
  });
  it('huye dos veces, a la tercera cae preso; si le ejecutas vuelve su heredero', () => {
    const r = RV.nuevo('X'); r.fase = 'asalto';
    expect(RV.cae(r)).toBe(false); expect(r.nivel).toBe(2); expect(r.memoria.at(-1)).toContain('huir');
    r.fase = 'asalto'; expect(RV.cae(r)).toBe(false); r.fase = 'asalto'; expect(RV.cae(r)).toBe(true); expect(r.fase).toBe('preso');
    RV.decidir(r, 'ejecutado'); const h = RV.heredero(r, 'X')!; expect(h.nombre).toContain('heredero'); expect(h.memoria[0]).toContain('ejecutaste');
    RV.decidir(h, 'perdonado'); expect(RV.heredero(h, 'X')).toBeNull();
  });
  it('la carta recuerda lo que has hecho', () => {
    const r = RV.nuevo('Y'); RV.recordar(r, 'saqueaste una ciudad');
    const t = RV.carta(r, { titulo: 'el Cruel', clase: 'Guerrero', ciudad: 'Melinas', vocacion: null, era: 1 }, 0);
    expect(t).toContain('saqueaste una ciudad'); expect(t).toContain(r.nombre);
    expect(RV.normalizar({ ...r, fase: 'asalto' }, 'Y').fase).toBe('carta');
    expect(RV.tropas(r, 3).n).toBeGreaterThan(RV.tropas(r, 1).n);
  });
});
