import { describe, it, expect } from 'vitest';
import * as DR from './diario';

const dia = (a: number, m: number, d: number, h = 12) => new Date(a, m - 1, d, h).getTime();
describe('v0.95 diario', () => {
  it('la racha sube si vuelves al día siguiente y se rompe si fallas uno', () => {
    const d = DR.nuevo();
    expect(DR.abrirDiario(d, dia(2026, 12, 14), 1)).not.toBeNull();
    expect(DR.abrirDiario(d, dia(2026, 12, 14, 20), 1)).toBeNull(); // solo uno al día
    DR.abrirDiario(d, dia(2026, 12, 15), 1);
    expect(d.racha).toBe(2);
    DR.abrirDiario(d, dia(2026, 12, 31, 23), 1); DR.abrirDiario(d, dia(2027, 1, 1, 1), 1); // cambio de año
    expect(d.racha).toBe(2);
    DR.abrirDiario(d, dia(2027, 1, 3), 1);
    expect(d.racha).toBe(1);
    expect(d.mejorRacha).toBe(2);
  });
  it('el 7.º día es el gran cofre legendario y los premios crecen con el castillo', () => {
    expect(DR.premioDiario(7, 1).rareza).toBe(3);
    expect(DR.premioDiario(8, 1).rareza).toBe(0);
    expect(DR.premioDiario(1, 4).rec.oro!).toBeGreaterThan(DR.premioDiario(1, 1).rec.oro!);
  });
  it('3 encargos distintos por día, iguales para el mismo día', () => {
    const a = DR.encargosDe('2026-12-14', 3), b = DR.encargosDe('2026-12-14', 3);
    expect(a).toEqual(b);
    expect(new Set(a.map((e) => e.tipo)).size).toBe(3);
    expect(DR.encargosDe('2026-12-14', 1).some((e) => e.tipo === 'campamento')).toBe(false);
  });
  it('el progreso completa encargos y detecta los 3 hechos', () => {
    const d = DR.nuevo();
    DR.alDia(d, dia(2026, 12, 14), 2);
    for (const e of d.encargos) {
      const hechos = DR.progreso(d, e.tipo, e.meta + 5);
      expect(hechos).toContain(e);
    }
    expect(DR.todosHechos(d)).toBe(true);
    expect(DR.progreso(d, d.encargos[0].tipo)).toEqual([]);
  });
  it('los cofres de jefe son mejores y los premios suben con la rareza', () => {
    expect(DR.rarezaCofre('jefe', 1, 0.9)).toBe(2);
    expect(DR.rarezaCofre('campamento', 1, 0.9)).toBe(0);
    const r = () => 0.5;
    expect(DR.premioCofre(3, 1, r).rec.oro!).toBeGreaterThan(DR.premioCofre(0, 1, r).rec.oro! * 4);
    expect(DR.premioCofre(2, 1, r).items.reduce((a, x) => a + x[1], 0)).toBe(2);
  });
});
