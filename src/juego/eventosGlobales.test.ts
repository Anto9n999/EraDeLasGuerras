import { describe, it, expect } from 'vitest';
import * as EG from './eventosGlobales';
import * as B from './bestias';
import * as C from './combate';

describe('eventos globales (v0.49)', () => {
  it('salen del reloj: el mismo instante da el mismo evento a todos, duran 20 min y caben en su bloque', () => {
    let vistos = 0;
    const ids = new Set<string>();
    for (let t = Date.UTC(2026, 0, 1); t < Date.UTC(2026, 1, 1); t += 10 * 60 * 1000) {
      const g = EG.globalEn(t);
      expect(EG.globalEn(t)?.ev.id).toBe(g?.ev.id);
      if (g) { vistos++; ids.add(g.ev.id); expect(g.hasta - g.desde).toBe(EG.DURACION_G); expect(t).toBeGreaterThanOrEqual(g.desde); expect(t).toBeLessThan(g.hasta); }
    }
    expect(vistos).toBeGreaterThan(50);
    expect(ids.size).toBe(EG.GLOBALES.length);
  });
  it('avisa del próximo evento', () => {
    const t = Date.UTC(2026, 5, 1);
    const p = EG.proximoGlobal(t)!;
    expect(p.desde).toBeGreaterThan(t);
    expect(EG.globalEn(p.desde)?.ev.id).toBe(p.ev.id);
  });
  it('sin evento, todo neutro; la luna de sangre trae más bestias raras', () => {
    expect(EG.efectosGlobal(null)).toEqual({ horda: 1, botin: 1, rareza: 1, fiereza: 1, manada: 0, repoblar: 1 });
    const luna = EG.GLOBALES.find((g) => g.id === 'luna_sangre')!;
    expect(B.rarezaSalvaje(0.3, EG.efectosGlobal(luna).rareza)).toBe(1);
    expect(B.rarezaSalvaje(0.3)).toBe(0);
  });
  it('la gran invasión hace hordas más grandes', () => {
    const cuenta = (global?: EG.EfectosGlobal) => {
      const c = C.nuevoCombate();
      c.horda.proxima = 0;
      C.actualizarCombate(c, { rey: { x: 5000, y: 5000 }, ciudad: { x: 5000, y: 5000, radio: 10, nivel: 1 }, torres: [], cuartel: null, transitable: () => true, ahora: 0, global }, 0.1);
      return c.unidades.filter((u) => u.bando === 'horda').length;
    };
    const inv = EG.efectosGlobal(EG.GLOBALES.find((g) => g.id === 'gran_invasion'));
    expect(cuenta(inv)).toBeGreaterThan(cuenta());
  });
});
