import { describe, it, expect } from 'vitest';
import * as VOC from './vocacion';
import { DEF } from './economia';
describe('vocación de la ciudad', () => {
  it('todos los edificios que puntúan existen', () => {
    for (const v of VOC.IDS_VOC) for (const t of Object.keys(VOC.VOCACIONES[v].eds)) expect(t in DEF, `${v}: ${t}`).toBe(true);
  });
  it('los puntos salen de los edificios terminados', () => {
    const p = VOC.puntos([{ tipo: 'granja', nivel: 2, obra: 0 }, { tipo: 'granja', nivel: 1, obra: 0 }, { tipo: 'ganaderia', nivel: 1, obra: 5 }]);
    expect(p.agricola).toBe(6); expect(VOC.nivel(p.agricola)).toBe(0); expect(VOC.nivel(25)).toBe(2); expect(VOC.nivel(100)).toBe(3);
  });
  it('se declara solo si se merece, y cambiar obliga a esperar', () => {
    const e = VOC.nuevo(), pts = { ...VOC.puntos([]), agricola: 10, comercial: 30 };
    expect(VOC.declarar(e, 'industrial', pts, 1)).toBe(false);
    expect(VOC.declarar(e, 'agricola', pts, 1)).toBe(true);
    expect(VOC.declarar(e, 'comercial', pts, 2)).toBe(false); expect(VOC.declarar(e, 'comercial', pts, 4)).toBe(true);
    expect(VOC.costeCambio(e.cambios, 2)).toBeGreaterThan(0);
  });
  it('los efectos crecen con el nivel y la pega no', () => {
    const e = VOC.nuevo(); e.actual = 'industrial';
    const a = VOC.efectos(e, { ...VOC.puntos([]), industrial: 10 }), b = VOC.efectos(e, { ...VOC.puntos([]), industrial: 50 }, 1.5);
    expect(b.prod).toBeGreaterThan(a.prod); expect(a.animo).toBe(b.animo); expect(VOC.textoEf(VOC.VOCACIONES.industrial.ef)).toContain('producción');
    expect(VOC.interes(1e6, 1)).toBe(60);
  });
});
