import { describe, it, expect } from 'vitest';
import * as SV from './supervivencia';
import * as HJ from './hijos';
import * as C from './combate';
import * as CRT from './cortejo';
import * as PB from './pueblo';
import { segundosHasta } from './economia';
import { T } from '../mundo/mundo';

const env = (extra: Partial<C.Entorno>): C.Entorno => ({ rey: { x: 5000, y: 5000 }, ciudad: null, torres: [], cuartel: null, transitable: () => true, ahora: 0, ...extra });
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
describe('ajustes medidos jugando sin trucos', () => {
  it('al casarse el daño sube poco a poco y al enviudar baja al momento', () => {
    expect(SV.seguirDano(undefined, 0.5, 1)).toBe(0.5); expect(SV.seguirDano(0.6, 1, 240)).toBeCloseTo(0.8, 6); expect(SV.seguirDano(0.6, 1, 9999)).toBe(1); expect(SV.seguirDano(1, 0.7, 1)).toBe(0.7);
  });
  it('se mete en el castillo solo si nadie lo lleva, sin familia, malherido y cerca', () => {
    const o = { llevaRey: false, respaldo: false, vida: 0.3, dist: 10, radio: 18 };
    expect(SV.seGuarece(o)).toBe(true);
    for (const x of [{ llevaRey: true }, { respaldo: true }, { vida: 0.6 }, { dist: 40 }]) expect(SV.seGuarece({ ...o, ...x })).toBe(false);
  });
  it('las bestias grandes, de una en una cerca de casa mientras no haya familia', () => {
    const cuantas = (solo: boolean) => { const c = C.nuevoCombate(); c.horda.proxima = 9999; const ciudad = { x: 5000, y: 5000, radio: 18, nivel: 1 }; let max = 0;
      for (let x = 4400; x < 5600 && !max; x += 40) { const e = env({ tipoEn: () => T.PRADERA, rey: { x, y: 5000 }, ciudad: { ...ciudad, x }, solo }); C.actualizarCombate(c, e, 0.05); const n: Record<string, number> = {}; for (const u of c.unidades) if (u.nido && C.DEFU[u.tipo].vida >= SV.BESTIA_GRANDE) n[u.nido] = (n[u.nido] ?? 0) + 1; max = Math.max(0, ...Object.values(n)); if (max === 1 && !solo) max = 0; c.unidades = []; } return max; };
    expect(cuantas(false)).toBeGreaterThan(1); expect(cuantas(true)).toBe(1);
  });
});
describe('último aliento', () => {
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

describe('H016: con una escena delante no se puede perder al Rey', () => {
  it('ni la vida ni el casco bajan mientras se lee; al cerrar, todo vuelve a contar', () => {
    const g: SV.Resguardo = { vida: null, casco: null }, m = { rey: { vida: 51, muerto: 0 }, casco: { vida: 30 } };
    SV.resguardar(g, true, m, 100); m.rey.vida = -4; m.casco.vida = 3; SV.resguardar(g, true, m, 100); expect(m.rey.vida).toBe(51); expect(m.casco.vida).toBe(30);
    m.rey.vida = 60; SV.resguardar(g, true, m, 100); m.rey.vida = 20; SV.resguardar(g, true, m, 100); expect(m.rey.vida).toBe(60); // lo curado se queda
    SV.resguardar(g, false, m, 100); m.rey.vida = 10; SV.resguardar(g, false, m, 100); expect(m.rey.vida).toBe(10);
    SV.resguardar(g, true, m, 100); expect(m.rey.vida).toBe(10); // otra escena no recuerda la de antes
  });
  it('si ya había caído, no lo resucita', () => { const g: SV.Resguardo = { vida: 40, casco: null }, m = { rey: { vida: 0, muerto: 5 } }; SV.resguardar(g, true, m, 100); expect(m.rey.vida).toBe(0); expect(g.vida).toBeNull(); });
});
describe('v0.99.500 (H064): el funeral dice la verdad', () => {
  it('de qué y dónde murió', () => {
    expect(SV.causaMuerte({ que: 'Estegosaurio', quien: 'estegosaurio' }, 50, 0)).toBe('Lo mató un estegosaurio, al este de la ciudad.');
    expect(SV.causaMuerte({ que: 'el frío' }, 0, -900)).toBe('Lo mató el frío, al norte de la ciudad, muy lejos.'); expect(SV.causaMuerte({ que: 'La Voz' }, 0, 9000, 'en el subsuelo')).toBe('Lo mató La Voz, en el subsuelo.'); expect(SV.causaMuerte(undefined, 2, 2)).toBe('Cayó en su propia ciudad.');
  });
  it('sin hijos nacidos no se inventa un hijo', () => {
    const t = SV.textoSucesor({ nuevo: 'Aldric II', regencia: false, espera: 'Clara' }); expect(t).not.toMatch(/Su hijo/); expect(t).toMatch(/hermano/); expect(t).toMatch(/Clara aún espera/);
    expect(SV.textoSucesor({ nuevo: 'Ivo I', hijo: 'Ivo', madre: 'Clara', regencia: false })).toBe('Su hijo, nacido de Clara, toma la corona.');
  });
  it('el combate apunta quién hirió al Rey', () => {
    const c = C.nuevoCombate(); c.horda.proxima = 9999; const u = C.crearUnidad(c, 'bruto', 'horda', 100.5, 100, {}), e = env({ rey: { x: 100, y: 100 } }); for (let i = 0; i < 200 && !c.rey.por; i++) C.actualizarCombate(c, e, 0.05); expect(u.vida).toBeGreaterThan(0); expect(c.rey.por?.quien).toBe('bruto');
  });
  it('H078: con la ciudad atacada el heredero empieza dentro del castillo, no en la puerta', () => {
    expect(SV.dondeEmpieza(true, true)).toBe('salon'); expect(SV.dondeEmpieza(true, false)).toBe('cubierto'); expect(SV.dondeEmpieza(false, true)).toBe('puerta');
    expect(SV.textoEmpieza(true)).toContain('dentro'); expect(SV.textoEmpieza(false)).toContain('puerta');
  });
});
