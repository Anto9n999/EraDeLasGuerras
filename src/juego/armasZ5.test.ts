import { describe, it, expect } from 'vitest';
import { DEF_VEH_Z5, ORDEN_VEH_Z5, MIN_VEH_Z5, PIEZAS_Z5, motivoVeh, faltaMin, gastarMin, esVehZ5 } from './armasZ5';
import { DEFU, ENTRENABLES, MAQUINAS } from './combate';
import { moduloDe, MODULOS } from './modulos';
import { PIEZA_REY } from './arsenalRey';
import { MINERALES, nuevoZ5 } from './z5';

describe('armas y vehículos de la Era Subterránea (Z5)', () => {
  it('los 5 vehículos están en el juego y piden su módulo de garaje', () => {
    expect(ORDEN_VEH_Z5).toHaveLength(5);
    for (const t of ORDEN_VEH_Z5) {
      expect(DEFU[t]).toBeDefined(); expect(ENTRENABLES).toContain(t); expect(MAQUINAS.has(t)).toBe(true);
      expect(DEF_VEH_Z5[t].en).toBe('garaje'); expect(moduloDe(t)).toBe('galeria_mina'); expect(esVehZ5(t)).toBe(true);
    }
    expect(MODULOS.galeria_mina.ed).toBe('garaje');
  });
  it('todos los minerales que piden existen', () => {
    const ids = new Set(MINERALES.map((m) => m.id));
    for (const t of ORDEN_VEH_Z5) for (const id of Object.keys(MIN_VEH_Z5[t])) expect(ids.has(id)).toBe(true);
    for (const p of PIEZAS_Z5) for (const id of Object.keys(p.z5)) expect(ids.has(id)).toBe(true);
  });
  it('hace falta haber abierto una cueva y tener los minerales; se gastan', () => {
    const z = nuevoZ5(), t = ORDEN_VEH_Z5[0];
    expect(motivoVeh(t, z)).toMatch(/boca de cueva/);
    z.abiertas['a'] = true; expect(motivoVeh(t, z)).toMatch(/faltan minerales/);
    for (const [id, n] of Object.entries(MIN_VEH_Z5[t])) z.minerales[id] = n + 1;
    expect(motivoVeh(t, z)).toBeNull(); expect(faltaMin(z, MIN_VEH_Z5[t])).toEqual([]);
    gastarMin(z, MIN_VEH_Z5[t]); for (const id of Object.keys(MIN_VEH_Z5[t])) expect(z.minerales[id]).toBe(1);
  });
  it('las armas y armaduras entran en el arsenal del Rey con sus minerales', () => {
    expect(PIEZAS_Z5.filter((p) => p.hueco === 'arma').length).toBeGreaterThanOrEqual(8);
    expect(PIEZAS_Z5.filter((p) => p.hueco === 'armadura').length).toBeGreaterThanOrEqual(4);
    for (const p of PIEZAS_Z5) { const r = PIEZA_REY[p.id]; expect(r).toBeDefined(); expect(r.z5).toEqual(p.z5); expect(r.soloBotin).toBe(false); if (p.hueco === 'arma') expect(p.ataque).toBeGreaterThan(20); else expect(p.vida).toBeGreaterThan(250); }
    expect(new Set(PIEZAS_Z5.map((p) => p.id)).size).toBe(PIEZAS_Z5.length);
  });
});
import { SONIDO_VEH_Z5, sonidoVehZ5, ORDEN_VEH_Z5 as OV } from './armasZ5';
describe('v0.99.331: sonidos de los vehículos de mina', () => {
  it('cada vehículo tiene su sonido de ataque y de motor, todos distintos', () => {
    const todos = OV.flatMap((t) => [SONIDO_VEH_Z5[t].ataque, SONIDO_VEH_Z5[t].motor]);
    expect(new Set(todos).size).toBe(OV.length * 2);
    expect(sonidoVehZ5('lancero')).toBeNull(); expect(sonidoVehZ5('coloso_fundicion')?.ataque).toBe('coloso_martillo');
  });
});
