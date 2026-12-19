import { describe, it, expect } from 'vitest';
import * as VR from './virrey';
import * as CO from './colonias';
import type { Hijo } from './hijos';
import * as HJ from './hijos';
import type { Compania } from './mando';

const hijo = (o: Partial<Hijo> = {}): Hijo => ({ id: 1, nombre: 'Pelayo', mujer: false, madre: 'x', madreNombre: 'X', nivel: 2, ...o });
const comp = (rango: Compania['rango']): Compania => ({ id: 7, nombre: 'Primera', rango, oficial: 'Nuño Vela', miembros: [], formacion: 'linea', ang: 0 });
describe('virrey de las colonias (v0.99.294)', () => {
  it('solo un hijo/hija mayor sin destino o un oficial veterano (teniente o más)', () => {
    expect(VR.motivoNoHijo(hijo(), new Set())).toBeNull();
    expect(VR.motivoNoHijo(hijo({ bebe: 100 }), new Set())).not.toBeNull();
    expect(VR.motivoNoHijo(hijo({ destino: 'nobles' }), new Set())).not.toBeNull();
    expect(VR.motivoNoHijo(hijo(), new Set([1]))).not.toBeNull();
    expect(VR.motivoNoOficial(comp('sargento'))).not.toBeNull();
    expect(VR.motivoNoOficial(comp('teniente'))).toBeNull();
    // un hijo virrey no puede tomar otro destino
    const e = HJ.nuevo(), h = hijo({ virrey: 3 }); e.lista.push(h);
    expect(HJ.motivoNo(e, h, 'nobles', null)).not.toBeNull();
  });
  it('cada virrey da ventajas distintas', () => {
    const vh = VR.deHijo(hijo()), va = VR.deHijo(hijo({ mujer: true })), vo = VR.deOficial(comp('coronel'));
    expect(vh.tipo).toBe('hijo'); expect(va.tipo).toBe('hija'); expect(vo.tipo).toBe('oficial');
    const bh = VR.bonos(vh), ba = VR.bonos(va), bo = VR.bonos(vo);
    expect(bh.prod).toBeGreaterThan(ba.prod); expect(bh.prod).toBeGreaterThan(bo.prod);
    expect(ba.carga).toBeGreaterThan(bh.carga); expect(ba.hambre).toBeGreaterThan(1);
    expect(bo.defensa).toBeGreaterThan(bh.defensa); expect(bo.escolta).toBe(true);
    expect(VR.bonos(VR.deOficial(comp('mariscal'))).defensa).toBeGreaterThan(VR.bonos(VR.deOficial(comp('teniente'))).defensa);
    expect(VR.bonos(null)).toEqual(VR.SIN_BONOS);
  });
  it('la colonia nota al virrey: defensa y escolta del oficial', () => {
    const c = CO.nueva(2); const d0 = CO.defensaColonia(c, 0);
    c.vir = VR.deOficial(comp('capitan'));
    expect(CO.defensaColonia(c, 0)).toBeGreaterThan(d0);
  });
  it('pide solo los colonos y soldados que hacen falta', () => {
    const v = VR.deHijo(hijo()), c = CO.nueva(1);
    const x = { puestos: 6, plazas: 8, poblacion: 50, libres: 10, fuerza: 9, defensa: 5, escolta: 3 };
    expect(VR.encargos(v, c, x)).toEqual({ colonos: 5, tropas: VR.MAX_TROPAS_VEZ });
    expect(VR.encargos(v, c, { ...x, libres: 1 }).tropas).toBe(1);
    v.auto.colonos = false; v.auto.guarnicion = false;
    expect(VR.encargos(v, c, x)).toEqual({ colonos: 0, tropas: 0 });
    expect(VR.toca(v, 1)).toBe(true); expect(VR.toca(v, 1)).toBe(false);
  });
});
