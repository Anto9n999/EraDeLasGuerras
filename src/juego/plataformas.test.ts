import { describe, it, expect } from 'vitest';
import * as P from './plataformas';
import * as M from '../mundo/mundo';

const ed = (id: number, tipo: string, x: number, y: number, obra = 0): P.EdP => ({ id, tipo, x, y, obra });
describe('v0.99.298: plataformas en secuoyas', () => {
  it('solo se levantan en secuoyas y con un árbol', () => {
    const todo = (t: number) => () => t;
    expect(P.motivoSitioPlataforma(0, 0, todo(M.T.PRADERA), () => true, () => false)).toMatch(/secuoyas/);
    expect(P.motivoSitioPlataforma(0, 0, todo(M.T.SECUOYAS), () => false, () => false)).toMatch(/Busca una secuoya/);
    expect(P.motivoSitioPlataforma(0, 0, todo(M.T.SECUOYAS), (_t, x, y) => x === 1 && y === 2, () => false)).toBeNull();
    expect(P.motivoSitioPlataforma(0, 0, todo(M.T.PRADERA), () => true, () => true)).toBeNull(); // casillas despejadas bajo la propia obra
  });
  it('lo de encima tiene que caber entero y la plataforma estar terminada', () => {
    const lista = [ed(1, 'plataforma_secuoya', 10, 10)];
    expect(P.plataformaQueContiene(lista, { x: 11, y: 11, w: 2, h: 2 })?.id).toBe(1);
    expect(P.plataformaQueContiene(lista, { x: 13, y: 11, w: 2, h: 2 })).toBeNull(); // se sale por la derecha
    expect(P.tocaPlataformaSinCaber(lista, { x: 13, y: 11, w: 2, h: 2 })?.id).toBe(1);
    expect(P.tocaPlataformaSinCaber(lista, { x: 20, y: 11, w: 2, h: 2 })).toBeNull();
    expect(P.plataformaQueContiene([ed(1, 'plataforma_secuoya', 10, 10, 5)], { x: 11, y: 11, w: 2, h: 2 })).toBeNull(); // en obras
  });
  it('solo van encima casas, almacenes, torres y tabernas', () => {
    for (const t of ['casa', 'almacen', 'torre', 'taberna']) expect(P.EN_PLATAFORMA.has(t)).toBe(true);
    expect(P.EN_PLATAFORMA.has('cuartel')).toBe(false);
    const lista = [ed(1, 'plataforma_secuoya', 0, 0), ed(2, 'casa', 0, 0), ed(3, 'casa', 2, 2), ed(4, 'cuartel', 50, 50)];
    expect(P.encimaDe(lista, lista[0], () => [2, 2]).map((b) => b.id)).toEqual([2, 3]);
    expect(P.plataformaDe(lista, lista[1], [2, 2])?.id).toBe(1);
    expect(P.plataformaDe(lista, lista[3], [4, 3])).toBeNull();
  });
  it('lo de encima se dibuja después de su plataforma', () => {
    const plat = { y: 10 };
    expect(P.claveY({ y: 10, tipo: 'casa' }, 2, plat)).toBeGreaterThan(P.claveY({ y: 10, tipo: 'plataforma_secuoya' }, 4, null));
  });
});
