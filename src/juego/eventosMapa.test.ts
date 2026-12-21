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
  it('v0.99.354: caravana asaltada solo paga sin bandidos; manada se mueve y gira; cometa y eclipse', () => {
    const a = { id: 2, tipo: 'asaltada' as const, x: 0, y: 0, fin: 1 };
    expect(EV.cobrar(a, 1, 0, () => 0, 3).ok).toBe(false);
    const c = EV.cobrar(a, 2, 0, () => 0, 0); expect(c.ok).toBe(true); expect(c.da.oro).toBe(320); expect(c.fama).toBe(3);
    const s = EV.nuevoEstado(); s.lista.push({ id: 3, tipo: 'manada', x: 10, y: 10, fin: 1e12, vx: 1, vy: 0 });
    EV.mover(s, 1, () => true, () => 0.5); expect(s.lista[0].x).toBe(11);
    EV.mover(s, 1, () => false, () => 0.5); expect(s.lista[0].x).toBe(11); expect(Math.hypot(s.lista[0].vx!, s.lista[0].vy!)).toBeCloseTo(EV.VEL_MANADA);
    expect(EV.cobrar(s.lista[0], 1, 0, () => 0.9).trofeos).toBe(4);
    expect(EV.cobrar({ id: 4, tipo: 'cometa', x: 0, y: 0, fin: 1 }, 3, 0, () => 0).mineral).toBe(true);
    s.lista.push({ id: 5, tipo: 'eclipse', x: 0, y: 0, fin: 1e12 }); expect(EV.hayEclipse(s)).toBe(true);
    expect(EV.cobrar(s.lista[1], 2, 0, () => 0).xp).toBe(120);
    for (const t of Object.keys(EV.INFO)) expect(EV.INFO[t as EV.TipoEv].nombre.length).toBeGreaterThan(3);
  });
});
