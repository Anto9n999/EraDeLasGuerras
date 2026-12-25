import { describe, it, expect } from 'vitest';
import * as SV from './supervivencia';
import * as HJ from './hijos';
import * as C from './combate';
import * as CRT from './cortejo';
import * as PB from './pueblo';
import { segundosHasta } from './economia';

const hijo = (o: Partial<HJ.Hijo>): HJ.Hijo => ({ id: 1, nombre: 'Nuño', mujer: false, madre: 'c:pueblo', madreNombre: 'Marta', nivel: 1, ...o });
const con = (...l: HJ.Hijo[]) => ({ ...HJ.nuevo(), lista: l });
const libre = { luto: 0 }, viuda = { luto: 900 };

describe('morir sin familia acaba la partida', () => {
  it('sin esposa ni hijos es el final, a cualquier hora; con cualquiera de las dos cosas, se hereda', () => {
    expect(SV.alMorir(SV.hayRespaldo([], con()), true, false)).toBe('fin');
    expect(SV.alMorir(SV.hayRespaldo([libre], con()), true, false)).toBe('hereda');
    expect(SV.alMorir(SV.hayRespaldo([], con(hijo({ bebe: 100 }))), true, false)).toBe('hereda');
  });
  it('mientras la única esposa guarda luto, el nuevo Rey está solo otra vez', () => {
    expect(SV.hayRespaldo([viuda], con())).toBe(false);
    expect(SV.hayRespaldo([viuda, libre], con())).toBe(true);
    expect(SV.hayRespaldo([viuda], con(hijo({})))).toBe(true);
  });
  it('en el tutorial y en Tranquilo no se pierde', () => {
    expect(SV.alMorir(false, true, true)).toBe('recupera'); expect(SV.alMorir(false, false, false)).toBe('recupera');
  });
  it('hereda el hijo crecido; si solo hay hijas o bebés y nadie más, uno de ellos con regente', () => {
    expect(SV.sucesor([], con(hijo({ id: 2, bebe: 5 }), hijo({ id: 3 })))).toMatchObject({ hijo: { id: 3 }, regencia: false });
    expect(SV.sucesor([], con(hijo({ id: 2, bebe: 5 }), hijo({ id: 4, mujer: true })))).toMatchObject({ hijo: { id: 4 }, regencia: true });
    expect(SV.sucesor([libre], con(hijo({ id: 2, bebe: 5 })))).toEqual({ hijo: null, regencia: false });
  });
});
describe('el comienzo es blando', () => {
  it('mitad de daño al empezar, entero al crecer o al tener familia', () => {
    expect(SV.multDano(4, false)).toBe(0.5); expect(SV.multDano(40, false)).toBe(0.75); expect(SV.multDano(200, false)).toBe(1); expect(SV.multDano(4, true)).toBe(1);
  });
  it('la primera boda se puede hacer antes de la tercera horda', () => {
    expect(segundosHasta(PB.VECINOS_BODA)).toBeLessThan(C.PRIMERA_HORDA + 2 * C.ENTRE_HORDAS);
    expect(CRT.DEF.pueblo.cond({ pob: PB.VECINOS_BODA, felicidad: 60, eds: () => 0, nivel: 1, abatidos: 0, oro: 0, extranjera: null })).toBe(true);
    expect(CRT.DEF.pueblo.req).toContain(`${PB.VECINOS_BODA} vecinos`);
  });
});
describe('último aliento', () => {
  const env = (extra: Partial<C.Entorno>): C.Entorno => ({ rey: { x: 5000, y: 5000 }, ciudad: null, torres: [], cuartel: null, transitable: () => true, ahora: 0, ...extra });
  it('una vez cada diez minutos y solo sin respaldo', () => {
    expect(SV.hayAliento(50, undefined, false)).toBe(true); expect(SV.hayAliento(50, undefined, true)).toBe(false);
    expect(SV.hayAliento(599, 0, false)).toBe(false); expect(SV.hayAliento(600, 0, false)).toBe(true);
  });
  it('el golpe mortal lo deja en pie la primera vez y la segunda lo mata, también con frío o veneno', () => {
    const c = C.nuevoCombate(); c.horda.proxima = 9999; let quedan = 1;
    const e = env({ aliento: () => (quedan-- > 0 ? 30 : 0) });
    c.rey.vida = -4; let s = C.actualizarCombate(c, e, 0.05);
    expect(s.some((x) => x.tipo === 'rey-muere')).toBe(false); expect(c.rey.vida).toBeGreaterThanOrEqual(30); expect(c.rey.muerto).toBeLessThanOrEqual(0);
    c.rey.vida = -4; s = C.actualizarCombate(c, e, 0.05); expect(s.some((x) => x.tipo === 'rey-muere')).toBe(true);
  });
});
