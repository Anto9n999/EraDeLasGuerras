import { describe, it, expect } from 'vitest';
import { rangoRelevo, MARGEN_PING, interes, idSala, CADA_LEJOS, RADIO_INTERES } from './p2p';

describe('relevo del anfitrión (v0.40: el de mejor conexión)', () => {
  const lista = [
    { id: 'host', desde: 1, ping: 0 },
    { id: 'c', desde: 30, ping: 40 },
    { id: 'a', desde: 10, ping: 180 },
    { id: 'b', desde: 20, ping: 90 },
  ];
  it('va primero el de menor ping, aunque haya llegado el último', () => {
    expect(rangoRelevo(lista, 'host', 'c')).toBe(0);
    expect(rangoRelevo(lista, 'host', 'b')).toBe(1);
    expect(rangoRelevo(lista, 'host', 'a')).toBe(2);
  });
  it('quien no ha medido el ping va detrás de los que sí', () => {
    const l = [...lista, { id: 'd', desde: 0 }];
    expect(rangoRelevo(l, 'host', 'd')).toBe(3);
  });
  it('pings casi iguales (dentro del margen): decide la veteranía', () => {
    const l = [{ id: 'n', desde: 50, ping: 31 }, { id: 'v', desde: 5, ping: 30 + MARGEN_PING - 2 }];
    expect(rangoRelevo(l, 'x', 'v')).toBe(0);
    expect(rangoRelevo(l, 'x', 'n')).toBe(1);
  });
  it('un recién llegado que no estaba en la lista va al final', () => {
    expect(rangoRelevo(lista, 'host', 'nuevo')).toBe(3);
  });
  it('a igual ping y antigüedad decide el id (todos calculan lo mismo)', () => {
    const l = [{ id: 'z', desde: 5, ping: 20 }, { id: 'y', desde: 5, ping: 20 }];
    expect(rangoRelevo(l, 'x', 'y')).toBe(0);
    expect(rangoRelevo(l, 'x', 'z')).toBe(1);
  });
});

describe('interés por zona y escalado (v0.84)', () => {
  const lista = [{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 100, y: 0 }, { id: 'c', x: RADIO_INTERES + 500, y: 0 }];
  it('los cercanos llegan siempre; los lejanos solo cada CADA_LEJOS envíos; la lista de ids va completa', () => {
    const f = interes(lista, { x: 0, y: 0 }, 1);
    expect(f.lista.map((j) => j.id)).toEqual(['a', 'b']);
    expect(f.ids).toEqual(['a', 'b', 'c']);
    expect(interes(lista, { x: 0, y: 0 }, CADA_LEJOS).lista.length).toBe(3);
  });
  it('salas de desbordamiento con nombres distintos', () => {
    expect(idSala('mundo', 0)).toBe('mundo-anfitrion');
    expect(idSala('mundo', 1)).toBe('mundo-2-anfitrion');
    expect(new Set([0, 1, 2, 3].map((n) => idSala('m', n))).size).toBe(4);
  });
});
