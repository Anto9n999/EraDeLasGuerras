import { describe, it, expect } from 'vitest';
import { rangoRelevo } from './p2p';

describe('relevo del anfitrión', () => {
  const lista = [
    { id: 'host', desde: 1 },
    { id: 'c', desde: 30 },
    { id: 'a', desde: 10 },
    { id: 'b', desde: 20 },
  ];
  it('el más veterano (tras el anfitrión caído) va primero', () => {
    expect(rangoRelevo(lista, 'host', 'a')).toBe(0);
    expect(rangoRelevo(lista, 'host', 'b')).toBe(1);
    expect(rangoRelevo(lista, 'host', 'c')).toBe(2);
  });
  it('un recién llegado que no estaba en la lista va al final', () => {
    expect(rangoRelevo(lista, 'host', 'nuevo')).toBe(3);
  });
  it('a igual antigüedad decide el id (todos calculan lo mismo)', () => {
    const l = [{ id: 'z', desde: 5 }, { id: 'y', desde: 5 }];
    expect(rangoRelevo(l, 'x', 'y')).toBe(0);
    expect(rangoRelevo(l, 'x', 'z')).toBe(1);
  });
});
