import { describe, it, expect } from 'vitest';
import * as E from './economia';
import * as B from './bestias';

const ed = (id: number, tipo: E.TipoEd, asig = 0): E.Edificio => ({ id, tipo, x: id * 3, y: 0, nivel: 1, obra: 0, obraTotal: 1, factor: 1, asig });

describe('entrenamiento de bestias (v0.56)', () => {
  it('sin Casa del domador no se adiestran', () => {
    const e = E.nuevaEconomia(), est = B.nuevoEstablo();
    const b = B.nuevaBestia(est, 'raptor', 0, 0);
    B.simularEstablo(est, e, 2000);
    expect(B.rangoBestia(b)).toBe(0);
  });
  it('con domadores, las adultas del criadero suben de rango y se hacen más fuertes', () => {
    const e = E.nuevaEconomia(), est = B.nuevoEstablo();
    e.edificios.push(ed(1, 'domador', 0));
    const b = B.nuevaBestia(est, 'raptor', 0, 0), cria = B.nuevaBestia(est, 'raptor', 0, 9999), fuera = B.nuevaBestia(est, 'raptor', 0, 0);
    fuera.lugar = 'ejercito';
    const antes = B.multBestia(e, b), montada0 = B.extrasRey({ ...est, montura: b.id, lista: [{ ...b, lugar: 'montura' }] }, e).vida;
    const av = B.simularEstablo(est, e, B.ENTRENO_NIVEL); // 1 + bono del domador > 1: pasa del primer rango
    expect(B.rangoBestia(b)).toBe(1);
    expect(av.some((a) => a.tipo === 'entreno')).toBe(true);
    expect(B.multBestia(e, b)).toBeCloseTo(antes * 1.1);
    expect(B.extrasRey({ ...est, montura: b.id, lista: [{ ...b, lugar: 'montura' }] }, e).vida).toBeGreaterThan(montada0);
    expect(cria.entreno ?? 0).toBe(0); // las crías no
    expect(fuera.entreno ?? 0).toBe(0); // las del ejército no
    B.simularEstablo(est, e, 99999);
    expect(B.rangoBestia(b)).toBe(3);
    expect(B.multEntreno(b)).toBeCloseTo(1.3);
  });
});
