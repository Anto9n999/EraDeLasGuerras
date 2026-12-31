import { describe, it, expect } from 'vitest';
import * as AT from './asaltoTropa';
import * as ASLT from './asaltoCiudad';
import * as C from './combate';
import type { Pieza } from './ciudadesNpc';

/** una muralla recta de 40 casillas con torre cada 8, al norte del Rey, y una casa dentro */
function frente(yMuro: number) {
  const piezas = [] as Pieza[]; for (let x = -20; x <= 20; x++) piezas.push({ t: x === 0 ? 'puerta' : x % 8 === 0 ? 'torre' : 'muralla', x, y: 0, v: 0 } as unknown as Pieza);
  const a = ASLT.nuevoAsalto('k', 5000, yMuro, 20, piezas, 1.7, 0);
  const estr = (): NonNullable<C.Entorno['estructuras']> => ({ cerrada: (x, y) => ASLT.cerrada(a, x, y), cerca: (x, y, r) => { const i = ASLT.piezaCerca(a, x, y, r); return i < 0 ? null : { x: a.px[i], y: a.py[i] }; }, golpear: (x, y, d) => { ASLT.golpear(a, ASLT.piezaCerca(a, x, y, 0.6), d); },
    torres: a.tipos.flatMap((t, i) => { const q = ASLT.DISPARA[t]; return q && ASLT.viva(a, i) ? [{ id: 'k' + i, x: a.px[i], y: a.py[i] + 0.5, alcance: q.alcance, dano: q.dano * 1.7, cd: q.cd }] : []; }) });
  return { a, estr };
}
function pelea(dMuro: number, golpea: (t: number) => boolean, seg = 60, tipo: C.TipoU = 'mosquetero', rey0 = 5000, seVa = Infinity) {
  const c = C.nuevoCombate(); c.horda.proxima = 9999; const y = 5000, { a, estr } = frente(y - dMuro), rey = { x: rey0, y };
  for (let i = 0; i < 60; i++) c.unidades.push({ id: c.sigId++, tipo, bando: 'rey', x: rey0 - 5 + (i % 10), y: y + 1 + Math.floor(i / 10) * 0.7, vida: C.DEFU[tipo].vida, cd: 0, flip: false, paso: 0, golpe: 0 });
  for (let t = 0; t < seg; t += 0.1) { c.rey.vida = 9999; if (t > seVa) rey.y = Math.min(y - dMuro + 18, rey.y + 0.4); if (golpea(t)) c.rey.tajo = 0.2; C.actualizarCombate(c, { rey, ciudad: null, torres: [], cuartel: null, transitable: () => true, ahora: t * 1000, estructuras: estr() }, 0.1); }
  return { quedan: c.unidades.filter((u) => u.vida > 0).length, rotas: a.rotas, dano: a.max.reduce((s, v, i) => s + v - Math.max(0, a.vida[i]), 0), torres: a.tipos.filter((t, i) => t === 'torre' && a.vida[i] <= 0).length, cerca: c.unidades.filter((u) => u.vida > 0).map((u) => u.y).sort((p, q) => p - q)[4] - (y - dMuro) /* la quinta: la formación rodea al Rey y a veces deja a uno suelto junto al muro */ };
}
describe('la tropa ante una ciudad enemiga (H113)', () => {
  it('el asalto empieza con un golpe del Rey y dura mientras siga al lado', () => {
    expect(AT.asalto(0, 10, false, 3)).toBe(0); expect(AT.asalto(0, 10, true, 12)).toBe(0); let h = AT.asalto(0, 10, true, 5); expect(h).toBe(35);
    for (let t = 10; t < 200; t++) h = AT.asalto(h, t, false, 9); expect(h).toBeGreaterThan(199); // sin volver a golpear
    expect(AT.asalto(h, 200, false, 20)).toBeLessThanOrEqual(204); expect(AT.asalto(35, 11, false, 20)).toBe(15); // se aparta: se van con él
  });
  it('con un solo golpe del Rey, la tropa abre brecha', () => { const r = pelea(5, (t) => t < 0.3); expect(r.rotas).toBeGreaterThan(4); expect(r.quedan).toBeGreaterThan(40); });
  it('si el Rey no la ataca, los que disparan devuelven el tiro a las torres y no se acercan', () => {
    const r = pelea(6, () => false); expect(r.torres).toBeGreaterThan(0); expect(r.cerca).toBeGreaterThan(1.2);
  });
  it('si el Rey se retira 18 casillas, la tropa deja el asalto y sale del alcance de las torres', () => { const r = pelea(5, (t) => t < 0.3, 40, 'mosquetero', 5000, 6); expect(r.cerca).toBeGreaterThan(9); expect(r.quedan).toBeGreaterThan(50); });
  it('sin que el Rey la ataque, los de espada no se lanzan a la muralla', () => { const r = pelea(6, () => false, 40, 'espadachin' in C.DEFU ? ('espadachin' as C.TipoU) : 'guardia_real'); expect(r.dano).toBe(0); expect(r.cerca).toBeGreaterThan(1.2); });
  it('lejos de las torres nadie hace nada', () => { const r = pelea(16, () => false, 30); expect(r.dano).toBe(0); expect(r.quedan).toBe(60); });
  it('con cuatro gatos no anima a asaltar: dice cuántos hacen falta', () => { const t = AT.consejoPocos('Cetrocia', 5, 60); expect(t).toContain('unos 60'); expect(t).not.toMatch(/golpea/); });
});
