import { describe, it, expect } from 'vitest';
import * as NC from './noblesCautivos';
import * as CO from './cortejo';
import * as PRN from './princesasNorte';

const valor = (b: NC.Bono) => (b.prod ?? 0) + (b.oro ?? 0) + (b.comida ?? 0) + (b.ataque ?? 0) - (b.consumo ?? 0) + (b.animo ?? 0) * 0.02;
describe('v0.99.255: nobles secuestrados', () => {
  it('como esposas están entre las de la corte y las princesas', () => {
    const corte = Math.max(...CO.ORIGENES.map((o) => valor(CO.DEF[o].bono)));
    const princesa = Math.min(...PRN.ORDEN_PRINCESAS.map((id) => valor(PRN.PRINCESAS[id].bono)));
    for (const id of NC.ORDEN_CAUTIVOS) { const v = valor(NC.CAUTIVOS[id].bono); expect(v, id).toBeGreaterThan(corte); expect(v, id).toBeLessThan(princesa); }
  });
  it('los nobles ofrecen a su hija; las damas son la novia', () => {
    for (const id of NC.ORDEN_CAUTIVOS) { const d = NC.CAUTIVOS[id]; expect(NC.novia(id)).toBe(d.mujer ? d.nombre : d.hija); expect(d.prob).toBeGreaterThan(0); expect(d.prob).toBeLessThan(1); }
  });
  it('rescatar: boda según la probabilidad; casarse una sola vez', () => {
    expect(NC.rescatar('ondina', () => 0).boda).toBe(true); expect(NC.rescatar('ondina', () => 0.99).boda).toBe(false);
    const s = CO.nuevaCorte();
    expect(CO.casarCautiva(s, 'salinas')?.nombre).toBe('Lady Salmira');
    expect(CO.casarCautiva(s, 'salinas')).toBeNull();
    expect(CO.normalizarCorte(JSON.parse(JSON.stringify(s))).esposas).toHaveLength(1);
    expect(CO.efectos(s).comida).toBeGreaterThan(0);
  });
  it('no se repiten los ya rescatados', () => {
    expect(NC.siguiente([...NC.ORDEN_CAUTIVOS], Math.random)).toBeNull();
    expect(NC.siguiente(NC.ORDEN_CAUTIVOS.slice(1), Math.random)).toBe(NC.ORDEN_CAUTIVOS[0]);
  });
});
