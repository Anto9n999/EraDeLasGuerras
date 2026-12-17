import { describe, it, expect } from 'vitest';
import * as RH from './reinosHielo';
import * as M from '../mundo/mundo';
import { DEFU } from './combate';

describe('v0.99.150: reinos del hielo (Z4)', () => {
  it('cada reino tiene su capital en tierra firme del continente helado', () => {
    for (const id of RH.ORDEN_HIELO) {
      const c = RH.capitalDe(id);
      expect(c, id).not.toBeNull();
      expect(c!.rango).toBe('capital'); expect(c!.reino).toBe(id);
      expect(c!.y).toBeLessThan(-M.BANQUISA);
      expect(M.esAgua(M.tipoEn(Math.floor(c!.x), Math.floor(c!.y)))).toBe(false);
      expect(RH.ciudadHieloDe(c!.clave)).toEqual(c);
    }
  }, 120000);
  it('hay ciudades repartidas y sus guarniciones son soldados del hielo', () => {
    const cs = RH.ciudadesHieloEn(M.X_MIN, -M.NORTE, M.ANCHO, -M.BANQUISA);
    expect(cs.length).toBeGreaterThan(30);
    for (const c of cs.slice(0, 20)) for (const t of RH.guarnicionHielo(c)) expect(DEFU[t], t).toBeTruthy();
    expect(RH.ciudadesHieloEn(0, 100, 5000, 5000)).toEqual([]);
  }, 120000);
  it('saquear las cuatro capitales da el vuelo polar una sola vez', () => {
    const e = RH.nuevoHielo();
    const vs = RH.ORDEN_HIELO.map((id) => RH.saquearHielo(e, RH.capitalDe(id)!, 0).vuelo);
    expect(vs).toEqual([false, false, false, true]);
    expect(RH.todosVencidos(e)).toBe(true);
    expect(RH.saquearHielo(e, RH.capitalDe('mamut')!, 0).vuelo).toBe(false);
    expect(RH.normalizarHielo(JSON.parse(JSON.stringify(e)))).toEqual(e);
  }, 120000);
});
