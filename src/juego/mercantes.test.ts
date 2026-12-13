import { describe, it, expect } from 'vitest';
import * as MC from './mercantes';
import * as E from './economia';
import { T } from '../mundo/mundo';

// mundo de prueba: mar a la izquierda de x = 100, tierra a la derecha
const tipoEn = (x: number) => (x < 100 ? T.PROFUNDO : T.PRADERA);
const ed = (tipo: E.TipoEd, id: number, x: number): E.Edificio => ({ id, tipo, x, y: 50, nivel: 2, obra: 0, obraTotal: 1, factor: 1 });

describe('barcos y trenes mercantes (v0.51)', () => {
  it('el puerto y la estación ya no dan oro solos', () => {
    const e = E.nuevaEconomia();
    const c: E.Ciudad = { x: 110, y: 50, radio: 20, nivel: 1, nombre: 'x' } as E.Ciudad;
    const antes = E.tasas(e, c).oro;
    e.edificios.push(ed('puerto', 1, 100), ed('estacion', 2, 120));
    expect(E.tasas(e, c).oro).toBe(antes);
  });
  it('el barco sale de alta mar y llega al muelle navegando solo por agua', () => {
    const b = ed('puerto', 1, 100);
    const m = MC.muelleDe(b, tipoEn)!;
    expect(m.x).toBeLessThan(100);
    const s = MC.salidaBarco(m, tipoEn)!;
    expect(Math.hypot(s.x - m.x, s.y - m.y)).toBeGreaterThan(30);
    expect(MC.porAgua(s, m, tipoEn)).toBe(true);
  });
  it('cada 3 minutos sale uno por edificio, con el oro de esos minutos, y no otro hasta que llegue', () => {
    const eds = [ed('puerto', 1, 100), ed('estacion', 2, 130)];
    let viene = false;
    let salen = MC.actualizarMercantes(eds, 59, tipoEn, () => viene);
    expect(salen.length).toBe(0);
    salen = MC.actualizarMercantes(eds, 2, tipoEn, () => viene);
    expect(salen.map((l) => l.medio).sort()).toEqual(['barco', 'tren']);
    expect(salen.find((l) => l.medio === 'barco')!.oro).toBe(12 * 2 * 3);
    viene = true;
    expect(MC.actualizarMercantes(eds, MC.CADA_MERCANTE + 1, tipoEn, () => viene).length).toBe(0);
  });
});
