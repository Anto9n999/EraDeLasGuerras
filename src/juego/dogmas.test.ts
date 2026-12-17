import { describe, it, expect } from 'vitest';
import * as D from './dogmas';
import * as S from './sociedad';
import * as E from './economia';
describe('dogmas', () => {
  it('hay unos 40, de todas las categorías, y cada uno hace algo', () => {
    expect(D.IDS_DOGMAS.length).toBeGreaterThanOrEqual(40);
    for (const c of Object.keys(D.NOMBRE_CAT)) expect(D.IDS_DOGMAS.some((d) => D.DOGMAS[d].cat === c), c).toBe(true);
    for (const id of D.IDS_DOGMAS) {
      const d = D.DOGMAS[id] as D.Efectos & { nombre: string; desc: string };
      expect(d.nombre.length && d.desc.length, id).toBeTruthy();
      expect(Object.keys(d).filter((k) => !['nombre', 'desc', 'cat'].includes(k)).length, `${id} sin efectos`).toBeGreaterThan(0);
      for (const t of [...Object.keys(d.molesta ?? {}), ...Object.keys(d.gusta ?? {})]) expect(E.DEF[t as E.TipoEd], `${id}: ${t}`).toBeTruthy();
    }
  });
  it('las religiones de imperios usan dogmas que existen', () => {
    for (const r of S.RELIGIONES_IMP) { expect(r.dogmas.length).toBeGreaterThanOrEqual(2); for (const d of r.dogmas) expect(D.DOGMAS[d], r.id).toBeTruthy(); }
  });
  it('hechos: talar, comerciar, industria, aves', () => {
    const s = S.nuevaSociedad(); S.tratar(s, 'jade', 0.5); // ecologista
    expect(S.hecho(s, { t: 'talar' })).not.toBeNull();
    const t = S.nuevaSociedad(); S.tratar(t, 'ambar', 0.5); // ave_sagrada + tradicionalista
    expect(S.hecho(t, { t: 'cazar', peso: 5, cat: 'ave', id: 'paloma' })).not.toBeNull();
    expect(S.hecho(t, { t: 'construir', tipo: 'fabrica' })).not.toBeNull();
    expect(S.hecho(t, { t: 'construir', tipo: 'casa' })).toBeNull();
  });
  it('efectos pasivos ponderados por fieles y aspecto', () => {
    const s = S.nuevaSociedad();
    expect(S.suma(s, 'oro')).toBe(0); expect(S.aspecto(s)).toBeNull();
    S.tratar(s, 'sal', 0.5); // universalista (oro +0.1) + azul
    expect(S.suma(s, 'oro')).toBeCloseTo(0.05 + 0.08 * 0.5, 5);
    expect(S.aspecto(s)?.ropa).toBe('#2f6fb0');
  });
  it('las religiones propias admiten 3 dogmas', () => {
    const e = E.nuevaEconomia(); e.edificios.push({ id: 1, tipo: 'templo', x: 0, y: 0, nivel: 1, obra: 0, obraTotal: 1, factor: 1 });
    const s = S.nuevaSociedad();
    expect(S.fundar(s, 'Luz', ['joyas', 'amuletos', 'color_rojo', 'devota'], e)).toContain('como mucho 3');
    expect(S.fundar(s, 'Luz Roja', ['joyas', 'amuletos', 'color_rojo'], e)).toBeNull();
  });
  it('los gustos por edificios cambian el ánimo', () => {
    const e = E.nuevaEconomia(); e.poblacion = 10; e.rec.comida = 100;
    const s = S.nuevaSociedad(); S.tratar(s, 'jade', 0.8);
    const a = S.animoTotal(s, e);
    e.edificios.push({ id: 2, tipo: 'parque', x: 0, y: 0, nivel: 1, obra: 0, obraTotal: 1, factor: 1 });
    expect(S.causas(s, e).some((c) => c.texto.includes('les gusta'))).toBe(true);
    expect(S.animoTotal(s, e)).toBeGreaterThan(a);
  });
  it('si una religión mayoritaria prohíbe un edificio, no se puede construir', () => {
    const s = S.nuevaSociedad(); S.tratar(s, 'vapor', 0.3); // sin alcohol, pero minoría
    expect(S.prohibido(s, 'taberna')).toBeNull();
    S.tratar(s, 'vapor', 0.4);
    expect(S.prohibido(s, 'taberna')).toContain('no permite');
    expect(S.prohibido(s, 'casa')).toBeNull();
  });
  it('los misioneros solo llegan de imperios con comercio o alianza', () => {
    const s = S.nuevaSociedad(), imp = { jade: { pacto: 'ninguno', rel: 50 }, sal: { pacto: 'comercio', rel: 60 } };
    const m = S.tickMisioneros(s, imp, 60, () => 0);
    expect(m).toContain('Mareas de la Sal');
    expect(S.fe(s, 'r_sal')).toBeGreaterThan(0.02); expect(S.fe(s, 'r_jade')).toBe(0);
    expect(S.tickMisioneros(S.nuevaSociedad(), { jade: { pacto: 'ninguno', rel: 90 } }, 60, () => 0)).toBeNull();
  });
});
