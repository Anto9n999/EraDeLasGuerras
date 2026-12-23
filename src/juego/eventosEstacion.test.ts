import { describe, it, expect } from 'vitest';
import * as EV from './eventosEstacion';
import { ESTACION_MS, estacionDe } from './clima';
describe('eventos de temporada', () => {
  it('hay al menos 2 eventos por estación', () => { for (const e of ['primavera', 'verano', 'otono', 'invierno']) expect(EV.EVENTOS.filter((x) => x.estacion === e).length).toBeGreaterThanOrEqual(2); });
  it('el evento coincide con la estación y es determinista', () => {
    let n = 0;
    for (let t = 0; t < 8 * ESTACION_MS * 3; t += 60_000) {
      const a = EV.eventoEn(t);
      expect(EV.eventoEn(t)?.ev.id).toBe(a?.ev.id);
      if (a) { n++; expect(a.ev.estacion).toBe(estacionDe(Math.floor(t / EV.BLOQUE_MS) * EV.BLOQUE_MS)); expect(a.hasta).toBeGreaterThan(t); }
    }
    expect(n).toBeGreaterThan(50);
  });
  it('sin evento los efectos son neutros', () => { expect(EV.efectosDe(null)).toMatchObject({ comida: 1, oro: 1, felicidad: 0, lena: 1, vel: 1 }); });
  it('las malas noticias salen como malas', () => {
    expect(EV.EVENTOS.filter(EV.malo).map((e) => e.id)).toEqual(['ola_calor', 'ventisca']);
  });
});
