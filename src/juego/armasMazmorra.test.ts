import { describe, it, expect } from 'vitest';
import * as AM from './armasMazmorra';
import * as BZ from './bestiarioMazmorras';
import * as MZ from './mazmorras';
import * as CU from './cuevas';
import { T } from '../mundo/mundo';

describe('v0.99.271: mazmorras errantes, 100 enemigos y armas de mazmorra', () => {
  it('10 tipos nuevos, 100 enemigos y 10 jefes registrados, repartidos por las 4 zonas', () => {
    expect(BZ.ORDEN_TEMAS_ZONA.length).toBe(10);
    expect(BZ.ENEMIGOS.length).toBe(100); expect(new Set(BZ.ENEMIGOS.map((e) => e.id)).size).toBe(100);
    expect(BZ.JEFES_ZONA.length).toBe(10);
    for (const e of BZ.ENEMIGOS) expect(CU.CRIATURAS[e.id]).toBeTruthy();
    for (const z of [1, 2, 3, 4] as const) expect(BZ.temasDeZona(z).length).toBeGreaterThanOrEqual(2);
    expect(MZ.ORDEN_TEMAS.length).toBe(5); // las fijas siguen con sus 5 temas
  });
  it('las errantes aparecen y desaparecen con el tiempo, en tierra, con salas de 4 a 35', () => {
    const tierra = () => T.PRADERA, ahora = 1_800_000_000;
    const a = MZ.errantesEn(0, 0, 6000, 6000, ahora, tierra), b = MZ.errantesEn(0, 0, 6000, 6000, ahora + 4 * 3600, tierra);
    expect(a.length).toBeGreaterThan(5);
    expect(a.map((m) => m.clave).filter((k) => b.some((m) => m.clave === k)).length).toBe(0);
    for (const m of a) { expect(m.tam![0] * m.tam![1]).toBeGreaterThanOrEqual(4); expect(m.tam![0] * m.tam![1]).toBeLessThanOrEqual(35); expect(MZ.minutosRestantes(m, ahora)).toBeLessThanOrEqual(180); }
    expect(MZ.errantesEn(0, 0, 6000, 6000, ahora, () => T.PROFUNDO).length).toBe(0);
    const m = a[0], i = MZ.generar(m, m.nivel);
    expect(i.salas.length).toBe(m.tam![0] * m.tam![1]);
    expect(MZ.mazmorraPorClave(m.clave, tierra)?.tema).toBe(m.tema);
    expect(Array.from(i.t).includes(MZ.Decor)).toBe(true);
  });
  it('cada zona tiene su tema y sus armas: Poniente da armas del Poniente', () => {
    expect(BZ.zonaDe(-100, 50)).toBe(2); expect(BZ.zonaDe(40000, 50)).toBe(3); expect(BZ.zonaDe(100, -50)).toBe(4); expect(BZ.zonaDe(100, 50)).toBe(1);
    const m = MZ.errantesEn(-6000, 0, -1, 6000, 1_800_000_000, () => T.PRADERA)[0];
    expect(BZ.TEMAS_ZONA[m.tema as BZ.TemaZona].zona).toBe(2);
    for (let k = 0; k < 20; k++) expect(AM.TIPOS_MAZ[AM.botin(2, 8, k % 2 === 0, k / 20, (k * 7 % 20) / 20, (k * 3 % 20) / 20).tipo].zona).toBe(2);
  });
  it('300 armas (10 tipos x 30), mejores cuanto más grado; héroes armados ayudan al Rey', () => {
    expect(AM.ARMAS_MAZ.length).toBe(300); expect(AM.tiposDeZona(1).length + AM.tiposDeZona(2).length + AM.tiposDeZona(3).length + AM.tiposDeZona(4).length).toBe(10);
    expect(AM.ARMA_MAZ.latigo_30.ataque).toBeGreaterThan(AM.ARMA_MAZ.latigo_1.ataque);
    const e = AM.nuevo(); e.tengo.push('guadana_10');
    expect(AM.equiparRey(e, 'guadana_10')).toBeNull(); expect(AM.darAHijo(e, 3, 'guadana_10')).not.toBeNull();
    AM.equiparRey(e, null); expect(AM.darAHijo(e, 3, 'guadana_10')).toBeNull();
    expect(AM.bonoHijo(e.hijo['3'], 'heroe').ataqueRey).toBeGreaterThan(0);
  });
});
