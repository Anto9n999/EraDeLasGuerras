import { describe, it, expect } from 'vitest';
import * as Q from './equipoRey';
describe('equipo del Rey', () => {
  it('30 escudos, ids únicos, cuanto más grande más para y más frena', () => {
    expect(Q.ESCUDOS.length).toBe(30);
    expect(new Set(Q.ESCUDOS.map((e) => e.id)).size).toBe(30);
    expect(Q.ESCUDO.esc_torre_madera.parada).toBeGreaterThan(Q.ESCUDO.esc_broquel_madera.parada);
    expect(Q.ESCUDO.esc_torre_madera.vel).toBeLessThan(0);
    expect(Q.ESCUDO.esc_rodela_laton.vida).toBeGreaterThan(Q.ESCUDO.esc_rodela_madera.vida);
    expect(Q.paradaDe(null)).toBeLessThan(Math.min(...Q.ESCUDOS.map((e) => e.parada))); // cualquier escudo para más que el arma
    expect(Q.costeParar(22, 'esc_torre_madera')).toBeLessThan(Q.costeParar(22, 'esc_broquel_madera'));
    expect(Q.costeParar(22, null)).toBe(22);
  });
  it('clases de arma y huecos', () => {
    expect(Q.claseArma('daga')).toBe('cuchillo');
    expect(Q.claseArma('sable')).toBe('corta');
    expect(Q.claseArma('mandoble')).toBe('larga');
    expect(Q.claseArma(undefined)).toBe('larga');
    expect(Q.cabeEn('corta', 'larga')).toBe(true);
    expect(Q.cabeEn('larga', 'corta')).toBe(false);
  });
  it('forjar escudo: herrería, nivel y recursos', () => {
    expect(Q.motivoNoEscudo('esc_rodela_madera', 1, false, () => true, [])).toBeNull(); // los de madera, sin herrería
    expect(Q.motivoNoEscudo('esc_rodela_bronce', 9, false, () => true, [])).toMatch(/Herrería/);
    expect(Q.motivoNoEscudo('esc_rodela_laton', 3, true, () => true, [])).toMatch(/Nivel/);
    expect(Q.motivoNoEscudo('esc_rodela_madera', 1, true, () => true, [])).toBeNull();
  });
});
