import { describe, it, expect } from 'vitest';
import * as AJ from './ataquesJefe';

describe('ataques de los jefes', () => {
  it('cada familia tiene muchos ataques distintos', () => {
    for (const f of Object.keys(AJ.REPERTORIO) as AJ.Familia[]) {
      expect(new Set(AJ.REPERTORIO[f]).size).toBeGreaterThanOrEqual(5);
      for (const id of AJ.REPERTORIO[f]) expect(AJ.ATAQUES[id].aviso).toBeGreaterThan(0.4); // siempre se avisa
    }
  });
  it('respeta distancia, «una vez», vida y no repite el último', () => {
    const r = () => 0.99;
    for (let i = 0; i < 50; i++) {
      const id = AJ.elegir('bestia', 2, 1, [], 'barrido', Math.random);
      if (!id) continue;
      const a = AJ.ATAQUES[id];
      expect(id).not.toBe('barrido');
      expect(2).toBeGreaterThanOrEqual(a.min); expect(2).toBeLessThanOrEqual(a.max);
      if (a.conVida !== undefined) expect(1).toBeLessThanOrEqual(a.conVida);
    }
    const todos = Object.keys(AJ.ATAQUES) as AJ.IdAtaque[];
    for (let i = 0; i < 30; i++) { const id = AJ.elegir('mago', 3, 0.2, todos, undefined, Math.random); if (id) expect(AJ.ATAQUES[id].unaVez).toBeFalsy(); }
    expect(AJ.elegir('guerrero', 999, 1, [], undefined, r)).toBeNull();
  });
  it('las zonas cubren el objetivo en los ataques dirigidos', () => {
    const jefe = { x: 0, y: 0 }, obj = { x: 3, y: 0 };
    for (const id of ['aliento', 'embestida', 'rayo', 'onda'] as AJ.IdAtaque[]) {
      const zs = AJ.zonas(id, jefe, obj, () => 0.5);
      expect(zs.length).toBeGreaterThan(0);
      if (AJ.ATAQUES[id].max >= 3) expect(AJ.dentro(zs, AJ.ATAQUES[id].forma === 'circulo' && id === 'onda' ? 0.5 : 3, 0)).toBe(true);
    }
    expect(AJ.dentro([{ x: 0, y: 0, r: 1 }], 5, 5)).toBe(false);
  });
  it('en furia ataca más a menudo', () => {
    expect(AJ.enFuria(0.3)).toBe(true);
    expect(AJ.esperaEspecial(0.3)).toBeLessThan(AJ.esperaEspecial(0.9));
  });
  it('reconoce familias por el tipo', () => {
    expect(AJ.familiaDe('dragon_ancestral')).toBe('bestia');
    expect(AJ.familiaDe('kraken')).toBe('mar');
  });
});
