import { describe, it, expect } from 'vitest';
import * as F from './finale';
import { PAPELES } from './hordas';
import { DEFU } from './combate';

const lista: F.FotoFinal = { era: 5, nivelCastillo: 15, maravillas: 1, clanesCaidos: 3 };

describe('final de la partida', () => {
  it('coronarse pide los cuatro requisitos', () => {
    expect(F.puedeCoronarse(lista)).toBe(true);
    expect(F.puedeCoronarse({ ...lista, clanesCaidos: 2 })).toBe(false);
    expect(F.requisitos({ ...lista, era: 4 }).filter((r) => !r.hecho).length).toBe(1);
    const e = F.nuevo();
    expect(F.empezar(e)).toBe(false);
    expect(F.coronar(e, { ...lista, maravillas: 0 }, 1)).toBe(false);
    expect(F.coronar(e, lista, 5)).toBe(true);
    expect(F.coronar(e, lista, 6)).toBe(false);
    expect(e.coronado).toBe(5);
  });
  it('el asedio pasa por sus 3 fases y acaba en victoria', () => {
    const e = F.nuevo(); F.coronar(e, lista, 1);
    expect(F.empezar(e)).toBe(true); expect(F.motivoNoAsedio(e)).toBeTruthy();
    expect(F.tick(e, 0, 0.1, 2)).toEqual({ t: 'fase', fase: 0 });
    F.lanzar(e);
    expect(F.tick(e, 30, 1, 2)).toBeNull();
    expect(F.tick(e, 0, 1, 2)).toBeNull(); // pasa a la fase 1 con pausa
    expect(e.asedio!.fase).toBe(1);
    expect(F.tick(e, 0, F.PAUSA_S - 1, 2)).toBeNull();
    expect(F.tick(e, 0, 2, 2)).toEqual({ t: 'fase', fase: 1 }); F.lanzar(e);
    F.tick(e, 0, 1, 2); F.tick(e, 0, F.PAUSA_S + 1, 2); F.lanzar(e);
    expect(F.tick(e, 0, 1, 99)).toEqual({ t: 'victoria' });
    expect(e.victoria).toBe(99); expect(e.asedio).toBeNull();
  });
  it('dejarse saquear no hace pasar de fase: se repite una vez y luego fracasa (C007)', () => {
    const e = F.nuevo(); F.coronar(e, lista, 1); F.empezar(e); F.tick(e, 0, 1, 2); F.lanzar(e);
    expect(F.tick(e, 10, 1, 2, 22)).toBeNull(); expect(F.tick(e, 0, 1, 2, 10)).toEqual({ t: 'repite' }); expect(e.asedio!.fase).toBe(0);
    F.tick(e, 0, F.PAUSA_S + 1, 2); F.lanzar(e); expect(F.tick(e, 0, 1, 2, 20)).toEqual({ t: 'fracaso' }); expect(e.asedio).toBeNull();
    F.empezar(e); F.tick(e, 0, 1, 2); F.lanzar(e); F.tick(e, 0, 1, 2, 3); expect(e.asedio!.fase).toBe(1); // unos pocos que se cuelan no estropean la defensa
  });
  it('H029: los voladores solos no hacen perder una fase, y se avisa de ellos', () => {
    F.FASES.forEach((_, f) => expect(F.voladores(f)).toBeLessThan(F.topeSaqueos(f)));
    expect(F.avisoVuelo(0)).toBe(''); expect(F.avisoVuelo(1)).toMatch(/^4 vuelan.*torres.*disparan/); expect(F.avisoVuelo(2)).toMatch(/^Uno vuela y se salta/);
  });
  it('H029: la segunda vez se pierde en el momento, y el consejo mira quién ha saqueado', () => {
    const pierde = (vuelan: number) => { const e = F.nuevo(), n = F.topeSaqueos(0); F.coronar(e, lista, 1); F.empezar(e, 34); F.tick(e, 0, 1, 2); F.lanzar(e); F.tick(e, 0, 1, 2, n); F.tick(e, 0, F.PAUSA_S + 1, 2); F.lanzar(e);
      expect(F.tick(e, 20, 1, 2, n - 1, { vuelan: Math.min(vuelan, n - 1), tropas: 20 })).toBeNull(); expect(F.tick(e, 19, 1, 2, 1, { vuelan: Math.max(0, vuelan - n + 1), tropas: 12 })).toEqual({ t: 'fracaso' }); return e.ultimo!; };
    const u = pierde(F.topeSaqueos(0)), x = F.explicar(u); expect(u.quedan).toBe(12); // H030: las tropas de verdad
    expect(x.causa).toContain(`${F.topeSaqueos(0)} volando`); expect(x.consejos[0]).toMatch(/vuelan.*torres/); expect(x.consejos.join(' ')).toContain('22 de 34');
    expect(F.explicar(pierde(0)).consejos[0]).toMatch(/murallas/);
  });
  it('H033: entre fases hay que volver a decidir el lado, y «Empezar ya» no espera', () => {
    const e = F.nuevo(); F.coronar(e, lista, 1); F.empezar(e); e.asedio!.espera = F.PREPARA_S; e.asedio!.punto = { x: 1, y: 2 };
    expect(F.tick(e, 0, 1, 2)).toBeNull(); expect(F.yaMismo(e)).toBe(true); expect(F.tick(e, 0, 0.1, 2)).toEqual({ t: 'fase', fase: 0 }); F.lanzar(e); expect(F.yaMismo(e)).toBe(false);
    F.tick(e, 0, 1, 2); expect(e.asedio!.fase).toBe(1); expect(e.asedio!.punto).toBeUndefined();
  });
  it('H509: lo que queda tras la victoria, con su cuenta; con todo hecho no sale nada', () => {
    const f = { trozos: 0, trozosTotal: 5, trono: false, clanesCaidos: 3, clanes: 10, sagas: 1, sagasTotal: 4 };
    expect(F.cuentas(f).map((q) => `${q.n}/${q.de}`)).toEqual(['0/5', '3/10', '1/4']); expect(F.cuentas({ ...f, trozos: 5 })[0]).toMatchObject({ n: 0, de: 1 });
    expect(F.cuentas({ ...f, trozos: 5, trono: true, clanesCaidos: 10, sagas: 4 })).toEqual([]);
  });
  it('H032: tras vencer hay premio duradero y una meta siguiente, y sin vencer nada cambia', () => {
    const e = F.nuevo(); expect(F.paz(e)).toEqual({ oro: 0, animo: 0, entreHordas: 1 }); e.victoria = 5; expect(F.paz(e).entreHordas).toBeGreaterThan(1);
    const s = (id: string, estado: 'nueva' | 'curso' | 'fin') => ({ id, titulo: id, zona: 'Z', como: 'Ve.', estado });
    expect(F.metas({ clanes: 7, sagas: [s('mar', 'fin'), s('hielo', 'nueva'), s('topo', 'curso')] }).map((m) => m.id)).toEqual(['topo', 'clanes', 'hielo']);
    expect(F.metas({ clanes: 0, sagas: [s('mar', 'fin')] })).toEqual([]);
  });
  it('la última fase no pega mucho más que las otras', () => {
    const d = F.FASES.map((f) => f.tropas.reduce((a, t) => a + (t.n * DEFU[t.tipo].ataque * t.mult) / DEFU[t.tipo].cd, 0));
    expect(d[2]).toBeLessThan(d[1] * 1.2); expect(d[2]).toBeGreaterThan(d[1] * 0.5);
  });
  it('si fracasa se puede reintentar', () => {
    const e = F.nuevo(); F.coronar(e, lista, 1); F.empezar(e); F.fracasar(e);
    expect(F.empezar(e)).toBe(true); expect(e.intentos).toBe(2);
  });
  it('las tropas de las fases existen y sus papeles cuadran con su tipo', () => {
    for (const f of F.FASES) for (const t of f.tropas) {
      expect(DEFU[t.tipo]).toBeTruthy();
      if (t.papel !== undefined) expect(PAPELES[t.papel].base).toBe(t.tipo);
    }
    expect(F.FASES[2].tropas.filter((t) => t.rey).length).toBe(1);
    expect(F.duracion(3 * 3600000 + 25 * 60000)).toBe('3 h 25 min');
  });
  it('E059: dice cuántos quedan y hacia dónde', () => {
    const ci = { x: 100, y: 100 };
    expect(F.quedan([{ x: 60, y: 101 }, { x: 61, y: 99 }, { x: 100, y: 140 }], ci)).toBe('Quedan 3 enemigos, al oeste');
    expect(F.quedan([{ x: 100, y: 60 }], ci)).toBe('Queda 1 enemigo, al norte');
    expect(F.quedan([{ x: 103, y: 101 }, { x: 98, y: 99 }], ci)).toBe('Quedan 2 enemigos, junto al castillo');
  });
  it('E060: al perder se guarda por qué y se dan consejos', () => {
    const e = F.nuevo(); F.coronar(e, lista, 1); F.empezar(e, 40);
    for (const c of [false, true, true, false, true]) F.anotarCaida(e, c); // cae dos veces
    F.fracasar(e, 0.62, 12);
    expect(e.ultimo).toEqual({ fase: 0, jefe: 0.62, caidas: 2, tropas: 40, quedan: 12 });
    const x = F.explicar(F.normalizar(JSON.parse(JSON.stringify(e))).ultimo!);
    expect(x.causa).toContain('62 %');
    expect(x.consejos.join(' ')).toMatch(/cayó 2 veces.*28 de 40 tropas.*más de la mitad/);
    expect(F.explicar({ fase: 2, jefe: 0.1, caidas: 0, tropas: 5, quedan: 5 }).consejos.join(' ')).toMatch(/solo 5 tropas.*cerca/);
  });
});

describe('v0.99.529: la tropa no se queda mirando en el asedio final', async () => {
  const C = await import('./combate'), IA = await import('./ia');
  const O = 5000, DT = 1 / 20;
  const campo = () => {
    const c = C.nuevoCombate(); c.horda.proxima = 1e9; c.orden = 'defender'; const ciudad = { x: O, y: O, radio: 50, nivel: 12 };
    const env = { rey: { x: O + 300, y: O }, ciudad, torres: [], cuartel: null, transitable: () => true, ahora: 0 } as import('./combate').Entorno;
    return { c, anda: (s: number, ver?: () => void) => { for (let t = 0; t < s; t += DT) { C.actualizarCombate(c, env, DT); ver?.(); } } };
  };
  const lejos = (u: { x: number; y: number }) => Math.hypot(u.x - O, u.y - O);
  it('esperan cerca del castillo en vez de salir todos detrás de la escolta', () => {
    const q = campo(); for (let i = 0; i < 10; i++) C.crearUnidad(q.c, 'automata', 'rey', O - 4 + i, O + 6);
    for (let i = 0; i < 4; i++) C.crearUnidad(q.c, 'saqueador', 'horda', O + 60 + i, O, { horda: true, asedioFinal: true, mult: 3 });
    let max = 0; const parados = q.c.unidades.filter((u) => u.asedioFinal); q.anda(30, () => { for (const u of parados) { u.x = O + 45; u.y = O; } for (const u of q.c.unidades) if (u.bando === 'rey') max = Math.max(max, lejos(u)); }); expect(max).toBeLessThan(IA.LINEA_ASEDIO + 8);
  });
  it('v0.99.537: si no se puede llegar al punto por el que rodean, los raptores van derechos al castillo (asedio y horda normal)', () => {
    const mal = (x: number, y: number) => [1, -1].some((s) => { const f = IA.puntoFlanco({ x: O, y: O, radio: 50 }, { x: O + 66, y: O }, s as 1 | -1); return Math.hypot(x - f.x, y - f.y) < 7; });
    for (const cerco of [false, true]) for (const asedioFinal of [true, false]) { // pisable pero rodeado (nadie llega), o sin pisar
      const c = C.nuevoCombate(); c.horda.proxima = 1e9; const f = (s: 1 | -1) => IA.puntoFlanco({ x: O, y: O, radio: 50 }, { x: O + 66, y: O }, s);
      const env = { rey: { x: O + 900, y: O }, ciudad: { x: O, y: O, radio: 50, nivel: 12 }, torres: [], cuartel: null, transitable: (x: number, y: number) => !mal(x, y) || (cerco && [1, -1].some((s) => Math.hypot(x - f(s as 1).x, y - f(s as 1).y) < 3)), ahora: 0 } as import('./combate').Entorno;
      const l = [0, 1].map(() => C.crearUnidad(c, 'raptor', 'horda', O + 66, O, { horda: true, ...(asedioFinal ? { asedioFinal } : {}), var: 2 })); let min = 99; for (let t = 0; t < 110; t += DT) { C.actualizarCombate(c, env, DT); for (const u of l) if (!u.fuera) min = Math.min(min, lejos(u)); }
      expect(min, `${cerco} ${asedioFinal}`).toBeLessThan(12);
    }
  }, 60000);
  it('a las puertas del castillo pelean todos, aunque el jefe venga acompañado y ellos estén heridos', () => {
    const q = campo(), jefe = C.crearUnidad(q.c, 'jefe', 'horda', O + 17, O, { horda: true, asedioFinal: true, reySaurio: true, mult: 15 });
    for (let i = 0; i < 6; i++) C.crearUnidad(q.c, 'bruto', 'horda', O + 17 + (i % 3) * 0.5, O + (i % 2 ? 0.8 : -0.8), { horda: true, asedioFinal: true, mult: 2 });
    const s = C.crearUnidad(q.c, 'automata', 'rey', O + 3, O + 1); s.vida = C.vidaMax(s) * 0.2; q.anda(0.3); expect(s.apunta).toBeDefined(); expect(jefe.vida).toBeGreaterThan(0);
  });
});
it('v0.99.533: se avisa solo si ha caído la última maravilla', () => { expect(F.sinMaravilla(['casa', 'coloso'], 0)).toBe(true); expect(F.sinMaravilla(['coloso'], 1)).toBe(false); expect(F.sinMaravilla(['casa'], 0)).toBe(false); });
