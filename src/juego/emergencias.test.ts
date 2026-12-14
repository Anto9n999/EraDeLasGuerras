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
    expect(E.tasas(e, c).comida).toBeLessThan(sano - 20);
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
    const e = eco(), em = EM.nuevasEmergencias();
    expect(EM.tick(em, e, 80, true, 60, siempre).join()).toContain('peste');
  });
});
