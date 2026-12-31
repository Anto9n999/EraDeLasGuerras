import { describe, expect, it } from 'vitest';
import * as E from './economia';
import * as PER from './perdidos';
import * as ESC from './escombros';
import * as HU from './huella';
const ciudad = () => { const e = E.nuevaEconomia(), pon = (tipo: E.TipoEd, x: number, nivel = 1) => { const b = { id: e.sigId++, tipo, x, y: 0, nivel, obra: 0, obraTotal: 1, factor: 1, rot: 1, asig: 2 } as E.Edificio; e.edificios.push(b); return b; }; return { e, pon }; };
const cae = (e: E.Economia, b: E.Edificio) => { PER.apuntar(e, b); e.edificios = e.edificios.filter((q) => q !== b); };
describe('H106: lo que derriba una horda', () => {
  it('salen todos los que cayeron, primero los que hacen falta', () => {
    const { e, pon } = ciudad(), l = [pon('casa', 0), pon('mercado', 10), pon('parque', 20), pon('biblioteca', 30), pon('cantera', 40)]; pon('cantera', 50); l.forEach((b) => cae(e, b));
    expect(PER.pendientes(e).map((p) => p.b.tipo)).toEqual(['mercado', 'biblioteca', 'casa', 'parque', 'cantera']); // queda otra cantera
    expect(PER.porEnsenar(e)).toBe(5); expect(PER.porEnsenar(e)).toBe(0); expect(PER.pendientes(e)).toHaveLength(5);
  });
  it('se levanta en su sitio, con su giro y su nivel, y queda en obras; se guarda con la partida', () => {
    const { e, pon } = ciudad(), b = pon('mercado', 10, 3); b.golpes = 1; b.enMejora = true; cae(e, b); const g = JSON.parse(JSON.stringify(e)) as E.Economia, p = PER.pendientes(g)[0];
    const n = PER.levantar(g, p.b.id, PER.precio(p.b, []))!; expect(n).toMatchObject({ id: b.id, x: 10, y: 0, rot: 1, nivel: 3, asig: 0 }); expect(n.obra).toBeGreaterThan(0); expect(n.golpes).toBeUndefined(); expect(n.enMejora).toBeUndefined();
    expect(g.edificios).toContain(n); expect(g.perdidos).toBeUndefined(); expect(PER.levantar(g, b.id, {})).toBeNull();
  });
  it('cuesta su último nivel menos lo de sus escombros, y nunca sale a devolver', () => {
    const { pon } = ciudad(), b = pon('mercado', 10), esc = ESC.nuevosEscombros(), base = E.DEF.mercado.coste; expect(PER.precio(b, esc)).toEqual(base);
    ESC.crear(esc, 'mercado', HU.rectDe(b), base); ESC.crear(esc, 'casa', { x: 90, y: 0, w: 2, h: 2 }, { madera: 9999 }); const p = PER.precio(b, esc);
    for (const r of ESC.RECICLABLES) if (base[r]) expect(p[r]).toBe(base[r]! - Math.floor(base[r]! * ESC.RECICLA));
    expect(PER.precio({ ...b, nivel: 3 }, [])).toEqual(E.costeMejora('mercado', 2));
    esc[0].rec = { madera: 1e6, piedra: 1e6 }; for (const v of Object.values(PER.precio(b, esc))) expect(v).toBeGreaterThan(0);
  });
  it('si ya hay otra cosa en su sitio, se olvida; y no se acumulan sin fin', () => {
    const { e, pon } = ciudad(); cae(e, pon('mercado', 10)); pon('casa', 10); expect(PER.pendientes(e)).toEqual([]); expect(e.perdidos).toBeUndefined();
    for (let i = 0; i < 50; i++) cae(e, pon('casa', 100 + i * 5)); expect(e.perdidos).toHaveLength(PER.MAX_PERDIDOS); PER.olvidar(e); expect(PER.pendientes(e)).toEqual([]);
  });
});
