import { describe, it, expect } from 'vitest';
import * as S from './sanidadMilitar';
import { DEFU, vidaMax, type Unidad } from './combate';
import * as E from './economia';

const ed = (id: number, tipo: string, x: number, y: number) => ({ id, tipo, x, y, nivel: 1, obra: 0, obraTotal: 0, factor: 1, asig: 9 }) as E.Edificio;
const sold = (id: number, x: number, y: number, f = 0.3): Unidad => { const u = { id, tipo: 'lancero', bando: 'rey', x, y, vida: 1, cd: 0, flip: false, paso: 0, golpe: 0 } as Unidad; u.vida = vidaMax(u) * f; return u; };
const C = { x: 20, y: 20, radio: 14 }, rey = { x: 20, y: 20 };
const eco = (...l: E.Edificio[]) => { const e = E.nuevaEconomia(); e.edificios.push(...l); return e; };
const no = () => false;

describe('sanidad militar', () => {
  it('existe el lancero', () => expect(DEFU.lancero).toBeTruthy());
  it('cura a los de cerca, no a los de lejos ni a las máquinas', () => {
    const e = eco(ed(1, 'puesto_socorro', 20, 20)), s = S.nueva(), a = sold(1, 22, 22), b = sold(2, 60, 60), v = b.vida, a0 = a.vida; S.tick(s, e, [a, b], C, rey, false, no, 1, 1); expect(a.vida).toBeGreaterThan(a0); expect(b.vida).toBe(v);
    const m = sold(3, 22, 22), m0 = m.vida; S.tick(s, e, [m], C, rey, false, () => true, 1, 1); expect(m.vida).toBe(m0);
  });
  it('en calma el herido va solo, se cura y recupera la orden que tenía', () => {
    const e = eco(ed(1, 'hospital_militar', 20, 20)), s = S.nueva(), u = sold(1, 26, 26); u.orden = { x: 26, y: 26 };
    S.tick(s, e, [u], C, rey, true, no, 1, 0.1); expect(u.orden).not.toEqual({ x: 26, y: 26 }); u.x = u.orden!.x; u.y = u.orden!.y;
    for (let i = 0; i < 600; i++) S.tick(s, e, [u], C, rey, true, no, 1, 0.1); expect(u.vida / vidaMax(u)).toBeGreaterThan(0.97); expect(u.orden).toEqual({ x: 26, y: 26 });
  });
  it('si hay enemigos vuelve a su sitio, y si el jugador le manda otra cosa, manda el jugador', () => {
    const e = eco(ed(1, 'hospital_militar', 20, 20)), s = S.nueva(), u = sold(1, 26, 26); S.tick(s, e, [u], C, rey, true, no, 1, 0.1); expect(u.orden).toBeTruthy(); S.tick(s, e, [u], C, rey, false, no, 1, 0.1); expect(u.orden).toBeUndefined();
    S.tick(s, e, [u], C, rey, true, no, 1, 0.1); u.orden = { x: 5, y: 5 }; S.tick(s, e, [u], C, rey, false, no, 1, 0.1); expect(u.orden).toEqual({ x: 5, y: 5 });
  });
  it('se lleva al caído a una cama y vuelve a media vida; con las camas llenas, no', () => {
    const h = ed(1, 'hospital_militar', 20, 20), e = eco(h), s = S.nueva(), n = S.camas(h, 1); for (let i = 0; i < n; i++) expect(S.recoger(s, e, sold(i, 24, 24, 0), 24, 24, 1)).toBe(true); expect(S.recoger(s, e, sold(9, 24, 24, 0), 24, 24, 1)).toBe(false);
    expect(S.tick(s, e, [], C, rey, true, no, 1, 1).length).toBe(0); const l = S.tick(s, e, [], C, rey, true, no, 1, S.CAMA_S); expect(l.length).toBe(n); expect(l[0].vida / vidaMax(l[0])).toBeCloseTo(0.5); expect(s.camas.length).toBe(0);
  });
  it('un puesto solo no tiene camas, pero amplía el alcance del hospital', () => { const p = ed(2, 'puesto_socorro', 60, 60), s = S.nueva(); expect(S.recoger(s, eco(p), sold(1, 62, 62, 0), 62, 62, 1)).toBe(false); expect(S.recoger(s, eco(p, ed(1, 'hospital_militar', 20, 20)), sold(1, 62, 62, 0), 62, 62, 1)).toBe(true); });
});
