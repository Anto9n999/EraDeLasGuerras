import { describe, expect, it } from 'vitest';
import { ANCHO, claveHijo, colocar, etapa, tenir } from './salasFamilia';
import { BEBE_S } from '../juego/hijos';
const h = (o: object) => ({ id: 3, nombre: 'X', mujer: false, madre: 'h:jade', madreNombre: 'Y', nivel: 3, ...o });
describe('salas del palacio con su gente', () => {
  it('todas caben, de una a treinta, y la primera va en el centro delante', () => {
    for (let n = 1; n <= 30; n++) { const L = colocar(n); expect(L).toHaveLength(n); for (const s of L) { expect(s.x).toBeGreaterThan(20); expect(s.x).toBeLessThan(ANCHO - 20); } expect(new Set(L.map((s) => s.x + ',' + s.y)).size).toBe(n); expect(Math.abs(L[0].x - ANCHO / 2)).toBeLessThan(45); expect(L[0].y).toBe(Math.max(...L.map((s) => s.y))); }
  });
  it('los hijos crecen: bebé, niño y mayor', () => {
    expect(etapa(h({ bebe: BEBE_S }))).toBe('bebe'); expect(etapa(h({ bebe: BEBE_S / 2 }))).toBe('nino'); expect(etapa(h({}))).toBe('mayor'); expect(claveHijo(h({ mujer: true, bebe: 60 }))).toBe('hijo:nina2'); expect(claveHijo(h({}))).toBe('hijo:joven1');
  });
  it('tiñe solo el pelo azul: la piel, el blanco y el rojo se quedan', () => {
    const d = new Uint8ClampedArray([40, 80, 220, 255, 240, 200, 170, 255, 250, 250, 255, 255, 200, 30, 40, 255]); tenir(d, '#7a4a22'); expect(d[0]).toBeGreaterThan(d[2]); expect([...d.slice(4)]).toEqual([240, 200, 170, 255, 250, 250, 255, 255, 200, 30, 40, 255]);
  });
  it('los brillos celestes del pelo también se tiñen; un gris azulado de la ropa, no', () => {
    const d = new Uint8ClampedArray([0, 240, 255, 255, 60, 190, 250, 255, 184, 190, 224, 255]); tenir(d, '#6a3a1c'); for (const i of [0, 4]) expect(d[i]).toBeGreaterThan(d[i + 2]); expect([...d.slice(8)]).toEqual([184, 190, 224, 255]);
  });
});
