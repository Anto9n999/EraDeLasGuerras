import { describe, expect, it } from 'vitest';
import * as AC from './asaltoCasa';
import * as C from './combate';

const X = 8000;
const mundo = () => ({ ciudad: { nombre: '', x: X, y: X, radio: 20, nivel: 1 } as never as import('./economia').Ciudad, eco: { edificios: [{ id: 1, tipo: 'casa', x: X + 9, y: X, nivel: 1, obra: 0 }, { id: 2, tipo: 'granja', x: X - 12, y: X, nivel: 1, obra: 0 }] } as never as import('./economia').Economia });
const envDe = (m: ReturnType<typeof mundo>, rey = { x: X + 200, y: X }, era = 1): C.Entorno => ({ rey, ciudad: m.ciudad, torres: [], cuartel: null, transitable: () => true, ahora: 0, era, casa: { blanco: (x, y, a) => AC.blanco(m.eco, m.ciudad, x, y, a), golpear: (id, d) => { const q = AC.golpear(m.eco, m.ciudad, id, d); if (q && q !== 'castillo') m.eco.edificios = m.eco.edificios.filter((b) => b !== q); } } } as C.Entorno);

describe('la horda destruye, no roba (U039)', () => {
  it('sin nadie que defienda, el castillo cae', () => {
    const m = mundo(), c = C.nuevoCombate(); c.horda.proxima = 0.5; let entra = 0;
    for (let t = 0; t < 400 && (m.ciudad.golpes ?? 0) < 1; t += 0.1) entra += C.actualizarCombate(c, envDe(m), 0.1).filter((s) => s.tipo === 'saqueo').length;
    expect(m.ciudad.golpes).toBe(1); expect(entra).toBeGreaterThan(0); expect(entra).toBeLessThanOrEqual(12); // cada uno avisa una sola vez
  });
  it('con soldados en la ciudad se rechaza aunque el Rey esté lejos y la orden sea seguirle', () => {
    const m = mundo(), c = C.nuevoCombate(); c.horda.proxima = 0.5; expect(c.orden).toBe('seguir');
    for (let i = 0; i < 10; i++) C.crearUnidad(c, i % 3 ? 'lancero' : 'hondero', 'rey', X - 4 + i, X + 4);
    let hubo = false; for (let t = 0; t < 200; t += 0.1) { C.actualizarCombate(c, envDe(m), 0.1); const h = c.unidades.some((u) => u.horda && u.vida > 0); hubo ||= h; if (hubo && !h) break; }
    expect(hubo).toBe(true); expect(c.unidades.some((u) => u.horda && u.vida > 0)).toBe(false); expect(m.ciudad.golpes ?? 0).toBeLessThan(0.3);
  });
  it('un edificio sin vida se derrumba, y lo dañado se repara solo', () => {
    const m = mundo(), casa = m.eco.edificios[0];
    expect(AC.golpear(m.eco, m.ciudad, 1, AC.vidaEdificio(casa) / 2)).toBeNull(); expect(casa.golpes).toBeCloseTo(0.5, 1);
    expect(AC.golpear(m.eco, m.ciudad, 1, 1e5)).toBe(casa);
    AC.golpear(m.eco, m.ciudad, 'castillo', 100); expect(m.ciudad.golpes).toBeGreaterThan(0); AC.reparar(m.eco, m.ciudad, 1e4); expect(m.ciudad.golpes).toBeUndefined();
  });
  it('solo la mitad busca casas; el castillo a mano siempre es lo primero', () => {
    const m = mundo(); expect(AC.blanco(m.eco, m.ciudad, X + 14, X, true)?.id).toBe(1); expect(AC.blanco(m.eco, m.ciudad, X + 14.5, X, false)).toBeNull(); expect(AC.blanco(m.eco, m.ciudad, X, X + 2, true)?.id).toBe('castillo');
  });
});
describe('el Rey no vale por un ejército (U041)', () => {
  it('pega como dos lanceros y medio, y reparte el golpe entre los que alcanza', () => {
    const porS = (C.REY.ataque * C.FUERZA_REY) / 0.36, lancero = C.DEFU.lancero.ataque / C.DEFU.lancero.cd!; expect(porS / lancero).toBeLessThan(3); expect(C.REPARTO_REY[1]).toBeLessThan(1);
  });
});
