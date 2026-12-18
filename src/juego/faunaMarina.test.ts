import { describe, it, expect } from 'vitest';
import * as FM from './faunaMarina';

const mar = () => 'mar' as const;
describe('v0.99.262: fauna y bestias marinas', () => {
  it('hay animales en el mar; las bestias solo en el Poniente; las focas solo en la costa', () => {
    const este: FM.Animal[] = [], oeste: FM.Animal[] = [];
    for (let i = 0; i < 60; i++) for (let j = 0; j < 60; j++) { const a = FM.animalDe(i, j, mar); if (a) este.push(a); const b = FM.animalDe(-i - 1, j, mar); if (b) oeste.push(b); }
    expect(este.length).toBeGreaterThan(500);
    expect(este.some((a) => FM.ESPECIES[a.especie].poniente || a.especie === 'foca')).toBe(false);
    expect(oeste.some((a) => a.especie === 'serpiente')).toBe(true);
    expect(FM.animalDe(3, 3, () => null)).toBeNull();
  });
  it('cazar da botín y el animal tarda en volver', () => {
    const e = FM.nuevo(), a: FM.Animal = { clave: 'x', especie: 'ballena', x: 0, y: 0, ax: 0, ay: 0 };
    expect(FM.cazar(e, a, 0, 1)!.oro).toBe(120); expect(FM.cazar(e, a, 10, 1)).toBeNull(); expect(FM.cazar(e, a, FM.REAPARECE + 1, 1)).not.toBeNull();
    expect(FM.cazar(e, { ...a, clave: 'y', especie: 'delfin' }, 0, 1)).toBeNull();
  });
  it('domar bestias: hasta 3, cada una +10 % de velocidad del barco', () => {
    const e = FM.nuevo(), s: FM.Animal = { clave: 's', especie: 'serpiente', x: 0, y: 0, ax: 0, ay: 0 };
    expect(FM.motivoNoDomar(e, { ...s, especie: 'tortuga' }, true)).toContain('no se doma');
    expect(FM.motivoNoDomar(e, s, false)).toContain('Criadero');
    expect(FM.domar(e, s, 0, () => 0.9)).toBe(false);
    for (let i = 0; i < 3; i++) FM.domar(e, { ...s, clave: 's' + i }, 0, () => 0);
    expect(FM.velBarco(e)).toBeCloseTo(1.3); expect(FM.motivoNoDomar(e, s, true)).toContain('3');
  });
});
