import { describe, it, expect } from 'vitest';
import { pesoCueva, esCasillaCueva } from './cuevaProd';
import { factorTerreno } from './economia';
import { ORDEN_BIOMAS } from '../mundo/subterraneo';

const suelo = (b: string) => 54 + ORDEN_BIOMAS.indexOf(b as never);
describe('producción en las cuevas de la Z5', () => {
  it('solo setas: la granja rinde más en el bosque de hongos que en la fundición', () => {
    expect(pesoCueva('granja', suelo('hongos'))).toBe(1);
    expect(pesoCueva('granja', suelo('fundicion'))!).toBeLessThan(0.1);
    expect(pesoCueva('granja', 53)).toBe(0);
    const f = (b: string) => factorTerreno('granja', 10, 10, () => suelo(b));
    expect(f('hongos')).toBeGreaterThan(f('galerias')); expect(f('galerias')).toBeGreaterThan(f('fundicion'));
  });
  it('madera solo de hongos y selva; carbón del humo; pesquería del agua oscura', () => {
    expect(pesoCueva('aserradero', suelo('galerias'))).toBe(0);
    expect(pesoCueva('aserradero', suelo('selva'))).toBe(1);
    expect(pesoCueva('mina_carbon', suelo('humo'))).toBe(1);
    expect(pesoCueva('pesqueria', 75)).toBe(1);
    expect(factorTerreno('aserradero', 10, 10, () => suelo('hongos'))).toBeGreaterThan(1);
    expect(factorTerreno('aserradero', 10, 10, () => suelo('galerias'))).toBeLessThan(0.2);
  });
  it('la superficie no cambia', () => { expect(pesoCueva('granja', 10)).toBeNull(); expect(esCasillaCueva(10)).toBe(false); expect(pesoCueva('casa', suelo('hongos'))).toBeNull(); });
});
