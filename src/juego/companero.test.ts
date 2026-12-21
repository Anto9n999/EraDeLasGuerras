import { describe, it, expect } from 'vitest';
import * as CP from './companero';
import { T } from '../mundo/mundo';
describe('compañero', () => {
  it('cada bioma da como mucho una cría', () => {
    const vistos = new Set<number>();
    for (const id of CP.IDS_COMP) for (const b of CP.COMPANEROS[id].biomas) { expect(vistos.has(b)).toBe(false); vistos.add(b); }
    expect(CP.deBioma(T.BOSQUE)).toBe('lobo'); expect(CP.deBioma(T.PROFUNDO)).toBeNull();
  });
  it('se adopta una vez, crece hasta el nivel 10 y su bono sube', () => {
    const s = CP.nuevo();
    expect(CP.adoptar(s, 'lobo')).toBe(true); expect(CP.adoptar(s, 'lobo')).toBe(false); expect(s.activo).toBe('lobo');
    const c = s.tengo.lobo!;
    expect(CP.crecer(c, 40)).toBe(1); expect(c.nivel).toBe(2);
    CP.crecer(c, 1e6); expect(c.nivel).toBe(CP.NIVEL_MAX); expect(CP.crecer(c, 100)).toBe(0);
    expect(CP.bonoDe(s, 'dano')).toBeGreaterThan(CP.bono('lobo', 1)); expect(CP.bonoDe(s, 'vista')).toBe(0);
  });
  it('normaliza partidas raras', () => {
    const s = CP.normalizar({ tengo: { lobo: { nivel: 99, xp: -3 }, nada: { nivel: 1, xp: 0 } } as never, activo: 'zorro' });
    expect(s.tengo.lobo).toEqual({ nivel: 10, xp: 0 }); expect(s.activo).toBeNull(); expect(Object.keys(s.tengo)).toEqual(['lobo']);
  });
});
