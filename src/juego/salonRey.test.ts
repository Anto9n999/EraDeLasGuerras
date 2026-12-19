import { describe, it, expect } from 'vitest';
import * as SR from './salonRey';
import * as AD from './adornosCastillo';
import * as D from './decoracion';

const c = (nivel: number) => ({ nivel, era: 5, jefes: 99, capturas: 99, tesoros: 99, ruinas: 9, reinas: 3, dragones: 1, reinosHielo: 2, barcos: 1, historias: 9, hordas: 99 });
describe('interior del castillo que crece', () => {
  it('se abren alas con el nivel y las historias siguen teniendo camino', () => {
    expect(SR.plantaSalon(1).w).toBe(27);
    const p15 = SR.plantaSalon(15);
    expect(p15.alas.length).toBe(4); expect(p15.w).toBeGreaterThan(50); expect(p15.h).toBe(30);
    for (const n of [1, 3, 6, 9, 12, 15]) expect(D.conectado(SR.plantaSalon(n), new Set())).toBe(true);
  });
  it('300 adornos nuevos, se fabrican y cuestan materiales', () => {
    expect(AD.ADORNOS.length).toBe(300);
    expect(new Set(AD.ADORNOS.map((a) => a.id)).size).toBe(300);
    const a = AD.ADORNOS[0]; expect(AD.desbloqueado(a.id, { ...c(1), historias: 0 })).toBe(true);
    expect(AD.ADORNOS.filter((x) => AD.desbloqueado(x.id, { ...c(1), capturas: 0, jefes: 0, tesoros: 0, hordas: 0, historias: 0 })).length).toBeLessThan(40);
    expect(AD.ADORNOS.every((x) => AD.desbloqueado(x.id, c(15)))).toBe(true);
    expect(Object.keys(AD.coste('jarron_8').mat)).toContain('coral');
    expect(AD.coste('alfombra_rica_1').rec.oro).toBeGreaterThan(0);
  });
  it('colocar en suelo, pared y alfombra con el plano ampliado; los muebles se guardan en coordenadas fijas', () => {
    const pl = SR.plantaSalon(15), e = D.nuevaDeco(), ctx = c(15);
    expect(D.poner(e, ctx, pl, 'jarron_1', 3, 5)).toMatch(/fabrica/);
    D.fabricado(e, 'jarron_1'); D.fabricado(e, 'cuadro_1'); D.fabricado(e, 'alfombra_rica_1');
    const r = D.reservadas(pl); let k = 0; while (r.has(k)) k++;
    const x = k % pl.w, y = Math.floor(k / pl.w);
    expect(D.poner(e, ctx, pl, 'jarron_1', x, y)).toBeNull();
    expect(e.piezas[0].x).toBe(x - (pl.ox ?? 0));
    expect(D.poner(e, ctx, pl, 'alfombra_rica_1', x, y)).toBeNull(); // la alfombra va debajo
    // pared: un muro con suelo delante
    let w = -1; for (let i = pl.w; i < pl.t.length - pl.w; i++) if (pl.t[i] === 1 && D.SUELOS_DECO.has(pl.t[i + pl.w])) { w = i; break; }
    expect(D.poner(e, ctx, pl, 'cuadro_1', w % pl.w, Math.floor(w / pl.w))).toBeNull();
    expect(D.poner(e, ctx, pl, 'cuadro_1', x, y)).not.toBeNull();
    expect(D.quitar(e, x, y, pl)).toBe('jarron_1');
    expect(D.normalizarDeco(JSON.parse(JSON.stringify(e))).hechos.cuadro_1).toBe(1);
  });
});
