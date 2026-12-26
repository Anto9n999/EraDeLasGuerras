import { describe, it, expect } from 'vitest';
import * as E from './economia';
import * as BL from './balance';

const ciudad = (): E.Ciudad => ({ nombre: 'Prueba', x: 0, y: 0, radio: 14, nivel: 1 });
const ed = (id: number, tipo: E.TipoEd, x: number, y: number): E.Edificio => ({ id, tipo, x, y, nivel: 1, obra: 0, obraTotal: 1, factor: 1 } as E.Edificio);

describe('v0.98 balance de la ciudad', () => {
  it('avisa de falta de sitio solo cuando un recurso ya no cabe en ningún lado', () => {
    const e = E.nuevaEconomia(), c = ciudad(), sale = () => BL.diagnostico(e, c).some((d) => d.id === 'almacen');
    e.edificios = [ed(1, 'aserradero', 5, 0)]; e.edificios[0].asig = 2; e.poblacion = 4; for (const r of E.RECURSOS) e.rec[r] = 0;
    const cap = E.capacidad(e, c); expect(E.tasas(e, c).madera).toBeGreaterThan(0);
    e.rec.madera = cap * 0.98; expect(sale()).toBe(false);
    e.rec.madera = cap; expect(sale()).toBe(true);
    e.edificios.push(ed(2, 'almacen', 8, 0)); expect(sale()).toBe(false); // en el almacén nuevo sí cabe
  });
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
describe('v0.99.500: gente donde hace falta y piedra al principio', () => {
  const con = () => { const e = E.nuevaEconomia(), c = ciudad(); e.edificios = [{ ...ed(1, 'cantera', 5, 5), asig: 5 }, { ...ed(2, 'cuartel', 9, 5), asig: 0 }]; return { e, c, cap: E.capacidad(e, c) }; };
  it('con el almacén lleno, la cantera cede gente hasta media plantilla y ya no se piden sus puestos', () => {
    const { e, c, cap } = con(); e.poblacion = 5; e.ninos = 0; e.rec.piedra = cap; const n = E.puestos(e.edificios[0]), m = Math.ceil(n / 2), t = E.puestos(e.edificios[1]); e.poblacion = n; e.edificios[0].asig = n; expect(E.puestosUtiles(e, cap)).toBe(m + t);
    for (let i = 0; i < 9; i++) E.pasarTrabajador(e, cap); expect(e.edificios.map((b) => b.asig)).toEqual([m, n - m]); expect(c.nivel).toBe(1);
  });
  it('si no está lleno, o se puso a mano, no se mueve a nadie', () => {
    const { e, cap } = con(); e.poblacion = 5; e.rec.piedra = cap / 2; expect(E.pasarTrabajador(e, cap)).toBeNull(); expect(E.puestosUtiles(e, cap)).toBe(E.trabajadoresNecesarios(e));
    e.rec.piedra = cap; e.edificios[0].tope = 5; expect(E.pasarTrabajador(e, cap)).toBeNull(); e.edificios[0].tope = 99; expect(E.pasarTrabajador(e, cap)).toBeNull(); expect(E.limitados(e)).toEqual([]);
  });
  it('si se pasa hambre, el que cede va antes al campo', () => {
    const { e, cap } = con(); e.edificios.push({ ...ed(3, 'granja', 9, 9), asig: 2 }); e.rec.piedra = cap; const n = E.puestos(e.edificios[0]); e.edificios[0].asig = n; e.poblacion = n + 2; e.ninos = 0;
    expect(E.pasarTrabajador(e, cap, -3)?.tipo).toBe('granja');
  });
  it('avisa de la cantera mal puesta y, con lo que sobra, de comprar piedra', () => {
    const { e, c } = con(); e.edificios[0].factor = 0.12; e.rec.piedra = 20; expect(BL.diagnostico(e, c).find((x) => x.id === 'piedra')!.texto).toContain('12 %');
    e.edificios[0].factor = 1; e.edificios[0].asig = 1; e.edificios.push(ed(3, 'mercado', 1, 1)); e.rec.oro = 900; expect(BL.diagnostico(e, c).find((x) => x.id === 'piedra')!.consejo).toContain('Mercado');
    e.rec.piedra = 150; expect(BL.diagnostico(e, c).find((x) => x.id === 'piedra')).toBeUndefined();
  });
});
