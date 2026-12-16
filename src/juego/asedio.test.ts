import { describe, expect, it } from 'vitest';
import * as AS from './asedio';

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
