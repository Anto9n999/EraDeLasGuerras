import { describe, it, expect } from 'vitest';
import * as HL from './habilidades';
import * as TC from './tecnologia';
import * as E from './economia';
import * as C from './combate';

describe('v0.99.10 habilidades del Rey', () => {
  it('1 punto por nivel y cada habilidad pide la anterior', () => {
    const e: { habil?: string[] } = {};
    expect(HL.puntosLibres(e, 1)).toBe(0);
    expect(HL.motivoNoAprender(e, 'filo', 1)).toMatch(/puntos/);
    expect(HL.aprender(e, 'filo', 3)).toBe(true);
    expect(HL.motivoNoAprender(e, 'piel_escamas', 3)).toMatch(/Coraza/);
    expect(HL.aprender(e, 'hoja_dragon', 3)).toBe(true);
    expect(HL.puntosLibres(e, 3)).toBe(0);
    expect(HL.reyExtra(e)).toEqual({ ataque: 12, vida: 0 });
    HL.olvidar(e);
    expect(HL.puntosLibres(e, 3)).toBe(2);
  });
  it('las de la última fila cuestan 2 y piden las dos de encima', () => {
    const e: { habil?: string[] } = { habil: ['botas', 'domador', 'recolector'] };
    expect(HL.costeDe('senor_bestias')).toBe(2);
    expect(HL.motivoNoAprender(e, 'senor_bestias', 5)).toMatch(/2 puntos/);
    expect(HL.aprender(e, 'senor_bestias', 6)).toBe(true);
    expect(HL.vidaBestias(e)).toBeCloseTo(1.15);
  });
  it('todas las ramas tienen 5 habilidades y los requisitos existen', () => {
    for (const r of HL.RAMAS_HAB) expect(HL.ORDEN_HAB.filter((k) => HL.HAB[k].rama === r.id)).toHaveLength(5);
    for (const k of HL.ORDEN_HAB) for (const q of HL.HAB[k].requiere ?? []) { expect(HL.HAB[q].rama).toBe(HL.HAB[k].rama); expect(HL.HAB[q].fila).toBeLessThan(HL.HAB[k].fila); }
  });
});

describe('v0.99.10 árbol de tecnologías', () => {
  it('los avances nuevos cierran edificios y tropas', () => {
    expect(E.REQUISITO.teatro?.tec).toBe('dramaturgia');
    expect(E.REQUISITO.canon?.tec).toBe('polvora');
    expect(C.DEFU.mosquetero.tec).toBe('polvora');
    expect(C.DEFU.mecha.tec).toBe('mecanica');
    for (const id of Object.keys(TC.ABRE) as TC.IdTec[]) for (const t of TC.ABRE[id]!) expect((E.REQUISITO as Record<string, E.Requisito>)[t]?.tec ?? (C.DEFU as Record<string, { tec?: string }>)[t]?.tec).toBe(id);
  });
  it('cada requisito es de una era igual o anterior', () => {
    for (const id of TC.ORDEN_TEC) { const q = TC.TEC[id].requiere; if (q) expect(TC.TEC[q].era).toBeLessThanOrEqual(TC.TEC[id].era); }
  });
  it('las partidas guardadas no se quedan sin lo que ya tenían', () => {
    const e = E.nuevaEconomia();
    const dados = TC.migrar(e, 3, (t) => t === 'teatro');
    expect(dados).toContain('dramaturgia');
    expect(dados).toContain('torsion'); // era 2 < 3
    expect(dados).toContain('formacion'); // requisito de torsión
    expect(dados).not.toContain('polvora'); // era 3: se investiga
    expect(TC.migrar(e, 3, () => false)).toEqual([]);
  });
  it('defensa antiaérea y fosos hondos', () => {
    const e = E.nuevaEconomia();
    expect(TC.antiaereo(e)).toBe(1);
    TC.inv(e).hechas.push('antiaereo', 'fosos_hondos');
    expect(TC.antiaereo(e)).toBe(1.5);
    expect(TC.trepaExtra(e)).toBe(1.6);
  });
});
