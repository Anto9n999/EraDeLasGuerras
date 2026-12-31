import { describe, it, expect, afterEach } from 'vitest';
import * as FO from './fortalezas';
import * as HO from './hordas';
import * as C from './combate';
afterEach(() => HO.ponerCaidos([]));
describe('fortalezas de clanes', () => {
  it('una por clan, en tierra, con guarnición fuerte de su clan', () => {
    const fs = FO.todas(() => true);
    expect(fs).toHaveLength(HO.CLANES.length);
    for (const f of fs) {
      const g = FO.guarnicion(f); expect(g.tipos).toHaveLength(19); expect(g.vars.every((v) => HO.VARIANTES[v].clan.id === f.clan)).toBe(true);
      expect(Math.hypot(f.x - 8192, f.y - 8192)).toBeGreaterThan(900);
    }
    expect(FO.fortalezaDe(0, () => false)).toBeNull();
    expect(FO.rumbo({ x: 0, y: 0 }, { x: 100, y: 0 })).toBe('al este, a 100 casillas');
    expect(FO.rumbo({ x: 0, y: 0 }, { x: 0, y: -50 })).toBe('al norte, a 50 casillas');
  });
  it('un clan caído ya no manda hordas', () => {
    HO.ponerCaidos(['barro']);
    for (let i = 0; i < 50; i++) expect(HO.siguienteClan(1, Math.random)).toBe('colmillo');
    expect(HO.planHorda(1, 1, 5, Math.random, 'barro').clan.id).toBe('colmillo');
    HO.ponerCaidos(['barro', 'colmillo']);
    const sig = HO.siguienteClan(1, Math.random); expect(HO.CLANES.find((c) => c.id === sig)!.era).toBe(2);
  });
  it('la guarnición de las primeras eras no es más dura que la de las últimas (C021)', () => {
    const m = [1, 2, 3, 4, 5].map((era) => FO.guarnicion({ ci: 0, era } as never).mult);
    for (let i = 1; i < 5; i++) expect(m[i]).toBeGreaterThan(m[i - 1]);
    expect(m[0]).toBeLessThan(1); expect(m[4] / m[0]).toBeGreaterThan(4);
  });
});

const c0 = () => FO.guarnicion({ clan: HO.CLANES[8].id, ci: 8, clave: FO.claveFort(HO.CLANES[8].id), x: 5000, y: 5000, era: 4 });
describe('v0.99.535 (H116): los últimos defensores', () => {
  const pelea = (huye: number, quedan: number, reyX = 5000, desde = 0) => {
    const c = C.nuevoCombate(); c.horda.proxima = 9999; const f: FO.Fortaleza = { clan: HO.CLANES[8].id, ci: 8, clave: FO.claveFort(HO.CLANES[8].id), x: 5000, y: 5000, era: 4 }, k = FO.comoCampamento(f), rey = { x: 5000, y: 5030 };
    const env = { rey, ciudad: null, torres: [], cuartel: null, transitable: () => true, ahora: 0, pasos: [k] } as C.Entorno; C.actualizarCombate(c, env, 0.1); expect(c.unidades.length).toBe(19);
    rey.x = reyX; if (reyX !== 5000) rey.y = 5005; const l = c.unidades.slice(desde, desde + quedan); for (const u of c.unidades) if (!l.includes(u)) u.vida = 0; l.forEach((u) => { u.x = 5000 + huye; }); let s: C.Suceso[] = []; for (let i = 0; i < 3; i++) s = s.concat(C.actualizarCombate(c, env, 0.1)); return s.filter((q) => q.tipo === 'fortaleza');
  };
  it('si el último se ha ido lejos, la fortaleza cuenta como arrasada y el cofre cae en ella', () => { const s = pelea(40, 1); expect(s.length).toBe(1); expect(s[0].desde).toEqual({ x: 5000, y: 5000 }); });
  it('los que siguen en ella hay que vencerlos, y si son más de tres, aunque persigan', () => { expect(pelea(3, 1).length).toBe(0); expect(pelea(40, 6).length).toBe(0); });
  it('no se gana llevándoselos lejos: si el Rey está con ellos, siguen contando', () => { expect(pelea(40, 1, 5045).length).toBe(0); expect(pelea(17, 1, 4960).length).toBe(0); });
  it('el caudillo no abandona: vuelve a su fortaleza', () => { expect(HO.VARIANTES[c0().vars[18]].papel.id).toBe('caudillo'); expect(pelea(60, 1, 5000, 18).length).toBe(0); });
});
