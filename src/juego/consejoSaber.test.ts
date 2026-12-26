import { describe, expect, it } from 'vitest';
import * as SAB from './arbolSaber';
import { consejos, disponibles, temaDe, type Situacion } from './consejoSaber';

const q = (x: Partial<Situacion> = {}): Situacion => ({ poblacion: 10, comida: 5, oro: 5, soldados: 0, felicidad: 70, eds: new Set(['casa', 'granja']), ...x });
describe('consejos del Árbol del Saber', () => {
  it('al empezar da tres consejos distintos que se pueden aprender ya', () => {
    const s = SAB.nuevo(), l = consejos(s, { era: 1 }, q());
    expect(l.length).toBe(3); expect(new Set(l.map((x) => x.tema)).size).toBe(3);
    for (const x of l) { expect(x.falta).toBeNull(); expect(x.porque.length).toBeGreaterThan(10); expect(SAB.NODO_S[x.id].desc.length, x.id).toBeGreaterThan(5); }
  });
  it('con cuartel y sin tropas, lo primero es una tropa', () => {
    const s = SAB.nuevo(); SAB.alcanzarHitos(s, SAB.HITOS[SAB.HITO_DE['ed:cuartel']].pob, 1);
    expect(consejos(s, { era: 1 }, q({ eds: new Set(['cuartel']) }))[0].tema).toBe('tropa');
  });
  it('si falta comida u oro, lo dice', () => {
    const s = SAB.nuevo(); SAB.alcanzarHitos(s, 38, 1); s.ap.push('tr:lancero');
    expect(consejos(s, { era: 1 }, q({ comida: -3 }))[0].tema).toBe('comida'); expect(consejos(s, { era: 1 }, q({ oro: -3 }))[0].tema).toBe('oro');
  });
  it('sin puntos sigue aconsejando y dice lo que falta', () => { const s = SAB.nuevo(); s.pd = 0; const l = consejos(s, { era: 1 }, q()); expect(l.length).toBe(3); expect(l[0].falta).toMatch(/puntos/); });
  it('un sector cerrado no ofrece nada, y las piezas inútiles no se aconsejan', () => {
    const s = SAB.nuevo(); expect(disponibles(s, { era: 1 }, 'mar')).toEqual([]); expect(disponibles(s, { era: 1 }, 'rey').length).toBeGreaterThan(5);
    s.pd = 9; expect(consejos(s, { era: 1 }, q({ util: () => false }), 9).some((x) => x.tema === 'pieza')).toBe(false);
  });
  it('casi todo lo que no son piezas tiene un tema claro', () => { const l = SAB.NODOS_S.filter((n) => SAB.esReal(n) && !['ed', 'pieza', 'tropa'].includes(n.tipo)), o = l.filter((n) => temaDe(n) === 'otro'); expect(o.length / l.length).toBeLessThan(0.35); });
  it('v0.99.499 (H060): con cuartel y una sola clase de soldado, aconseja otra; y la frase del golpe va con los soldados que hay', () => {
    const s = SAB.nuevo(); SAB.alcanzarHitos(s, 38, 1); s.ap = s.ap.filter((x) => !x.startsWith('tr:')); s.ap.push('tr:lancero'); s.pd = 9; const eds = new Set(['cuartel', 'casa', 'granja']);
    expect(consejos(s, { era: 1 }, q({ eds, soldados: 12 })).map((x) => x.tema)).toContain('tropa');
    for (const x of consejos(s, { era: 1 }, q({ eds, soldados: 12 }), 12)) expect(x.porque).not.toMatch(/pocos soldados/);
  });
});
