import { describe, it, expect } from 'vitest';
import * as CD from './caballeriaDino';
import * as C from './combate';

describe('v0.99.69 caballería de dinosaurios', () => {
  it('diez órdenes montadas, entrenables y con criadero', () => {
    expect(CD.ORDEN_DINO.length).toBe(10);
    for (const t of CD.ORDEN_DINO) { expect(C.ENTRENABLES).toContain(t); expect(C.NECESITA_CRIADERO.has(t)).toBe(true); expect(C.DEFU[t].coste).toBeTruthy(); }
    expect(C.DEFU.orden_cielo.vuela).toBe(true);
    expect(C.DEFU.cuerpo_asedio.asedio).toBe(3);
  });
  it('carga, remate, escolta y anfibio', () => {
    const u: { cargaT?: number } = {};
    expect(CD.factorEspecial({ carga: 2.5 }, u, 10000, 1, 99, false)).toBe(2.5);
    expect(CD.factorEspecial({ carga: 2.5 }, u, 11000, 1, 99, false)).toBe(1); // ya está peleando
    expect(CD.factorEspecial({ carga: 2.5 }, u, 20000, 1, 99, false)).toBe(2.5); // tras 5 s sin pelear, carga otra vez
    expect(CD.factorEspecial({ remate: 1.8 }, {}, 0, 0.3, 99, false)).toBe(1.8);
    expect(CD.factorEspecial({ escolta: 1.7 }, {}, 0, 1, 3, false)).toBe(1.7);
    expect(CD.factorEspecial({ escolta: 1.7 }, {}, 0, 1, 10, false)).toBe(1);
    expect(CD.factorEspecial({ anfibio: true }, {}, 0, 1, 99, true)).toBe(CD.BONO_AGUA);
  });
});
