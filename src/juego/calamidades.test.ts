import { describe, it, expect } from 'vitest';
import * as C from './calamidades';
const ciu = (o: Partial<C.Ciudad> = {}, niv: Record<string, number> = {}): C.Ciudad => ({ niv, poblacion: 40, felicidad: 60, crimen: 0, policia: 0, oro: 500, era: 1, casas: 8, ...o });
describe('calamidades', () => {
  it('la basura sube sin lavaderos y baja con ellos', () => {
    const k = C.nuevasCalamidades(); for (let i = 0; i < 60; i++) C.tick(k, ciu({ poblacion: 100 }), 10, 0, () => 0.99);
    const k2 = C.nuevasCalamidades(); for (let i = 0; i < 60; i++) C.tick(k2, ciu({ poblacion: 100 }, { lavadero: 2, banos: 1 }), 10, 0, () => 0.99);
    expect(k.basura).toBeGreaterThan(20); expect(k2.basura).toBe(0);
  });
  it('la protección evita calamidades y se cuentan', () => {
    const k = C.nuevasCalamidades(); const r = C.tick(k, ciu({}, { fuente: 5 }), 60, 0, (() => { let i = 0; return () => (i++ % 2 ? 0 : 0.01); })());
    expect(k.evitadas + k.sufridas).toBeGreaterThan(0);
    expect(C.prot.sequia(ciu({}, { fuente: 5 }))).toBe(0.9);
    expect(r.avisos.length).toBeLessThanOrEqual(4);
  });
  it('la sequía baja la comida y se acaba', () => {
    const k = C.nuevasCalamidades(); k.sequia = 1000;
    expect(C.efectos(k, ciu(), 500).comida).toBeLessThan(1); expect(C.efectos(k, ciu(), 2000).comida).toBe(1);
  });
  it('la huelga solo ocurre con gente descontenta y termina al estar contentos', () => {
    const k = C.nuevasCalamidades(); C.tick(k, ciu({ felicidad: 80 }), 600, 0, () => 0.0001); expect(k.huelga).toBe(0);
    const k2 = C.nuevasCalamidades(); const r = C.tick(k2, ciu({ felicidad: 10 }), 600, 0, () => 0.0001); expect(k2.huelga).toBeGreaterThan(0); expect(r.avisos.some((a) => /Huelga/.test(a))).toBe(true);
  });
  it('los mendigos bajan con beneficencia', () => {
    const k = C.nuevasCalamidades(); for (let i = 0; i < 20; i++) C.tick(k, ciu({ oro: 10 }), 60, 0, () => 0.99);
    const k2 = C.nuevasCalamidades(); for (let i = 0; i < 20; i++) C.tick(k2, ciu({ oro: 10 }, { posada: 3, templo: 2 }), 60, 0, () => 0.99);
    expect(k.mendigos).toBeGreaterThan(k2.mendigos);
  });
  it('el panel tiene 6 filas', () => expect(C.filas(C.nuevasCalamidades(), ciu(), 0)).toHaveLength(6));
});
