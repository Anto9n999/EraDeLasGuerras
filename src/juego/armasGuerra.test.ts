import { describe, it, expect } from 'vitest';
import * as AG from './armasGuerra';
import * as AR from './arsenalRey';
import * as C from './combate';
import * as JB from './jefesBioma';

describe('v0.99.65 armería de guerra', () => {
  it('v0.99.72: 1376 piezas: 1116 armas (62 tipos × 18 materiales) y 260 armaduras (26 tipos × 10), ids únicos', () => {
    expect(AG.PIEZAS_GUERRA).toHaveLength(1376);
    expect(AG.RESUMEN).toEqual({ armas: 1116, armaduras: 260 });
    expect(new Set(AR.PIEZAS_REY.map((p) => p.id)).size).toBe(AR.PIEZAS_REY.length);
    expect(AR.PIEZAS_REY.length).toBe(108 + 1376 + 62 * 8 + 18 + 12 + 43 + 150 + 1 + 3 + JB.IDS_JEFE.length); // v0.99.377: + 3 premios de las sagas // v0.99.361-362: + espada del Primer Rey y armas de los jefes de bioma // v0.99.345: + 43 armas de la Z5 y 150 armaduras de zona · v0.99.323: + 12 de la Era Subterránea; v0.99.71: + 8 de fusión por tipo; v0.99.222: + 18 armas de efecto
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
    expect(P.rg_espada_larga_coral.golpe!.alcance).toBeGreaterThan(AG.acortar(base).alcance);
    expect(P.rg_martillo_vapor_bronce).toBeTruthy();
    expect(P.rg_gambeson_guerra_mithril).toBeUndefined(); // los materiales nuevos son solo para armas
  });
  it('v0.99.72: el cañón de vapor (3 variantes) es de la Era Industrial y la vara de éter (5) de la del Éter, en todos los materiales y fusiones', () => {
    const canones = AR.PIEZAS_REY.filter((p) => p.tipo.startsWith('canon_vapor')), varas = AR.PIEZAS_REY.filter((p) => p.tipo.startsWith('vara_'));
    expect(canones.length).toBe(3 * 18 + 3 * 8);
    expect(varas.length).toBe(5 * 18 + 5 * 8);
    expect(canones.every((p) => p.era === 4)).toBe(true);
    expect(varas.every((p) => p.era === 5)).toBe(true);
    for (let i = 0; i < 300; i++) expect(AR.piezaDeCofre(3, [], () => (i * 0.618) % 1 * 0.69)?.era).toBeUndefined(); // no salen en cofres
  });
  it('v0.99.72: el arpón de vapor atrae al enemigo hacia el Rey', () => {
    const c = C.nuevoCombate();
    c.unidades.push({ id: 1, tipo: 'saqueador', bando: 'horda', x: 5, y: 0, vida: 500, cd: 0, flip: false, paso: 0, golpe: 0 } as C.Unidad);
    C.espadazo(c, { x: 0, y: 0 }, 1, 1, 0, () => true, AG.TIPOS_GUERRA.arpon_vapor.g);
    expect(c.unidades[0].x).toBeLessThan(5);
    expect(c.unidades[0].x).toBeGreaterThan(0.5);
  });
  it('el texto de un arma no dice dos veces el mismo efecto', () => {
    for (const p of AR.PIEZAS_REY) for (const e of p.efectos ?? []) { // el del final no puede estar ya antes
      const l = p.desc.split(' · '), ult = l.pop()!.split(', '), t = AG.NOMBRE_EFECTO[e as AG.EfectoArma];
      if (l.length) expect(ult.includes(t) && l.join(' · ').includes(t), `${p.nombre}: ${p.desc}`).toBe(false);
    }
    expect(AG.conEfectos('barrido', ['sangrado', 'robo'])).toBe('barrido · hace sangrar, roba vida');
  });
  it('el barrido y el giro solo cortan el ataque a los 4 más cercanos (C010)', () => {
    const l = [5, 1, 4, 2, 3, 6].map((x) => ({ x, y: 0 })), rey = { x: 0, y: 0 };
    expect(AG.cortados('barrido', rey, l).map((u) => u.x)).toEqual([1, 2, 3, 4]);
    expect(AG.cortados('aplastar', rey, l)).toHaveLength(6);
  });
  it('ningún arma pega el doble que la segunda, y las flojas no se quedan en nada (C010, C016)', () => {
    const v = Object.entries(AG.TIPOS_GUERRA).map(([id, t]) => ({ id, s: (((20 + t.base * 4) * t.g.mult) / t.g.cd) })).sort((a, b) => b.s - a.s);
    const med = v[Math.floor(v.length / 2)].s, de = (id: string) => v.find((q) => q.id === id)!.s;
    expect(de('canon_vapor_rotativo') / med).toBeLessThan(1.6);
    expect(de('boomerang') / med).toBeGreaterThan(0.7); expect(de('trabuco') / med).toBeGreaterThan(0.7);
    expect(de('florete')).toBeGreaterThan(de('mandoble'));
  });
});
