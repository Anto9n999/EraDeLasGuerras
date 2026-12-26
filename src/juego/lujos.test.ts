import { describe, it, expect } from 'vitest';
import { nuevosLujos, tick, demanda, type EntLujos } from './lujos';
const base = (x: Partial<EntLujos> = {}): EntLujos => ({ acomodadas: 0, mansiones: 4, niv: { vino: 0, seda: 0, joyas: 0 }, recursos: { comida: 500, madera: 500, piedra: 500, oro: 500 }, era: 3, ...x });
describe('lujos', () => {
  it('sin casas ricas no piden nada', () => { expect(demanda(base({ mansiones: 0 }), 'vino')).toBe(0); const s = nuevosLujos(); const r = tick(s, base({ mansiones: 0 }), 600); expect(r.animo).toBe(0); expect(r.descontento).toBe(0); });
  it('sin cadena la nobleza se enfada, con cadena se contenta', () => {
    const s = nuevosLujos(); let a = 0; for (let i = 0; i < 60; i++) a = tick(s, base(), 5).animo; expect(a).toBeLessThan(0);
    const t = nuevosLujos(); let b = 0; for (let i = 0; i < 60; i++) b = tick(t, base({ niv: { vino: 3, seda: 3, joyas: 3 } }), 5).animo; expect(b).toBeGreaterThan(0);
  });
  it('fabricar gasta recursos y no pasa del stock máximo', () => {
    const s = nuevosLujos(); const r = tick(s, base({ mansiones: 0, niv: { vino: 5, seda: 0, joyas: 0 } }), 60); expect(r.gasto.comida).toBeGreaterThan(0);
    for (let i = 0; i < 200; i++) tick(s, base({ mansiones: 0, niv: { vino: 5, seda: 0, joyas: 0 } }), 60); expect(s.stock.vino).toBeLessThanOrEqual(60);
  });
  it('sin recursos no se fabrica', () => { const s = nuevosLujos(); tick(s, base({ mansiones: 0, niv: { vino: 5, seda: 0, joyas: 0 }, recursos: { comida: 0 } }), 60); expect(s.stock.vino).toBe(0); });
  it('v0.99.499 (H058): lo que aún no se puede fabricar no se pide; si el edificio ya está, sí', () => {
    const no = { vino: false, seda: false, joyas: false }, b = base({ mansiones: 3 }); b.niv = { vino: 0, seda: 0, joyas: 0 };
    expect(demanda({ ...b, puede: no }, 'vino')).toBe(0); expect(demanda({ ...b, puede: { ...no, vino: true } }, 'vino')).toBeGreaterThan(0); expect(demanda({ ...b, niv: { ...b.niv, vino: 1 }, puede: no }, 'vino')).toBeGreaterThan(0);
  });
});
