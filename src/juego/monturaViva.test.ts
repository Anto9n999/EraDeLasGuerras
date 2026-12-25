import { describe, it, expect } from 'vitest';
import * as MV from './monturaViva';
import { ESPECIES, DEFE, type Bestia } from './bestias';
import { DEFU } from './combate';
const b = (o: Partial<Bestia> = {}): Bestia => ({ id: 1, especie: 'raptor', rareza: 0, nombre: 'Garra', crece: 0, lugar: 'montura', ...o });
describe('la montura tiene su propia vida', () => {
  it('pierde la suya, no la del Rey, y al caer le pasa solo lo que sobra', () => {
    const q = b(); expect(MV.golpear(q, 40, 100)).toBe(-1); expect(MV.salud(q)).toBeCloseTo(0.6);
    expect(MV.golpear(q, 75, 100)).toBeCloseTo(15); expect(MV.salud(q)).toBe(0);
  });
  it('se cura descansando y avisa cuando puede volver; montada, solo si no le pegan', () => {
    const q = b({ salud: 0.39 }), m = b({ id: 2, salud: 0.5 });
    expect(MV.descansar([q, m], 2, 1, 3)).toEqual([q]); expect(m.salud).toBe(0.5);
    MV.descansar([q, m], 2, 30, 24); expect(m.salud!).toBeGreaterThan(0.55);
    MV.descansar([q, m], null, 0, 9999); expect(q.salud).toBeUndefined();
  });
  it('todas las especies tienen un ataque que hace daño', () => {
    for (const e of ESPECIES) { const a = MV.ataque(b({ especie: e }), DEFU[e], !!DEFE[e].montura.vuela); expect(a.dano, e).toBeGreaterThan(0); expect(a.golpe.cd).toBeGreaterThan(0.5); }
    expect(MV.ataque(b({ especie: 'dragon_fuego' }), DEFU.dragon_fuego, true).estilo).toBe('aliento');
    expect(MV.ataque(b({ especie: 'triceratops' }), DEFU.triceratops, false).estilo).toBe('pisoton');
    expect(MV.ataque(b({ especie: 'raptor', rareza: 2 }), DEFU.raptor, false).dano).toBeGreaterThan(MV.ataque(b(), DEFU.raptor, false).dano);
  });
});
