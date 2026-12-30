import { describe, expect, it } from 'vitest';
import * as AN from './andar';
import type { Hijo } from './hijos';
import { enCasa, mover, sitios, type Paseante } from './hijosCasa';
import { interior } from './interiorCastillo';
import { SUELO } from './mazmorra3d';

const hijo = (id: number, mas: Partial<Hijo> = {}): Hijo => ({ id, nombre: 'H' + id, mujer: id % 2 === 0, madre: 'h:x', madreNombre: 'X', nivel: 2, ...mas });
describe('los hijos dentro del castillo', () => {
  it('están los crecidos que viven en casa; ni bebés, ni casados fuera, ni virreyes', () => {
    expect(enCasa([hijo(1), hijo(2, { bebe: 3600 }), hijo(3, { destino: 'reino' }), hijo(4, { destino: 'heroe' }), hijo(5, { virrey: 8 })]).map((h) => h.id)).toEqual([1, 4]);
  });
  it('pasean por las salas sin pisar muros ni muebles, en castillos pequeños y grandes', () => {
    for (const nivel of [1, 5, 12]) {
      const q = interior(2, nivel, nivel * 3, 'Alba'), libres = sitios(q), tapas = new Set(q.tapas), hs = [1, 2, 3, 4].map((i) => hijo(i)); let s = 7; const azar = () => (s = (s * 16807) % 2147483647) / 2147483647;
      expect(libres.length).toBeGreaterThan(20); let l: Paseante[] = [], andado = 0;
      for (let i = 0; i < 1500; i++) { AN.reponer(); const a = l.map((p) => [p.x, p.y]); l = mover(l, hs, q, libres, 0.05, azar); l.forEach((p, n) => { if (a[n]) andado += Math.hypot(p.x - a[n][0], p.y - a[n][1]); const k = Math.floor(p.y) * q.capa.w + Math.floor(p.x); expect(q.capa.t[k]).toBe(SUELO); expect(tapas.has(k)).toBe(false); }); }
      expect(l.length).toBe(4); expect(andado).toBeGreaterThan(20);
    }
  });
});
it('0.99.524: el bebé está en la cuna; en cuanto es niño sale de ella y anda por el castillo', async () => {
  const { etapa, anos, BEBE_S } = await import('./hijos'), { enCasa } = await import('./hijosCasa');
  const h = (bebe: number) => ({ id: 1, nombre: 'A', mujer: false, madre: 'm', madreNombre: 'M', nivel: 1, bebe });
  expect(etapa(h(BEBE_S))).toBe('bebe'); expect(enCasa([h(BEBE_S)])).toHaveLength(0);
  expect(etapa(h(BEBE_S / 2))).toBe('nino'); expect(anos(h(BEBE_S / 2))).toBe(9); expect(enCasa([h(BEBE_S / 2)])).toHaveLength(1);
  expect(etapa(h(0))).toBe('mayor'); expect(enCasa([h(0)])).toHaveLength(1);
});
