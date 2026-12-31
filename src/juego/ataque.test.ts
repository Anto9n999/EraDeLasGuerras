import { describe, it, expect } from 'vitest';
import * as ATQ from './ataque';
import * as C from './combate';
import * as HO from './hordas';
import * as RV from './rival';
import { saquear } from './fuerzaHorda';

const u = (id: number, extra: Partial<C.Unidad> = {}) => ({ id, tipo: 'saqueador', bando: 'horda', x: 0, y: 0, vida: 10, cd: 0, flip: false, paso: 0, golpe: 0, horda: true, ...extra }) as C.Unidad;
describe('ataques a la ciudad', () => {
  it('al recargar, la horda sigue ahí con lo que ya había robado (C003)', () => {
    const us = [u(1), u(2, { asedioFinal: true }), u(3, { rebelde: true }), u(4, { horda: undefined, bando: 'salvaje' }), u(5, { vida: 0 })].filter(ATQ.seGuarda);
    expect(us.map((x) => x.id)).toEqual([1]);
    const a = JSON.parse(JSON.stringify({ ...ATQ.empezar('draco'), queda: 0.8, saqueado: true }));
    const r = ATQ.normalizar(a, us);
    expect(r).toMatchObject({ activo: true, imperio: 'draco', queda: 0.8, saqueado: true });
    expect(ATQ.normalizar(a, []).activo).toBe(false);
    expect(ATQ.normalizar(a, [u(9, { nocturno: true })]).activo).toBe(false);
  });
  it('si el Rey Rival ya no está, no se le espera', () => {
    expect(ATQ.normalizar({ ...ATQ.empezar(), rival: 7 }, [u(7)]).rival).toBe(7);
    expect(ATQ.normalizar({ ...ATQ.empezar(), rival: 7 }, [u(1)]).rival).toBeNull();
  });
  it('cada ataque empieza con el tope de robo entero (C005)', () => {
    let a = ATQ.empezar(); for (let i = 0; i < 20; i++) a.queda = saquear(a.queda, 0.06).queda;
    expect(saquear(a.queda, 0.06).mult).toBe(1); a = ATQ.empezar();
    expect(saquear(a.queda, 0.06).mult).toBeCloseTo(0.94);
  });
  it('si el último enemigo saquea en su último fotograma, cuenta (C008)', () => {
    const c = C.nuevoCombate(); c.horda.proxima = 9999; c.unidades.push(u(1, { x: 5001, y: 5000 }));
    const s = C.actualizarCombate(c, { rey: { x: 0, y: 0 }, ciudad: { x: 5000, y: 5000, radio: 4, nivel: 1 }, torres: [], cuartel: null, transitable: () => true, ahora: 0 }, 0.1);
    expect(c.unidades.some(ATQ.esAtacante)).toBe(false); expect(ATQ.huboSaqueo(s)).toBe(true);
  });
  it('el Rey Rival: solo cuenta como vencido si murió (C006)', () => {
    const r = RV.nuevo('Z'); r.fase = 'asalto'; expect(RV.acaba(r, false)).toBe('huye'); expect(r.vencido).toBe(1);
    r.fase = 'asalto'; expect(RV.acaba(r, true)).toBe('gana'); expect(r.vencido).toBe(1); expect(r.ganadas).toBe(1);
  });
  it('un monstruo de la noche muerto no es una horda rechazada (C014)', () => {
    const c = C.nuevoCombate(); c.horda.proxima = 9999; c.unidades.push(u(1, { nocturno: true, vida: 0 }));
    const e = { rey: { x: 0, y: 0 }, ciudad: null, torres: [], cuartel: null, transitable: () => true, ahora: 0 };
    expect(C.actualizarCombate(c, e, 0.1).some((x) => x.tipo === 'rechazada')).toBe(false);
    c.unidades.push(u(2, { vida: 0 })); expect(C.actualizarCombate(c, e, 0.1).some((x) => x.tipo === 'rechazada')).toBe(true);
  });
  it('la explosión del clan del Humo avisa de los que mata (C013)', () => {
    const c = C.nuevoCombate(); c.horda.proxima = 9999;
    const humo = HO.VARIANTES.findIndex((v) => HO.explosion(v, 4) > 0);
    c.unidades.push(u(1, { vida: 0, var: humo }), u(2, { bando: 'rey', horda: undefined, tipo: 'arquero', vida: 1 }), u(3, { bando: 'rey', horda: undefined, tipo: 'raptor', bestia: 5, vida: 1 }));
    const s = C.actualizarCombate(c, { rey: { x: 0, y: 0 }, ciudad: null, torres: [], cuartel: null, transitable: () => true, ahora: 0, era: 4 }, 0.01);
    expect(s.some((x) => x.tipo === 'aviso' && x.bajas === 1)).toBe(true); expect(s.some((x) => x.tipo === 'bestia-muere' && x.bestia === 5)).toBe(true);
    expect(c.unidades.length).toBe(0);
  });
});
describe('v0.99.501: cuándo se pierde un asalto y qué se dice al acabar', () => {
  it('H074: un ladrón suelto no hace perder el asalto; llevarse un cuarto, sí (también si es en el último momento)', () => {
    expect(ATQ.asaltoPerdido(1, [], 0.6, 1, 20)).toBe(false); expect(ATQ.asaltoPerdido(1, [0.06], 0.6, 1, 20)).toBe(false); expect(ATQ.asaltoPerdido(0.94, [0.06], 0.6, 1, 20)).toBe(false);
    expect(ATQ.asaltoPerdido(0.75, [], 0.6, 1, 20)).toBe(true); expect(ATQ.asaltoPerdido(0.94 ** 4, [0.06], 0.6, 1, 20)).toBe(true);
  });
  it('H074: si el tope de robo es más bajo que un cuarto, se pierde al llegar casi al tope', () => { expect(ATQ.asaltoPerdido(0.85, [], 0.85, 1, 20)).toBe(true); expect(ATQ.asaltoPerdido(0.94, [], 0.85, 1, 20)).toBe(false); expect(ATQ.asaltoPerdido(1, [], 1, 1, 20)).toBe(false); });
  it('H074: si entra un cuarto de los que vinieron, también, aunque la muralla deje el robo en nada', () => {
    expect(ATQ.asaltoPerdido(0.97, [], 0.65, 1, 6)).toBe(false); expect(ATQ.asaltoPerdido(0.94, [], 0.65, 2, 6)).toBe(true); expect(ATQ.asaltoPerdido(0.9, [], 0.65, 3, 22)).toBe(false); expect(ATQ.asaltoPerdido(0.85, [], 0.65, 6, 22)).toBe(true);
    expect(ATQ.asaltoPerdido(0.97, [], 0.65, 1, 2)).toBe(true); expect(ATQ.asaltoPerdido(1, [], 0.65, 0, 0)).toBe(false);
  });
  it('H075: «defensa perfecta» solo si no muere nadie', () => {
    expect(ATQ.textoRechazo(0, 0)).toContain('defensa perfecta'); expect(ATQ.textoRechazo(0, 12)).toBe('¡Horda rechazada! Ningún vecino ha muerto; han caído 12 soldados.');
    expect(ATQ.textoRechazo(1, 1)).toContain('ha muerto un vecino y ha caído un soldado'); expect(ATQ.textoRechazo(3, 0)).not.toContain('soldado');
    expect(ATQ.textoRechazo(0, 13, true)).toBe('¡Horda rechazada! Ningún vecino ha muerto; han caído 13 soldados y tu Rey.'); expect(ATQ.textoRechazo(0, 0, true)).toContain('ha caído tu Rey'); expect(ATQ.textoRechazo(2, 0, true)).toContain('y ha caído tu Rey');
  });
  it('v0.99.537: la que se marcha sin encontrar camino no es una defensa; si han caído tantos como se van, sí', () => {
    expect(ATQ.seFueSola(0, 5)).toBe(true); expect(ATQ.seFueSola(5, 2)).toBe(false); expect(ATQ.seFueSola(0, 0)).toBe(false);
  });
});
