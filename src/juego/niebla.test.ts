import { describe, it, expect } from 'vitest';
import * as N from './niebla';

describe('niebla de guerra (v0.43)', () => {
  it('se descubren las zonas cercanas, no las lejanas, y solo una vez', () => {
    const v = new Set<number>();
    const nuevas = N.descubrir(v, 5000, 5000, N.VISTA.rey);
    expect(nuevas.length).toBeGreaterThan(3);
    expect(N.descubierta(v, 5000, 5000)).toBe(true);
    expect(N.descubierta(v, 5000 + 200, 5000)).toBe(false);
    expect(N.descubrir(v, 5000, 5000, N.VISTA.rey)).toEqual([]);
  });
  it('el explorador ve más que una tropa normal', () => {
    const a = new Set<number>(), b = new Set<number>();
    N.descubrir(a, 8016, 8016, N.VISTA.tropa); N.descubrir(b, 8016, 8016, N.VISTA.explorador);
    expect(b.size).toBeGreaterThan(a.size);
  });
  it('en los bordes del mundo no se sale', () => {
    const v = new Set<number>();
    N.descubrir(v, 0, 0, 100);
    for (const k of v) expect(k).toBeGreaterThanOrEqual(0);
  });
  it('se guarda comprimido y se recupera igual', () => {
    const v = new Set<number>();
    for (let i = 0; i < 50; i++) N.descubrir(v, 3000 + i * 40, 7000 + (i % 7) * 30, 30);
    const txt = N.codificar(v);
    expect(txt.length).toBeLessThan(v.size * 4);
    expect([...N.decodificar(txt)].sort()).toEqual([...v].sort());
    expect(N.decodificar('').size).toBe(0);
    expect(N.decodificar('zz,%%,-3').size).toBe(1);
  });
});

describe('v0.99.16: niebla del Poniente', () => {
  it('descubre zonas con x negativa y migra las partidas anteriores', async () => {
    const NB = await import('./niebla');
    const v = new Set<number>();
    expect(NB.descubrir(v, -5000, 300, 26).length).toBeGreaterThan(0);
    expect(NB.descubierta(v, -5000, 300)).toBe(true);
    expect(NB.descubierta(v, 5000, 300)).toBe(false);
    const viejo = new Set([3 * 2048 + 10]);
    expect(NB.descubierta(NB.migrar(viejo, 2048), 10 * 32 + 5, 3 * 32 + 5)).toBe(true);
  });
});
describe('v0.99.149: niebla de la Z4 (norte)', () => {
  it('descubre zonas con y negativa y migra las partidas de antes', async () => {
    const NB = await import('./niebla');
    const v = new Set<number>();
    expect(NB.descubrir(v, 5000, -3000, 26).length).toBeGreaterThan(0);
    expect(NB.descubierta(v, 5000, -3000)).toBe(true);
    expect(NB.descubierta(v, 5000, 3000)).toBe(false);
    expect([...v].every((k) => k >= 0 && k < NB.CW * NB.CH)).toBe(true);
    const antes = new Set([7 * NB.CW + 100 + NB.OFF]); // clave de antes: fila 7, columna 100
    expect(NB.descubierta(NB.migrarNorte(antes), 100 * 32 + 5, 7 * 32 + 5)).toBe(true);
  });
});
