import { describe, it, expect } from 'vitest';
import * as ASL from './asaltadores';
import { DEFU } from './combate';
import * as MI from './minerales';

describe('asaltadores de caminos (v0.99.348)', () => {
  it('14 asaltadores con ficha de combate, 6 de la Z1 y 8 de la Z3', () => {
    expect(ASL.ORDEN_ASALTADORES.length).toBe(14);
    for (const t of ASL.ORDEN_ASALTADORES) expect(DEFU[t].nombre).toBe(ASL.ASALTADORES[t].nombre);
    expect(ASL.ORDEN_ASALTADORES.filter((t) => ASL.ASALTADORES[t].zonaA === 1).length).toBe(6);
  });
  it('los de la Z3 son mucho más peligrosos que los de la Z1', () => {
    const media = (z: 1 | 3) => { const l = ASL.ORDEN_ASALTADORES.filter((t) => ASL.ASALTADORES[t].zonaA === z); return l.reduce((a, t) => a + ASL.ASALTADORES[t].vida * ASL.ASALTADORES[t].ataque, 0) / l.length; };
    expect(media(3)).toBeGreaterThan(media(1) * 8);
    const med = (z: 1 | 3) => { const l = ASL.bandasDe(z, 5).map((b) => ASL.fuerza(b, 5)); return l.reduce((a, x) => a + x, 0) / l.length; };
    expect(med(3)).toBeGreaterThan(med(1) * 0.8); // v0.99.460 (C019): pocas pero duras; antes eran imposibles
  });
  it('solo salen en la Z1 y la Z3, y en la Z3 van más espaciados', () => {
    expect(ASL.zonaAsalto(1000, 1000)).toBe(1);
    expect(ASL.zonaAsalto(40000, 1000)).toBe(3);
    expect(ASL.zonaAsalto(-500, 1000)).toBe(0);
    expect(ASL.espera(3, 0)).toBeGreaterThanOrEqual(420); expect(ASL.bandasDe(3, 4).some((b) => b.id === 'hueste')).toBe(false); expect(ASL.bandasDe(3, 5).some((b) => b.id === 'hueste')).toBe(true);
  });
  it('bandas por era y botín con minerales exclusivos de su zona', () => {
    expect(ASL.bandasDe(1, 1).length).toBe(2);
    expect(ASL.bandasDe(1, 3).length).toBe(4);
    for (let i = 0; i < 20; i++) { const b = ASL.elegir(3, 1, i / 20); expect(b.zona).toBe(3); }
    for (const b of ASL.BANDAS) {
      const p = ASL.botin(b, 3, 0.5);
      expect(MI.MINERALES[p.mineral].zona).toBe(b.zona);
      expect(p.oro).toBeGreaterThan(b.oro);
      for (const t of ASL.tropas(b)) expect(ASL.ASALTADORES[t].zonaA).toBe(b.zona);
    }
    expect(ASL.botin(ASL.BANDA.hueste, 1, 0).oro).toBeGreaterThan(ASL.botin(ASL.BANDA.cabecilla, 1, 0).oro * 4);
  });
  it('las bandas de la Z3 se pueden vencer: la fuerza no se dispara con la era (C019)', () => {
    for (const b of ASL.BANDAS.filter((q) => q.zona === 3)) for (const era of [2, 3, 4, 5]) expect(ASL.multEra(b, era), b.id + era).toBeLessThan(1.4);
  });
});
