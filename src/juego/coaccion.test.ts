import { describe, it, expect } from 'vitest';
import * as C from './coaccion';
const ent = (o: Partial<C.Ent> = {}): C.Ent => ({ poblacion: 50, policia: 0, era: 2, oro: 500, famososEsclavos: 0, famososAmenazados: 0, ...o });
describe('mano dura', () => {
  it('esclavizar da producción y descontento, con tope del 40 %', () => {
    const k = C.nuevaCoaccion(); for (let i = 0; i < 10; i++) C.esclavizar(k, ent()); expect(k.esclavos).toBe(20);
    const f = C.efectos(k, ent(), 0); expect(f.prod).toBeGreaterThan(1.2); expect(f.descontento).toBeGreaterThan(5); expect(f.animo).toBeLessThan(0);
  });
  it('liberar los devuelve', () => { const k = C.nuevaCoaccion(); C.esclavizar(k, ent()); expect(C.liberar(k).ok).toBe(true); expect(k.esclavos).toBe(0); expect(C.liberar(k).ok).toBe(false); });
  it('amenazar dura 5 minutos', () => { const k = C.nuevaCoaccion(); expect(C.amenazar(k, ent(), 0).ok).toBe(true); expect(C.efectos(k, ent(), 1000).prod).toBeGreaterThan(1); expect(C.efectos(k, ent(), 400000).prod).toBe(1); });
  it('sobornar cuesta y calma', () => { const k = C.nuevaCoaccion(); expect(C.sobornar(k, ent({ oro: 1 }), 0).ok).toBe(false); expect(C.sobornar(k, ent(), 0).ok).toBe(true); expect(C.efectos(k, ent(), 1).descontento).toBeLessThan(0); });
  it('sin policía hay rebelión y con ella casi no', () => {
    const a = C.nuevaCoaccion(); a.esclavos = 20; const r = C.tick(a, ent(), 600, 0, () => 0.01); expect(a.rebeliones).toBe(1); expect(r.crimen).toBeGreaterThan(0);
    const b = C.nuevaCoaccion(); b.esclavos = 20; C.tick(b, ent({ policia: 3 }), 60, 0, () => 0.2); expect(b.rebeliones).toBe(0);
  });
  it('los famosos esclavizados cuentan como cinco', () => { expect(C.totalEsclavos(C.nuevaCoaccion(), ent({ famososEsclavos: 2 }))).toBe(10); });
});
