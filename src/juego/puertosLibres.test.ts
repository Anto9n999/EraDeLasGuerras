import { describe, it, expect } from 'vitest';
import * as PL from './puertosLibres';
import { islas } from '../mundo/mundo';

describe('v0.99.260: puertos libres y reputación pirata', () => {
  it('hay varios puertos libres, todos en islas vírgenes sin pueblo', () => {
    const ps = islas().filter(PL.esPuertoLibre);
    expect(ps.length).toBeGreaterThanOrEqual(3);
    for (const l of ps) { expect(l.tipo).toBe('virgen'); expect(l.pueblo).toBeUndefined(); }
  });
  it('temor y respeto cambian la fama', () => {
    const r = PL.nuevo(); expect(PL.fama(r)).toBe('desconocido');
    for (let i = 0; i < 13; i++) PL.aplicar(r, 'hundir'); expect(PL.fama(r)).toBe('temido'); expect(PL.esperaCorsarios(r)).toBe(2);
    expect(PL.motivoNoPatente(r)).not.toBeNull();
    for (let i = 0; i < 8; i++) PL.aplicar(r, 'tributo'); expect(PL.motivoNoPatente(r)).toBeNull();
    r.patente = PL.PATENTE.dura; expect(PL.fama(r)).toBe('corsario'); expect(PL.esperaCorsarios(r)).toBe(Infinity); expect(PL.botinIslas(r)).toBe(1.25);
    const o = PL.nuevo(); for (let i = 0; i < 20; i++) PL.aplicar(o, 'interrogar'); expect(PL.fama(o)).toBe('odiado'); expect(PL.precio(o, 100)).toBe(130); expect(PL.cerrado(o)).toBe(true);
  });
  it('el temor se olvida con el tiempo', () => { const r = PL.nuevo(); r.temor = 10; PL.tick(r, 600); expect(r.temor).toBe(5); });
});
