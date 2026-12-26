import { describe, it, expect } from 'vitest';
import * as E from './economia';
import * as TC from './tecnologia';
import * as C from './combate';
import * as D from './diplomacia';

const ciudad = () => ({ x: 0, y: 0, nivel: 2, radio: 20, nombre: 'Prueba' }) as unknown as E.Ciudad;
const ed = (id: number, tipo: E.TipoEd, nivel = 1) => ({ id, tipo, x: 0, y: 0, nivel, obra: 0, obraTotal: 10, factor: 1 });
const rico = (e: E.Economia) => { for (const r of E.RECURSOS) e.rec[r] = 5000; return e; };

describe('árbol tecnológico (v0.21)', () => {
  it('cada rama es un árbol: un avance de entrada y el resto pide otro de la misma rama (v0.99.10)', () => {
    for (const r of TC.RAMAS) {
      const l = TC.ORDEN_TEC.filter((id) => TC.TEC[id].rama === r.id);
      expect(l.length).toBeGreaterThanOrEqual(3);
      expect(l.filter((id) => !TC.TEC[id].requiere || TC.TEC[TC.TEC[id].requiere!].rama !== r.id).length).toBeGreaterThanOrEqual(1);
      for (const id of l) { const q = TC.TEC[id].requiere; if (q) expect(TC.TEC[q]).toBeDefined(); }
    }
  });
  it('la rama de minería tiene 5 avances y cada uno pide uno anterior salvo el primero', () => {
    const l = TC.ORDEN_TEC.filter((id) => TC.TEC[id].rama === 'mineria');
    expect(l.length).toBe(5); expect(l.filter((id) => !TC.TEC[id].requiere).length).toBe(1);
  });
  it('investigar: biblioteca, requisitos, era, uno cada vez, tiempo', () => {
    const e = rico(E.nuevaEconomia());
    expect(TC.motivoNoInvestigar(e, 'formacion', 1, false)).toMatch(/Biblioteca/);
    expect(TC.motivoNoInvestigar(e, 'oficiales', 2, true)).toMatch(/Antes/);
    expect(TC.empezar(e, 'formacion', 1, true, (c) => E.pagar(e, c))).toBe(true);
    expect(e.rec.oro).toBe(5000 - 80);
    expect(TC.motivoNoInvestigar(e, 'rotacion', 1, true)).toMatch(/Ya estás/);
    expect(TC.avanzar(e, 30, 1)).toBeNull();
    expect(TC.avanzar(e, 20, 1)).toBe('formacion');
    expect(TC.tiene(e, 'formacion')).toBe(true);
    expect(TC.motivoNoInvestigar(e, 'oficiales', 1, true)).toMatch(/era 2/);
    expect(TC.motivoNoInvestigar(e, 'oficiales', 2, true)).toBeNull();
  });
  it('la universidad acelera la investigación', () => {
    const e = rico(E.nuevaEconomia());
    e.edificios.push(ed(1, 'biblioteca', 1), ed(2, 'universidad', 2));
    TC.empezar(e, 'rotacion', 1, true, (c) => E.pagar(e, c));
    E.simular(e, ciudad(), 23); // 23 s × (1 + 0,5·2) = 46 s ≥ 45
    expect(TC.tiene(e, 'rotacion')).toBe(true);
  });
  it('la biblioteca a más nivel investiga más rápido y simular() la avanza', () => {
    const e = rico(E.nuevaEconomia());
    e.edificios.push(ed(1, 'biblioteca', 3));
    TC.empezar(e, 'rotacion', 1, true, (c) => E.pagar(e, c));
    const av = E.simular(e, ciudad(), 30); // 30 s × 1,5 = 45 s
    expect(TC.tiene(e, 'rotacion')).toBe(true);
    expect(av.some((a) => /Investigación terminada/.test(a))).toBe(true);
  });
  it('efectos: comida, impuestos, ataque, venta, obras, fundición, muralla', () => {
    const e = E.nuevaEconomia(), c = ciudad();
    e.edificios.push(ed(1, 'granja'), ed(2, 'mina'));
    e.poblacion = 200; // que sobren trabajadores (la eficiencia no cambia al añadir edificios)
    const antes = E.tasas(e, c);
    const atq = E.bonoAtaque(e);
    e.tec = { hechas: ['rotacion', 'contabilidad', 'formacion', 'gremios'], actual: null };
    const despues = E.tasas(e, c);
    expect(despues.comida).toBeGreaterThan(antes.comida);
    expect(despues.oro).toBeGreaterThan(antes.oro);
    expect(E.bonoAtaque(e)).toBeCloseTo(atq + 0.1);
    e.edificios.push(ed(3, 'fundicion', 2));
    expect(E.tasas(e, c).hierro).toBeCloseTo(despues.hierro * 1.5);
    expect(TC.ventaMercado(e)).toBe(0.65);
    e.edificios.push(ed(4, 'academia', 2));
    expect(E.bonoAtaque(e)).toBeCloseTo(atq + 0.1 + 0.16);
    expect(E.defensaMuralla(e)).toBe(0);
    e.edificios.push(ed(5, 'muralla', 2));
    expect(E.defensaMuralla(e)).toBe(120);
  });
  it('los nuevos edificios piden su avance', () => {
    const e = E.nuevaEconomia();
    e.era = 2;
    e.edificios.push(ed(1, 'cuartel'));
    expect(E.desbloqueado(e, 'fundicion')).toBe(false);
    expect(E.faltaRequisito(e, E.REQUISITO.fundicion)).toMatch(/Altos hornos/);
    e.tec = { hechas: ['albanileria', 'fundicion', 'formacion', 'oficiales'], actual: null };
    expect(E.desbloqueado(e, 'fundicion')).toBe(true);
    expect(E.desbloqueado(e, 'academia')).toBe(true);
    expect(E.desbloqueado(e, 'muralla')).toBe(false);
  });
  it('el ariete pide «Máquinas de asedio» y vale el triple al asaltar', () => {
    expect(C.DEFU.ariete.tec).toBe('asedio');
    expect(C.ENTRENABLES).toContain('ariete');
    const u = { tipo: 'ariete' as const, vida: 260, mult: 1 };
    expect(D.fuerzaDe([u]) * C.DEFU.ariete.asedio!).toBeGreaterThan(D.fuerzaDe([{ tipo: 'espadachin', vida: 80, mult: 1 }]) * 3);
  });
});

import * as MU from './muros';
describe('rama Arcano (v0.81)', () => {
  it('runas: los muros se reparan antes y más rápido', () => {
    const a = E.nuevaEconomia(), b = E.nuevaEconomia();
    b.tec = { hechas: ['runas'], actual: null };
    for (const e of [a, b]) { e.muros = [{ k: 1, vida: 10, era: 1, golpe: 0 }]; MU.reparar(e, 5); }
    expect(a.muros![0].vida).toBe(10); // sin runas aún no empieza (8 s)
    expect(b.muros![0].vida).toBeGreaterThan(10);
  });
  it('alquimia sube cobre, latón y acero; sabiduría del éter acelera la investigación', () => {
    const e = E.nuevaEconomia();
    expect(TC.bonoRecurso(e, 'cobre')).toBe(0);
    e.tec = { hechas: ['runas', 'alquimia', 'eter_arcano'], actual: null };
    expect(TC.bonoRecurso(e, 'laton')).toBeCloseTo(0.15);
    expect(TC.bonoRecurso(e, 'comida')).toBe(0);
    expect(TC.ritmoInvestigacion(e)).toBe(1.3);
  });
});

describe('rama Aviación (v0.82)', () => {
  it('los voladores pegan más, se entrenan antes y reciben menos daño', () => {
    const e = E.nuevaEconomia();
    expect(TC.aire(e)).toEqual({ ataque: 1, entreno: 1, armadura: 1 });
    e.tec = { hechas: ['globos', 'aerodromos', 'escuadrillas'], actual: null };
    expect(TC.aire(e)).toEqual({ ataque: 1.25, entreno: 1.5, armadura: 0.7 });
    expect(TC.TEC.escuadrillas.requiere).toBe('aerodromos');
  });
});

describe('H505: cola de investigación', () => {
  const bib = () => { const e = E.nuevaEconomia(); e.edificios.push(ed(1, 'biblioteca')); for (const r of E.RECURSOS) e.rec[r] = 400; e.era = 2; return e; };
  const pagado = (ids: TC.IdTec[]) => ids.reduce((s, id) => s + (TC.TEC[id].coste.oro ?? 0), 0);
  it('apunta tres seguidos, incluido uno que pide otro de la cola; se cobran una vez, al empezar', () => {
    const e = rico(bib()), pagar = (c: E.Coste) => E.pagar(e, c);
    expect(TC.empezar(e, 'formacion', 2, true, pagar)).toBe(true); const oro = e.rec.oro;
    expect(TC.alternarCola(e, 'torsion', 2, true)).toBe('apuntado'); expect(TC.alternarCola(e, 'oficiales', 2, true)).toBe('apuntado'); expect(e.rec.oro).toBe(oro);
    for (let t = 0; t < 400; t++) { TC.avanzar(e, 1, 1); TC.seguirCola(e, 2, true, pagar); }
    expect(TC.inv(e).hechas).toEqual(['formacion', 'torsion', 'oficiales']); expect(TC.inv(e).cola).toEqual([]); expect(e.rec.oro).toBe(5000 - pagado(['formacion', 'torsion', 'oficiales']));
  });
  it('la propia economía la va siguiendo, también con el juego cerrado', () => {
    const e = rico(bib()); e.poblacion = 20; TC.inv(e).cola = ['formacion', 'torsion']; for (let t = 0; t < 600; t++) E.simular(e, ciudad(), 1);
    expect(TC.inv(e).hechas).toEqual(expect.arrayContaining(['formacion', 'torsion']));
  });
  it('sin recursos espera sin cobrar ni perder la cola', () => {
    const e = bib(); for (const r of E.RECURSOS) e.rec[r] = 1; TC.inv(e).cola = ['formacion'];
    expect(TC.seguirCola(e, 2, true, (c) => E.pagar(e, c))).toBeNull(); expect(TC.inv(e).cola).toEqual(['formacion']); expect(e.rec.oro).toBe(1);
  });
  it('tres como mucho; al quitar uno se van los que lo pedían', () => {
    const e = rico(bib()); TC.empezar(e, 'rotacion', 2, true, () => true); TC.alternarCola(e, 'formacion', 2, true); TC.alternarCola(e, 'oficiales', 2, true); TC.alternarCola(e, 'doma', 2, true);
    expect(TC.inv(e).cola).toHaveLength(3); expect(TC.motivoNoApuntar(e, 'torsion', 2, true)).toMatch(/llena/);
    expect(TC.alternarCola(e, 'formacion', 2, true)).toBe('quitado'); expect(TC.inv(e).cola).toEqual(['doma']);
  });
});
