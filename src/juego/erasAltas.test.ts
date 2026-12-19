import { describe, it, expect } from 'vitest';
import * as SAB from './arbolSaber';
import * as TC from './tecnologia';
import * as AR from './arboles';
import * as AX from './arsenal';
import * as E from './economia';
import { T } from '../mundo/mundo';

describe('contenido de la Era del Éter y la Polar (v0.99.289)', () => {
  const cuenta = (era: number) => SAB.NODOS_S.filter((n) => n.era === era && n.tipo !== 'pieza' && n.tipo !== 'grupo').length;
  it('las dos últimas eras tienen bastante que aprender', () => {
    expect(cuenta(5)).toBeGreaterThanOrEqual(110);
    expect(cuenta(SAB.ERA_POLAR)).toBeGreaterThanOrEqual(70);
    expect(SAB.NODOS_S.filter((n) => n.era === 5 && n.tipo === 'tec').length).toBeGreaterThanOrEqual(6);
    expect(SAB.NODOS_S.filter((n) => n.era === SAB.ERA_POLAR && n.tipo === 'tec').length).toBe(6);
    expect(SAB.NODOS_S.filter((n) => n.era === SAB.ERA_POLAR && n.tipo === 'ax').length).toBe(6);
  });
  it('las tecnologías nuevas mejoran de verdad (se suman a los grandes árboles)', () => {
    const e = E.nuevaEconomia();
    const antes = TC.bonoAtaqueTec(e), obras = TC.ritmoObras(e);
    TC.inv(e).hechas.push('acorazado_eter', 'forja_hielo', 'motores_eter');
    expect(TC.bonoAtaqueTec(e) - antes).toBeCloseTo(0.27);
    expect(TC.ritmoObras(e) / obras).toBeCloseTo(1.2);
    expect(AR.ef(e, 'rey_vida')).toBe(60);
  });
  it('las tecnologías polares no se investigan sin haber llegado al continente helado', () => {
    const e = E.nuevaEconomia();
    TC.inv(e).hechas.push('mecanica', 'motores_eter');
    expect(TC.motivoNoInvestigar(e, 'calderas_polares', 5, true)).toMatch(/Polar/);
    e.saber = { ...(e.saber ?? {}), polar: true } as never;
    expect(TC.motivoNoInvestigar(e, 'calderas_polares', 5, true)).toBeNull();
  });
  it('las hachas de escarcha pegan más en los biomas del norte', () => {
    const e: AX.ConArsenal = { arsenal: { forjadas: ['hachas_escarcha'], arma: 'hachas_escarcha' } };
    expect(AX.multAtaque(e, 'lancero' as never)).toBeCloseTo(1.28);
    expect(AX.multAtaque(e, 'lancero' as never, undefined, T.BOSQUE_ESCARCHA)).toBeCloseTo(1.28 * 1.2);
  });
});
