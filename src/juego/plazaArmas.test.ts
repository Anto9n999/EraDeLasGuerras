import { describe, expect, it } from 'vitest';
import * as PZ from './plazaArmas';
import * as HU from './huella';
import * as C from './combate';
import { DEF, REQUISITO } from './economia';
import { PISABLES } from './calles';
const ed = (o = {}) => ({ tipo: 'plaza_armas', x: 100, y: 100, nivel: 1, obra: 0, ...o });
describe('plaza de armas', () => {
  it('es de la primera era, no estorba al andar y cada era caben más', () => {
    expect(DEF.plaza_armas.era ?? 1).toBe(1); expect(REQUISITO.plaza_armas?.ed).toEqual(['cuartel']); expect(PISABLES.has('plaza_armas')).toBe(true);
    for (let e = 2; e <= 5; e++) expect(PZ.caben(1, e)).toBeGreaterThan(PZ.caben(1, e - 1));
  });
  it('en todas las eras, niveles y giros caben todos dentro y sin pisarse', () => {
    for (let era = 1; era <= 6; era++) for (let nivel = 1; nivel <= 3; nivel++) for (let rot = 0; rot < 4; rot++) {
      const b = ed({ nivel, rot }), l = PZ.sitios(b, era); expect(l.length).toBe(PZ.caben(nivel, era)); for (const p of l) expect(HU.contiene(b, p.x, p.y)).toBe(true);
      for (let i = 0; i < l.length; i++) for (let j = 0; j < i; j++) expect(Math.hypot(l[i].x - l[j].x, l[i].y - l[j].y)).toBeGreaterThan(0.5);
    }
  });
  it('delante los de cuerpo a cuerpo, detrás los tiradores; se llenan por orden y quien no cabe se queda fuera', () => {
    const l = PZ.todosLosSitios([ed(), ed({ x: 120 }), ed({ x: 140, obra: 3 })], 1); expect(l.length).toBe(2 * PZ.caben(1, 1));
    const m = PZ.repartir(l, [1, 2, 3], [7, 8]); expect(m.size).toBe(5); expect(Math.max(...[7, 8].map((i) => m.get(i)!.y))).toBeLessThanOrEqual(Math.min(...[1, 2, 3].map((i) => m.get(i)!.y)));
    expect(PZ.repartir(l, Array.from({ length: 99 }, (_, i) => i), []).size).toBe(l.length); expect([...PZ.repartir(l, [1], [], [l[0]]).values()][0]).toEqual(l[1]);
  });
  it('los que defienden la ciudad van a formar a la plaza y la calle del castillo queda libre', () => {
    const c = C.nuevoCombate(), ciudad = { x: 90, y: 100, radio: 40, nivel: 1 }, plaza = PZ.sitios(ed(), 1); c.orden = 'defender';
    for (let i = 0; i < 10; i++) c.unidades.push({ id: c.sigId++, tipo: i < 6 ? 'lancero' : 'arquero', bando: 'rey', x: 90 + i * 0.5, y: 104, vida: 50, cd: 0 } as never);
    const env = { rey: { x: 300, y: 300 }, ciudad, torres: [], transitable: () => true, campamentos: [], nidos: [], plaza } as never;
    for (let i = 0; i < 400; i++) C.actualizarCombate(c, env, 0.1);
    for (const u of c.unidades.filter((q) => q.bando === 'rey')) expect(HU.contiene(ed(), u.x, u.y), `${u.tipo} en ${u.x},${u.y}`).toBe(true);
  });
});
