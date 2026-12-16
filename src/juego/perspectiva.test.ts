import { describe, it, expect } from 'vitest';
import * as PV from './perspectiva';

describe('vista en tercera persona (v0.83)', () => {
  const p = PV.crear(800, 600);
  it('usa todas las filas del dibujo plano y lo de abajo se ve más grande', () => {
    expect(p.v[p.cielo]).toBe(0);
    expect(p.v[599]).toBeGreaterThan(590);
    expect(p.k[599]).toBeGreaterThan(1);
    expect(p.k[p.cielo]).toBeLessThan(1);
    for (let y = p.cielo + 1; y < 600; y++) expect(p.v[y]).toBeGreaterThan(p.v[y - 1]);
  });
  it('el ratón: el centro de la pantalla sigue en el centro y el cielo no es suelo', () => {
    expect(PV.aPlano(p, 400, 300)!.x).toBeCloseTo(400);
    expect(PV.aPlano(p, 0, 5)).toBeNull();
    const q = PV.aPlano(p, 100, 500)!; // cerca: menos desplazamiento horizontal en el dibujo plano
    expect(q.x).toBeGreaterThan(100);
    expect(PV.filaDe(p, q.y)).toBeCloseTo(500, -1);
  });
});
