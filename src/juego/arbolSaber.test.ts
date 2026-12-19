import { describe, it, expect } from 'vitest';
import * as AS from './arbolSaber';
import { DEF, ORDEN_ED, motivoNoEdificio, type Economia } from './economia';
import { ENTRENABLES } from './combate';
import { ORDEN_TEC } from './tecnologia';
import { ORDEN_HAB } from './habilidades';
import { NODOS } from './arboles';

describe('Árbol del Saber', () => {
  it('es un único árbol con más de mil puntos, todos colgando del centro', () => {
    expect(AS.total()).toBeGreaterThan(1000);
    for (const n of AS.NODOS_S) { expect(AS.antepasados(n.id).at(-1)).toBe('raiz'); for (const r of n.req) expect(AS.NODO_S[r], `${n.id} pide ${r}`).toBeTruthy(); }
  });
  it('lo tiene todo: edificios, tropas, tecnologías, habilidades y grandes árboles', () => {
    for (const t of ORDEN_ED) expect(AS.NODO_S['ed:' + t], t).toBeTruthy();
    for (const t of ENTRENABLES) expect(AS.NODO_S['tr:' + t], t).toBeTruthy();
    for (const t of ORDEN_TEC) expect(AS.NODO_S['tec:' + t], t).toBeTruthy();
    for (const t of ORDEN_HAB) expect(AS.NODO_S['hab:' + t], t).toBeTruthy();
    for (const n of NODOS) expect(AS.NODO_S['arb:' + n.id], n.id).toBeTruthy();
  });
  it('al empezar solo se saben la casa, el campo y las armas básicas', () => {
    const s = AS.nuevo();
    const eds = s.ap.filter((x) => x.startsWith('ed:'));
    expect(eds.sort()).toEqual(['ed:casa', 'ed:granja']);
    expect(s.ap).toContain('pz:ra_espada_bronce');
    expect(s.ap.filter((x) => x.startsWith('tr:'))).toEqual([]);
  });
  it('se aprende con la fama de su rama, que se gasta; la espada pide su tipo y la herrería', () => {
    const s = AS.nuevo(), c = { era: 5 }; s.fama = {};
    const ase = 'ed:aserradero';
    expect(AS.motivoNo(s, ase, c)).toMatch(/Antes aprende/); expect(AS.motivoNo(s, AS.NODO_S[ase].padre!, c)).toMatch(/fama de ciudad/);
    AS.ganar(s, 'ciudad', 100000);
    expect(AS.aprender(s, AS.NODO_S[ase].padre!, c) || AS.sabido(s, AS.NODO_S[ase].padre!)).toBe(true);
    expect(AS.aprender(s, ase, c)).toBe(true);
    expect(s.fama.ciudad).toBeLessThan(100000);
    const fam = AS.NODO_S['fam:fuego'];
    expect(fam.req).toContain('ed:herreria');
    expect(AS.motivoNo(s, 'fam:fuego', c)).toMatch(/Herrer/);
  });
  it('gana fama de saber con todo lo demás', () => { const s = AS.nuevo(), a = s.fama.saber ?? 0; AS.ganar(s, 'combate', 100); expect(s.fama.saber).toBe(a + 10); });
  it('los edificios se pagan con fama de ciudad y las tropas con la de ejército', () => { expect(AS.NODO_S['ed:puerto'].pool).toBe('ciudad'); expect(AS.NODO_S['tr:arquero'].pool).toBe('ejercito'); expect(AS.NODO_S['tec:formacion'].pool).toBe('ejercito'); });
  it('al empezar se puede aprender algo ya (el aserradero en dos pasos)', () => { const s = AS.nuevo(), c = { era: 1 }; const g = AS.NODO_S['ed:aserradero'].padre!; expect(AS.aprender(s, g, c)).toBe(true); expect(AS.aprender(s, 'ed:aserradero', c)).toBe(true); });
  it('los edificios no aprendidos no se pueden construir', () => {
    const e = { edificios: [], rec: {}, saber: AS.nuevo() } as unknown as Economia;
    expect(motivoNoEdificio(e, 'aserradero')).toMatch(/Árbol del Saber/);
    expect(motivoNoEdificio({ ...e, saber: undefined } as Economia, 'aserradero')).toBeNull();
    expect(DEF.casa).toBeTruthy();
  });
  it('las partidas viejas saben lo que ya tenían', () => {
    const s = AS.migrar(['ed:herreria', 'tr:arquero'], 2);
    expect(AS.sabido(s, 'ed:herreria')).toBe(true);
    for (const a of AS.antepasados('tr:arquero')) expect(AS.sabido(s, a)).toBe(true);
  });
});
