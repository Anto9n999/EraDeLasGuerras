import { describe, it, expect } from 'vitest';
import * as E from './economia';
import * as CF from './confort';

const ed = (id: number, tipo: E.TipoEd, x: number, y = 100): E.Edificio => ({ id, tipo, x, y, nivel: 1, obra: 0, obraTotal: 1, factor: 1 });
const ciudad = (): E.Ciudad => ({ nombre: 'x', x: 100, y: 100, radio: 14, nivel: 1 });

describe('casas que mejoran solas (v0.71)', () => {
  it('sin servicios cerca se queda en choza', () => {
    const e = E.nuevaEconomia(); const casa = ed(1, 'casa', 100);
    e.edificios.push(casa);
    CF.actualizar(e, 100);
    expect(CF.categoria(casa)).toBe(0);
    expect(CF.viviendaExtra(e)).toBe(0);
  });
  it('con comida, agua, templo y ocio cerca sube poco a poco a mansión: más vecinos e impuestos', () => {
    const e = E.nuevaEconomia(); const casa = ed(1, 'casa', 100);
    e.edificios.push(casa, ed(2, 'despensa', 104), ed(3, 'fuente', 96), ed(4, 'templo', 100, 106), ed(5, 'taberna', 100, 94));
    expect(CF.objetivo(e, casa)).toBe(4);
    CF.actualizar(e, CF.T_CAMBIO);
    expect(CF.categoria(casa)).toBe(2);
    const v0 = E.vivienda(e, ciudad());
    let avisos: string[] = [];
    for (let i = 0; i < 4; i++) avisos = avisos.concat(CF.actualizar(e, CF.T_CAMBIO));
    expect(CF.categoria(casa)).toBe(4);
    expect(avisos.some((a) => a.includes('Mansión'))).toBe(true);
    expect(E.vivienda(e, ciudad())).toBe(v0 + CF.EXTRA_VECINOS[4] - CF.EXTRA_VECINOS[2]);
    expect(CF.impuestosExtra(e)).toBeCloseTo(CF.EXTRA_IMPUESTOS[4]);
  });
  it('si pierde servicios, baja', () => {
    const e = E.nuevaEconomia(); const casa = ed(1, 'casa', 100);
    casa.confort = 4;
    e.edificios.push(casa, ed(2, 'despensa', 104));
    CF.actualizar(e, CF.T_CAMBIO * 2);
    expect(CF.categoria(casa)).toBe(2);
    CF.actualizar(e, CF.T_CAMBIO * 2);
    expect(CF.categoria(casa)).toBe(1);
  });
});
