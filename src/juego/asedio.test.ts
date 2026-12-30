import { describe, expect, it } from 'vitest';
import * as AS from './asedio';
import * as C from './combate';
import { enCastillo } from './escalas';
import { DASH, trozosPaso } from './rpg';

describe('asedio (v0.99.8)', () => {
  it('los especialistas llegan poco a poco: escaladores, luego voladores, luego transportes', () => {
    expect(AS.planAsedio(1, 1, 6)).toEqual({ arietes: 0, torres: 0, escaladores: 0, transportes: [], voladores: [] });
    expect(AS.planAsedio(2, 1, 8).escaladores).toBeGreaterThan(0);
    expect(AS.planAsedio(3, 1, 10).voladores[0].tipo).toBe('pterodactilo');
    const p = AS.planAsedio(6, 1, 20);
    expect(p.transportes.length).toBeGreaterThan(0);
    expect(p.transportes[0].tipo).toBe('globo_saurio');
    expect(AS.planAsedio(6, 3, 20).transportes[0]).toEqual({ tipo: 'aeronave_saurio', carga: 6 });
    expect(AS.planAsedio(6, 4, 20).voladores[0].tipo).toBe('wyvern');
  });
  it('un foso al lado hace que trepar la muralla tarde mucho más', () => {
    expect(AS.tiempoTrepa(true, 1)).toBeCloseTo(AS.tiempoTrepa(false, 1) * AS.TREPA_FOSO);
    expect(AS.tiempoTrepa(false, 5)).toBeLessThan(AS.tiempoTrepa(false, 1));
  });
  it('el escalador cae al otro lado del muro, si hay sitio', () => {
    // muro vertical en x = 5; el escalador viene por la izquierda
    const libre = (x: number) => Math.floor(x) !== 5;
    const p = AS.otroLado(3.5, 4.5, 5, 4, libre)!;
    expect(p[0]).toBeGreaterThan(6);
    expect(AS.otroLado(3.5, 4.5, 5, 4, () => false)).toBeNull();
  });
  it('los que bajan del globo caen en sitios pisables', () => {
    const libre = (x: number, y: number) => x > 0 && y > 0;
    const pts = AS.bajada(2, 2, 5, libre);
    expect(pts).toHaveLength(5);
    for (const [x, y] of pts) expect(libre(x, y)).toBe(true);
  });
  it('nivel de defensa', () => {
    expect(AS.nivelDefensa(false, 0, 0)).toBe(0);
    expect(AS.nivelDefensa(true, 2, 3)).toBe(3);
    expect(AS.TEXTO_DEFENSA).toHaveLength(4);
  });
});

describe('v0.99.528 (H100): nada cae dentro del muro del castillo', () => {
  it('la aeronave suelta a los suyos fuera, venga de donde venga y mire a donde mire la puerta', () => {
    for (const rot of [0, 1, 2, 3]) for (let k = 0; k < 8; k++) {
      const c = C.nuevoCombate(); c.horda.proxima = 1e9; const ci = { x: 5000, y: 5000, radio: 14, nivel: 4, rot }, a = (k / 8) * Math.PI * 2;
      C.crearUnidad(c, 'aeronave_saurio', 'horda', ci.x + Math.cos(a) * 14, ci.y + Math.sin(a) * 14, { horda: true, pasaje: [0, 0, 0, 0, 0, 0] } as Partial<C.Unidad>);
      const env: C.Entorno = { rey: { x: 5100, y: 5000 }, ciudad: ci, torres: [], cuartel: null, transitable: () => true, ahora: 0 }; let bajan: C.Unidad[] = [];
      for (let i = 0; i < 900 && !bajan.length; i++) { C.actualizarCombate(c, env, 1 / 30); bajan = c.unidades.filter((u) => u.horda && u.tipo !== 'aeronave_saurio'); }
      expect(bajan.length).toBeGreaterThan(2); for (const u of bajan) expect(enCastillo(ci, u.x, u.y, 0.5)).toBe(false);
    }
  });
  it('la esquiva se da a trozos más cortos que el muro más fino', () => { for (const dt of [1 / 60, 1 / 20, 0.1]) { const l = (DASH.dist / DASH.dur) * dt; expect(l / trozosPaso(l)).toBeLessThan(0.25); } expect(trozosPaso(0.05)).toBe(1); });
});
