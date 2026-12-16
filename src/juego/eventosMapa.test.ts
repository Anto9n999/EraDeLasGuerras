import { describe, it, expect } from 'vitest';
import * as EV from './eventosMapa';
describe('eventos del mapa', () => {
  it('aparecen, duran y se van', () => {
    const s = EV.nuevoEstado(); let t = 1000;
    EV.tick(s, t, () => 0.5, () => [5, 5]); expect(s.lista).toHaveLength(0);
    t += 20 * 60_000; const av = EV.tick(s, t, () => 0.1, () => [5, 5]);
    expect(s.lista).toHaveLength(1); expect(av[0]).toMatch(/cerca/);
    EV.tick(s, t + EV.DURACION_MS + 1, () => 0.5, () => null); expect(s.lista).toHaveLength(0);
  });
  it('máximo dos a la vez', () => {
    const s = EV.nuevoEstado(); let t = 0;
    for (let i = 0; i < 10; i++) { t += 20 * 60_000; EV.tick(s, t, () => 0.1, () => [1, 1]); s.lista.forEach((e) => (e.fin = t + 1e9)); }
    expect(s.lista.length).toBeLessThanOrEqual(EV.MAX_EVENTOS);
  });
  it('la caravana cobra y sin oro no vende', () => {
    const e = { id: 1, tipo: 'caravana' as const, x: 0, y: 0, fin: 1 };
    expect(EV.cobrar(e, 2, 0, () => 0).ok).toBe(false);
    const c = EV.cobrar(e, 2, 500, () => 0); expect(c.ok).toBe(true); expect(c.cuesta?.oro).toBe(60);
  });
  it('el meteorito da más material en eras altas', () => {
    const e = { id: 1, tipo: 'meteorito' as const, x: 0, y: 0, fin: 1 };
    expect(Object.keys(EV.cobrar(e, 5, 0, Math.random).da)).toEqual(['eter']); expect(Object.keys(EV.cobrar(e, 1, 0, Math.random).da)).toEqual(['hierro']);
  });
  it('cerca encuentra el evento', () => {
    const s = EV.nuevoEstado(); s.lista.push({ id: 1, tipo: 'feria', x: 10, y: 10, fin: 9 });
    expect(EV.cerca(s, 10.5, 10)).toBeTruthy(); expect(EV.cerca(s, 20, 20)).toBeUndefined();
  });
  it('un mapa del tesoro crea un cofre que da botín', () => {
    const s = EV.nuevoEstado(); const e = EV.crearTesoro(s, [3, 3], 0); expect(s.lista).toHaveLength(1);
    const c = EV.cobrar(e, 2, 0, Math.random); expect(c.ok).toBe(true); expect(c.da.oro).toBe(600);
  });
});
