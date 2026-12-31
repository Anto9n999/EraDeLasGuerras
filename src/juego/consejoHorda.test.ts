import { describe, expect, it } from 'vitest';
import * as CH from './consejoHorda';
import * as C from './combate';
import * as SAB from './arbolSaber';
const n = (t: C.TipoU, k: number): C.TipoU[] => Array(k).fill(t);
const E0: CH.Entrada = { era: 3, oleada: 13, tropas: [], torres: 5, cerrada: true, bloqueo: () => null };
describe('v0.99.503: preparación para la próxima horda', () => {
  it('v0.99.532: si solo falta cerrar la ciudad, se dice desde la Era del Vapor', () => {
    const tropas = [...n('rodelero', 20), ...n('mosquetero', 20)], l = CH.preparacion({ ...E0, era: 4, tropas, torres: 9, cerrada: false }); expect(CH.riesgo(l)).toBe(0);
    expect(CH.soloMuralla(l, 4)?.consejo).toMatch(/^Cierra la ciudad/); expect(CH.soloMuralla(l, 2)).toBeNull(); expect(CH.soloMuralla(CH.preparacion({ ...E0, era: 4, tropas, torres: 9 }), 4)).toBeNull(); expect(CH.soloMuralla(CH.preparacion({ ...E0, era: 4, tropas, torres: 1, cerrada: false }), 4)).toBeNull();
  });
  it('lo que llevaba el jugador (tropa de la Tribal, dos torres, sin muralla) sale en rojo y lo primero es la primera fila', () => {
    const l = CH.preparacion({ ...E0, tropas: [...n('lancero', 18), ...n('arquero', 8)], torres: 2, cerrada: false });
    expect(CH.riesgo(l)).toBe(2); expect(CH.primero(l)!.id).toBe('frente'); expect(CH.primero(l)!.consejo).toMatch(/^Entrena 10 espadachines/);
  });
  it('los ejércitos que en el simulador pierden 1 de cada 8 salen como preparados', () => {
    expect(CH.riesgo(CH.preparacion({ ...E0, tropas: [...n('rodelero', 14), ...n('ballestero', 16)] }))).toBe(0);
    expect(CH.riesgo(CH.preparacion({ ...E0, tropas: [...n('espadachin', 14), ...n('mosquetero', 10), ...n('granadero', 8)] }))).toBe(0);
  });
  it('si la tropa está cerrada dice qué falta, y si hay otra que vale recomienda esa', () => {
    const no = (t: C.TipoU) => (t === 'rodelero' ? null : { texto: 'Falta el módulo.', saber: 'tr:' + t });
    expect(CH.recomendada('frente', 3, no)).toEqual({ t: 'rodelero', no: null }); const r = CH.recomendada('tiro', 3, no)!; expect(r.t).toBe('ballestero'); expect(r.no!.saber).toBe('tr:ballestero');
    expect(CH.preparacion({ ...E0, bloqueo: no }).find((p) => p.id === 'tiro')!.consejo).toContain('Falta el módulo.');
  });
  it('recomienda la que antes se consigue, y no pone lo primero algo que hoy no se puede', () => {
    const b = (t: C.TipoU) => ({ texto: 'x', saber: 'tr:' + t, cuesta: t === 'rodelero' ? 2 : 3, lejos: C.DEFU[t].distancia !== undefined });
    expect(CH.recomendada('frente', 3, b)!.t).toBe('rodelero');
    const l = CH.preparacion({ ...E0, bloqueo: () => ({ texto: 'x', lejos: true }), torres: 1 }); expect(CH.primero(l)!.id).toBe('torres');
  });
  it('v0.99.526: con buena tropa pero sin torres no dice «Preparado»: el castillo cae y se acaba la partida', () => {
    const tropas = [...n('rodelero', 14), ...n('ballestero', 16)], con = (torres: number) => CH.preparacion({ ...E0, tropas, torres });
    expect(CH.riesgo(con(0))).toBe(2); expect(CH.primero(con(0))!.id).toBe('torres'); expect(CH.riesgo(con(2))).toBe(1); expect(CH.riesgo(con(3))).toBe(0);
    expect(CH.primero(CH.preparacion({ ...E0, torres: 0 }))!.id).toBe('torres');
  });
  it('en cada era hay una tropa de cada clase que vale y se puede entrenar en esa era', () => {
    for (let era = 1; era <= 5; era++) for (const k of ['frente', 'tiro'] as const) { const r = CH.recomendada(k, era, () => null); expect(r, `${k} era ${era}`).toBeTruthy(); expect(C.DEFU[r!.t].era ?? 1).toBeLessThanOrEqual(era); expect(C.ENTRENABLES).toContain(r!.t); }
  });
  it('en las primeras hordas y en la primera era no dice nada', () => { expect(CH.toca(1, 9)).toBe(false); expect(CH.toca(2, 4)).toBe(false); expect(CH.toca(2, 5)).toBe(true); });
});
describe('v0.99.526: las primeras hordas también avisan', () => {
  const p = (oleada: number, soldados: number, torres = 0) => CH.preparacionPronto({ oleada, tropas: n('lancero', soldados), torres });
  it('piden poco y sin soldados sale en rojo', () => {
    expect([1, 2, 3, 4].map(CH.soldadosPronto)).toEqual([5, 8, 11, 13]); expect(CH.riesgo(p(1, 0))).toBe(2); expect(CH.primero(p(1, 0))!.consejo).toMatch(/^Entrena 5 soldados/); expect(CH.riesgo(p(1, 5))).toBe(0);
    expect(CH.riesgo(p(3, 11, 1))).toBe(0); expect(CH.riesgo(p(3, 11, 0))).toBe(1); expect(CH.primero(p(3, 11, 0))!.id).toBe('torres');
  });
});
describe('v0.99.503: camino en el Árbol del Saber', () => {
  it('cuenta lo que hay que aprender antes, en orden', () => {
    const s = SAB.nuevo(), q = SAB.camino(s, ['tr:espadachin'], { era: 2 }); expect(q.faltan.at(-1)).toBe('tr:espadachin'); expect(q.faltan.length).toBeGreaterThan(1);
    expect(q.puntos).toBe(q.faltan.reduce((a, id) => a + SAB.puntosDe(SAB.NODO_S[id]), 0)); expect(SAB.camino(s, ['tr:mosquetero'], { era: 1 }).espera).toBe(true);
  });
});
