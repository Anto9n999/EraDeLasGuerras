import { describe, it, expect } from 'vitest';
import { PIEZAS_FUSION, CAZABLES, faltaReceta, efectoMineral } from './fusiones';
import { TIPOS_GUERRA } from './armasGuerra';
import { IDS_MINERALES, MINERALES } from './minerales';
import { N_ESPECIES_BASE } from '../mundo/arboles';
import { PIEZA_REY } from './arsenalRey';

describe('v0.99.67 armas de fusión', () => {
  it('8 variantes por cada tipo de arma de guerra, todas en el arsenal del Rey', () => {
    expect(PIEZAS_FUSION.length).toBe(Object.keys(TIPOS_GUERRA).length * 8);
    for (const p of PIEZAS_FUSION) expect(PIEZA_REY[p.id]?.receta).toBeTruthy();
    expect(new Set(PIEZAS_FUSION.map((p) => p.nombre)).size).toBeGreaterThan(PIEZAS_FUSION.length * 0.9);
  });
  it('entre todas piden los 100 minerales, las 100 maderas y todos los animales de caza', () => {
    const min = new Set(PIEZAS_FUSION.flatMap((p) => p.receta.minerales.map(([m]) => m)));
    expect(IDS_MINERALES.filter((m) => !MINERALES[m].zona && !min.has(m))).toEqual([]);
    const mad = new Set(PIEZAS_FUSION.map((p) => p.receta.madera[0]));
    expect(mad.size).toBe(N_ESPECIES_BASE);
    const fa = new Set(PIEZAS_FUSION.map((p) => p.receta.fauna[0]));
    expect(CAZABLES.filter((f) => !fa.has(f))).toEqual([]);
  });
  it('más variante = más nivel y más daño; los ingredientes cambian el golpe', () => {
    const k = PIEZAS_FUSION.filter((p) => p.tipo === 'espada_larga');
    expect(k[7].ataque).toBeGreaterThan(k[0].ataque * 3);
    expect(k[7].nivel).toBeGreaterThan(k[0].nivel);
    expect(PIEZAS_FUSION.some((p) => p.golpe.cd < TIPOS_GUERRA[p.tipo].g.cd)).toBe(true); // madera ligera
    expect(PIEZAS_FUSION.some((p) => p.golpe.alcance > TIPOS_GUERRA[p.tipo].g.alcance)).toBe(true); // madera flexible
    expect(efectoMineral('azufre')).toBe('quemadura');
    expect(efectoMineral('cristal_de_hielo_eterno')).toBe('congelar');
  });
  it('dice lo que falta para fundirla', () => {
    const p = PIEZAS_FUSION[0], vacio = { mineral: () => 0, madera: () => 0, trofeos: () => 0 }, lleno = { mineral: () => 99, madera: () => 99, trofeos: () => 99 };
    expect(faltaReceta(p.receta, vacio).length).toBe(4);
    expect(faltaReceta(p.receta, lleno)).toEqual([]);
  });
});
