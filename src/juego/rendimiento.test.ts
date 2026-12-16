import { describe, it, expect } from 'vitest';
import * as R from './rendimiento';
describe('rendimiento', () => {
  it('sube a sobrado con fotogramas rápidos y baja a justo con lentos', () => {
    const m = R.nuevoMonitor(); for (let i = 0; i < 400; i++) R.registrar(m, 8); expect(m.nivel).toBe('sobrado');
    for (let i = 0; i < 600; i++) R.registrar(m, 50); expect(m.nivel).toBe('justo'); expect(R.pasoSim(m)).toBe(0.4);
  });
  it('las tareas solo corren sobrado y respetan el presupuesto', () => {
    const m = R.nuevoMonitor(); let n = 0; for (let i = 0; i < 100; i++) R.encolar(m, () => n++);
    expect(R.correr(m, 5)).toBe(0);
    m.nivel = 'sobrado'; let t = 0; const hecho = R.correr(m, 3, () => t++); expect(hecho).toBeGreaterThan(0); expect(hecho).toBeLessThan(5); expect(n).toBe(hecho);
  });
  it('una tarea que falla no rompe', () => { const m = R.nuevoMonitor(); m.nivel = 'sobrado'; R.encolar(m, () => { throw new Error('x'); }); expect(() => R.correr(m, 5)).not.toThrow(); });
  it('modo ahorro con histéresis', () => {
    expect(R.modoAhorro(70, 20, false)).toBe(true); expect(R.modoAhorro(60, 20, false)).toBe(false); expect(R.modoAhorro(60, 20, true)).toBe(true); expect(R.modoAhorro(30, 20, true)).toBe(false);
  });
});
