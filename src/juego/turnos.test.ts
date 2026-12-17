import { describe, it, expect } from 'vitest';
import * as TN from './turnos';

describe('turnos de las colonias (v0.99.176)', () => {
  it('el turno extremo da más producción y más accidentes que el normal', () => {
    expect(TN.multProd({ ...TN.nuevoTurno(), turno: 'extremo' })).toBeGreaterThan(TN.multProd(undefined));
    const n = TN.nuevoTurno(), x = { ...TN.nuevoTurno(), turno: 'extremo' as const };
    let an = 0, ax = 0;
    for (let i = 0; i < 600; i++) { an += TN.tickTurno(n, 20, 99, 1, () => 0.5).accidentes; ax += TN.tickTurno(x, 20, 99, 1, () => 0.5).accidentes; }
    expect(ax).toBeGreaterThan(an * 5);
  });
  it('con cama el herido se cura; sin cama, muere y enfada', () => {
    const a = { ...TN.nuevoTurno(), heridos: [{ t: 0 }] }, b = { ...TN.nuevoTurno(), heridos: [{ t: 0 }] };
    let cur = 0, mu = 0;
    for (let i = 0; i < TN.MUERE_S + 1; i++) { cur += TN.tickTurno(a, 0, 1, 1).curados; mu += TN.tickTurno(b, 0, 0, 1).muertos; }
    expect(cur).toBe(1); expect(mu).toBe(1);
    expect(b.descontento).toBeGreaterThan(0);
  });
  it('mucho descontento: primero aviso y luego revuelta; el turno normal lo evita', () => {
    const s = { ...TN.nuevoTurno(), turno: 'extremo' as const };
    let aviso = false, rev = false;
    for (let i = 0; i < 30 * 60 && !rev; i++) { const r = TN.tickTurno(s, 0, 0, 1); aviso ||= r.avisar; rev = r.revuelta; }
    expect(aviso).toBe(true); expect(rev).toBe(true);
    const t = { ...TN.nuevoTurno(), descontento: 90 };
    for (let i = 0; i < 120; i++) TN.tickTurno(t, 0, 0, 1);
    expect(t.descontento).toBeLessThan(90);
  });
  it('muertes de golpe → revuelta; rebeldes con milicia mínima', () => {
    const s = TN.nuevoTurno(); TN.registrarMuertes(s, TN.REVUELTA_MUERTOS);
    expect(TN.tickTurno(s, 0, 0, 0.1).revuelta).toBe(true);
    const r = { id: 3, nombre: 'x', x: 0, y: 0, tropas: [], desde: 0 };
    expect(TN.guardiaRebelde(r).length).toBe(3); expect(TN.idDeClave(TN.claveRebelde(r))).toBe(3);
    expect(TN.normalizarTurno({ turno: 'raro' as TN.Turno }).turno).toBe('normal');
  });
});
