import { describe, it, expect } from 'vitest';
import * as C from './combate';

const env = (extra: Partial<C.Entorno> = {}): C.Entorno => ({
  rey: { x: 5000, y: 5000 }, ciudad: null, torres: [], cuartel: null, transitable: () => true, ahora: 0, ...extra,
});
const poner = (c: C.Combate, tipo: C.TipoU, bando: C.Bando, x: number, y: number) => {
  const u: C.Unidad = { id: c.sigId++, tipo, bando, x, y, vida: C.DEFU[tipo].vida, cd: 0, flip: false, paso: 0, golpe: 0 };
  c.unidades.push(u);
  return u;
};
const correr = (c: C.Combate, e: C.Entorno, seg: number) => { for (let t = 0; t < seg; t += 0.1) C.actualizarCombate(c, e, 0.1); };

describe('órdenes tácticas', () => {
  it('se seleccionan solo tus tropas dentro del recuadro', () => {
    const c = C.nuevoCombate();
    const a = poner(c, 'lancero', 'rey', 10, 10), b = poner(c, 'lancero', 'rey', 12, 11);
    poner(c, 'lancero', 'rey', 30, 30); poner(c, 'saqueador', 'horda', 11, 10);
    expect(C.tropasEnCaja(c, 13, 12, 9, 9).sort()).toEqual([a.id, b.id].sort());
    expect(C.tropaEn(c, 10, 9.5)?.id).toBe(a.id);
    expect(C.enemigoEn(c, 11, 9.5)?.bando).toBe('horda');
  });
  it('mover: van al punto en formación y se quedan allí aunque el Rey se vaya', () => {
    const c = C.nuevoCombate();
    const ids = [0, 1, 2, 3].map((i) => poner(c, 'lancero', 'rey', 5000 + i, 5000).id);
    expect(C.ordenarMover(c, ids, 5020, 5000)).toBe(4);
    const puntos = c.unidades.map((u) => `${u.orden!.x},${u.orden!.y}`);
    expect(new Set(puntos).size).toBe(4); // cada uno a su hueco
    correr(c, env({ rey: { x: 4980, y: 5000 } }), 20);
    for (const u of c.unidades) expect(Math.hypot(u.x - 5020, u.y - 5000)).toBeLessThan(3.5);
    C.quitarOrdenes(c);
    correr(c, env({ rey: { x: 4980, y: 5000 } }), 25);
    for (const u of c.unidades) expect(Math.hypot(u.x - 4980, u.y - 5000)).toBeLessThan(5);
  });
  it('atacar: van a por ese enemigo aunque esté lejos, y al vencer se quedan quietos', () => {
    const c = C.nuevoCombate();
    const ids = [0, 1, 2, 3, 4, 5].map((i) => poner(c, 'lancero', 'rey', 5000 + i * 0.5, 5000).id);
    const malo = poner(c, 'saqueador', 'horda', 5030, 5000);
    expect(C.ordenarAtacar(c, ids, malo.id)).toBe(6);
    correr(c, env(), 40);
    expect(c.unidades.find((u) => u.id === malo.id)).toBeUndefined();
    const tropas = c.unidades.filter((t) => t.bando === 'rey');
    const antes = tropas.map((u) => [u.x, u.y]);
    for (const u of tropas) { expect(u.foco).toBeUndefined(); expect(u.x).toBeGreaterThan(5015); }
    correr(c, env(), 10);
    tropas.forEach((u, i) => expect(Math.hypot(u.x - antes[i][0], u.y - antes[i][1])).toBeLessThan(1));
  });
});
