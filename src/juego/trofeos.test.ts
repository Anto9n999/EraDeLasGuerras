import { describe, it, expect } from 'vitest';
import * as TF from './trofeos';
import * as C from './combate';
import * as H from './heroes';

describe('trofeos de bestias (v0.52)', () => {
  it('cada familia deja lo suyo', () => {
    expect(TF.trofeosDe('raptor', 0, () => 0.1).escama).toBeGreaterThan(0);
    expect(TF.trofeosDe('trex', 0, () => 0.05)).toMatchObject({ cuero: 1, fosil: 1 });
    expect(TF.trofeosDe('dragon_fuego', 0, () => 0.05).ambar).toBe(1);
    expect(TF.trofeosDe('dragon_fuego', 2, () => 0.9).escama).toBe(9);
  });
  it('una bestia salvaje derrotada suelta trofeos; una capturada no', () => {
    const muere = (capturada: boolean) => {
      const c = C.nuevoCombate();
      c.horda.proxima = 9999;
      c.unidades.push({ id: c.sigId++, tipo: 'raptor', bando: 'salvaje', x: 5003, y: 5000, vida: 0, cd: 0, flip: false, paso: 0, golpe: 0, capturada } as C.Unidad);
      return C.actualizarCombate(c, { rey: { x: 5000, y: 5000 }, ciudad: null, torres: [], cuartel: null, transitable: () => true, ahora: 0 }, 0.1).filter((s) => s.tipo === 'trofeo').length;
    };
    expect(muere(false)).toBe(1);
    expect(muere(true)).toBe(0);
  });
  it('el equipo de trofeos pide escamas, colmillos, fósiles o ámbar', () => {
    for (const id of ['lanza_colmillo', 'armadura_escamas', 'coraza_fosil', 'amuleto_ambar'] as const) expect(Object.keys(H.EQUIPO[id].trofeos ?? {}).length).toBeGreaterThan(0);
  });
});
