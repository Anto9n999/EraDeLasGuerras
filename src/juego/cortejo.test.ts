import { describe, it, expect } from 'vitest';
import * as CO from './cortejo';
import * as H from './historias';
import { DEF } from './economia';

const ctx = (x: Partial<CO.Ctx> = {}): CO.Ctx => ({ pob: 0, felicidad: 0, eds: () => 0, nivel: 1, abatidos: 0, oro: 0, extranjera: null, ...x });
const todo = (x: Partial<CO.Ctx> = {}) => ctx({ pob: 500, felicidad: 90, eds: () => 1, nivel: 20, abatidos: 999, oro: 9999, extranjera: 'Villarrival', ...x });
const valor = (b: H.Bono) => (b.prod ?? 0) + (b.oro ?? 0) + (b.comida ?? 0) + (b.ataque ?? 0) - (b.consumo ?? 0) + (b.animo ?? 0) * 0.02;

describe('esposas de la corte', () => {
  it('cada origen pide edificios que existen y tiene nombres', () => {
    for (const o of CO.ORIGENES) {
      expect(CO.DEF[o].nombres.length).toBeGreaterThan(2);
      expect(CO.DEF[o].cond(ctx())).toBe(false);
      expect(CO.DEF[o].cond(todo())).toBe(true);
    }
    for (const t of ['mercado', 'gremio', 'academia', 'biblioteca', 'universidad']) expect(DEF[t as keyof typeof DEF]).toBeTruthy();
  });
  it('las esposas de historia son siempre mejores que cualquiera de la corte', () => {
    const mejorCorte = Math.max(...CO.ORIGENES.map((o) => valor(CO.DEF[o].bono)));
    for (const id of H.IDS) for (const f of H.FINALES) if (H.HISTORIAS[id].finales[f].esposa) expect(valor(H.bonoFinal(id, f)), `${id} ${f}`).toBeGreaterThan(mejorCorte * 2);
  });
  it('el cortejo cuesta, tarda, se para si dejas de cumplir y acaba en boda con dote', () => {
    const s = CO.nuevaCorte();
    expect(CO.cortejar(s, 'mercader', ctx({ oro: 9999 })).no).toBeTruthy();
    const r = CO.cortejar(s, 'mercader', todo(), () => 0);
    expect(r.coste).toBe(0); expect(r.nombre).toBe(CO.DEF.mercader.nombres[0]);
    expect(CO.cortejar(s, 'pueblo', todo()).no).toBeTruthy(); // uno cada vez
    CO.tick(s, todo(), 100); CO.tick(s, ctx(), 500); expect(s.cortejo!.t).toBe(100); // sin mercado, en pausa
    const b = CO.tick(s, todo(), 100);
    expect(b.boda?.origen).toBe('mercader'); expect(b.dote).toBe(300); expect(s.cortejo).toBeNull();
    expect(CO.cortejar(s, 'mercader', todo()).no).toBeTruthy(); // una por origen
  });
  it('la dama extranjera lleva el nombre de la ciudad del otro jugador y no hace falta quedarse', () => {
    const s = CO.nuevaCorte();
    expect(CO.cortejar(s, 'extranjera', todo({ extranjera: null })).no).toBeTruthy();
    expect(CO.cortejar(s, 'extranjera', todo(), () => 0).nombre).toBe(`${CO.DEF.extranjera.nombres[0]} de Villarrival`);
    expect(CO.tick(s, ctx(), CO.CORTEJO_T).boda?.origen).toBe('extranjera');
  });
  it('la Reina de la corte da el bono entero; las demás un tercio; guardar y cargar', () => {
    const s = CO.nuevaCorte();
    for (const o of ['veterano', 'sabia'] as const) { CO.cortejar(s, o, todo()); CO.tick(s, todo(), CO.CORTEJO_T); }
    expect(CO.efectos(s).ataque).toBeCloseTo(0.05 / 3); expect(CO.efectos(s).prod).toBeCloseTo(0.05 / 3);
    s.reina = 'veterano'; expect(CO.efectos(s).ataque).toBeCloseTo(0.05);
    const n = CO.normalizarCorte(JSON.parse(JSON.stringify(s)));
    expect(n.esposas.length).toBe(2); expect(n.reina).toBe('veterano');
    expect(CO.normalizarCorte({ reina: 'noble', esposas: [] }).reina).toBeNull();
  });
});
