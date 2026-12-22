import { expect, test } from 'vitest';
import * as AZ from './alcazar';
import * as E from './economia';
import { clave } from './caminos';
const b: AZ.Base = { x: 100, y: 100, w: 6, h: 5 };
const eco = () => { const e = E.nuevaEconomia(); e.era = 2; for (const r of E.RECURSOS) e.rec[r] = 1e6; return e; };
const si = () => true;
const monta = (e: E.Economia, id: AZ.Estancia, l: [number, number][], n = 15) => { const k = AZ.planear(e, b, n, id, l, si); for (const q of k) expect(AZ.poner(e, q, id)).toBeNull(); return k.length; };
test('las estancias tienen que tocar el castillo u otra estancia', () => {
  const e = eco(); expect(monta(e, 'a', [[108, 102]])).toBe(0);
  expect(monta(e, 'a', [[108, 102], [107, 102], [106, 102]])).toBe(3); // en cadena, aunque vengan al revés
  expect(monta(e, 'a', [[102, 102]])).toBe(0); expect(monta(e, 'a', [[102, 105]])).toBe(0); // dentro y delante de la puerta
});
test('se apilan hasta lo que da el nivel; las torres y los jardines, con sus reglas', () => {
  const e = eco(), x: [number, number][] = [[106, 102]]; for (let i = 0; i < 9; i++) monta(e, 'g', x, 5); expect(AZ.en(e, 106, 102)).toBe('gggg');
  const f = eco(); monta(f, 'v', x); expect(monta(f, 'a', x)).toBe(0); expect(monta(f, 'v', x)).toBe(1); expect(monta(f, 'j', [[106, 103]])).toBe(1); expect(monta(f, 'a', [[106, 103]])).toBe(0);
});
test('no pasa de su cabida y nunca encierra la puerta', () => {
  const e = eco(), l: [number, number][] = []; for (let y = 88; y < 116; y++) for (let x = 88; x < 118; x++) l.push([x, y]); expect(monta(e, 'b', l, 4)).toBe(AZ.cabida(4));
  const f = eco(), aro: [number, number][] = []; for (let x = 99; x <= 106; x++) aro.push([x, 107]); for (let y = 100; y < 107; y++) aro.push([99, y], [106, y]); expect(monta(f, 'b', aro)).toBe(aro.length - 1);
});
test('al quitar no queda nada suelto y se devuelve la mitad', () => {
  const e = eco(); monta(e, 'a', [[106, 102], [107, 102], [108, 102]]); expect(AZ.planearQuitar(e, b, [[106, 102]])).toEqual([]);
  expect(AZ.planearQuitar(e, b, [[106, 102], [107, 102], [108, 102]]).length).toBe(3); const m = e.rec.madera; expect(AZ.quitar(e, clave(108, 102))).toBe(true); expect(e.rec.madera).toBeGreaterThan(m); expect(AZ.cuantas(e)).toBe(2);
});
test('cada estancia da su ventaja, con tope y mejor en cada era', () => {
  for (const id of AZ.IDS) { const e = eco(); monta(e, id, [[106, 102]]); expect(AZ.resumen(e).length, id).toBe(1); const d = AZ.ESTANCIAS[id], v = AZ.ef(e, d.ef); expect(v).toBeGreaterThan(0); e.era = 4; if (id !== 'v') expect(AZ.ef(e, d.ef)).toBeGreaterThan(v); }
  const e = eco(), c = { nombre: '', x: 103, y: 103.5, radio: 20, nivel: 5 } as E.Ciudad, antes = [E.vivienda(e, c), E.capacidad(e, c), E.bonoAtaque(e), E.armaduraTropas(e), E.vidaTrono(e)]; monta(e, 'a', [[106, 102]]); monta(e, 'd', [[106, 102]]); monta(e, 'm', [[106, 102]]); monta(e, 'b', [[106, 102]]); monta(e, 'c', [[106, 102]]);
  expect(E.vivienda(e, c)).toBeGreaterThan(antes[0]); expect(E.capacidad(e, c)).toBeGreaterThan(antes[1]); expect(E.bonoAtaque(e)).toBeGreaterThan(antes[2]); expect(E.armaduraTropas(e)).toBeLessThan(antes[3]); expect(E.vidaTrono(e)).toBeGreaterThan(antes[4]);
});
test('sin material no se construye', () => { const e = eco(); e.rec.piedra = 0; expect(AZ.poner(e, clave(106, 102), 'b')).toBeTruthy(); expect(AZ.hay(e)).toBe(false); });
test('el núcleo sube con los niveles', () => { let a = 0; for (let n = 4; n <= 7; n++) { const t = [...AZ.nucleo(b, n).values()].reduce((s, p) => s + p.length, 0); expect(t).toBeGreaterThan(a); a = t; } expect(AZ.nucleo(b, 3).size).toBe(0); });
