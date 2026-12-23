import { describe, it, expect } from 'vitest';
import * as RI from './ritmo';
import { nuevaEconomia } from './economia';

describe('Ritmo del reino', () => {
  const eco = () => { const e = nuevaEconomia(); RI.iniciar(e, true); return e; };
  it('al empezar no hay nada de lo difícil; llega con el tiempo activo y la gente', () => {
    const e = eco();
    for (const d of RI.RITMO) expect(RI.activa(e, d.id), d.id).toBe(false);
    e.poblacion = 60; RI.paso(e, 68 * 60);
    expect(RI.activa(e, 'hordas')).toBe(true); expect(RI.activa(e, 'noches')).toBe(true); expect(RI.activa(e, 'crimen')).toBe(false);
  });
  it('v0.99.413: los primeros minutos son tranquilos y lo nuevo llega de uno en uno', () => {
    const e = eco(); e.poblacion = 60; expect(RI.paso(e, 4 * 60 + 50)).toEqual([]);
    for (let k = 0; k < 150; k++) expect(RI.paso(e, 30).length).toBeLessThanOrEqual(2);
  });
  it('avisa antes y al llegar, una sola vez', () => {
    const e = eco(); e.poblacion = 1000;
    const a = RI.paso(e, 21 * 60); expect(a.some((x) => x.startsWith('Pronto') && x.includes('saurios'))).toBe(true);
    const b = RI.paso(e, 5 * 60); expect(b.some((x) => x.startsWith('Hordas'))).toBe(true);
    expect(RI.paso(e, 1).length).toBe(0);
  });
  it('va de menos a más y en la Era del Vapor ya está todo', () => {
    for (let i = 1; i < RI.RITMO.length; i++) expect(RI.RITMO[i].min).toBeGreaterThan(RI.RITMO[i - 1].min);
    const e = eco(); e.era = 3; expect(RI.RITMO.every((d) => RI.activa(e, d.id))).toBe(true);
  });
  it('una partida guardada con el calendario anterior conserva los sucesos que ya tenía; los demás, con el nuevo', () => {
    const e = nuevaEconomia(); e.poblacion = 44; e.tActivo = 42 * 60; e.ritmoVisto = ['a:hordas', 'l:hordas', 'l:augurios', 'l:noches', 'a:forasteros'];
    RI.iniciar(e, false); for (const id of ['hordas', 'augurios', 'noches'] as const) expect(RI.activa(e, id), id).toBe(true);
    expect(RI.activa(e, 'ferias')).toBe(false); expect(RI.activa(e, 'forasteros')).toBe(false);
    const n = eco(); RI.paso(n, 26 * 60); n.poblacion = 40; RI.paso(n, 1); RI.iniciar(n, false); expect(n.ritmoFijo).toBeUndefined();
  });
  it('las partidas viejas siguen igual; sin ritmo todo está activo', () => {
    const e = nuevaEconomia(); expect(RI.activa(e, 'noches')).toBe(true);
    e.poblacion = 200; RI.iniciar(e, false); expect(RI.activa(e, 'traiciones')).toBe(true); expect(RI.paso(e, 1)).toEqual([]);
  });
});
