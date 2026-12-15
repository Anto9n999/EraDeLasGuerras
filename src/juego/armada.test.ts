import { describe, it, expect } from 'vitest';
import * as AR from './armada';
import { DEFU, ENTRENABLES } from './combate';

const base: AR.Progreso = { astillero: true, amarresLibres: 3, saberes: {}, mat: {}, era: 5, eraBarco: 2 };
describe('armada de guerra', () => {
  it('cada barco existe como unidad del astillero, y los de más tier pegan más', () => {
    for (const t of AR.ORDEN_BARCOS) { expect(DEFU[t].en).toBe('astillero'); expect(ENTRENABLES).toContain(t); }
    expect(DEFU.acorazado.vida).toBeGreaterThan(DEFU.crucero.vida);
    expect(DEFU.leviatan_eter.ataque).toBeGreaterThan(DEFU.acorazado.ataque);
    expect(DEFU.corbeta.vida).toBeGreaterThan(DEFU.tanque_pesado?.vida ?? 0);
  });
  it('tier 1 solo pide astillero y amarre', () => {
    expect(AR.motivoNo('corbeta', base)).toBeNull();
    expect(AR.motivoNo('corbeta', { ...base, astillero: false })).toMatch(/Astillero/);
    expect(AR.motivoNo('corbeta', { ...base, amarresLibres: 0 })).toMatch(/amarres/);
  });
  it('tier 2 pide saberes de islas y tier 3 materiales de las Reinadas', () => {
    expect(AR.motivoNo('crucero', base)).toMatch(/islas/);
    const s = { ...base, saberes: { tactica: 1, mar: 1 } as AR.Progreso['saberes'] };
    expect(AR.motivoNo('crucero', s)).toBeNull();
    expect(AR.motivoNo('acorazado', s)).toMatch(/Reinadas/);
    expect(AR.motivoNo('acorazado', { ...s, mat: { laton: 4, brea: 4 } })).toBeNull();
  });
  it('la flota limita quién sube y las máquinas necesitan transporte', () => {
    const tropas = Array.from({ length: 10 }, (_, i) => ({ tipo: i < 2 ? 'tanque' : 'soldado' }));
    const maq = (t: string) => t === 'tanque';
    const a = AR.quienSube(tropas, [], maq);
    expect(a.suben.length).toBe(AR.PLAZAS_REY); expect(a.suben.some((u) => u.tipo === 'tanque')).toBe(false);
    const b = AR.quienSube(tropas, ['transporte'], maq);
    expect(b.suben.length).toBe(10); expect(b.quedan.length).toBe(0);
    expect(AR.zepelines(['portazepelines', 'leviatan_eter'])).toBe(3);
    expect(AR.amarres(7)).toBe(2);
  });
});
describe('bombardeo, puertos avanzados y asaltos', () => {
  it('el tier 3 bombardea mucho más fuerte que el tier 1', () => {
    expect(AR.danoSalva('acorazado', 110)).toBeGreaterThan(AR.danoSalva('corbeta', 32) * 5);
    expect(AR.objetivoSalva({ x: 0, y: 0 }, [{ x: 30, y: 0 }, { x: 10, y: 0 }, { x: 5, y: 5 }])).toEqual({ x: 5, y: 5 });
    expect(AR.objetivoSalva({ x: 0, y: 0 }, [{ x: 30, y: 0 }])).toBeNull();
  });
  it('solo las islas conquistadas son puerto avanzado', () => {
    const l = { clave: 'a', x: 0, y: 0, rx: 20, ry: 10 };
    expect(AR.puertoAvanzado(25, 0, [l], [])).toBeNull();
    expect(AR.puertoAvanzado(25, 0, [l], ['a'])).toBe(l);
    expect(AR.puertoAvanzado(60, 0, [l], ['a'])).toBeNull();
  });
  it('los piratas queman muelles y la flota de asalto crece con la era', () => {
    const d: Record<number, number> = {};
    expect(AR.quemarMuelles(d, [1, 2], 10, 5, 100)).toEqual([]);
    expect(AR.quemarMuelles(d, [1], 10, 5, 100)).toEqual([1]);
    expect(d[2]).toBe(50);
    expect(AR.flotaAsalto(4, 4).length).toBeGreaterThan(AR.flotaAsalto(2, 0).length);
    expect(AR.flotaAsalto(4, 0)).toContain('fragata_pirata');
  });
});
