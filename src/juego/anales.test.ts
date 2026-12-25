import { describe, it, expect } from 'vitest';
import * as AN from './anales';

describe('crónica del reino', () => {
  it('redacta hechos con los datos y los agrupa por era', () => {
    const e = AN.nuevo();
    AN.anotar(e, { dia: 1, era: 1, tipo: 'fundacion', a: 'Villaroca' }, () => 0);
    AN.anotar(e, { dia: 4, era: 1, tipo: 'horda', a: 'el clan del Barro' }, () => 0);
    AN.anotar(e, { dia: 6, era: 2, tipo: 'era', a: 'Era del Hierro' }, () => 0);
    expect(e.hechos[0].texto).toContain('Villaroca');
    expect(e.hechos[1].texto).toContain('clan del Barro');
    expect(AN.capitulos(e).map((c) => c.hechos.length)).toEqual([2, 1]);
  });
  it('no repite el mismo hecho el mismo día y limita el tamaño', () => {
    const e = AN.nuevo();
    expect(AN.anotar(e, { dia: 2, era: 1, tipo: 'medalla', a: 'Aldea' }, () => 0)).not.toBeNull();
    expect(AN.anotar(e, { dia: 2, era: 1, tipo: 'medalla', a: 'Aldea' }, () => 0)).toBeNull();
    for (let i = 0; i < AN.MAX + 20; i++) AN.anotar(e, { dia: 10 + i, era: 1, tipo: 'luna' });
    expect(e.hechos.length).toBe(AN.MAX);
    expect(AN.normalizar({ hechos: [{ dia: 1, era: 1, tipo: 'luna', texto: 'x' }, null as never] }).hechos.length).toBe(1);
  });
  it('contracciones: a el → al, de el → del', () => {
    expect(AN.redactar('horda', 'el clan del Barro', '', () => 0.4)).toContain('Rechazamos al clan del Barro');
    expect(AN.redactar('horda', 'el clan del Barro', '', () => 0)).toContain('La horda del clan del Barro');
    expect(AN.redactar('horda', 'el clan del Barro', '', () => 0.9)).toMatch(/^El clan/);
  });
});
