import { describe, it, expect } from 'vitest';
import * as CL from './clima';
import * as E from './economia';

describe('mundo vivo: clima (v0.26)', () => {
  it('toda partida nueva empieza en la primera mañana de primavera, a la hora que se cree', () => {
    for (let k = 0; k < 400; k++) { const t = 1.79e12 + k * 7.3 * 60000, r = CL.primeraManana(t); expect(r).toBeGreaterThanOrEqual(t); expect(r - t).toBeLessThanOrEqual(CL.ESTACION_MS * 4); expect(CL.estacionDe(r)).toBe('primavera'); expect(CL.horaDe(r)).toBeGreaterThanOrEqual(8 - 1e-6); expect(CL.horaDe(r)).toBeLessThanOrEqual(12 + 1e-6); expect(CL.estacionDe(r + 17 * 60000)).toBe('primavera'); expect(CL.primeraManana(r)).toBeCloseTo(r, 0); }
  });
  it('día y noche', () => {
    const h = (n: number) => (n / 24) * CL.DIA_MS;
    expect(CL.luzDe(h(12))).toBe(1);
    expect(CL.luzDe(h(2))).toBe(0);
    expect(CL.luzDe(h(6.5))).toBeGreaterThan(0);
    expect(CL.luzDe(h(6.5))).toBeLessThan(1);
    expect(CL.esDeNoche(h(23))).toBe(true);
  });
  it('las cuatro estaciones en orden', () => {
    expect([0, 1, 2, 3].map((i) => CL.estacionDe(i * CL.ESTACION_MS + 1))).toEqual(['primavera', 'verano', 'otono', 'invierno']);
    expect(CL.estacionDe(4 * CL.ESTACION_MS + 1)).toBe('primavera');
  });
  it('el tiempo es igual para todos y cambia por zonas', () => {
    const t = 123456789;
    expect(CL.tiempoEn(5000, 5000, t)).toBe(CL.tiempoEn(5000, 5000, t));
    const vistos = new Set<string>();
    for (let i = 0; i < 200; i++) vistos.add(CL.tiempoEn(i * 600, 300, t + i * 400000));
    expect(vistos.size).toBeGreaterThan(2);
    // donde hace frío nieva en vez de llover
    for (let i = 0; i < 200; i++) expect(CL.tiempoEn(i * 600, 0, t, true)).not.toBe('lluvia');
  });
  it('la nieve baja la comida de la ciudad', () => {
    const e = E.nuevaEconomia(), c = { nombre: 'P', x: 0, y: 0, radio: 14, nivel: 1 };
    e.edificios.push({ id: 1, tipo: 'granja', x: 0, y: 0, nivel: 3, obra: 0, obraTotal: 1, factor: 1 });
    e.poblacion = 1;
    E.ponerClima(1);
    const normal = E.tasas(e, c).comida;
    E.ponerClima(CL.factorComida('nieve'));
    expect(E.tasas(e, c).comida).toBeLessThan(normal);
    E.ponerClima(1);
  });
  it('maravillas: coloso (ataque y defensa) y fósil', () => {
    const e = E.nuevaEconomia();
    const a0 = E.bonoAtaque(e);
    e.edificios.push({ id: 1, tipo: 'coloso', x: 0, y: 0, nivel: 1, obra: 0, obraTotal: 1, factor: 1 });
    expect(E.bonoAtaque(e)).toBeCloseTo(a0 + 0.2);
    expect(E.defensaMaravillas(e)).toBe(150);
  });
});

import * as CL2 from './clima';
describe('clima por bioma (v0.99.183)', () => {
  const buscar = (zona: CL2.Zona, est: CL2.Estacion) => { const e = CL2.ESTACIONES.indexOf(est); for (let k = 0; k < 400; k++) { const t = (e + 4 * k) * CL2.ESTACION_MS + 1000; for (let b = 0; b < 5; b++) { const tt = t + b * CL2.BLOQUE; const w = CL2.tiempoEn(100, 100, tt, false, zona); if (CL2.esTemporal(w)) return w; } } return null; };
  it('cada bioma tiene su temporal en su estación', () => {
    expect(buscar('seco', 'verano')).toBe('arena');
    expect(buscar('frio', 'invierno')).toBe('ventisca');
    expect(buscar('humedo', 'primavera')).toBe('monzon');
    expect(buscar('templado', 'verano')).toBeNull();
    expect(buscar('seco', 'invierno')).toBeNull();
  });
  it('estar preparado evita perder comida', () => {
    expect(CL2.factorComida('arena', false)).toBeLessThan(CL2.factorComida('arena', true));
    expect(CL2.factorComida('arena', true)).toBe(CL2.factorComida('despejado'));
  });
});
describe('v0.99.521: en línea también se empieza en primavera', () => {
  it('a cualquier hora que se funde, toca primavera entera, y luego verano, otoño e invierno', () => {
    for (let k = 0; k < 200; k++) {
      const t = 1.79e12 + k * 7.3 * 60000; CL.ponerDesfaseEstacion(CL.desfasePrimavera(t));
      expect([0, 1, 2, 3, 4].map((i) => CL.estacionDe(t + i * CL.ESTACION_MS))).toEqual(['primavera', 'verano', 'otono', 'invierno', 'primavera']);
      expect(CL.estacionDe(t + CL.ESTACION_MS - 1)).toBe('primavera'); expect(CL.quedaEstacion(t)).toBe(CL.ESTACION_MS);
    }
    CL.ponerDesfaseEstacion(0);
  });
});
