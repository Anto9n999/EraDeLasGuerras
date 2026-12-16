import { describe, it, expect } from 'vitest';
import * as N from './neutrales';
const rec = { comida: 999, madera: 999, piedra: 999, oro: 999 };
describe('pueblos neutrales', () => {
  it('se descubren según la población', () => { expect(N.visibles(10)).toBe(0); expect(N.visibles(25)).toBe(1); expect(N.visibles(1000)).toBe(5); });
  it('sin guardia los bandidos castigan; con guardia se rechazan', () => {
    const s = N.nuevoNeutrales(); const a = s.aldeas[0]; a.lealtad = 50; a.raid = 1;
    const r = N.tick(s, 30, 2, () => 0.5); expect(a.lealtad).toBe(38); expect(r.avisos[0].tipo).toBe('mal');
    a.raid = 1; a.guardia = 100; N.tick(s, 30, 2, () => 0.5); expect(a.lealtad).toBe(42);
  });
  it('ayudar, proteger y anexionar piden recursos y confianza', () => {
    const a = N.nuevoNeutrales().aldeas[0];
    expect(N.anexionar(a, rec).ok).toBe(false);
    expect(N.ayudar(a, { ...rec, comida: 0 }).ok).toBe(false);
    for (let i = 0; i < 4; i++) N.ayudar(a, rec);
    expect(a.lealtad).toBe(80); expect(N.proteger(a, rec).ok).toBe(true);
    expect(N.anexionar(a, rec).ok).toBe(true); expect(N.tributo(a).oro).toBeGreaterThan(0);
  });
  it('si la dejas sola queda abandonada y vuelve', () => {
    const s = N.nuevoNeutrales(); const a = s.aldeas[0]; a.lealtad = 5; a.raid = 1;
    N.tick(s, 30, 2, () => 0.5); expect(a.abandonada).toBeGreaterThan(0);
    N.tick(s, 30, 1000, () => 0.5); expect(a.abandonada).toBe(0); expect(a.pob).toBe(6);
  });
  it('anexada rinde tributo al tick', () => {
    const s = N.nuevoNeutrales(); const a = s.aldeas[0]; a.anexada = true; a.lealtad = 80; a.raid = 9999;
    expect(N.tick(s, 30, 60, () => 0.5).oro).toBeCloseTo(a.pob * 0.35);
  });
});
