import { describe, it, expect } from 'vitest';
import * as PD from './pedidos';
import * as SAB from './arbolSaber';
import * as G from './guia';
import * as TU from './tutorial';
import { sabe } from './economia';

describe('lo que se pide se puede hacer', () => {
  it('el aserradero y el cuartel se abren cuando los piden, con los vecinos que haya', () => {
    const s = SAB.nuevo(), e = { saber: s };
    expect(sabe(e, 'ed:aserradero')).toBe(false);
    expect(PD.abrir(s, PD.hayQueAbrir('casa', undefined, false))).toEqual([]);
    expect(PD.abrir(s, PD.hayQueAbrir('granja', 'aserradero', false))).toEqual(['ed:aserradero']);
    expect(sabe(e, 'ed:aserradero')).toBe(true); expect(sabe(e, 'ed:cuartel')).toBe(false);
    PD.abrir(s, PD.hayQueAbrir('cuartel', undefined, false)); expect(sabe(e, 'ed:cuartel')).toBe(true);
    expect(PD.abrir(s, PD.hayQueAbrir('cuartel', undefined, false))).toEqual([]);
  });
  it('el primer cuartel enseña a los lanceros sin gastar puntos', () => {
    const s = SAB.nuevo(), pd = s.pd; PD.abrir(s, PD.hayQueAbrir('soldados', undefined, true));
    expect(sabe({ saber: s }, 'tr:lancero')).toBe(true); expect(s.pd).toBe(pd);
  });
  it('los objetivos lejanos dicen cuántos vecinos faltan', () => {
    const s = SAB.nuevo(); expect(PD.vecinosQueFaltan(s, 'navegar', 20)).toBeGreaterThan(0); expect(PD.vecinosQueFaltan(s, 'casa', 0)).toBe(0); expect(PD.vecinosQueFaltan(s, 'horda', 0)).toBe(0);
  });
  it('los pasos que se nombran existen', () => { const ids = new Set([...G.PASOS, ...TU.NUCLEO].map((p) => p.id)); for (const k of Object.keys(PD.EDIFICIO_DE)) expect(ids.has(k), k).toBe(true); });
});
describe('v0.99.496 (H009e)', () => { it('un edificio pedido que ya está en obras no se vuelve a pedir', () => {
  const b = (obra: number, nivel = 1) => ({ tipo: 'cuartel', obra, nivel }); expect(PD.enObras('cuartel', [])).toBe(false); expect(PD.enObras('cuartel', [b(5)])).toBe(true); expect(PD.enObras('cuartel', [b(0)])).toBe(false); expect(PD.enObras('cuartel', [b(5), b(0)])).toBe(false); expect(PD.enObras('cuartel', [b(9, 2)])).toBe(false);
}); });
