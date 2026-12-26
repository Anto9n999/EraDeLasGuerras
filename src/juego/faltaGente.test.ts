import { describe, it, expect } from 'vitest';
import * as FG from './faltaGente';
import * as SAB from './arbolSaber';
import * as E from './economia';
import { PIEZAS, textoFalta } from './desbloqueos';

describe('cuánta gente falta (U010)', () => {
  it('lo dice bien en singular, en plural y cuando ya no falta', () => {
    expect(FG.conFalta(40, 28)).toBe('40 habitantes (te faltan 12)'); expect(FG.conFalta(40, 39.9)).toBe('40 habitantes (te falta 1)');
    expect(FG.conFalta(40, 41)).toBe('40 habitantes'); expect(FG.conFalta(40, undefined)).toBe('40 habitantes');
  });
  it('un edificio cerrado dice cuántos habitantes faltan, en el menú de construir y en el Árbol del Saber', () => {
    const e = E.nuevaEconomia(), h = SAB.HITOS.find((x) => x.era === 1 && x.pob > e.poblacion + 2)!, id = h.eds[0], n = h.pob - Math.floor(e.poblacion);
    e.saber = SAB.nuevo();
    expect(E.motivoNoEdificio(e, SAB.NODO_S[id].ref as E.TipoEd)).toContain(`te faltan ${n}`);
    expect(SAB.motivoNo(e.saber, id, { era: 1, pob: e.poblacion })).toContain(`te faltan ${n}`);
  });
  it('los menús que se abren con gente, también', () => {
    for (const p of Object.values(PIEZAS)) if (p.pob) expect(textoFalta(p, p.pob - 5), p.nombre).toContain('te faltan 5');
    expect(textoFalta(PIEZAS.construir, 3)).toBe('Funda tu ciudad');
  });
});
