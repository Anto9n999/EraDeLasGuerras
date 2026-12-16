import { describe, it, expect } from 'vitest';
import * as E from './economia';
import * as C from './combate';
import { valorEra } from './mejorasEra';

const ed = (tipo: E.TipoEd, id = 1): E.Edificio => ({ id, tipo, x: 0, y: 0, nivel: 1, obra: 0, obraTotal: 1, factor: 1 });
const ciudad: E.Ciudad = { nombre: 'x', x: 0, y: 0, radio: 14, nivel: 1 };
const env = (extra: Partial<C.Entorno> = {}): C.Entorno => ({ rey: { x: 5000, y: 5000 }, ciudad: null, torres: [], cuartel: null, transitable: () => true, ahora: 0, ...extra });
const poner = (c: C.Combate, tipo: C.TipoU, bando: C.Bando, x: number, y: number, extra: Partial<C.Unidad> = {}) => {
  const u: C.Unidad = { id: c.sigId++, tipo, bando, x, y, vida: C.DEFU[tipo].vida, cd: 0, flip: false, paso: 0, golpe: 0, ...extra };
  c.unidades.push(u);
  return u;
};

describe('edificios del mapa mental (v0.44)', () => {
  it('el Ayuntamiento sube los impuestos, y más en cada era', () => {
    const e = E.nuevaEconomia();
    e.poblacion = 100;
    const sin = E.tasas(e, ciudad).oro;
    e.edificios.push(ed('ayuntamiento'));
    const con = E.tasas(e, ciudad).oro;
    expect(con).toBeGreaterThan(sin);
    expect(E.bonoAyuntamiento(e)).toBeCloseTo(valorEra('ayuntamiento', 1));
    e.era = 5;
    expect(E.bonoAyuntamiento(e)).toBeGreaterThan(valorEra('ayuntamiento', 1));
  });
  it('el Campo de tiro y el Arsenal dan sus bonos solo cuando están terminados', () => {
    const e = E.nuevaEconomia();
    expect(E.bonoDistancia(e)).toBe(1);
    expect(E.armaduraTropas(e)).toBe(1);
    const obra = { ...ed('campo_tiro'), obra: 5 };
    e.edificios.push(obra, ed('arsenal', 2));
    expect(E.bonoDistancia(e)).toBe(1);
    expect(E.armaduraTropas(e)).toBeLessThan(1);
    obra.obra = 0;
    expect(E.bonoDistancia(e)).toBeGreaterThan(1);
  });
  it('en combate: el arsenal reduce el daño recibido y el campo de tiro sube el de los honderos', () => {
    const golpe = (armadura: number) => {
      const c = C.nuevoCombate();
      const l = poner(c, 'lancero', 'rey', 5000, 5000);
      poner(c, 'saqueador', 'horda', 5000.8, 5000, { cd: 0 });
      for (let t = 0; t < 1.5; t += 0.1) C.actualizarCombate(c, env({ armadura, rey: { x: 4999, y: 5003 } }), 0.1);
      return C.DEFU.lancero.vida - l.vida;
    };
    const normal = golpe(1), blindado = golpe(0.8);
    expect(normal).toBeGreaterThan(0);
    expect(blindado).toBeCloseTo(normal * 0.8, 1);
    const disparo = (bonoDistancia: number) => {
      const c = C.nuevoCombate();
      poner(c, 'hondero', 'rey', 5000, 5000);
      const s = poner(c, 'saqueador', 'horda', 5004, 5000, { vida: 500, cd: 99 });
      for (let t = 0; t < 1.2; t += 0.1) C.actualizarCombate(c, env({ bonoDistancia, rey: { x: 4900, y: 5000 } }), 0.1);
      return 500 - s.vida;
    };
    expect(disparo(1.3)).toBeCloseTo(disparo(1) * 1.3, 1);
  });
  it('la ballesta pesada dispara lejos al enemigo más fuerte y pega más en eras altas', () => {
    const tiro = (era: number) => {
      const c = C.nuevoCombate();
      const flojo = poner(c, 'saqueador', 'horda', 5010, 5000, { vida: 300, cd: 99 });
      const fuerte = poner(c, 'saqueador', 'horda', 5015, 5000, { vida: 300, cd: 99, mult: 3 });
      C.actualizarCombate(c, env({ torres: [{ x: 5000, y: 5000, nivel: 1, ballesta: true, era, id: 'b' + era }], rey: { x: 4000, y: 4000 } }), 0.1);
      return { flojo: 300 - flojo.vida, fuerte: 300 * 1 - fuerte.vida };
    };
    const a = tiro(1), b = tiro(5);
    expect(a.flojo).toBe(0);
    expect(a.fuerte).toBeGreaterThan(30);
    expect(b.fuerte / a.fuerte).toBeCloseTo(valorEra('ballesta', 5));
  });
});
