import { describe, it, expect } from 'vitest';
import * as F from './familias';
const anos = (f: F.Familias, n: number, pob = 40, castillo = true, azar = Math.random) => { const av: string[] = []; for (let i = 0; i < n; i++) av.push(...F.tick(f, F.AÑO_S, pob, 70, castillo, azar).avisos); return av; };
describe('familias', () => {
  it('con poca gente no hay familias', () => { const f = F.nuevasFamilias(); anos(f, 5, 3); expect(f.gente).toHaveLength(0); });
  it('se casan, tienen hijos y llegan los herederos', () => {
    const f = F.nuevasFamilias(); const av = anos(f, 40);
    expect(av.some((a) => /Boda/.test(a))).toBe(true); expect(av.some((a) => /Nace/.test(a))).toBe(true);
    expect(f.bodasReales).toBe(1); expect(F.arbol(f).length).toBeGreaterThan(0);
  });
  it('la gente mayor muere y los vivos no pasan del tope', () => {
    const f = F.nuevasFamilias(); anos(f, 120, 200, false); expect(f.gente.some((p) => !p.vivo)).toBe(true); expect(F.vivos(f).length).toBeLessThanOrEqual(F.MAX_VECINOS + 10);
  });
  it('los famosos dan bono con tope', () => { const f = F.nuevasFamilias(); for (let i = 0; i < 20; i++) f.gente.push({ id: i, nombre: 'x', familia: 'y', sexo: 'm', edad: 30, oficio: 'o', vivo: true, fama: 50 }); expect(F.bonoFamosos(f)).toBe(0.15); });
  it('las profesiones raras dan un bono pequeño con tope', () => {
    const f = F.nuevasFamilias(); for (let i = 0; i < 30; i++) f.gente.push({ id: i, nombre: 'x', familia: 'y', sexo: 'm', edad: 30, oficio: 'alquimista', vivo: true, fama: 0 });
    expect(F.bonoOficios(f).oro).toBe(0.05); expect(F.bonoOficios(F.nuevasFamilias()).prod).toBe(0);
  });
});

import { arbolesPorFamilia } from './familias';
describe('árbol genealógico gráfico (v0.99.233)', () => {
  it('agrupa por familia con parejas, hijos y nietos', () => {
    const P = (id: number, familia: string, extra: Partial<import('./familias').Persona> = {}) => ({ id, nombre: 'N' + id, familia, sexo: 'm' as const, edad: 60 - id, oficio: 'x', vivo: true, fama: 0, ...extra });
    const f = { gente: [P(1, 'Roca', { pareja: 2 }), P(2, 'Vado', { pareja: 1, sexo: 'f' }), P(3, 'Roca', { padres: [1, 2] }), P(4, 'Roca', { padres: [3, 9] }), P(5, 'Pino')], sig: 6, t: 0, hist: [], bodasReales: 0 };
    const r = arbolesPorFamilia(f);
    expect(r[0].familia).toBe('Roca'); expect(r[0].gen).toBe(3); expect(r[0].n).toBe(4);
    expect(r[0].raices[0].pa?.id).toBe(2);
    expect(r.find((x) => x.familia === 'Vado')).toBeUndefined(); // la esposa va con su marido, no sale sola
    expect(r.find((x) => x.familia === 'Pino')!.n).toBe(1);
  });
});

describe('el Rey del jugador en el árbol (v0.99.239)', () => {
  it('sale con su Reina y, al morir, su hijo es el nuevo Rey', () => {
    const f = F.nuevasFamilias();
    const rey = F.sincronizarRey(f, { nombre: 'Aldric I', dinastia: 'Escama', esposa: { nombre: 'Lía', titulo: 'del Pueblo' } }, () => 0.5);
    expect(rey.esRey).toBe(true); expect(F.porId(f, rey.pareja)!.nombre).toBe('Lía');
    const hijo = F.reyMuere(f, 'Aldric II', () => 0.5)!;
    expect(rey.vivo).toBe(false); expect(hijo.esRey).toBe(true); const lia = f.gente.find((p) => p.nombre === 'Lía')!; expect(hijo.padres).toEqual([rey.id, lia.id]); expect(lia.vivo).toBe(true);
    const ramas = F.arbolesPorFamilia(f); expect(ramas[0].familia).toBe('Escama'); expect(ramas[0].gen).toBe(2);
  });
});

describe('v0.99.438 la Reina no se muere cada año', () => {
  it('ni el Rey ni su esposa mueren de viejos, y no se llena el árbol de copias', () => {
    const f = F.nuevasFamilias(), d = { nombre: 'Aldric I', dinastia: 'Escama', esposa: { nombre: 'Inés', titulo: 'hija del pueblo' } }, av: string[] = [];
    for (let i = 0; i < 120; i++) { av.push(...F.tick(f, F.AÑO_S, 60, 70, true, Math.random).avisos); F.sincronizarRey(f, d); }
    expect(av.filter((a) => /Inés hija del pueblo muere/.test(a))).toHaveLength(0);
    expect(f.gente.filter((p) => p.nombre === 'Inés')).toHaveLength(1);
    expect(f.gente.find((p) => p.esRey)!.edad).toBe(60);
    expect(F.reyMuere(f, 'Aldric II')!.edad).toBeLessThan(40);
  });
  it('limpia las copias de partidas anteriores', () => {
    const f = F.nuevasFamilias(); for (let i = 0; i < 5; i++) f.gente.push({ id: 100 + i, nombre: 'Inés', familia: 'hija del pueblo', sexo: 'f', edad: 110 + i, oficio: 'Reina', vivo: false, fama: 40, realeza: true });
    f.sig = 200; F.sincronizarRey(f, { nombre: 'Aldric I', dinastia: 'Escama', esposa: { nombre: 'Inés', titulo: 'hija del pueblo' } });
    expect(f.gente.filter((p) => p.nombre === 'Inés')).toHaveLength(1);
  });
  it('la mano dura no toca al Rey ni a los suyos, y limpia lo guardado', () => {
    const f = F.nuevasFamilias(), rey = F.sincronizarRey(f, { nombre: 'Aldric I', dinastia: 'Escama', esposa: { nombre: 'Lía', titulo: 'del Pueblo' } }, () => 0.5);
    F.porId(f, rey.pareja)!.fama = 80; f.gente.push({ id: 900, nombre: 'Ana', familia: 'Vado', sexo: 'f', edad: 30, oficio: 'herrera', vivo: true, fama: 50, trato: 'esclavo' });
    expect(F.famosos(f).length).toBe(3); expect(F.tratables(f).map((p) => p.nombre)).toEqual(['Ana']);
    rey.trato = 'esclavo'; const g = F.normalizarFam(f); expect(g.gente.find((p) => p.esRey)!.trato).toBeUndefined(); expect(g.gente.find((p) => p.id === 900)!.trato).toBe('esclavo');
  });
  it('el oficio va con la persona, también en las partidas viejas, y las profesiones raras siguen dando su bono (I019)', () => {
    const p = (sexo: 'm' | 'f', oficio: string) => ({ id: 1, nombre: 'x', familia: 'y', sexo, edad: 30, oficio, vivo: true, fama: 0 });
    const f = F.normalizarFam({ gente: [p('f', 'relojero'), p('m', 'maestra'), p('f', 'Reina')] });
    expect(f.gente.map((q) => q.oficio)).toEqual(['relojera', 'maestro', 'Reina']); expect(F.bonoOficios(f).prod).toBeCloseTo(0.012);
  });
});

describe('v0.99.483 los hijos del Rey en el árbol son los de verdad', () => {
  const d = { nombre: 'Aldric I', dinastia: 'Escama', esposa: { nombre: 'Lía', titulo: 'del Pueblo' } };
  it('no se inventa herederos: con la Reina casada, el tiempo no le da hijos', () => {
    const f = F.nuevasFamilias(); F.sincronizarRey(f, d);
    for (let i = 0; i < 40; i++) F.tick(f, F.AÑO_S, 60, 90, true, Math.random);
    expect(F.herederos(f)).toHaveLength(0);
  });
  it('entran una vez, crecen, no mueren ni se casan solos, y heredan', () => {
    const f = F.nuevasFamilias(), rey = F.sincronizarRey(f, d), h = [{ id: 1, nombre: 'Edric', mujer: false, madreNombre: 'Lía', crecido: 0.5 }, { id: 2, nombre: 'Mara', mujer: true, madreNombre: 'Otra', crecido: 1 }];
    f.gente.push({ id: 500, nombre: 'Falso', familia: 'Escama', sexo: 'm', edad: 3, oficio: 'herrero', vivo: true, fama: 0, realeza: true, padres: [rey.id, rey.pareja!] });
    F.sincronizarHijos(f, h); F.sincronizarHijos(f, h);
    expect(F.herederos(f).map((p) => [p.nombre, p.edad, p.oficio])).toEqual([['Edric', 9, 'Príncipe'], ['Mara', 18, 'Princesa']]);
    h[0].crecido = 1; for (let i = 0; i < 200; i++) { F.tick(f, F.AÑO_S, 60, 60, true, Math.random); F.sincronizarHijos(f, h); }
    const e = F.herederos(f); expect(e).toHaveLength(2); expect(e.every((p) => p.edad === F.EDAD_HIJO && !p.pareja)).toBe(true); expect(F.arbolReal(f).n).toBe(4);
    const n = F.reyMuere(f, 'Edric I', Math.random, 1)!; expect(n.hijo).toBe(1); expect(n.esRey).toBe(true);
    F.sincronizarHijos(f, [h[1]]); expect(f.gente.filter((p) => p.hijo !== undefined)).toHaveLength(2); expect(F.arbolReal(f).gen).toBe(2);
  });
});
describe('v0.99.502 (H079): las esposas del Rey no se casan con vecinos', () => {
  const p = (id: number, sexo: 'm' | 'f', x: Partial<F.Persona> = {}): F.Persona => ({ id, nombre: 'P' + id, familia: 'X', sexo, edad: 30, oficio: 'herrero', vivo: true, fama: 0, ...x });
  it('la viuda del Rey queda fuera del sorteo y no muere de vieja', () => {
    const f = F.nuevasFamilias(); f.gente = [p(1, 'm', { esRey: true, realeza: true, oficio: 'Rey' }), p(2, 'f', { realeza: true, oficio: 'Reina', edad: 59 }), ...[3, 4, 5].map((i) => p(i, 'm'))]; f.sig = 6; f.gente[0].pareja = 2; f.gente[1].pareja = 1;
    F.reyMuere(f, 'Nuevo', () => 0.4); const av = anos(f, 40, 40, true, () => 0.4); const reina = F.porId(f, 2)!;
    expect(reina.vivo).toBe(true); expect(reina.pareja).toBeUndefined(); expect(av.some((t) => /Boda/.test(t))).toBe(false);
  });
  it('al cargar se deshacen las bodas que ya se habían hecho, y no la del Rey', () => {
    const f = F.normalizarFam({ gente: [p(1, 'm', { esRey: true, realeza: true, oficio: 'Rey', pareja: 2 }), p(2, 'f', { realeza: true, oficio: 'Reina', pareja: 1 }), p(3, 'f', { realeza: true, oficio: 'Reina', pareja: 4 }), p(4, 'm', { pareja: 3 }), p(5, 'm', { pareja: 6 }), p(6, 'f', { pareja: 5 })] });
    expect(f.gente.map((q) => q.pareja)).toEqual([2, 1, undefined, undefined, 6, 5]);
  });
});
