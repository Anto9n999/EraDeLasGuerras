import { describe, it, expect } from 'vitest';
import * as E from './economia';
import * as BL from './balance';

const ciudad = (): E.Ciudad => ({ nombre: 'Prueba', x: 0, y: 0, radio: 14, nivel: 1 });
const ed = (id: number, tipo: E.TipoEd, x: number, y: number): E.Edificio => ({ id, tipo, x, y, nivel: 1, obra: 0, obraTotal: 1, factor: 1 } as E.Edificio);

describe('v0.98 balance de la ciudad', () => {
  it('sin comida es lo más urgente y sugiere granjas', () => {
    const e = E.nuevaEconomia(), c = ciudad();
    e.poblacion = 20; e.rec.comida = 0;
    const d = BL.diagnostico(e, c);
    expect(d[0].id).toBe('comida');
    expect(d[0].nivel).toBe('mal');
    expect(d[0].sugiere).toContain('granja');
  });
  it('con comida para horas no avisa, aunque se gaste un poco más de lo que entra', () => {
    const e = E.nuevaEconomia(), c = ciudad(); e.poblacion = 20;
    const gasto = -E.tasas(e, c).comida; expect(gasto).toBeGreaterThan(0);
    e.rec.comida = gasto * 200; expect(BL.diagnostico(e, c).find((x) => x.id === 'comida')!.nivel).toBe('bien');
    e.rec.comida = gasto * 20; expect(BL.diagnostico(e, c).find((x) => x.id === 'comida')!.nivel).toBe('aviso');
  });
  it('con más puestos que vecinos pide casas', () => {
    const e = E.nuevaEconomia(), c = ciudad();
    e.poblacion = 2; e.rec.comida = 500;
    e.edificios.push(ed(1, 'granja', 3, 3), ed(2, 'aserradero', 6, 3), ed(3, 'cantera', 9, 3), ed(4, 'mina', 12, 3), ed(5, 'granja', 15, 3));
    const t = BL.diagnostico(e, c).find((x) => x.id === 'trabajo')!;
    expect(t.nivel).not.toBe('bien');
    expect(t.sugiere).toEqual([]); // quedan 6 camas libres: más casas no traen a nadie (v0.99.438)
    e.poblacion = 8; const lleno = BL.diagnostico(e, c).find((x) => x.id === 'trabajo')!;
    expect(lleno.nivel).not.toBe('bien'); expect(lleno.sugiere).toEqual(['casa']);
  });
  it('no pide servicios que aún no se han abierto', () => {
    const e = E.nuevaEconomia(), c = ciudad(); e.poblacion = 20; e.saber = { ap: ['ed:casa', 'ed:granja'], fama: {} };
    e.edificios.push(ed(1, 'casa', 3, 3), ed(2, 'casa', 6, 3), ed(3, 'casa', 9, 3));
    expect(BL.diagnostico(e, c).find((x) => x.id === 'servicios')!.nivel).toBe('bien');
    e.saber.ap = [...e.saber.ap, 'ed:plaza']; const s = BL.diagnostico(e, c).find((x) => x.id === 'servicios')!;
    expect(s.nivel).toBe('aviso'); expect(s.sugiere).toContain('plaza');
  });
  it('mejorar una casa no echa a sus vecinos ni vuelve a pedir otra casa', () => {
    const e = E.nuevaEconomia(), c = ciudad(), b = ed(1, 'casa', 3, 3); e.edificios.push(b); const antes = E.vivienda(e, c);
    b.nivel = 2; b.obra = 10; b.enMejora = true;
    expect(E.vivienda(e, c)).toBe(antes); expect(E.faltaRequisito(e, { casas: 1, ed: ['casa'] })).toBeNull();
    b.enMejora = undefined; expect(E.vivienda(e, c)).toBeLessThan(antes); // derribada por una horda: esa sí
  });
  it('la vista previa de una fuente cuenta las casas a las que daría agua', () => {
    const e = E.nuevaEconomia(), c = ciudad();
    e.edificios.push(ed(1, 'casa', 2, 2), ed(2, 'casa', 4, 2), ed(3, 'casa', 40, 40));
    const r = BL.efectoColocar(e, c, 'fuente', 3, 4, 1);
    expect(r.servidas.sort()).toEqual([1, 2]);
    expect(r.bien.join(' ')).toMatch(/2 casas/);
  });
  it('una granja sin vecinos libres avisa de que rendirá menos', () => {
    const e = E.nuevaEconomia(), c = ciudad();
    e.poblacion = 0;
    const r = BL.efectoColocar(e, c, 'granja', 3, 4, 1);
    expect(r.bien[0]).toMatch(/comida\/min/);
    expect(r.mal.join(' ')).toMatch(/trabajadores/);
  });
});
