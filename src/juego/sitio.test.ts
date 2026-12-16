import { describe, it, expect } from 'vitest';
import { nuevoSitio, tick, sitiada, proteccion } from './sitio';
const base = { enemigosCerca: 6, cerrada: false, torres: 0, guardia: 0, despensas: 0, comida: 1000, poblacion: 20 };
describe('ciudad sitiada', () => {
  it('se declara tras 15 s con enemigos y se disipa al irse', () => {
    const s = nuevoSitio(); tick(s, base, 10); expect(sitiada(s)).toBe(false);
    const r = tick(s, base, 10); expect(sitiada(s)).toBe(true); expect(r.aviso).toBeTruthy();
    tick(s, { ...base, enemigosCerca: 0 }, 10); expect(sitiada(s)).toBe(false);
  });
  it('la previsión reduce el miedo', () => {
    const a = nuevoSitio(), b = nuevoSitio(); a.t = b.t = 120;
    const sin = tick(a, base, 1).animo, con = tick(b, { ...base, cerrada: true, torres: 3, guardia: 1, despensas: 2 }, 1).animo;
    expect(con).toBeGreaterThan(sin); expect(proteccion({ ...base, cerrada: true, torres: 3, guardia: 1, despensas: 5 })).toBeLessThanOrEqual(0.7);
  });
  it('el racionamiento gasta menos comida pero cuesta ánimo; sin reservas hay hambre', () => {
    const s = nuevoSitio(); s.t = 60; s.racion = true; const r = tick(s, base, 1); expect(r.consumoMult).toBeLessThan(0);
    const s2 = nuevoSitio(); s2.t = 60; expect(tick(s2, { ...base, comida: 10 }, 1).animo).toBeLessThan(tick({ ...nuevoSitio(), t: 60 }, base, 1).animo);
  });
});
