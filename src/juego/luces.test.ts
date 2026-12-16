import { describe, it, expect } from 'vitest';
import * as E from './economia';
import * as LU from './luces';
import * as EM from './emergencias';
import * as C from './combate';
import { MEJORAS } from './mejorasEra';

const ed = (id: number, tipo: E.TipoEd, x: number, y = 100): E.Edificio => ({ id, tipo, x, y, nivel: 1, obra: 0, obraTotal: 1, factor: 1 });

describe('v0.99.11 luces de la ciudad', () => {
  it('la farola alumbra más con cada era', () => {
    expect(MEJORAS.farola.valores).toEqual([4, 5, 6, 7, 8]);
    const e = E.nuevaEconomia(); e.edificios = [ed(1, 'farola', 100)];
    expect(LU.lucesDe(e)[0].r).toBe(4);
    e.era = 3; expect(LU.lucesDe(e)[0].r).toBe(6);
  });
  it('casas iluminadas: más ánimo y menos delincuencia; a oscuras, miedo', () => {
    const e = E.nuevaEconomia(); e.poblacion = 30;
    e.edificios = [0, 1, 2, 3, 4, 5].map((i) => ed(i + 1, 'casa', 100 + i * 3));
    expect(LU.cobertura(e)).toBe(0);
    expect(LU.animoLuces(e)).toBe(-4);
    const sinLuz = EM.riesgoCrimen(e, 50), animoSin = E.felicidad(e);
    e.edificios = [...e.edificios, ed(20, 'farola', 103, 102), ed(21, 'farola', 112, 102)];
    expect(LU.cobertura(e)).toBe(1);
    expect(LU.animoLuces(e)).toBe(6);
    expect(EM.riesgoCrimen(e, 50)).toBeLessThan(sinLuz);
    expect(E.felicidad(e)).toBeGreaterThan(animoSin);
  });
  it('de noche las torres pegan menos a los enemigos que están a oscuras', () => {
    let n = 0; // cada torre con su id: la recarga de una no afecta a la siguiente
    const golpe = (noche: boolean, luz: boolean) => {
      const c = C.nuevoCombate();
      c.unidades.push({ id: 1, tipo: 'bruto', bando: 'horda', x: 5005, y: 5000, vida: 1000, cd: 0, flip: false, paso: 0, golpe: 0, horda: true } as C.Unidad);
      C.actualizarCombate(c, { rey: { x: 0, y: 0 }, ciudad: null, torres: [{ x: 5000, y: 5000 + 0.001 * ++n, nivel: 1 }], cuartel: null, transitable: () => true, ahora: 0, noche, iluminado: () => luz } as C.Entorno, 0.01);
      return 1000 - c.unidades[0].vida;
    };
    expect(golpe(true, false)).toBeCloseTo(golpe(false, false) * C.OSCURIDAD);
    expect(golpe(true, true)).toBeCloseTo(golpe(false, false));
    expect(C.OSCURIDAD).toBe(LU.OSCURIDAD_TORRES);
  });
  it('farolas y estatuas no necesitan calle y se pisan', async () => {
    const CA = await import('./calles');
    for (const t of ['farola', 'estatua']) { expect(CA.SIN_CALLE.has(t)).toBe(true); expect(CA.PISABLES.has(t)).toBe(true); }
  });
});
