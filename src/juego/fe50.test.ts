import { describe, it, expect } from 'vitest';
import * as F from './fe50';
import { DEF } from './economia';
import { MEJORAS } from './mejorasEra';
describe('fe ampliada', () => {
  it('hay 50 edificios, 10 por dominio, con nombres distintos', () => {
    expect(F.FE_IDS).toHaveLength(50); expect(new Set(F.FE_IDS.map((i) => F.FE[i].nombre)).size).toBe(50);
    for (const d of ['culto', 'saber', 'salud', 'guerra', 'misterio']) expect(F.FE_IDS.filter((i) => F.FE[i].dom === d)).toHaveLength(10);
  });
  it('están registrados en el juego y mejoran con la era', () => {
    for (const id of F.FE_IDS) { expect(DEF[id].nombre).toBe(F.FE[id].nombre); expect(MEJORAS[id].nombres).toHaveLength(5); expect(MEJORAS[id].valores[4]).toBeGreaterThan(MEJORAS[id].valores[0]); expect(MEJORAS[id].texto(2, 1).length).toBeGreaterThan(3); }
    expect(DEF.basilica.era).toBe(5); expect(DEF.oratorio.era).toBe(1); expect(DEF.capilla.era).toBe(2);
  });
  it('la suma de efectos tiene topes', () => { const n: Partial<Record<F.IdFe, number>> = {}; for (const id of F.FE_IDS) n[id] = 50; const t = F.sumar(n); expect(t.oro).toBe(0.12); expect(t.prod).toBe(0.12); expect(t.ataque).toBe(0.15); });
  it('los presagios asustan sin explicación y animan con ella', () => {
    const a = F.nuevosPresagios(); F.tick(a, 0, false, () => 0.5); const m = F.tick(a, 20 * 60_000, false, () => 0.5); expect(m[0]).toMatch(/asusta/); expect(F.animoPresagio(a, 20 * 60_000 + 1000, {})).toBe(-6);
    const b = F.nuevosPresagios(); F.tick(b, 0, true, () => 0.5); F.tick(b, 20 * 60_000, true, () => 0.5); expect(F.animoPresagio(b, 20 * 60_000 + 1000, {})).toBe(4); expect(F.animoPresagio(b, 20 * 60_000 + 1000, { templo_eclipse: 1 })).toBe(8);
    expect(F.animoPresagio(b, 40 * 60_000, {})).toBe(0);
  });
});
