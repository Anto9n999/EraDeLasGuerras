import { describe, it, expect } from 'vitest';
import * as AG from './armasGuerra';
import * as AR from './arsenalRey';
import * as C from './combate';

describe('v0.99.65 armería de guerra', () => {
  it('v0.99.71: 1064 piezas: 864 armas (48 tipos × 18 materiales) y 200 armaduras (20 tipos), ids únicos', () => {
    expect(AG.PIEZAS_GUERRA).toHaveLength(1064);
    expect(AG.RESUMEN).toEqual({ armas: 864, armaduras: 200 });
    expect(new Set(AR.PIEZAS_REY.map((p) => p.id)).size).toBe(AR.PIEZAS_REY.length);
    expect(AR.PIEZAS_REY.length).toBe(108 + 1064 + 48 * 8); // v0.99.71: + 8 de fusión por tipo
  });
  it('para tenerlas todas hacen falta todos los recursos y los materiales del Confín', () => {
    const rec = new Set<string>(), mat = new Set<string>();
    for (const p of AG.PIEZAS_GUERRA) { Object.keys(p.coste).forEach((k) => rec.add(k)); Object.keys(p.mat ?? {}).forEach((k) => mat.add(k)); }
    for (const r of ['comida', 'madera', 'piedra', 'hierro', 'carbon', 'cobre', 'laton', 'acero', 'eter', 'oro']) expect(rec.has(r), r).toBe(true);
    for (const m of ['brea', 'ascua', 'cristal', 'eter', 'sello']) expect(mat.has(m), m).toBe(true);
  });
  it('el florete pincha en línea fina y lejos; la daga, ancho y corto', () => {
    const f = AG.TIPOS_GUERRA.florete.g, d = AG.TIPOS_GUERRA.daga.g;
    expect(AG.alcanza(f, 3.2, 0, 1, 0)).toBe(true); // lejos en línea
    expect(AG.alcanza(f, 1.5, 0.8, 1, 0)).toBe(false); // un poco al lado: no
    expect(AG.alcanza(d, 3.2, 0, 1, 0)).toBe(false); // la daga no llega lejos
    expect(AG.alcanza(d, 0.6, 0.9, 1, 0)).toBe(true); // pero barre muy ancho de cerca
  });
  it('la guadaña no da de cerca, sí de lejos y con mucho daño', () => {
    const g = AG.TIPOS_GUERRA.guadana.g;
    expect(AG.alcanza(g, 0.8, 0, 1, 0)).toBe(false);
    expect(AG.alcanza(g, 3, 0.5, 1, 0)).toBe(true);
    expect(g.mult).toBeGreaterThan(AG.TIPOS_GUERRA.espada_larga.g.mult);
  });
  it('el mangual gira alrededor (también por detrás)', () => {
    expect(AG.alcanza(AG.TIPOS_GUERRA.mangual.g, -1.5, 0, 1, 0)).toBe(true);
  });
  it('armaduras especializadas: la de salamandra para más fuego que la de anillas, y al revés con el filo', () => {
    const s = AG.PIEZA_GUERRA.rg_salamandra_acero, a = AG.PIEZA_GUERRA.rg_anillas_acero;
    expect(s.resist!.fuego!).toBeGreaterThan(a.resist!.fuego ?? 0);
    expect(a.resist!.filo!).toBeGreaterThan(s.resist!.filo ?? 0);
    expect(AG.PIEZA_GUERRA.rg_salamandra_eter.resist!.fuego!).toBeGreaterThan(s.resist!.fuego!); // mejor tier, más resistencia
  });
  it('tipo de daño de los atacantes', () => {
    expect(AG.tipoDanoDe('dragon_fuego')).toBe('fuego');
    expect(AG.tipoDanoDe('bruto')).toBe('contundente');
    expect(AG.tipoDanoDe('arquero', true)).toBe('perforante');
    expect(AG.tipoDanoDe('saqueador')).toBe('filo');
  });
  it('en combate: la guadaña no hiere al que está pegado y sí al de lejos', () => {
    const c = C.nuevoCombate();
    const cerca = { id: 1, tipo: 'saqueador', bando: 'horda', x: 10.6, y: 10.3, vida: 100, cd: 0, flip: false, paso: 0, golpe: 0 } as C.Unidad;
    const lejos = { id: 2, tipo: 'saqueador', bando: 'horda', x: 13, y: 10.3, vida: 100, cd: 0, flip: false, paso: 0, golpe: 0 } as C.Unidad;
    c.unidades.push(cerca, lejos);
    C.espadazo(c, { x: 10, y: 10 }, 2, 1, 0, undefined, AG.TIPOS_GUERRA.guadana.g, []);
    expect(cerca.vida).toBe(100);
    expect(lejos.vida).toBeLessThan(100);
  });
  it('v0.99.71: el material cambia el golpe: el mithril es más rápido, el meteorito más lento y empuja más, el coral llega más lejos', () => {
    const P = AG.PIEZA_GUERRA, base = AG.TIPOS_GUERRA.espada_larga.g;
    expect(P.rg_espada_larga_mithril.golpe!.cd).toBeLessThan(base.cd);
    expect(P.rg_espada_larga_meteorito.golpe!.cd).toBeGreaterThan(base.cd);
    expect(P.rg_espada_larga_meteorito.golpe!.empuje).toBeGreaterThan(base.empuje);
    expect(P.rg_espada_larga_coral.golpe!.alcance).toBeGreaterThan(base.alcance);
    expect(P.rg_martillo_vapor_bronce).toBeTruthy();
    expect(P.rg_gambeson_guerra_mithril).toBeUndefined(); // los materiales nuevos son solo para armas
  });
});
