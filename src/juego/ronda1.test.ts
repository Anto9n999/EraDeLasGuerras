// Fallos de la ronda 1 (B1, B2, B3, B5 y B6): una prueba por fallo
import { describe, expect, it } from 'vitest';
import * as C from './combate';
import * as DRB from './derribo';
import * as E from './economia';
import { enReserva, rectDeCastillo } from './escalas';
import { comoAcaba } from './huida';
const env = (x: Partial<C.Entorno>) => ({ rey: { x: 5000, y: 5000 }, ciudad: null, torres: [], cuartel: null, transitable: () => true, ahora: 0, era: 3, intocable: true, ...x }) as C.Entorno;
const ed = (tipo: E.TipoEd, x: Partial<E.Edificio> = {}) => ({ id: 7, tipo, x: 20, y: 20, nivel: 1, obra: 0, factor: 1, asig: 0, ...x }) as E.Edificio;
describe('B1 y B2: alejarse no es vencer', () => {
  for (const zona of ['guarida', 'trono', 'evm:3']) it(`${zona}: a 80 casillas desaparece vivo y cuenta como huida; muerto de verdad, como vencido`, () => {
    const c = C.nuevoCombate(); c.horda.proxima = 1e9; const nace = () => [0, 1].map((i) => C.crearUnidad(c, 'bruto', 'horda', 5000 + i, 5010, { zona, casa: { x: 5000, y: 5010 } }));
    const g = nace(); expect(comoAcaba(g, c.unidades)).toBe('pelea');
    C.actualizarCombate(c, env({ rey: { x: 5000, y: 5090 } }), 0.05); expect(c.unidades.filter((u) => u.zona === zona)).toHaveLength(0); expect(comoAcaba(g, c.unidades)).toBe('huida');
    const h = nace(); h[0].vida = 0; C.actualizarCombate(c, env({}), 0.05); expect(comoAcaba(h, c.unidades)).toBe('pelea');
    h[1].vida = 0; C.actualizarCombate(c, env({}), 0.05); expect(comoAcaba(h, c.unidades)).toBe('vencidos');
  });
  it('si uno muere y el otro se pierde de vista, tampoco hay premio; y sin saber quiénes eran (partida recargada), se repite', () => { expect(comoAcaba([{ vida: 0 }, { vida: 9 }], [])).toBe('huida'); expect(comoAcaba([{ vida: 0, fuera: true }], [])).toBe('huida'); expect(comoAcaba(undefined, [])).toBe('huida'); });
});
describe('B3: derribar', () => {
  const c = { x: 10, y: 10, nivel: 3 } as E.Ciudad, eco = (b: E.Edificio, pob = 5) => { const e = E.nuevaEconomia(); e.edificios = [b]; e.poblacion = pob; return e; };
  it('devuelve la mitad de todo lo pagado, mejoras incluidas', () => {
    expect(DRB.devuelve(ed('almacen'))).toEqual({ madera: 30, piedra: 15 }); expect(DRB.devuelve(ed('almacen', { nivel: 3 }))).toEqual({ madera: 155, piedra: 77 });
    for (const t of Object.keys(E.DEF) as E.TipoEd[]) for (const r of E.RECURSOS) { const pagado = (E.DEF[t].coste[r] ?? 0) + (E.costeMejora(t, 1)[r] ?? 0); expect(DRB.devuelve(ed(t, { nivel: 2 }))[r] ?? 0).toBe(Math.floor(pagado / 2)); }
  });
  it('pregunta con la cifra exacta y lo que se pierde; lo pequeño, nuevo y vacío se quita sin más', () => {
    const p = (b: E.Edificio, x = {}, pob = 5) => DRB.pregunta(eco(b, pob), c, b, x);
    expect(p(ed('almacen'))).toBeNull(); expect(p(ed('casa'))).toBeNull(); expect(p(ed('aserradero', { stock: 5 }))).toBeNull();
    expect(p(ed('almacen', { nivel: 3 }))).toContain('155 de madera, 77 de piedra'); expect(p(ed('universidad'))).toContain('250 de piedra');
    expect(p(ed('cementerio'), { fun: { tumbas: { 7: 40 }, horno: {} } })).toContain('Se pierde: 40 tumbas'); expect(p(ed('hospital_militar'), { ingresados: 2 })).toContain('2 soldados ingresados');
    const viv = E.vivienda(eco(ed('casa')), c); expect(p(ed('casa'), {}, viv)).toMatch(/\d vecinos que se quedan sin casa/);
  });
});
describe('B5: el sitio reservado del castillo', () => {
  it('incluye todo lo que ocupará al crecer, mire a donde mire, y nada de lejos', () => {
    for (const rot of [0, 1, 2, 3]) for (const nivel of [1, 2, 3]) {
      const c = { x: 100, y: 100, nivel, tam: nivel, rot }, r = rectDeCastillo(100, 100, nivel + 1, rot);
      for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) expect(enReserva(c, Math.floor(x), Math.floor(y))).toBe(true);
      expect(enReserva(c, 125, 100)).toBe(false);
    }
  });
});
describe('B6: la guardia de un campamento no nace en la roca', () => {
  it('todos pisan suelo aunque medio círculo sea pared; en el mar se quedan donde tocaba', () => {
    const paso = { clave: 'plaza:prueba:1', x: 5020, y: 5000, nivel: 2 }, pisa = (x: number, y: number) => Math.hypot(x - 5020, y - 5000) < 1.2 || x < 5019;
    const c = C.nuevoCombate(); c.horda.proxima = 1e9; C.actualizarCombate(c, env({ pasos: [paso], transitable: pisa }), 0.001); const g = c.unidades.filter((u) => u.campamento === paso.clave);
    expect(g.length).toBeGreaterThan(2); for (const u of g) expect(pisa(u.x, u.y), `${u.tipo} en ${u.x.toFixed(1)}, ${u.y.toFixed(1)}`).toBe(true);
    expect(C.pisaCerca({ x: 0, y: 0 }, 3, 2, () => false)).toEqual([3, 2]);
  });
});
