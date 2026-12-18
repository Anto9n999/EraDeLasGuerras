import { describe, it, expect } from 'vitest';
import * as IG from './confin';

describe('v0.99.254: pasta de coral', () => {
  it('todos los Ingenios del Confín y el castillo 13-15 piden pasta de coral', () => {
    for (const id of IG.ORDEN_ING) expect(IG.ING[id].coste.pasta_coral).toBeGreaterThan(0);
    for (const n of [13, 14, 15]) expect(IG.pideCastillo(n).pasta_coral).toBeGreaterThan(0);
    expect(IG.pideCastillo(15).pasta_coral!).toBeGreaterThan(IG.pideCastillo(13).pasta_coral!);
  });
  it('sin pasta no se puede construir un Ingenio aunque tengas los demás materiales', () => {
    const d = IG.ING[IG.ORDEN_ING[0]], e: IG.ConConfin = {};
    IG.dar(e, { ...d.coste, pasta_coral: 0 });
    expect(IG.tienePara(e, d.coste)).toBe(false);
    IG.dar(e, { pasta_coral: d.coste.pasta_coral });
    expect(IG.tienePara(e, d.coste)).toBe(true);
  });
  it('coral y pasta son materiales con nombre', () => {
    expect(IG.MATERIALES.coral.nombre).toBeTruthy(); expect(IG.MATERIALES.pasta_coral.nombre).toBeTruthy();
  });
});
