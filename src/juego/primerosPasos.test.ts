import { describe, it, expect } from 'vitest';
import * as PP from './primerosPasos';
import * as C from './combate';
import * as B from './bestias';
import * as OFR from './ofrendas';
import { T } from '../mundo/mundo';

const casa = { x: 8170, y: 8228 };
/** todo terreno del tipo dado; el Rey, cerca de una zona a menos de 45 casillas del castillo; un rato largo de apariciones */
function salen(tipo: number, era: number, seg = 1500) {
  const c = C.nuevoCombate(); c.horda.proxima = 1e9; const rey = { x: casa.x + 20, y: casa.y + 30 }, vidas: number[] = [];
  for (let t = 0; t < seg; t += 5) { c.rey.vida = 120; C.actualizarCombate(c, { rey, ciudad: { ...casa, radio: 14, nivel: 1 }, torres: [], cuartel: null, transitable: () => true, tipoEn: () => tipo, ahora: t * 1000, intocable: true, suave: (x, y) => PP.suave(era, { x, y }, casa, [{ x: 8177, y: 8269 }]) } as C.Entorno, 0.1); for (const u of c.unidades) if (u.bando === 'salvaje' && Math.hypot(u.casa?.x ?? u.x, 0) > 0 && Math.hypot((u.casa ?? u).x - casa.x, (u.casa ?? u).y - casa.y) < 55) vidas.push(C.DEFU[u.tipo].vida); c.unidades = c.unidades.filter((u) => u.zona === undefined); }
  return vidas;
}
/** el terreno de crestas, donde salía el wyvern */
const CRESTA = B.DEFE.wyvern_cresta.terreno[0];
describe('los primeros pasos (H117)', () => {
  it('en la primera era no salen bestias grandes de las zonas de cerca de casa; en la segunda, sí', () => {
    const l = salen(CRESTA, 1); expect(l.length).toBeGreaterThan(5); expect(Math.max(...l)).toBeLessThan(200);
    expect(Math.max(...salen(CRESTA, 2))).toBeGreaterThanOrEqual(200);
  });
  it('protege también el camino a la veta que se pide, aunque quede lejos', () => {
    const v = [{ x: 8170, y: 8348 }]; expect(PP.suave(1, { x: 8180, y: 8330 }, casa, v)).toBe('camino'); expect(PP.suave(1, { x: 8230, y: 8330 }, casa, v)).toBeNull(); expect(PP.suave(1, { x: 8210, y: 8228 }, casa, v)).toBe('casa'); expect(PP.suave(2, casa, casa, v)).toBeNull();
  });
  it('también de una veta a otra y junto al castillo, y se acuerda del camino aunque ya no falte nada', () => {
    const v = [{ x: 8290, y: 8228 }, { x: 8170, y: 8348 }]; expect(PP.suave(1, { x: 8230, y: 8288 }, casa, v)).toBe('camino'); expect(PP.suave(1, { x: 8260, y: 8318 }, casa, [])).toBeNull(); expect(PP.suave(1, { x: 8195, y: 8228 }, casa, [])).toBe('camino');
    const m = { k: '', l: [] }; PP.recuerda(m, casa, v); expect(PP.recuerda(m, casa, [])).toEqual(v); expect(PP.recuerda(m, { x: 1, y: 1 }, [])).toEqual([]);
  });
  it('en una partida ya empezada, la que nadie ve se va y la que está cerca no ataca si no le pegan', () => {
    const c = C.nuevoCombate(); c.horda.proxima = 1e9; const rey = { x: 8174, y: 8260 }, pon = (x: number, y: number) => C.crearUnidad(c, 'wyvern_cresta', 'salvaje', x, y, { zona: 'z1', casa: { x, y } })!;
    pon(8177, 8262); const lejos = pon(8177, 8290).id, env = { rey, ciudad: { ...casa, radio: 14, nivel: 1 }, torres: [], cuartel: null, transitable: () => true, ahora: 0, suave: (x: number, y: number) => PP.suave(1, { x, y }, casa, [{ x: 8177, y: 8269 }]) } as C.Entorno; c.rey.vida = 120;
    for (let t = 0; t < 20; t += 0.1) C.actualizarCombate(c, env, 0.1); expect(c.unidades.some((u) => u.id === lejos)).toBe(false); expect(c.unidades.length).toBe(1); expect(c.rey.vida).toBeGreaterThanOrEqual(120);
  });
  it('marca primero a la que va a por el Rey y no se llena de las pequeñas', () => {
    const l = [{ id: 1, x: 5, y: 0, vida: 40 }, { id: 2, x: 8, y: 0, vida: 520 }, { id: 3, x: 12, y: 0, vida: 60, tras: true }, { id: 4, x: 30, y: 0, vida: 900 }]; expect(PP.marcar(l, { x: 0, y: 0 }).map((u) => u.id)).toEqual([3, 2]);
  });
  it('el objetivo elige una veta sin bestias grandes al lado si no queda mucho más lejos', () => {
    const f = { minerales: [['yeso', 1]] } as unknown as OFR.Falta, v = [{ kind: 'yeso', x: 40, y: 0 }, { kind: 'yeso', x: 0, y: 70 }, { kind: 'yeso', x: 0, y: 300 }], c = { x: 0, y: 0 };
    expect(OFR.vetasQueFaltan(f, v, c, () => true)[0].x).toBe(40); const q = OFR.vetasQueFaltan(f, v, c, () => true, (x) => x === 40)[0]; expect(q.y).toBe(70); expect(q.peligro).toBe(false);
    expect(OFR.vetasQueFaltan(f, [v[0], v[2]], c, () => true, (x) => x === 40)[0].peligro).toBe(true); void T;
  });
  it('v0.99.538: en la primera era, camino de las vetas, las bestias pequeñas pegan más flojo; las grandes, las de lejos y las de la segunda era, igual que siempre', () => {
    expect(PP.golpeChica(40, 'camino')).toBe(PP.GOLPE_CHICA); expect(PP.golpeChica(40, 'casa')).toBe(PP.GOLPE_CHICA); expect(PP.golpeChica(520, 'camino')).toBe(1); expect(PP.golpeChica(40, null)).toBe(1);
    const golpes = (era: number, x: number) => { // cuántos golpes aguantaría un Rey con muchísima vida
      const c = C.nuevoCombate(); c.horda.proxima = 1e9; const u = C.crearUnidad(c, 'camaleon', 'salvaje', x, 8250, { zona: 'z1', casa: { x, y: 8250 } })!;
      C.actualizarCombate(c, { rey: { x: x - 20, y: 8250 }, ciudad: { ...casa, radio: 14, nivel: 1 }, torres: [], cuartel: null, transitable: () => true, ahora: 0, suave: era > 1 ? undefined : (a, b) => PP.suave(1, { x: a, y: b }, casa, []) } as C.Entorno, 0.05);
      c.rey.vida = 1e6; return C.golpesParaMatar(c, u);
    };
    const cerca = casa.x + 25, lejos = casa.x + 200, normal = golpes(2, cerca); expect(golpes(1, cerca) / normal).toBeCloseTo(1 / PP.GOLPE_CHICA, 3); expect(golpes(1, lejos)).toBe(normal);
  });
});
