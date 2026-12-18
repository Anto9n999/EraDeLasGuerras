import { describe, it, expect } from 'vitest';
import * as AC from './asaltoCiudad';
import * as CN from './ciudadesNpc';
import * as RH from './reinosHielo';

describe('asalto a ciudades (v0.99.194)', () => {
  const c = CN.ciudad('ciudad', 1234, 'hielo:mamut', () => 'tierra', RH.RADIO_HIELO.ciudad);
  it('las ciudades del hielo son el doble de grandes, con más torres y edificios', () => {
    const normal = CN.ciudad('ciudad', 1234, 'hielo:mamut');
    expect(c.R).toBe(2 * normal.R);
    const n = (cc: CN.Ciudad, t: CN.TipoPieza) => cc.piezas.filter((p) => p.t === t).length;
    expect(n(c, 'torre')).toBeGreaterThan(n(normal, 'torre'));
    expect(n(c, 'casa')).toBeGreaterThan(n(normal, 'casa') * 1.5);
    expect(n(c, 'torreon')).toBeGreaterThanOrEqual(2);
  });
  it('murallas que cierran el paso, se rompen y abren brecha', () => {
    const a = AC.nuevoAsalto('k', 100, 100, c.R, c.piezas, 2, 0);
    const i = a.tipos.indexOf('muralla');
    expect(i).toBeGreaterThanOrEqual(0);
    const [x, y] = [a.px[i], a.py[i]];
    expect(AC.cerrada(a, x, y)).toBe(true);
    expect(AC.golpear(a, i, a.max[i] / 2)).toBe(false);
    expect(AC.golpear(a, i, a.max[i])).toBe(true);
    expect(AC.cerrada(a, x, y)).toBe(false);
    expect(AC.derribado(a)).toBeGreaterThan(0);
    expect(AC.piezaCerca(a, x, y, 0.5)).not.toBe(i); // la rota ya no cuenta
  });
  it('las torres disparan con recarga y se reconstruye al irse', () => {
    const a = AC.nuevoAsalto('k', 0, 0, c.R, c.piezas, 1, 0);
    const d1 = AC.disparos(a, 5), d2 = AC.disparos(a, 0.1);
    expect(d1.length).toBeGreaterThan(0);
    expect(d2.length).toBe(0);
    expect(AC.reconstruir(a, AC.RECONSTRUYE_S * 1000 - 1)).toBe(false);
    expect(AC.reconstruir(a, AC.RECONSTRUYE_S * 1000 + 1)).toBe(true);
  });
  it('el botín de una ciudad solo se da una vez', () => {
    const dados: string[] = [];
    expect(AC.daBotin(dados, 'hielo:mamut:1,2')).toBe(true);
    AC.marcarBotin(dados, 'hielo:mamut:1,2');
    expect(AC.daBotin(dados, 'hielo:mamut:1,2')).toBe(false);
  });
});
