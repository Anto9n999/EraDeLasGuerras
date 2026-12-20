import { describe, it, expect } from 'vitest';
import { actualizarCamiones, numCamiones } from './camiones';
import * as E from './economia';
import * as IND from './industria';

function ciudad(): { e: E.Economia; c: E.Ciudad } {
  const e = E.nuevaEconomia(), c: E.Ciudad = { nombre: 'T', x: 20, y: 20, radio: 12, nivel: 1 };
  e.edificios.push({ id: 1, tipo: 'tablonera', x: 26, y: 24, nivel: 1, obra: 0, obraTotal: 0, factor: 1 } as E.Edificio);
  e.edificios.push({ id: 2, tipo: 'terminal_carga', x: 14, y: 24, nivel: 1, obra: 0, obraTotal: 0, factor: 1 } as E.Edificio);
  e.edificios[0].stockM = { tablones: 30 };
  return { e, c };
}
describe('camiones de la industria', () => {
  it('sin plantas no hay camiones; con ellas hay', () => { const e = E.nuevaEconomia(); expect(numCamiones(e)).toBe(0); expect(numCamiones(ciudad().e)).toBeGreaterThan(0); });
  it('van a la puerta, cargan y descargan en el almacén de mercancías: no hay teletransporte', () => {
    const { e, c } = ciudad(); let llegado = 0;
    const libre = () => true;
    for (let i = 0; i < 4000 && !llegado; i++) {
      const h = actualizarCamiones(e, c, 0.1, libre); llegado += h.tablones ?? 0;
      if (i === 0) expect(e.merc?.tablones ?? 0).toBe(0); // al principio aún no ha llegado nada
    }
    expect(llegado).toBeGreaterThan(0); expect(e.merc!.tablones).toBeCloseTo(llegado);
    expect(e.edificios[0].stockM!.tablones!).toBeLessThan(30);
  });
  it('si no hay camino (nada pisable) no llega nada y los camiones no van', () => {
    const { e, c } = ciudad();
    for (let i = 0; i < 300; i++) actualizarCamiones(e, c, 0.2, () => false);
    expect(e.merc?.tablones ?? 0).toBe(0); expect(IND.totalPuerta(e.edificios[0])).toBe(30);
  });
});
