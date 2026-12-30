import { describe, it, expect } from 'vitest';
import * as E from './economia';
import * as EM from './emergencias';
const eco = () => { const e = E.nuevaEconomia(); e.poblacion = 30; e.rec.comida = 500; e.rec.oro = 1000; return e; };
const ed = (e: E.Economia, tipo: E.TipoEd, x = 0, y = 0, nivel = 1) => { const b: E.Edificio = { id: e.sigId++, tipo, x, y, nivel, obra: 0, obraTotal: 1, factor: 1 }; e.edificios.push(b); return b; };
const nunca = () => 0.999, siempre = () => 0;
describe('incendios', () => {
  it('v0.99.4: sin poder construir bomberos no prende ningún incendio', () => {
    const e = eco(), em = EM.nuevasEmergencias(); ed(e, 'casa'); ed(e, 'herreria', 3, 0);
    EM.tick(em, e, 80, true, 600, siempre, false);
    expect(em.incendios.length).toBe(0);
    EM.tick(em, e, 80, true, 1, siempre, true);
    expect(em.incendios.length).toBeGreaterThan(0);
  });
  it('sin bomberos el fuego crece hasta quemar el edificio', () => {
    const e = eco(), em = EM.nuevasEmergencias(), c = ed(e, 'casa');
    em.incendios.push({ ed: c.id, f: 20 });
    const av: string[] = [];
    for (let t = 0; t < 120; t++) av.push(...EM.tick(em, e, 80, true, 1, nunca));
    expect(e.edificios.find((b) => b.id === c.id)).toBeUndefined();
    expect(av.join()).toContain('cenizas');
  });
  it('los bomberos cercanos lo apagan; lejos no', () => {
    for (const [x, apaga] of [[3, true], [200, false]] as const) {
      const e = eco(), em = EM.nuevasEmergencias(), c = ed(e, 'casa'); ed(e, 'bomberos', x, 0);
      em.incendios.push({ ed: c.id, f: 20 });
      for (let t = 0; t < 30; t++) EM.tick(em, e, 80, true, 1, nunca);
      expect(em.incendios.length === 0, `x=${x}`).toBe(apaga);
    }
  });
  it('la era mejora a los bomberos', () => {
    const e = eco(), b = ed(e, 'bomberos'); const p1 = EM.potencia(e, 'bomberos'); e.era = 4;
    expect(EM.potencia(e, 'bomberos')).toBeGreaterThan(p1); expect(EM.alcanceBomberos(b, e)).toBeGreaterThan(15);
  });
  it('un edificio en llamas no produce', () => {
    const e = eco(), c: E.Ciudad = { nombre: 'x', x: 0, y: 0, radio: 14, nivel: 1 }, g = ed(e, 'granja');
    const sano = E.tasas(e, c).comida; e.fuegos = [g.id];
    expect(E.tasas(e, c).comida).toBeLessThan(sano - 10);
  });
});
describe('delincuencia', () => {
  it('sube con el descontento y la policía la frena y multa', () => {
    const e = eco(), em = EM.nuevasEmergencias();
    for (let t = 0; t < 600; t++) EM.tick(em, e, 20, true, 1, nunca);
    expect(em.crimen).toBeGreaterThan(30); expect(em.robado).toBeGreaterThan(0);
    const e2 = eco(), em2 = EM.nuevasEmergencias(); ed(e2, 'comisaria'); ed(e2, 'comisaria', 5, 5);
    for (let t = 0; t < 600; t++) EM.tick(em2, e2, 20, true, 1, nunca);
    expect(em2.crimen).toBeLessThan(em.crimen);
    em.crimen = 50; const e3 = eco(); ed(e3, 'comisaria');
    const av = EM.tick(em, e3, 20, true, 60, siempre);
    expect(av.join()).toContain('detiene'); expect(em.detenidos).toBe(1);
  });
});
describe('salud', () => {
  it('hambre y falta de agua enferman; el hospital cura', () => {
    const e = eco(), em = EM.nuevasEmergencias(); e.rec.comida = 0;
    for (let t = 0; t < 1200; t++) EM.tick(em, e, 80, false, 1, nunca);
    expect(em.enfermos).toBeGreaterThan(0.2);
    expect(EM.efectos(em).prod).toBeLessThan(1);
    const e2 = eco(); ed(e2, 'hospital'); ed(e2, 'hospital', 4, 4);
    for (let t = 0; t < 1200; t++) EM.tick(em, e2, 80, true, 1, nunca);
    expect(em.enfermos).toBeLessThan(0.05);
  });
  it('la peste puede estallar en ciudades grandes', () => {
    const e = eco(), em = EM.nuevasEmergencias(), antes = eco();
    expect(EM.tick(EM.nuevasEmergencias(), antes, 80, true, 60, siempre).join()).not.toContain('peste'); // v0.99.458 (D019): no antes de poder hacer un herbolario
    for (let i = 0; i < 12; i++) ed(e, 'casa', 40 + i, 40); for (const t of ['fuente', 'plaza', 'mercado', 'biblioteca'] as E.TipoEd[]) ed(e, t, 40, 44);
    expect(E.desbloqueado(e, 'herbolario', 99)).toBe(true);
    expect(EM.tick(em, e, 80, true, 60, siempre).join()).toContain('peste');
  });
});
describe('v0.99.79: radio de eficacia y centrales', () => {
  it('la eficacia baja con la distancia; fuera del radio acuden pero tarde y casi no sirven', () => {
    expect(EM.eficacia(0, 20)).toBe(1); expect(EM.eficacia(10, 20)).toBe(1);
    expect(EM.eficacia(20, 20)).toBeCloseTo(0.35);
    expect(EM.eficacia(40, 20)).toBeGreaterThan(0); expect(EM.eficacia(40, 20)).toBeLessThan(0.1);
    expect(EM.eficacia(80, 20)).toBeLessThan(EM.eficacia(40, 20));
    expect(EM.eficacia(15, 20)).toBeLessThan(1);
  });
  it('una central llega el doble de lejos y tiene más agentes', () => {
    const e = eco(), c = ed(e, 'comisaria'), j = ed(e, 'jefatura', 50, 0);
    expect(EM.radio(j, e)).toBeCloseTo(EM.radio(c, e) * 2);
    expect(EM.agentes(j)).toBeGreaterThan(EM.agentes(c) * 2);
  });
  it('las casas lejos de la comisaría están casi desprotegidas y la policía tarda en llegar', () => {
    const e = eco(); ed(e, 'comisaria', 0, 0); ed(e, 'casa', 2, 0); ed(e, 'casa', 80, 0);
    expect(EM.cobertura(e, 'comisaria', 2, 0)).toBeGreaterThan(0.9);
    expect(EM.cobertura(e, 'comisaria', 80, 0)).toBeGreaterThan(0);
    expect(EM.cobertura(e, 'comisaria', 80, 0)).toBeLessThan(0.1);
    expect(EM.tiempoLlegada(e, 'comisaria', 80, 0)).toBeGreaterThan(EM.tiempoLlegada(e, 'comisaria', 2, 0) * 10);
    expect(EM.atendidas(e, 'comisaria')).toBeCloseTo(0.5);
  });
  it('un hospital general cura más y en más sitio que un hospital', () => {
    const a = eco(), b = eco(); ed(a, 'hospital'); ed(b, 'hospital_general');
    for (const e of [a, b]) for (let i = 0; i < 6; i++) ed(e, 'casa', i * 6, 0);
    expect(EM.coberturaMedia(b, 'hospital')).toBeGreaterThan(EM.coberturaMedia(a, 'hospital') * 2);
  });
  it('H093: con bomberos que llegan no se pide otro parque', () => {
    const e = eco(), b = ed(e, 'casa', 4, 0); expect(EM.quienApaga(e, b)).toContain('Construye un parque'); ed(e, 'bomberos', 6, 0); expect(EM.quienApaga(e, b)).toBe('Los bomberos van para allá.'); const l = ed(e, 'casa', 400, 0); expect(EM.quienApaga(e, l)).toContain('quedan lejos');
  });
});
