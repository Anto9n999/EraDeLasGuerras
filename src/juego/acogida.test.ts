import { describe, it, expect } from 'vitest';
import * as A from './acogida';
const ent = (o: Partial<A.Ent> = {}, niv: Record<string, number> = {}): A.Ent => ({ niv, poblacion: 20, vivienda: 40, felicidad: 70, policia: 0, era: 2, nivelCastillo: 3, soldados: 0, ...o });
describe('acogida', () => {
  it('puertas abiertas traen gente y diversidad', () => {
    const a = A.nuevaAcogida(); a.ley = 'abierta'; let pob = 0; for (let i = 0; i < 40; i++) pob += A.tick(a, ent(), 70, () => 0.3).pob; expect(pob).toBeGreaterThan(5); expect(A.diversidad(a)).toBeGreaterThan(0);
  });
  it('fronteras cerradas no traen a nadie', () => {
    const a = A.nuevaAcogida(); a.ley = 'cerrada'; let pob = 0; for (let i = 0; i < 40; i++) pob += A.tick(a, ent(), 70, () => 0.9).pob; expect(pob).toBe(0);
  });
  it('sin casas libres rechazan', () => {
    const a = A.nuevaAcogida(); a.ley = 'abierta'; const r = A.tick(a, ent({ vivienda: 20 }), 80, () => 0.9); expect(r.pob).toBe(0); expect(a.rechazados).toBe(1);
  });
  it('el castillo acoge refugiados sin casas', () => {
    const a = A.nuevaAcogida(); a.ley = 'abierta'; const r = A.tick(a, ent({ vivienda: 20, nivelCastillo: 5 }), 60, () => 0.001); expect(a.refugiados).toBeGreaterThan(0); expect(r.pob).toBeGreaterThan(0);
  });
  it('la marca depende de lo que construyes', () => {
    expect(A.marca(ent()).id).toBe('ninguna'); expect(A.marca(ent({}, { mercado: 4, puerto: 4 })).id).toBe('comerciante'); expect(A.marca(ent({}, { templo: 4 })).id).toBe('devota');
  });
  it('la ceremonia cuesta y dura', () => {
    const a = A.nuevaAcogida(); expect(A.celebrar(a, 10, 2, 0).ok).toBe(false); expect(A.celebrar(a, 999, 2, 0).ok).toBe(true); expect(A.efectos(a, ent(), 1000).animo).toBeGreaterThan(10); expect(A.efectos(a, ent(), 1e9).animo).toBe(0);
  });
});
