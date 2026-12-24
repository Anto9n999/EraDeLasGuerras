import { describe, it, expect } from 'vitest';
import * as F from './flora';
import { FAUNA, IDS_FAUNA } from './fauna';
import * as M from '../mundo/mundo';
import { T } from '../mundo/mundo';

describe('flora, objetos y pociones', () => {
  it('los premios se cuentan en plural', () => {
    expect(F.conCantidad('pocion_vida', 1)).toBe('1 poción de vida');
    expect(F.conCantidad('pocion_vida', 2)).toBe('2 pociones de vida');
    expect(F.conCantidad('pocion_vida_mayor', 3)).toBe('3 pociones de vida mayor');
    expect(F.conCantidad('huevo', 2)).toBe('2 huevos');
    expect(F.conCantidad('miel', 2)).toBe('2 miel');
    expect((Object.keys(F.ITEMS) as F.IdItem[]).map((i) => F.conCantidad(i, 2)).filter((t) => /[áéíóú]\S*[ns]es\b|ss\b|undefined/.test(t) && !/^2 (líquenes)/.test(t))).toEqual([]);
  });
  it('toda planta da un objeto que existe y que sirve para algo (receta, uso o mejora)', () => {
    const usados = new Set<string>();
    for (const r of F.RECETAS) for (const k of Object.keys(r.ingredientes)) usados.add(k);
    for (const id of F.IDS_PLANTAS) {
      const p = F.PLANTAS[id];
      expect(F.ITEMS[p.da[0]], id).toBeTruthy();
      expect(usados.has(p.da[0]) || !!F.USO[p.da[0]], `${id} → ${p.da[0]} no sirve para nada`).toBe(true);
      if (p.extra) expect(F.ITEMS[p.extra[0]]).toBeTruthy();
    }
  });
  it('todo ingrediente se usa en alguna receta y todo plato/poción/mejora tiene receta y efecto', () => {
    const enReceta = new Set<string>(F.RECETAS.flatMap((r) => Object.keys(r.ingredientes)));
    for (const id of F.IDS_ITEMS) {
      const d = F.ITEMS[id];
      if (d.tipo === 'ingrediente') expect(enReceta.has(id), `${id} sin receta`).toBe(true);
      else { expect(F.RECETAS.some((r) => r.id === id), `${id} sin receta`).toBe(true); expect(F.USO[id], `${id} sin uso`).toBeTruthy(); }
    }
  });
  it('hay variedad de plantas por terreno y se reparten por el mapa, siempre las mismas', () => {
    expect(F.IDS_PLANTAS.length).toBeGreaterThanOrEqual(25);
    for (const t of [T.PRADERA, T.BOSQUE, T.SELVA, T.DESIERTO, T.TUNDRA, T.SABANA, T.CIENAGA, T.VOLCAN, T.COLINA, T.MONTANA])
      expect(F.IDS_PLANTAS.filter((id) => (F.PLANTAS[id].terreno as number[]).includes(t)).length, `terreno ${t}`).toBeGreaterThanOrEqual(2);
    const [ix, iy] = M.inicio();
    const a = F.plantasEn(ix - 60, iy - 60, ix + 60, iy + 60, M.tipoEn), b = F.plantasEn(ix - 60, iy - 60, ix + 60, iy + 60, M.tipoEn);
    expect(a.length).toBeGreaterThan(30);
    expect(a).toEqual(b);
    expect(new Set(a.map((p) => p.id)).size).toBeGreaterThanOrEqual(5);
    // las recogidas no aparecen hasta que rebrotan
    const k = a[0].clave;
    expect(F.plantasEn(ix - 60, iy - 60, ix + 60, iy + 60, M.tipoEn, new Map([[k, 100]]), 50).some((p) => p.clave === k)).toBe(false);
    expect(F.plantasEn(ix - 60, iy - 60, ix + 60, iy + 60, M.tipoEn, new Map([[k, 100]]), 150).some((p) => p.clave === k)).toBe(true);
  });
  it('cocinar y preparar: gasta ingredientes y oro, y falla si falta algo', () => {
    const m: F.Mochila = {};
    const r = F.RECETAS.find((x) => x.id === 'pocion_vida')!;
    expect(F.puedeHacer(m, 100, r)).toMatch(/Falta/);
    F.dar(m, 'hierba_curativa', 2); F.dar(m, 'baya_roja'); F.dar(m, 'miel');
    expect(F.puedeHacer(m, 5, r)).toMatch(/oro/);
    expect(F.hacer(m, 100, r)).toBe(true);
    expect(F.cuantos(m, 'pocion_vida')).toBe(1);
    expect(F.cuantos(m, 'hierba_curativa')).toBe(0);
  });
  it('usar una poción cura y da efectos con duración; el banquete mejora la comida de la ciudad', () => {
    const m: F.Mochila = { pocion_vida: 1, pocion_celeridad: 1, banquete: 1 }, e: F.Efectos = {};
    expect(F.usar(m, e, 'pocion_vida', 0)!.cura).toBeCloseTo(0.6);
    expect(F.usar(m, e, 'pocion_vida', 0)).toBeNull(); // ya no queda
    F.usar(m, e, 'pocion_celeridad', 1000);
    expect(F.activo(e, 'celeridad', 1000 + 80_000)).toBe(true);
    expect(F.activo(e, 'celeridad', 1000 + 100_000)).toBe(false);
    expect(F.bonoComida(e, 0)).toBe(1);
    F.usar(m, e, 'banquete', 0);
    expect(F.bonoComida(e, 1000)).toBeCloseTo(1.2);
  });
  it('los animales dejan objetos válidos y los de granja producen cosas', () => {
    for (const id of IDS_FAUNA) for (const [it, n] of F.botinFauna(id)) { expect(F.ITEMS[it], `${id}→${it}`).toBeTruthy(); expect(n).toBeGreaterThan(0); }
    expect(F.botinFauna('ciervo').some(([i]) => i === 'cuerno')).toBe(true);
    expect(F.botinFauna('lobo', true).find(([i]) => i === 'colmillo')![1]).toBe(2);
    const p = F.produccionGranja(['gallina', 'vaca', 'perro']);
    expect(p.huevo).toBeGreaterThan(0);
    expect(p.leche).toBeGreaterThan(0);
    expect(FAUNA.gallina.cat).toBe('granja');
  });
});

describe('plantas de temporada (v1.9)', () => {
  const ids = F.IDS_PLANTAS;
  it('hay 50 setas de otoño: 25 reales y 25 de fantasía', () => {
    const nuevas = ids.filter((id) => F.PLANTAS[id].est?.includes('otono') && F.PLANTAS[id].forma === 'seta');
    expect(nuevas.length).toBe(50);
    expect(nuevas.filter((id) => F.PLANTAS[id].fantasia).length).toBe(25);
    expect(nuevas.filter((id) => !F.PLANTAS[id].fantasia).length).toBe(25);
    expect(new Set(nuevas.map((id) => F.PLANTAS[id].nombre)).size).toBe(50);
  });
  it('10 flores de primavera y 10 de verano', () => {
    expect(ids.filter((id) => F.PLANTAS[id].est?.includes('primavera')).length).toBe(10);
    expect(ids.filter((id) => F.PLANTAS[id].est?.includes('verano')).length).toBe(10);
  });
  it('cada planta de temporada solo aparece en su estación', () => {
    const [ix, iy] = M.inicio();
    const en = (e?: 'primavera' | 'verano' | 'otono' | 'invierno') => F.plantasEn(ix - 150, iy - 150, ix + 150, iy + 150, M.tipoEn, undefined, 0, e);
    for (const e of ['primavera', 'verano', 'otono', 'invierno'] as const)
      for (const p of en(e)) expect(F.enEstacion(p.id, e), `${p.id} en ${e}`).toBe(true);
    expect(en('otono').some((p) => F.PLANTAS[p.id].forma === 'seta' && F.PLANTAS[p.id].est)).toBe(true);
    expect(en('invierno').some((p) => F.PLANTAS[p.id].est)).toBe(false);
    expect(en().some((p) => F.PLANTAS[p.id].est)).toBe(false);
  });
  it('las setas de temporada tienen rareza variada, incluidas legendarias', () => {
    const r = new Set(ids.filter((id) => F.PLANTAS[id].est?.includes('otono')).map((id) => F.rarezaPlanta(id)));
    expect(r.size).toBeGreaterThanOrEqual(4); expect(r.has('Legendario')).toBe(true);
  });
});
