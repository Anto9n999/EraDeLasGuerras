import { describe, it, expect } from 'vitest';
import * as C from './combate';
import * as M from '../mundo/mundo';

const enemigo = (c: C.Combate, x: number, y: number) => {
  const u: C.Unidad = { id: c.sigId++, tipo: 'saqueador', bando: 'horda', x, y, vida: 36, cd: 0, flip: false, paso: 0, golpe: 0, horda: true };
  c.unidades.push(u);
  return u;
};

describe('espada del Rey', () => {
  it('golpea lo que tiene delante y no lo de detrás', () => {
    const c = C.nuevoCombate();
    const delante = enemigo(c, 11, 10.3), detras = enemigo(c, 9, 10.3);
    expect(C.espadazo(c, { x: 10, y: 10 }, 2)).toBe(1); // mira a la derecha
    expect(delante.vida).toBeLessThan(36);
    expect(detras.vida).toBe(36);
  });
  it('tiene recarga: dos espadazos seguidos no valen', () => {
    const c = C.nuevoCombate();
    enemigo(c, 10, 11.3);
    expect(C.espadazo(c, { x: 10, y: 10 }, 0)).toBe(1);
    expect(C.espadazo(c, { x: 10, y: 10 }, 0)).toBe(-1);
  });
  it('el Rey ya no ataca solo', () => {
    const c = C.nuevoCombate();
    const e = enemigo(c, 10.5, 10);
    const env: C.Entorno = { rey: { x: 10, y: 10 }, ciudad: null, torres: [], cuartel: null, transitable: () => true, ahora: 0 };
    e.cd = 99; // que no ataque él tampoco
    for (let t = 0; t < 3; t += 0.1) C.actualizarCombate(c, env, 0.1);
    expect(e.vida).toBe(36);
  });
});

describe('talar', () => {
  it('un bosque talado es un claro hasta que rebrota', () => {
    let x = -1, y = -1;
    const [ix, iy] = M.inicio();
    for (let r = 0; r < 400 && x < 0; r++) for (let i = -r; i <= r && x < 0; i++) if (M.hayArbol(M.tipoEn(ix + i, iy + r), ix + i, iy + r)) { x = ix + i; y = iy + r; }
    expect(x).toBeGreaterThan(0);
    expect(M.talar(x, y, 1000)).toBe(true);
    expect(M.tipoEn(x, y)).toBe(M.T.PRADERA);
    expect(M.esTocon(x, y)).toBe(true);
    expect(M.talar(x, y, 1000)).toBe(false);
    expect(M.rebrotar(1000 + M.REBROTE + 1)).toEqual([[x, y]]);
    expect(M.hayArbol(M.tipoEn(x, y), x, y)).toBe(true);
  });
});
