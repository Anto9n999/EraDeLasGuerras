import { describe, expect, it } from 'vitest';
import * as DO from './doma';
import * as G from './guia';
import * as PI from './pistas';
import * as E from './economia';
import * as B from './bestias';
import * as C from './combate';

const eco = (...t: string[]) => ({ edificios: t.map((tipo, id) => ({ id, tipo, x: 0, y: 0, nivel: 1, obra: 0, trabajadores: 1 })) }) as never;
const todas = () => eco('criadero', 'establo', 'corral', 'nido_dragones', 'domador');

describe('domar se gana (U041)', () => {
  it('nada más empezar no se doma nada, y menos un estegosaurio', () => {
    for (const e of B.ESPECIES) expect(DO.motivoNoDomar(eco(), 1, e)).not.toBeNull();
    for (const e of B.ESPECIES) expect(DO.motivoNoDomar(todas(), 1, e)).not.toBeNull();
    expect(DO.motivoNoDomar(eco('criadero'), 2, 'estegosaurio')).toContain('nivel 8');
    expect(DO.motivoNoDomar(eco('criadero'), 2, 'estegosaurio')).toContain('Corral de dinosaurios');
  });
  it('el primero es un raptor común; uno raro pide bastante más', () => {
    expect(DO.motivoNoDomar(eco('criadero'), 2, 'raptor')).toBeNull();
    expect(DO.motivoNoDomar(eco('criadero'), 4, 'raptor', 2)).toContain('Casa del domador');
    expect(DO.motivoNoDomar(eco('criadero', 'domador'), 5, 'raptor', 2)).toBeNull();
    for (const e of B.ESPECIES) for (let r = 1; r < 10; r++) expect(DO.nivelDoma(e, r)).toBeGreaterThanOrEqual(DO.nivelDoma(e, r - 1));
  });
  it('H089: la Llama se queda en el nivel de la doma (12 y 7 por legendaria) y lo dice todo antes, con el mismo número en todos los textos', () => {
    expect(DO.nivelDoma('llama_llamas', B.LEGENDARIA)).toBe(19); expect(DO.nivelDoma('grifo', 2)).toBe(15); expect(DO.motivoNoDomar(todas(), 19, 'llama_llamas', B.LEGENDARIA)).toBeNull(); expect(DO.motivoNoDomar(todas(), 18, 'llama_llamas', B.LEGENDARIA)).toContain('nivel 19');
    const p = DO.pideLlama(eco('criadero'), 9, false); expect(p.every((q) => !q.ok)).toBe(true); expect(p.map((q) => q.texto)).toEqual(['Máscara de éter', 'Rey de nivel 19 (tiene 9)', 'Nido de dragones', 'Casa del domador']); expect(DO.pideLlama(todas(), 19, true).every((q) => q.ok)).toBe(true);
    for (const t of [G.PASOS.find((x) => x.id === 'llama')!.texto, PI.PISTAS.find((x) => x.id === 'llama')!.texto({} as never), C.DEFU.llama_llamas.desc, E.motivoNoEra({ era: 4, llamaLlamas: false, edificios: ['biblioteca', E.ERAS[4].requiere!].map((tipo, id) => ({ id, tipo, obra: 0, trabajadores: 1 })) } as never, { nivel: 12 } as never)!]) { expect(t).toContain(`nivel ${DO.nivelDoma('llama_llamas', B.LEGENDARIA)}`); expect(t).toContain('Nido de dragones'); expect(t).toContain('Casa del domador'); }
  });
  it('con nivel 20 y todas las casas se puede con todas', () => { for (const e of B.ESPECIES) for (let r = 0; r < 10; r++) expect(DO.motivoNoDomar(todas(), 20, e, r)).toBeNull(); });
  it('las grandes matan al Rey del principio en pocos golpes', () => {
    const golpes = (t: C.TipoU) => Math.ceil(C.REY.vida / (C.DEFU[t].ataque * C.suelta(t).fa));
    for (const t of ['estegosaurio', 'triceratops', 'braquiosaurio', 'espinosaurio', 'trex', 'wyvern_cresta', 'grifo', 'hidra'] as C.TipoU[]) expect(golpes(t), t).toBeLessThanOrEqual(4);
    expect(golpes('trex')).toBeLessThanOrEqual(2);
  });
});
