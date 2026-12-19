import { describe, it, expect } from 'vitest';
import * as M from './mundo';
import { T } from './mundo';

describe('v0.99.149: la Z4, el continente helado del norte', () => {
  it('las claves de casilla del norte no chocan con las de antes y se deshacen bien', () => {
    const pts: [number, number][] = [[0, 0], [5, 7], [M.ANCHO - 1, M.ALTO - 1], [-1, 0], [-M.OESTE, M.ALTO - 1], [0, -1], [M.X_MIN, -1], [M.ANCHO - 1, M.Y_MIN], [-5, -300], [40000, -8000]];
    const ks = pts.map(([x, y]) => M.claveXY(x, y));
    expect(new Set(ks).size).toBe(pts.length);
    pts.forEach(([x, y], i) => expect(M.deClaveXY(ks[i])).toEqual([x, y]));
  });
  it('justo al norte del mundo hay banquisa; más allá, tierra helada', () => {
    let hielo = 0, tierra = 0, frio = 0;
    let abierto = 0, isla = 0;
    for (let i = 0; i < 300; i++) { const x = 1000 + i * 210; if (M.muestra(x, -M.DESHIELO - 200 - (i % 7) * 300).tipo === T.MAR_HELADO) hielo++; }
    expect(hielo).toBeGreaterThan(250); // v0.99.296: más icebergs
    // degradado: junto al mundo hay agua abierta entre placas de hielo
    for (let i = 0; i < 300; i++) if (M.muestra(1000 + i * 210, -10 - (i % 5) * 20).tipo === T.PROFUNDO) abierto++;
    expect(abierto).toBeGreaterThan(100);
    // islitas sueltas en la banquisa
    for (let x = 0; x < 64000; x += 97) for (let y = -M.DESHIELO - 400; y > -M.BANQUISA + 400; y -= 97) if (!M.esAgua(M.muestra(x, y).tipo)) isla++;
    expect(isla).toBeGreaterThan(0);
    for (let i = 0; i < 600; i++) {
      const x = 3000 + ((i * 7919) % 58000), y = -M.BANQUISA - 900 - ((i * 104729) % 3600), t = M.muestra(x, y).tipo;
      if (!M.esAgua(t)) { tierra++; if ([T.GLACIAR, T.TUNDRA, T.TAIGA, T.CUMBRE, T.MONTANA, T.COLINA, T.ALTA_MONTANA, T.MONTANA_HIELO, T.ICEBERG, ...M.BIOMAS_POLARES].includes(t as never)) frio++; }
    }
    expect(tierra).toBeGreaterThan(200); expect(frio).toBe(tierra);
  });
  it('el mundo de antes no cambia (el norte empieza en y < 0)', () => {
    expect(M.enNorte(0)).toBe(false); expect(M.enNorte(-1)).toBe(true);
    expect(M.muestra(100, 5).tipo).not.toBe(T.MAR_HELADO);
  });
});
