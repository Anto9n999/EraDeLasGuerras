import { describe, expect, it } from 'vitest';
import * as E from './economia';
import * as RF from './refugio';
import * as AN from './andar';
const c = { x: 0, y: 0, nivel: 1, radio: 14, nombre: 'P' } as unknown as E.Ciudad;
const casa = (e: E.Economia, x: number) => { const b = { id: e.sigId++, tipo: 'casa', x, y: 0, obra: 0, obraTotal: 1, nivel: 1, factor: 1 } as unknown as E.Edificio; e.edificios.push(b); return b; };
describe('v0.99.415: a cubierto', () => {
  it('la alarma suena antes de que lleguen, no por algo lejano', () => { expect(RF.hayAlarma(c, [{ x: 25, y: 0 }])).toBe(true); expect(RF.hayAlarma(c, [{ x: 40, y: 0 }])).toBe(false); });
  it('los guardias de un campamento cercano no dan la alarma; si entran en la ciudad, sí', () => {
    const u = (x: number, o = {}) => ({ x, y: 0, bando: 'horda', ...o }), r = c.radio;
    expect(RF.amenazan(c, [u(r + 8, { campamento: '1,1' })])).toEqual([]); expect(RF.amenazan(c, [u(r - 2, { campamento: '1,1' })]).length).toBe(1);
    expect(RF.amenazan(c, [u(r + 8), u(r + 8, { bando: 'imperio', horda: true }), u(1, { bando: 'rey' })]).length).toBe(2);
  });
  it('v0.99.496 (H036): una banda parada en su guarida no da la alarma; si se mueve hacia la ciudad, sí', () => {
    const r = c.radio, casa = { x: r - 1, y: 0 }, u = (x: number) => ({ x, y: 0, bando: 'horda', zona: 'banda', casa });
    expect(RF.amenazan(c, [u(r - 1), u(r + 2)])).toEqual([]); expect(RF.amenazan(c, [u(r - 12)]).length).toBe(1);
    expect(RF.ladoPeligro(c, [])).toBeNull(); expect(RF.ladoPeligro(c, [{ x: c.x + 40, y: c.y + 2 }, { x: c.x, y: c.y - 60 }])).toBe('este'); expect(RF.ladoPeligro(c, [{ x: c.x - 20, y: c.y - 20 }])).toBe('noroeste');
  });
  it('todos acaban dentro', () => {
    const g = [{ id: 1, x: 5, y: 0 }, { id: 2, x: -6, y: 3 }], d = new Set<number>();
    for (let i = 0; i < 80; i++) { AN.reponer(); RF.aCubierto(g, [{ x: 0, y: 0 }], 0.1, 3, () => true, d); }
    expect(d.size).toBe(2);
  });
  it('H104: los que mueren en la calle no dependen del equipo, y tienen tope por ataque', () => {
    const cae = (pob: number, dentro: number, entra: number, paso: number, seg = 60) => { const k = RF.nuevaCalle(pob); let n = 0; for (let t = 0; t < seg; t += paso) n += RF.bajasCalle(k, t >= entra ? dentro : 0, false, paso); return n; };
    expect(cae(326, 16, 0, 1 / 60)).toBe(15); expect(cae(326, 16, 0, 0.2)).toBe(15); expect(cae(326, 200, 0, 0.05)).toBe(17); // Drevka y sus 15 mataron a 39
    expect(Math.abs(cae(326, 6, 0, 1 / 60) - cae(326, 6, 0, 0.2))).toBeLessThanOrEqual(1); // ni de los fotogramas
    expect(cae(326, 16, 0, 0.05, RF.GRACIA)).toBe(0); expect(cae(326, 16, RF.EN_CASA_S, 0.05, 300)).toBe(0); // la campana da tiempo a llegar a casa
    expect(cae(30, 6, 0, 0.05)).toBeLessThanOrEqual(2);
  });
  it('H104: si la campana vuelve a sonar enseguida es el mismo ataque; pasado un rato, otro', () => {
    const k = RF.nuevaCalle(100); expect(RF.mismoAtaque(k)).toBe(true); k.calma = RF.MISMO_ATAQUE_S; expect(RF.mismoAtaque(k)).toBe(false); expect(RF.mismoAtaque(null)).toBe(false);
    expect(RF.quienCae([{ x: 0, y: 0 }, { x: 5, y: 0 }], [{ x: 6, y: 0 }])).toEqual({ x: 5, y: 0 }); expect(RF.quienCae([{ x: 50, y: 0 }], [{ x: 0, y: 0 }])).toBeNull();
  });
  it('una casa golpeada cae, mueren los suyos y queda en obras; las demás no', () => {
    const e = E.nuevaEconomia(); e.poblacion = 20; const a = casa(e, 10), b = casa(e, 30), n = RF.viven(e, c, a); expect(n).toBeGreaterThan(0);
    let caidas: { muertos: number }[] = []; for (let i = 0; i < 100 && !caidas.length; i++) caidas = RF.golpearCasas(e, c, [{ x: 11, y: 2, ataque: 20 }], 1, 0.2);
    expect(caidas[0].muertos).toBe(n); expect(e.poblacion).toBe(20 - n); expect(a.obra).toBeGreaterThan(0); expect(b.obra).toBe(0);
  });
  it('si dejan de golpearla, se repone', () => { const e = E.nuevaEconomia(), a = casa(e, 10); a.dano = 50; RF.golpearCasas(e, c, [], 1, 5); expect(a.dano!).toBeLessThan(50); });
});
