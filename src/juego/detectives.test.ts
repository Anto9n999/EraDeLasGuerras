import { describe, it, expect } from 'vitest';
import * as D from './detectives';
import * as EM from './emergencias';
import * as E from './economia';

const pos = (i: number): [number, number] => [10 + i * 3, 10];
const sin = { detectives: 0, crimen: 0, edificios: 5, poblacion: 20 };

describe('detectives (v1.9.7)', () => {
  it('sin crimen no se abren casos y con crimen alto sí', () => {
    expect(D.probCaso(5)).toBe(0);
    expect(D.probCaso(60)).toBeGreaterThan(D.probCaso(20));
    const d = D.nuevosDetectives();
    D.tick(d, { ...sin, crimen: 2 }, 60, 0, () => 0, pos);
    expect(d.casos).toHaveLength(0);
    const r = D.tick(d, { ...sin, crimen: 80 }, 60, 0, () => 0, pos);
    expect(d.casos).toHaveLength(1);
    expect(d.casos[0].pistas).toHaveLength(3);
    expect(r.avisos[0]).toMatch(/Nuevo caso/);
  });
  it('nunca hay más de 3 casos abiertos', () => {
    const d = D.nuevosDetectives();
    for (let i = 0; i < 20; i++) D.tick(d, { ...sin, crimen: 100 }, 60, 0, () => 0, pos);
    expect(D.abiertos(d).length).toBeLessThanOrEqual(D.MAX_CASOS);
  });
  it('el Rey resuelve el caso encontrando las 3 pistas', () => {
    const d = D.nuevosDetectives();
    const c = D.abrirCaso(d, 'robo', 0, () => 0.5, pos);
    expect(D.pistaCerca(d, 50, 50)).toBeNull();
    for (let i = 0; i < 3; i++) { const h = D.pistaCerca(d, 10 + i * 3, 10)!; expect(h.caso).toBe(c); D.hallarPista(h.caso, h.i); }
    expect(c.progreso).toBe(90);
    expect(D.pistaCerca(d, 10, 10)).toBeNull(); // ya halladas
    const r = D.tick(d, sin, 300, 1000, () => 0.99, pos);
    expect(c.estado).toBe('resuelto');
    expect(r.efectos.some((e) => e.t === 'oro' && e.v > 0)).toBe(true);
    expect(d.resueltos).toBe(1);
  });
  it('los detectives lo resuelven solos, más rápido cuantos más haya', () => {
    const t = (n: number) => { const d = D.nuevosDetectives(); const c = D.abrirCaso(d, 'sabotaje', 0, () => 0.5, pos); let s = 0; while (c.estado === 'abierto' && s < 100000) { D.tick(d, { ...sin, detectives: n }, 10, 0, () => 0.99, pos); s += 10; } return s; };
    expect(t(3)).toBeLessThan(t(1));
    expect(t(1)).toBeLessThan(D.DURACION_MS / 1000); // un detective llega a tiempo
    expect(t(0)).toBeGreaterThan(D.DURACION_MS / 1000); // sin detectives ni Rey, no
  });
  it('un caso sin resolver a tiempo tiene consecuencias', () => {
    for (const [tipo, t] of [['robo', 'oro'], ['sabotaje', 'incendio'], ['asesinato', 'pob']] as const) {
      const d = D.nuevosDetectives(); const c = D.abrirCaso(d, tipo, 0, () => 0.5, pos);
      const r = D.tick(d, sin, 1, D.DURACION_MS + 1, () => 0.99, pos);
      expect(c.estado).toBe('fallido');
      expect(r.efectos.some((e) => e.t === t && e.v < 0 || e.t === 'incendio')).toBe(true);
      expect(r.efectos.some((e) => e.t === 'crimen' && e.v > 0)).toBe(true);
      expect(d.fallidos).toBe(1);
    }
  });
  it('se guardan y cargan con las emergencias, y la Comisaría da detectives', () => {
    const em = EM.nuevasEmergencias();
    D.abrirCaso(em.det, 'robo', 5, () => 0.5, pos);
    const otra = EM.normalizar(JSON.parse(JSON.stringify(em)));
    expect(otra.det.casos).toHaveLength(1);
    expect(EM.normalizar(undefined).det.casos).toEqual([]);
    const eco = E.nuevaEconomia();
    expect(EM.detectives(eco)).toBe(0);
    eco.edificios.push({ id: 1, tipo: 'comisaria', x: 0, y: 0, nivel: 2, obra: 0, obraTotal: 1, factor: 1 } as E.Edificio);
    expect(EM.detectives(eco)).toBeGreaterThanOrEqual(2);
  });
});
