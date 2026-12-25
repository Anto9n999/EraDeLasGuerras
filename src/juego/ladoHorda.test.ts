// v0.99.494 (H501, H503): por dónde viene la horda y cuándo se avisa
import { describe, it, expect } from 'vitest';
import * as C from './combate';
import * as IA from './ia';
import * as I from './imperios';

const X = 8000, ciudad = { x: X, y: X, radio: 24, nivel: 3 }, draco = { mult: 1, origen: { x: X + 5000, y: X + 100 }, imperio: 'draconis', texto: 'el Imperio Draconiano (Draconia Magna)' };
const torre = (dx: number, dy: number) => ({ x: X + dx, y: X + dy, nivel: 1 });
const tres = [torre(10, 0), torre(12, 0), torre(0, 10), torre(0, 12), torre(-10, 0), torre(-12, 0)]; // ninguna al norte
const env = (e: Partial<C.Entorno> = {}): C.Entorno => ({ rey: { x: X, y: X + 3 }, ciudad, torres: tres, cuartel: null, transitable: () => true, ahora: 0, planOleada: () => draco, ...e });
/** una horda entera: desde poco antes del aviso hasta que sale */
function una(c: C.Combate, e: C.Entorno) {
  c.unidades = []; C.crearUnidad(c, 'lancero', 'rey', X, X + 5); c.horda.proxima = 121; c.rey.vida = C.vidaRey(c); c.rey.muerto = 0;
  const s: C.Suceso[] = []; let falta = -1;
  for (let i = 0; i < 300 && !s.some((q) => q.tipo === 'horda'); i++) { const n = C.actualizarCombate(c, e, 0.5), a = n.find((q) => /por el (norte|este|sur|oeste)/.test(q.texto) && q.tipo === 'aviso'); if (a) falta = c.horda.proxima; s.push(...n); }
  const h = s.find((q) => q.tipo === 'horda')!, avisos = s.filter((q) => q.tipo === 'aviso' && q.desde);
  return { h, avisos, falta, lado: IA.ladoDe(h.desde!.x - X, h.desde!.y - X), dice: IA.NOMBRE_LADO.findIndex((l) => avisos[0]?.texto.includes(`por el ${l}`)) };
}
describe('el lado de la horda', () => {
  it('un clan busca el lado sin torres, y siempre llega por donde se ha avisado', () => {
    const c = C.nuevoCombate(); c.horda.oleada = 9; const de = [0, 0, 0, 0];
    for (let k = 0; k < 120; k++) { const r = una(c, env()); expect(r.avisos.length).toBe(1); expect(r.dice).toBe(r.lado); expect(r.h.texto).not.toMatch(/atacan por el/); de[r.lado]++; }
    expect(de[0]).toBeGreaterThan(Math.max(de[1], de[2], de[3])); expect(Math.min(...de)).toBeGreaterThan(0); // donde pierden varias veces prueban por otro lado
  });
  it('las tres primeras vienen siempre de casa de quien las manda, y luego se espabilan poco a poco', () => {
    for (let v = 0; v < 8; v++) { const c = C.nuevoCombate(); for (let k = 0; k < 3; k++) expect(una(c, env()).lado).toBe(1); }
    expect([1, 3, 4, 5, 6, 7, 20].map(IA.listeza).map((x) => +x.toFixed(2))).toEqual([0, 0, 0.25, 0.5, 0.75, 1, 1]);
  });
  it('el ejército de un reino llega desde su capital', () => {
    const c = C.nuevoCombate(); c.horda.oleada = 9;
    for (let k = 0; k < 10; k++) { const r = una(c, env({ planOleada: () => ({ ...draco, imperio: 'marfil', texto: 'el Reino de Marfil (Marfilia)' }) })); expect(r.lado).toBe(1); expect(r.avisos[0].texto).toMatch(/un ejército por el este/); expect(r.avisos[0].texto).not.toMatch(/flojo/); }
  });
  it('por el lado que es todo mar no puede venir', () => {
    const c = C.nuevoCombate(); c.horda.oleada = 9; const e = env({ transitable: (_x, y) => y > X - 26 });
    for (let k = 0; k < 15; k++) { const r = una(c, e); expect(r.lado).not.toBe(0); expect(r.dice).toBe(r.lado); }
  });
  it('con torre se avisa dos minutos antes; sin ella, 45 segundos', () => {
    expect(una(C.nuevoCombate(), env()).falta).toBeCloseTo(120, 0);
    const r = una(C.nuevoCombate(), env({ torres: [] })); expect(r.falta).toBeCloseTo(45, 0); expect(r.avisos[0].texto).toMatch(/Con una torre/);
  });
  it('se guarda con la partida: al cargar no se vuelve a decidir ni a avisar', () => {
    let c = C.nuevoCombate(), planes = 0; c.horda.oleada = 9; const e = env({ planOleada: () => { planes++; return draco; } }); c.horda.proxima = 100;
    C.actualizarCombate(c, e, 0.5); const lado = c.horda.prep!.lado; c = JSON.parse(JSON.stringify(c)); const s: C.Suceso[] = [];
    for (let i = 0; i < 210; i++) s.push(...C.actualizarCombate(c, e, 0.5));
    const h = s.find((q) => q.tipo === 'horda')!; expect(IA.ladoDe(h.desde!.x - X, h.desde!.y - X)).toBe(lado); expect(planes).toBe(1); expect(s.some((q) => q.tipo === 'aviso' && q.desde)).toBe(false);
    expect(c.horda.prep).toBeUndefined();
  });
  it('si haces las paces después del aviso, ese ya no viene', () => {
    const c = C.nuevoCombate(); let paz = false; c.horda.proxima = 60; const e = env({ sigueHostil: () => !paz, planOleada: () => (paz ? { ...draco, pospone: 180 } : draco) });
    C.actualizarCombate(c, e, 0.5); expect(c.horda.prep).toBeDefined(); paz = true; C.actualizarCombate(c, e, 0.5);
    expect(c.horda.prep).toBeUndefined(); expect(c.horda.proxima).toBeCloseTo(300, 0);
    const im = I.nuevosImperios(); expect(I.sigueHostil(im, 'draconis', 0)).toBe(true); im.draconis.treguaHasta = 1000; expect(I.sigueHostil(im, 'draconis', 0)).toBe(false);
  });
});
