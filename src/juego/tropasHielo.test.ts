import { describe, it, expect } from 'vitest';
import * as TH from './tropasHielo';
import * as C from './combate';
import * as E from './economia';
import * as SAB from './arbolSaber';
import * as AX from './arsenal';
import { T } from '../mundo/mundo';

describe('edificios y tropas de la Era Polar (v0.99.290)', () => {
  it('las 6 tropas del hielo se entrenan en el Bastión de las nieves', () => {
    expect(TH.ORDEN_HIELO.length).toBe(6);
    for (const t of TH.ORDEN_HIELO) { expect(C.ENTRENABLES).toContain(t); expect(C.DEFU[t].en).toBe('bastion_nieve'); }
  });
  it('son de la Era Polar en el árbol, igual que los tres edificios nuevos', () => {
    for (const t of TH.ORDEN_HIELO) expect(SAB.NODO_S['tr:' + t].era).toBe(SAB.ERA_POLAR);
    for (const t of ['bastion_nieve', 'invernadero_termal', 'banos_termales'] as E.TipoEd[]) { expect(SAB.NODO_S['ed:' + t].era).toBe(SAB.ERA_POLAR); expect(E.REQUISITO[t]?.hallazgo).toBe('era_polar'); }
  });
  it('los edificios se abren al entrar en la Era Polar', () => {
    const s = SAB.nuevo();
    expect(new Set(SAB.alcanzarHallazgos(s, ['era_polar']))).toEqual(new Set(['Baños termales', 'Bastión de las nieves', 'Invernadero termal']));
  });
  it('en los biomas del norte las tropas del hielo están en su terreno', () => {
    expect(AX.enSuTerreno('lancero_glaciar', T.BOSQUE_ESCARCHA)).toBe(true);
    expect(AX.enSuTerreno('lancero_glaciar', T.PRADERA)).toBe(false);
    expect(AX.enSuTerreno('lancero', T.BOSQUE_ESCARCHA)).toBe(false);
  });
  it('los baños termales alegran y el invernadero da comida en cualquier tierra', () => {
    expect(E.ALEGRIA.banos_termales).toBe(20);
    expect(E.DEF.invernadero_termal.produce?.modo).toBe('fijo');
  });
});
