import { describe, it, expect } from 'vitest';
import * as DC from './dragonCaldera';

const sec = (vals: number[]) => { let i = 0; return () => vals[i++ % vals.length]; };
describe('dragones de caldera', () => {
  it('más pintada y más amarilla = mejor; el albo calienta más', () => {
    expect(DC.calidad({ tinte: 'liso', cob: 100 })).toBe(0);
    expect(DC.calidad({ tinte: 'amarillo', cob: 100 })).toBe(1);
    expect(DC.calidad({ tinte: 'amarillo', cob: 50 })).toBeGreaterThan(DC.calidad({ tinte: 'amarillo', cob: 20 }));
    for (let i = 1; i < DC.TINTES.length; i++) expect(DC.calidad({ tinte: DC.TINTES[i], cob: 60 })).toBeGreaterThan(DC.calidad({ tinte: DC.TINTES[i - 1], cob: 60 }));
    expect(DC.estrellas({ tinte: 'liso', cob: 10 })).toBe(1); expect(DC.estrellas({ tinte: 'amarillo', cob: 100 })).toBe(5);
    const a: DC.DragonC = { id: 1, esp: 'ascuas', tinte: 'rojizo', cob: 30, nombre: 'x' };
    expect(DC.calor({ ...a, esp: 'albo' })).toBeGreaterThan(DC.calor(a));
  });
  it('caldera: meter, calor, sobrecarga, enfado y hambre', () => {
    const e = DC.nuevoDC();
    expect(DC.motivoConstruir(e, 'mamut', false, () => 1e9)).toBeTruthy();
    expect(DC.motivoConstruir(e, 'mamut', true, () => 0)).toBeTruthy();
    DC.construir(e, 'mamut');
    expect(DC.nidosZ4Abiertos(e)).toBe(false);
    const d = DC.capturar(e, DC.claveNido('z3', 0), 0, sec([0.99, 0.99, 0.5]));
    expect(typeof d).toBe('object');
    const dr = d as DC.DragonC; expect(dr.esp).toBe('ascuas');
    expect(DC.nidoActivo(e, DC.claveNido('z3', 0), 1000)).toBe(false);
    expect(DC.meter(e, 'mamut', dr.id)).toBeNull();
    expect(DC.nidosZ4Abiertos(e)).toBe(true);
    expect(DC.calorCaldera(e, 'mamut', 0)).toBeCloseTo(DC.calor(dr));
    expect(DC.sobrecargar(e, 'mamut', 0)).toBeNull();
    expect(DC.calorCaldera(e, 'mamut', 1000)).toBeCloseTo(DC.calor(dr) * 2);
    // acaba la sobrecarga y sale el enfado (azar 0)
    const av = DC.tick(e, 1, DC.SOBRECARGA_S * 1000 + 1, () => true, () => 0);
    expect(av.length).toBe(1); expect(DC.calorCaldera(e, 'mamut', DC.SOBRECARGA_S * 1000 + 2)).toBe(0);
    // sin comida se enfada
    const e2 = DC.nuevoDC(); DC.construir(e2, 'aurora'); const d2 = DC.capturar(e2, DC.claveNido('z4', 1), 0, () => 0.3) as DC.DragonC; DC.meter(e2, 'aurora', d2.id);
    expect(d2.esp).toBe('albo');
    expect(DC.tick(e2, DC.HAMBRE_ENFADO, 0, () => false, () => 1).length).toBe(1);
    // guardar y cargar
    expect(DC.normalizarDC(JSON.parse(JSON.stringify(e)))).toEqual(e);
  });
  it('la jaula tiene tope', () => {
    const e = DC.nuevoDC();
    for (let i = 0; i < DC.JAULA; i++) expect(typeof DC.capturar(e, DC.claveNido('z3', i % 5), i * 1e9, () => 0.5)).toBe('object');
    expect(typeof DC.capturar(e, DC.claveNido('z3', 0), 1e12, () => 0.5)).toBe('string');
  });
  it('sin calor los colonos de la colonia del norte se mueren de frío; con calor vuelven', () => {
    const e = DC.nuevoDC();
    expect(DC.multPob(e, 'escarcha')).toBe(1);
    const av = DC.tickFrio(e, ['escarcha'], DC.MUERE_S, 0);
    expect(av.length).toBe(1); expect(DC.pobDe(e, 'escarcha').n).toBe(DC.POB_MAX - 1);
    DC.construir(e, 'escarcha'); const d = DC.capturar(e, DC.claveNido('z3', 2), 0, () => 0.5) as DC.DragonC; DC.meter(e, 'escarcha', d.id);
    DC.tickFrio(e, ['escarcha'], DC.LLEGA_S, 0);
    expect(DC.pobDe(e, 'escarcha').n).toBe(DC.POB_MAX);
  });
  it('el dragón hay que llevarlo encima: coger en el castillo, meter en la colonia, sacar', () => {
    const e = DC.nuevoDC(); DC.construir(e, 'colmillo');
    const a = DC.capturar(e, DC.claveNido('z3', 0), 0, () => 0.5) as DC.DragonC;
    const b = DC.capturar(e, DC.claveNido('z3', 1), 0, () => 0.5) as DC.DragonC;
    expect(e.llevando).toBe(a.id); // el primero lo lleva el Rey; el segundo va a la jaula
    expect(DC.meter(e, 'colmillo', b.id)).toBeTruthy(); // no lo ha traído
    expect(DC.coger(e, b.id)).toBeTruthy(); // ya lleva uno
    expect(DC.meter(e, 'colmillo', a.id)).toBeNull(); expect(e.llevando).toBeNull();
    expect(DC.coger(e, a.id)).toBeTruthy(); // está en la caldera
    expect(DC.coger(e, b.id)).toBeNull(); expect(DC.meter(e, 'colmillo', b.id)).toBeTruthy(); // la caldera ya tiene dragón
    expect(DC.dejar(e)).toBeNull(); expect(DC.sacar(e, 'colmillo')).toBeNull(); expect(e.llevando).toBe(a.id);
    expect(DC.normalizarDC(JSON.parse(JSON.stringify(e))).llevando).toBe(a.id);
  });
});
