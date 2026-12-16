import { describe, it, expect } from 'vitest';
import * as AR from './arsenalRey';
import * as H from './heroes';

describe('arsenal del Rey', () => {
  it('hay más de 100 piezas, todas en el equipo del Rey y con nombre distinto', () => {
    expect(AR.PIEZAS_REY.length).toBeGreaterThan(100);
    expect(new Set(AR.PIEZAS_REY.map((p) => p.nombre)).size).toBe(AR.PIEZAS_REY.length);
    for (const p of AR.PIEZAS_REY) expect(H.EQUIPO[p.id].hueco).toBe(p.hueco);
    expect(new Set(AR.PIEZAS_REY.map((p) => p.rareza)).size).toBe(6);
  });
  it('mejor material, más fuerte; épicas y legendarias solo de botín', () => {
    expect(AR.PIEZA_REY.ra_espada_eter.ataque!).toBeGreaterThan(AR.PIEZA_REY.ra_espada_bronce.ataque! * 3);
    expect(AR.PIEZA_REY.ra_placas_hierro.vida!).toBeGreaterThan(AR.PIEZA_REY.ra_gambeson_hierro.vida!);
    expect(AR.PIEZA_REY.ra_espada_acero.soloBotin).toBe(false);
    expect(AR.PIEZA_REY.ra_espada_laton.soloBotin).toBe(true);
    expect(AR.unicaDe('kraken')?.rareza).toBe(5);
  });
  it('los cofres buenos dan piezas mejores y nunca las únicas', () => {
    const siempre = () => 0;
    expect(AR.piezaDeCofre(3, [], siempre)?.rareza).toBe(4);
    expect(AR.piezaDeCofre(0, [], siempre)?.rareza).toBe(2); // con suerte, una más
    expect(AR.piezaDeCofre(0, [], () => 0.99)).toBeNull();
    for (let i = 0; i < 50; i++) expect(AR.piezaDeCofre(3, [], Math.random)?.unica).toBeUndefined();
  });
});
