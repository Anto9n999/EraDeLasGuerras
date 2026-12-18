import { describe, expect, it } from 'vitest';
import * as PD from './padres';
import * as HL from './habilidades';

describe('padres del Rey (v0.99.83)', () => {
  it('hay 30: 15 padres y 15 madres, con ids únicos y bonos', () => {
    expect(PD.PADRES.length).toBe(30);
    expect(PD.PADRES_H.length).toBe(15);
    expect(PD.MADRES.length).toBe(15);
    expect(new Set(PD.PADRES.map((p) => p.id)).size).toBe(30);
    for (const p of PD.PADRES) expect(PD.textoBonos(p.bonos).length).toBeGreaterThan(5);
    expect(PD.PADRES_H.some((p) => p.noble) && PD.PADRES_H.some((p) => !p.noble)).toBe(true);
    expect(PD.MADRES.some((p) => p.noble) && PD.MADRES.some((p) => !p.noble)).toBe(true);
  });
  it('todos valen lo mismo (2 dosis), sean nobles o no', () => {
    for (const p of PD.PADRES) expect(PD.dosisDe(p.bonos)).toBeCloseTo(2);
  });
  it('al menos uno tiene que ser noble, y un padre y una madre', () => {
    expect(PD.motivoNo('herrero', 'curandera')).toMatch(/noble/);
    expect(PD.motivoNo('herrero', 'gran_sacerdotisa')).toBeNull();
    expect(PD.motivoNo('duque_frontera', 'curandera')).toBeNull();
    expect(PD.motivoNo('duque_frontera', 'herrero')).toMatch(/madre/);
    expect(PD.motivoNo('curandera', 'tabernera')).toMatch(/padre/);
    for (let i = 0; i < 50; i++) { const r = PD.alAzar(); expect(PD.motivoNo(r.padre, r.madre)).toBeNull(); }
  });
  it('los bonos de los padres se suman a los del árbol de habilidades', () => {
    const e = { padres: { padre: 'duque_frontera', madre: 'princesa_escamas', contexto: '' } };
    expect(HL.reyExtra(e)).toEqual({ ataque: 4, vida: 40 });
    const f = { habil: ['recaudador'], padres: { padre: 'conde_mercader', madre: 'baronesa_tesorera', contexto: '' } };
    expect(HL.impuestos(f)).toBeCloseTo(0.16);
    expect(HL.venta(f)).toBeCloseTo(0.02);
    const g = { padres: { padre: 'granjero', madre: 'archiduquesa_cosechas', contexto: '' } };
    expect(HL.recurso(g, 'comida')).toBeCloseTo(0.06);
    expect(HL.recurso(g, 'oro')).toBe(0);
    expect(HL.obras({})).toBe(1);
    // pequeña ayuda: ningún padre da más de un 6 % ni más de 4 de ataque / 40 de vida, y los porcentajes suman sobre la base
    for (const p of PD.PADRES) for (const [k, v] of Object.entries(p.bonos)) expect(v).toBeLessThanOrEqual(k === 'ataque' ? 4 : k === 'vida' ? 40 : k === 'felicidad' ? 2 : 0.06);
    expect(HL.obras({ habil: ['arquitecto'], padres: { padre: 'lord_vapor', madre: 'curandera', contexto: '' } })).toBeCloseTo(1.21);
  });
  it('el contexto nombra a los dos padres y cambia con el azar', () => {
    const a = PD.contexto('herrero', 'gran_sacerdotisa', () => 0), b = PD.contexto('herrero', 'gran_sacerdotisa', () => 0.99);
    expect(a).toContain('Torvald'); expect(a).toContain('Ysolde');
    expect(a).not.toBe(b);
  });
});
