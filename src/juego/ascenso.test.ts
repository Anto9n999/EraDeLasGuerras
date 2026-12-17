import { describe, it, expect } from 'vitest';
import * as ASC from './ascenso';
import { DEFU, ENTRENABLES, type TipoU } from './combate';

const MAQ = new Set(['automata', 'mecha', 'catapulta', 'artilleria', 'obus', 'coche_blindado', 'tanque_ligero', 'tanque', 'tanque_pesado', 'lanzallamas_vapor', 'globo_bombas', 'zepelin_cazador', 'zepelin_bombardero', 'dirigible', 'rompevientos', 'ornitoptero', 'dragon', 'acorazado_celeste', 'fortaleza', 'ciudadela_boreal', 'halcon_escarcha', 'autogiro_ventisca']);
describe('v0.99.150: Forja del Ascenso y vuelo polar', () => {
  it('cada ascenso mantiene la naturaleza: humano→humano, máquina→máquina, montado→montado y lo que vuela sigue volando', () => {
    for (const [t, s] of Object.entries(ASC.ASCENSO) as [TipoU, { a: TipoU; nat: ASC.Naturaleza }][]) {
      const d = DEFU[t], a = DEFU[s.a];
      expect(ENTRENABLES, s.a).toContain(s.a);
      expect(!!a.vuela, `${t}→${s.a} vuela`).toBe(!!d.vuela);
      expect(MAQ.has(t), `${t} máquina`).toBe(s.nat === 'maquina');
      expect(MAQ.has(s.a), `${s.a} máquina`).toBe(s.nat === 'maquina');
      if (s.nat === 'humano') { expect(!!d.montura, t).toBe(false); expect(!!a.montura, s.a).toBe(false); }
      if (s.nat === 'jinete') expect(!!a.montura || s.a === 'caballeria_raptor', s.a).toBe(true);
      expect(a.vida + a.ataque * 4, `${t}→${s.a} mejora`).toBeGreaterThan(d.vida + d.ataque * 4);
      expect(a.era ?? 1, `${t}→${s.a} era`).toBeGreaterThanOrEqual(d.era ?? 1);
    }
  });
  it('ascender conserva la unidad (nombre, veteranía) y la deja con la vida llena', () => {
    const u = { tipo: 'lancero' as TipoU, vida: 5, nombre: 'Bruno', xp: 30 };
    expect(ASC.ascender(u, (x) => DEFU[x.tipo].vida)).toBe('alabardero');
    expect(u).toEqual({ tipo: 'alabardero', vida: DEFU.alabardero.vida, nombre: 'Bruno', xp: 30 });
    expect(ASC.motivoAscenso('fusilero', () => null)).toMatch(/más alto/);
    expect(ASC.costeAscenso(DEFU.alabardero)).toEqual({ comida: 24, madera: 18, hierro: 9 });
  });
  it('las turbulencias: sólo pasan las tropas polares y los voladores con estabilizadores', () => {
    expect(ASC.cruzaTurbulencias(DEFU.lancero, {})).toBe(true);
    expect(ASC.cruzaTurbulencias(DEFU.dirigible, {})).toBe(false);
    expect(ASC.cruzaTurbulencias(DEFU.dirigible, { polar: true })).toBe(true);
    expect(ASC.cruzaTurbulencias(DEFU.rompevientos, {})).toBe(true);
    expect(ASC.cruzaTurbulencias(DEFU.jinete_buho, {})).toBe(true);
  });
});
