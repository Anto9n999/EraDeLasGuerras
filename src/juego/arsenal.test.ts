import { describe, it, expect } from 'vitest';
import * as AX from './arsenal';
import * as C from './combate';
import { T } from '../mundo/mundo';

describe('v0.99.21 arsenal: tropas, armas y armaduras', () => {
  it('25 tropas nuevas entrenables, de todas las especialidades', () => {
    expect(AX.ORDEN_NUEVAS.length).toBeGreaterThanOrEqual(24);
    for (const t of AX.ORDEN_NUEVAS) { expect(C.ENTRENABLES).toContain(t); expect(C.DEFU[t].coste).toBeTruthy(); }
    for (const e of Object.keys(AX.ESPECIALIDADES)) expect(AX.ORDEN_NUEVAS.some((t) => AX.especialidadDe(t) === e)).toBe(true);
    for (const t of AX.ORDEN_NUEVAS.filter((t) => AX.esDeMar(t))) expect(C.DEFU[t].en).toBe('puerto');
    expect(AX.enSuTerreno('cazador_nieve', T.TUNDRA)).toBe(true);
    expect(AX.enSuTerreno('cazador_nieve', T.DESIERTO)).toBe(false);
  });
  it('forjar y equipar; efectos de arma y armadura', () => {
    const e: AX.ConArsenal = {};
    expect(AX.motivoNoForjar(e, 'malla_eter', 2, () => true)).toMatch(/era 5/);
    expect(AX.motivoNoForjar(e, 'filos_plata', 1, () => false)).toBe('Faltan recursos');
    expect(AX.equipar(e, 'filos_plata')).toBe(false);
    AX.arsenal(e).forjadas.push('filos_plata', 'pieles_nieve', 'coraza_laton');
    expect(AX.equipar(e, 'filos_plata')).toBe(true);
    expect(AX.multAtaque(e, 'lamesombras')).toBeCloseTo(1.6);
    expect(AX.multAtaque(e, 'saqueador')).toBe(1);
    AX.equipar(e, 'pieles_nieve');
    expect(AX.multRecibido(e, T.TUNDRA)).toBeCloseTo(0.7);
    expect(AX.multRecibido(e, T.PRADERA)).toBeCloseTo(0.92);
    AX.equipar(e, 'coraza_laton');
    expect(AX.multPvpDefensa(e)).toBeCloseTo(1.2);
    expect(AX.multPvpAtaque(e)).toBe(1);
  });
  it('en combate: el arma del ejército multiplica el daño de tus tropas', () => {
    const mk = () => { const c = C.nuevoCombate(); c.unidades.push({ id: 1, tipo: 'cazasombras', bando: 'rey', x: 100, y: 100, vida: 55, cd: 0, flip: false, paso: 0, golpe: 0, orden: { x: 100, y: 100 } } as C.Unidad, { id: 2, tipo: 'lamesombras', bando: 'horda', horda: true, x: 100.8, y: 100, vida: 500, cd: 9, flip: false, paso: 0, golpe: 0 } as C.Unidad); return c; };
    const env = (m: number) => ({ rey: { x: 90, y: 90 }, ciudad: null, torres: [], cuartel: null, transitable: () => true, ahora: 0, arsenal: { ataque: () => m, recibe: () => 1, vel: 1 } } as unknown as C.Entorno);
    const a = mk(); C.actualizarCombate(a, env(1), 0.05);
    const b = mk(); C.actualizarCombate(b, env(2), 0.05);
    const dA = 500 - a.unidades.find((u) => u.id === 2)!.vida, dB = 500 - b.unidades.find((u) => u.id === 2)!.vida;
    expect(dA).toBeGreaterThan(0);
    expect(dB).toBeCloseTo(dA * 2, 1);
  });
});
