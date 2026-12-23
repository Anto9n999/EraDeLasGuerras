import { describe, it, expect } from 'vitest';
import * as OF from './ofrendas';
import * as MI from './minerales';

describe('v0.92 ofrendas del castillo', () => {
  it('entre todas piden cada uno de los 100 minerales exactamente una vez', () => {
    const mins = Object.values(OF.OFRENDAS).flatMap((o) => o.minerales.map(([m]) => m));
    const comp = MI.IDS_MINERALES.filter((i) => !MI.MINERALES[i].zona).length;
    expect(mins.length).toBe(comp);
    expect(new Set(mins).size).toBe(comp);
  });
  it('lo común primero, lo de las cuevas al final, y nunca un mineral sin el pico ya fabricable', () => {
    expect(OF.OFRENDAS[2].minerales.every(([m]) => MI.MINERALES[m].tier === 0)).toBe(true);
    expect(OF.OFRENDAS[15].minerales.every(([m]) => MI.MINERALES[m].tier === 9)).toBe(true);
    for (let n = 3; n <= 15; n++) for (const [m] of OF.OFRENDAS[n].minerales)
      for (const r of MI.PICOS[MI.MINERALES[m].tier].receta) expect(OF.nivelQuePideMineral(r.mineral!, 1)!).toBeLessThanOrEqual(n);
  });
  it('dice dónde buscar lo que falta', () => {
    const eq = MI.nuevoEquipo(); expect(OF.dondeBuscar(OF.falta(2, eq))).toContain('cerca'); expect(OF.dondeBuscar(OF.falta(3, eq))).toContain('cuevas');
    expect(OF.dondeBuscar(OF.falta(15, eq))).toContain('profundidad'); expect(OF.dondeBuscar({ minerales: [] })).toBe('');
  });
  it('falta() y entregar(): los minerales se gastan', () => {
    const eq = MI.nuevoEquipo();
    expect(OF.completa(OF.falta(2, eq))).toBe(false);
    for (const [m, n] of OF.OFRENDAS[2].minerales) MI.dar(eq, m, n + 1);
    expect(OF.completa(OF.falta(2, eq))).toBe(true);
    OF.entregar(2, eq);
    expect(OF.OFRENDAS[2].minerales.every(([m]) => MI.tiene(eq, m) === 1)).toBe(true);
  });
});
