import { describe, it, expect } from 'vitest';
import * as E from './economia';
import * as S from './sociedad';
import { faseDe, horasTrabajo } from './vida';
const eco = () => { const e = E.nuevaEconomia(); e.poblacion = 20; e.rec.comida = 200; return e; };
const ed = (e: E.Economia, tipo: E.TipoEd) => { e.edificios.push({ id: e.sigId++, tipo, x: 0, y: 0, nivel: 1, obra: 0, obraTotal: 1, factor: 1 }); };
describe('horarios', () => {
  it('horario por defecto = antes', () => { expect(faseDe(12)).toBe('trabajo'); expect(faseDe(20)).toBe('fiesta'); expect(faseDe(23)).toBe('sueno'); expect(faseDe(5)).toBe('sueno'); });
  it('horario editable', () => {
    const h = { sueno: 4, ocio: 0 };
    expect(faseDe(1, h)).toBe('sueno'); expect(faseDe(3, h)).toBe('trabajo'); expect(faseDe(20, h)).toBe('trabajo'); expect(horasTrabajo(h)).toBe(20);
  });
});
describe('ánimo y revueltas', () => {
  it('dormir poco y no tener ocio descontenta', () => {
    const e = eco(), s = S.nuevaSociedad();
    const bien = S.animoTotal(s, e);
    s.horario = { sueno: 3, ocio: 0 };
    expect(S.animoTotal(s, e)).toBeLessThan(bien - 20);
  });
  it('hambre y falta de agua bajan el ánimo; fuente y parque lo suben', () => {
    const e = eco(), s = S.nuevaSociedad();
    e.poblacion = 30;
    const a0 = S.animoTotal(s, e);
    e.rec.comida = 0;
    expect(S.animoTotal(s, e)).toBeLessThan(a0 - 20);
    e.rec.comida = 100; ed(e, 'fuente'); ed(e, 'parque');
    expect(S.animoTotal(s, e)).toBeGreaterThan(a0);
  });
  it('revuelta solo con descontento y deja disturbios', () => {
    const e = eco(), s = S.nuevaSociedad();
    expect(S.probRevuelta(80, 0)).toBe(0);
    expect(S.probRevuelta(10, 0)).toBeGreaterThan(S.probRevuelta(40, 0));
    expect(S.tickRevuelta(s, e, 90, 1, 0)).toBeNull();
    e.rec.oro = 100;
    expect(S.tickRevuelta(s, e, 5, 1, 0)).toContain('REVUELTA');
    expect(s.disturbios).toBeGreaterThan(0); expect(e.rec.oro).toBe(80);
  });
  it('la despensa compra comida cuando falta', () => {
    const e = eco(), c: E.Ciudad = { nombre: 'x', x: 0, y: 0, radio: 14, nivel: 1 };
    e.rec.comida = 10; e.rec.oro = 500;
    const sin = E.tasas(e, c).comida; ed(e, 'despensa');
    expect(E.tasas(e, c).comida).toBeGreaterThan(sin + 20);
  });
});
describe('religiones', () => {
  it('tratar con un imperio convierte vecinos', () => {
    const s = S.nuevaSociedad();
    S.tratar(s, 'jade', 0.1);
    expect(S.fe(s, 'r_jade')).toBeCloseTo(0.1);
    expect(S.sinReligion(s)).toBeCloseTo(0.9);
  });
  it('fundar la propia exige templo y nombre', () => {
    const e = eco(), s = S.nuevaSociedad();
    expect(S.fundar(s, 'Luz', ['devota'], e)).toContain('Templo');
    ed(e, 'templo');
    expect(S.fundar(s, 'x', ['devota'], e)).toContain('nombre');
    expect(S.fundar(s, 'Luz Dorada', ['devota'], e)).toBeNull();
    expect(S.fe(s, 'r_propia')).toBeGreaterThan(0);
    S.evolucionar(s, e, 600);
    expect(S.fe(s, 'r_propia')).toBeGreaterThan(0.15);
  });
  it('los dogmas enfadan por cazar, comer carne y atacar a su imperio', () => {
    const s = S.nuevaSociedad();
    S.tratar(s, 'jade', 0.5); // vegetariana + pacifista
    expect(S.hecho(s, { t: 'cazar', peso: 10 })).not.toBeNull();
    expect(s.ira.r_jade).toBeGreaterThan(0);
    const antes = s.ira.r_jade;
    S.hecho(s, { t: 'guerra', imperio: 'draconis' });
    expect(s.ira.r_jade).toBeGreaterThan(antes);
    expect(S.factorCarne(s)).toBeLessThan(1);
    const e = eco(); ed(e, 'templo');
    expect(S.causas(s, e).some((c) => c.texto.includes('Enfado'))).toBe(true);
  });
  it('cada imperio tiene religión', () => { expect(S.RELIGIONES_IMP).toHaveLength(9); });
});
