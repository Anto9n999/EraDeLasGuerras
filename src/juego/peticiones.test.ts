import * as P from './peticiones';
import { describe, it, expect } from 'vitest';
import * as E from './economia';
import * as BL from './balance';
import * as PT from './peticiones';

const ciudad = (): E.Ciudad => ({ nombre: 'Prueba', x: 0, y: 0, radio: 14, nivel: 1 });
const ed = (id: number, tipo: E.TipoEd, x: number, y: number, obra = 0): E.Edificio => ({ id, tipo, x, y, nivel: 1, obra, obraTotal: 1, factor: 1 } as E.Edificio);
const todo = () => true;

describe('v0.99.3 peticiones del pueblo', () => {
  it('con hambre piden una granja y se cumple al terminarla', () => {
    const e = E.nuevaEconomia(), c = ciudad(), st = PT.nuevo();
    e.poblacion = 20; e.rec.comida = 0;
    const p = PT.crear(st, BL.diagnostico(e, c), e, todo, 'Berta la Lista', 1, 0)!;
    expect(p.diag).toBe('comida');
    expect(p.tipos).toContain('granja');
    expect(p.texto).toMatch(/una granja/);
    st.actual = p;
    e.edificios.push(ed(1, 'granja', 3, 3, 5)); // en obra: todavía no cuenta
    expect(PT.tick(st, e, 1)).toBeNull();
    e.edificios[0].obra = 0;
    expect(PT.tick(st, e, 1)).toBe('cumplida');
    expect(st.cumplidas).toBe(1);
    expect(PT.animoExtra(st)).toBe(PT.ANIMO_BIEN);
    PT.tick(st, e, PT.ANIMO_BIEN_T + 1);
    expect(PT.animoExtra(st)).toBe(0);
  });
  it('si pasa el plazo el pueblo se decepciona', () => {
    const e = E.nuevaEconomia(), c = ciudad(), st = PT.nuevo();
    e.poblacion = 20; e.rec.comida = 0;
    st.actual = PT.crear(st, BL.diagnostico(e, c), e, todo, 'Nuño', 1, 0.9);
    expect(PT.tick(st, e, PT.PLAZO + 1)).toBe('fallada');
    expect(PT.animoExtra(st)).toBeLessThan(0);
    expect(st.actual).toBeNull();
  });
  it('no pide lo que aún no se puede construir, y si todo va bien no pide nada', () => {
    const e = E.nuevaEconomia(), c = ciudad(), st = PT.nuevo();
    e.poblacion = 20; e.rec.comida = 0;
    expect(PT.crear(st, BL.diagnostico(e, c), e, () => false, 'X', 1, 0)).toBeNull();
    const ok: BL.Diagnostico[] = [{ id: 'comida', icono: '', nivel: 'bien', barra: 1, texto: '', consejo: '', sugiere: [] }];
    expect(PT.crear(st, ok, e, todo, 'X', 1, 0)).toBeNull();
  });
  it('artículos y reloj', () => {
    expect(PT.conArticulo('fuente')).toBe('una fuente');
    expect(PT.conArticulo('almacen')).toBe('un almacén');
    expect(PT.conArticulo('banos')).toBe('unos baños de vapor');
    expect(PT.reloj(125)).toBe('2:05');
    expect(PT.normalizar(undefined).espera).toBe(PT.ESPERA_PRIMERA);
  });
});

describe('v0.99.438 nombres con su artículo', () => {
  it('la, el, los, al y del', () => {
    expect(PT.conEl('granja')).toBe('la granja'); expect(PT.conEl('almacen')).toBe('el almacén'); expect(PT.conEl('torre')).toBe('la torre de vigía');
    expect(PT.conEl('banos')).toMatch(/^los baños/); expect(PT.conA('almacen')).toBe('al almacén'); expect(PT.conDe('cuartel')).toBe('del cuartel'); expect(PT.conA('casa')).toBe('a la casa');
    expect('reducid' + PT.terminacion('plaza')).toBe('reducida'); expect('reducid' + PT.terminacion('cuartel')).toBe('reducido');
  });
  it('H015: si ya hay uno, pide otro', () => {
    const e = (t: string[]) => ({ edificios: t.map((tipo) => ({ tipo })) }) as never;
    expect(P.otro('cantera', e([]))).toBe('una cantera'); expect(P.otro('cantera', e(['cantera']))).toBe('otra cantera'); expect(P.otro('mercado', e(['mercado']))).toMatch(/^otro /); expect(P.otro('banos', e(['banos']))).toMatch(/^otros /);
  });
});
