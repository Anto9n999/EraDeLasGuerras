import { describe, it, expect } from 'vitest';
import * as LE from './legendarios';
import * as C from './combate';
describe('guardianes legendarios y bestiario completo', () => {
  it('los guardianes son unidades de combate y se reclutan con esquirlas', () => {
    for (const t of LE.ORDEN_GUARDIANES) { expect(C.DEFU[t]).toBeTruthy(); expect(C.ENTRENABLES).not.toContain(t); }
    expect(LE.motivoNoReclutar([], 'vigia_lunar', 0)).toMatch(/esquirla/);
    expect(LE.motivoNoReclutar([], 'vigia_lunar', 1)).toBeNull();
    expect(LE.motivoNoReclutar(['vigia_lunar'], 'vigia_lunar', 9)).toMatch(/Ya/);
  });
  it('las mejoras crecen con el bestiario', () => {
    const cero = LE.bonos({ clanes: 0, noc: 0, nocTotal: 6, cueva: 0, cuevaTotal: 50, jefes: 0 });
    expect(cero).toEqual({ ataque: 0, animo: 0, prod: 0, oro: 0 });
    const todo = LE.bonos({ clanes: 10, noc: 6, nocTotal: 6, cueva: 50, cuevaTotal: 50, jefes: 5 });
    expect(todo.ataque).toBeCloseTo(0.35); expect(todo.prod).toBeCloseTo(0.1); expect(todo.oro).toBeCloseTo(0.2); expect(todo.animo).toBe(6);
    expect(LE.hitos({ clanes: 10, noc: 6, nocTotal: 6, cueva: 50, cuevaTotal: 50, jefes: 5 }).every((h) => h.hecho)).toBe(true);
  });
});
