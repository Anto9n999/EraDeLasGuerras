import { describe, it, expect } from 'vitest';
import * as HO from './hordas';
import { DEFU } from './combate';

const azar = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
describe('v0.99.4 hordas con clanes', () => {
  it('hay 100 enemigos distintos, con nombre único y dibujo base que existe', () => {
    expect(HO.VARIANTES.length).toBe(100);
    expect(new Set(HO.VARIANTES.map((v) => v.nombre)).size).toBe(100);
    for (const v of HO.VARIANTES) expect(DEFU[v.papel.base]).toBeTruthy();
  });
  it('en la era 1 solo vienen clanes de la era 1, y el caudillo encabeza desde la 3.ª oleada', () => {
    for (let i = 0; i < 30; i++) {
      const p = HO.planHorda(1, 1, 6, azar(i + 1));
      expect(p.clan.era).toBe(1);
      expect(HO.VARIANTES[p.variantes[0]].papel.id).not.toBe('caudillo');
    }
    const p = HO.planHorda(5, 3, 8, azar(7));
    expect(HO.VARIANTES[p.variantes[0]].papel.id).toBe('caudillo');
    expect(p.variantes.every((i) => HO.VARIANTES[i].clan === p.clan)).toBe(true);
    expect(HO.resumen(p)).toMatch(/\d/);
  });
  it('las habilidades cambian el combate', () => {
    const v = (clan: string, papel = 'saqueador') => HO.VARIANTES.find((x) => x.clan.id === clan && x.papel.id === papel)!;
    expect(HO.factorDanoRecibido(v('hueso'), false)).toBeLessThan(1);
    expect(HO.factorDanoRecibido(v('engranaje'), true)).toBe(0.5);
    expect(HO.factorDanoRecibido(v('engranaje'), false)).toBe(1);
    expect(HO.factorAtaque(v('eter'), 0.3)).toBeGreaterThan(HO.factorAtaque(v('eter'), 0.9));
    expect(HO.factorVel(v('tormenta'))).toBeGreaterThan(1.3);
    expect(HO.regeneracion(v('barro'), 100)).toBeGreaterThan(0);
    expect(HO.curaAliados(v('pantano', 'chaman'))).toBeGreaterThan(HO.curaAliados(v('pantano')));
    expect(HO.explosion(v('humo'), 4)).toBeGreaterThan(0);
    expect(HO.helada(v('escarcha'))).toBeGreaterThan(0);
  });
  it('crónica: bestiario y racha de defensas perfectas', () => {
    const cr = HO.nuevaCronica();
    expect(HO.anotar(cr, 5)).toBe(true);
    expect(HO.anotar(cr, 5)).toBe(false);
    expect(HO.conocidos(cr)).toBe(1);
    const a = HO.finHorda(cr, false, 3, 1), b = HO.finHorda(cr, false, 3, 1);
    expect(b).toBeGreaterThan(a);
    expect(HO.finHorda(cr, true, 3, 1)).toBe(0);
    expect(cr.racha).toBe(0); expect(cr.mejor).toBe(2);
  });
  it('v0.99.529: lo que se paga por una horda crece con las primeras y tiene techo por era', () => {
    const paga = (o: number, era: number) => HO.finHorda(HO.nuevaCronica(), false, o, era);
    expect([1, 5, 9].map((o) => paga(o, 1))).toEqual([36, 60, 84]); expect(paga(300, 1)).toBe(84); expect(HO.oroCaidos(1, 1)).toBe(30); expect(HO.oroCaidos(300, 5)).toBe(310);
    for (let e = 2; e <= 5; e++) { expect(paga(300, e)).toBe(paga(4 + 5 * e, e)); expect(paga(300, e)).toBeGreaterThan(paga(300, e - 1) * 1.3); }
  });
});

describe('v0.99.438 plurales', () => {
  it('los de los ejércitos', () => {
    expect(['incursor de la ceniza', 'caudillo de la ceniza', 'chamán', 'dragón', 'capataz', 'guardia', 'lancero montado'].map(HO.plural)).toEqual(['incursores de la ceniza', 'caudillos de la ceniza', 'chamanes', 'dragones', 'capataces', 'guardias', 'lanceros montados']);
  });
  it('el adjetivo también va en plural, y lo que no cambia se queda', () => {
    expect(['saurio saqueador', 'raptor', 'espadachín', 'salamandra gris', 'gran autómata', 'cazasombras', 'buque fantasma de la sal', 'águila gigante'].map(HO.plural))
      .toEqual(['saurios saqueadores', 'raptores', 'espadachines', 'salamandras grises', 'grandes autómatas', 'cazasombras', 'buques fantasma de la sal', 'águilas gigantes']);
  });
  it('dice qué clan ataca ahora, y ninguno si son monstruos o soldados de un imperio (E073)', () => {
    const p = HO.PAPELES.length, u = (v: number | undefined, vida = 10) => ({ horda: true, var: v, vida });
    expect(HO.clanQueAtaca([u(p), u(p + 1), u(0), u(undefined)])).toBe(HO.CLANES[1]);
    expect(HO.clanQueAtaca([u(undefined), u(p, 0)])).toBeNull();
  });
});
