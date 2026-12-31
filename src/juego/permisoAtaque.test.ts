import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import * as C from './combate';
import * as PA from './permisoAtaque';

const O = 5000, DT = 1 / 30;
beforeEach(() => { let s = 99; vi.spyOn(Math, 'random').mockImplementation(() => (s = (s * 16807) % 2147483647) / 2147483647); });
afterEach(() => { vi.restoreAllMocks(); });
function campo(tropas: C.TipoU[], extra: Partial<C.Entorno> = {}) {
  const c = C.nuevoCombate(); c.horda.proxima = 1e9; const rey = { x: O, y: O };
  tropas.forEach((t, i) => C.crearUnidad(c, t, 'rey', O + 1.6 * Math.cos(i * 2), O + 1.6 * Math.sin(i * 2)));
  const env: C.Entorno = { rey, ciudad: null, torres: [], cuartel: null, transitable: () => true, ahora: 0, ...extra };
  const malo = (t: C.TipoU, x: number, y: number, e: Partial<C.Unidad> = {}) => C.crearUnidad(c, t, 'salvaje', O + x, O + y, { zona: 'prado', casa: { x: O + x, y: O + y }, ...e });
  return { c, rey, env, malo, anda: (seg: number, vx = 0, vy = 0, ver?: () => void) => { for (let t = 0; t < seg; t += DT) { rey.x += vx * DT; rey.y += vy * DT; C.actualizarCombate(c, env, DT); ver?.(); } } };
}
const mios = (c: C.Combate) => c.unidades.filter((u) => u.bando === 'rey');
const d = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

describe('cuándo pelea un soldado que sigue al Rey', () => {
  it('una bestia tranquila cerca: se ponen en guardia mirándola, no van ni le disparan', () => {
    const q = campo(['lancero', 'arquero', 'espadachin']), b = q.malo('trex', 7.5, 0); let quieta = true;
    q.anda(10, 0, 0, () => { b.x = O + 7.5; b.y = O; quieta &&= b.vida === C.vidaMax(b) && q.c.proyectiles.length === 0; });
    expect(quieta).toBe(true); expect(mios(q.c).length).toBe(3);
    for (const u of mios(q.c)) { expect(d(u, q.rey)).toBeLessThan(4.5); expect(d(u, b)).toBeGreaterThan(4); expect(C.estadoSoldado(u)).toBe('alerta'); expect(u.flip).toBe(false); }
  });
  it('explorando, pasan al lado de una guarida dormida sin meterse con ella', () => {
    const q = campo(['lancero', 'arquero', 'espadachin', 'lancero']); const g = [0, 1, 2].map((i) => q.malo('raptor', 14 + i, -7.5));
    q.anda(12, 2.9, 0); expect(g.every((e) => e.vida === C.vidaMax(e))).toBe(true); expect(mios(q.c).every((u) => u.vida >= C.DEFU[u.tipo].vida && d(u, q.rey) < 6)).toBe(true);
  });
  it('si el Rey le pega, van con él (y también a por los de su grupo)', () => {
    const q = campo(['lancero', 'arquero', 'espadachin']), b = q.malo('iguana', 6, 0), b2 = q.malo('iguana', 7.5, 3);
    q.anda(2); expect(b.vida).toBe(C.vidaMax(b)); b.vida -= 5; q.anda(1);
    expect(mios(q.c).some((u) => C.estadoSoldado(u) === 'ataca')).toBe(true); q.anda(12); expect(b.agotada! > 0 || b.vida < 95 * 0.5).toBe(true); expect(b2.vida).toBeLessThan(C.vidaMax(b2));
  });
  it('si el enemigo va a por el Rey o a por un compañero, lo defienden', () => {
    const q = campo(['lancero', 'espadachin', 'arquero']), b = q.malo('iguana', 3.5, 0); q.anda(3); expect(b.vida).toBeLessThan(C.vidaMax(b));
    const p = campo(['lancero', 'espadachin', 'arquero']), e = p.malo('iguana', 7.5, 0); C.crearUnidad(p.c, 'lancero', 'rey', O + 5, O); p.anda(4); expect(e.vida).toBeLessThan(C.vidaMax(e));
  });
  it('si el Rey se va, lo dejan y vuelven con él', () => {
    const q = campo(['lancero', 'espadachin', 'lancero']), b = q.malo('iguana', 6, 0); q.anda(1); b.vida -= 5; q.anda(1.5);
    q.anda(7, -4, 0); expect(mios(q.c).length).toBe(3); for (const u of mios(q.c)) { expect(d(u, q.rey)).toBeLessThan(7); expect(C.estadoSoldado(u)).not.toBe('ataca'); }
  });
  it('contra uno muy superior no van solos: esperan al Rey y al grupo', () => {
    const q = campo(['lancero']), b = q.malo('trex', 15, 0, { calma: 99 }), u = q.c.unidades[0]; u.x = O + 8; b.vida -= 20; // el Rey le ha dado desde lejos y el soldado está adelantado
    q.anda(0.1); b.vida -= 5; q.anda(2); expect(d(u, q.rey)).toBeLessThan(6); expect(u.vida).toBe(C.vidaMax(u));
    expect(PA.suicidio(PA.fuerza(520, 34, 1.5), PA.fuerza(45, 6, 1))).toBe(true); expect(PA.suicidio(PA.fuerza(520, 34, 1.5), 3 * PA.fuerza(45, 6, 1) + PA.fuerza(120, 10, 0.8))).toBe(false);
  });
  it('muy herido, se retira junto al Rey', () => {
    const q = campo(['lancero', 'espadachin']), b = q.malo('iguana', 7, 0), u = q.c.unidades[0]; q.anda(0.1); b.vida -= 5; u.x = O + 5.5; u.vida = 8; q.anda(0.5); expect(C.estadoSoldado(u)).toBe('retira');
  });
  it('con orden expresa («A la carga») obedecen aunque la bestia esté tranquila', () => {
    const q = campo(['lancero', 'lancero', 'lancero']), b = q.malo('iguana', 10, 0); C.ordenarAtacar(q.c, q.c.unidades.filter((u) => u.bando === 'rey').map((u) => u.id), b.id); q.anda(8); expect(b.vida).toBeLessThan(C.vidaMax(b));
  });
  it('no persiguen sin fin a uno que huye', () => {
    const q = campo(['lancero', 'espadachin']), b = q.malo('raptor', 5, 0); q.anda(0.1); b.vida -= 3;
    q.anda(20, 0, 0, () => { const u = mios(q.c)[0], l = d(b, u) || 1; if (l < 3) { b.x += ((b.x - u.x) / l) * 0.2; b.y += ((b.y - u.y) / l) * 0.2; } b.vida -= 0.02; });
    for (const u of mios(q.c)) expect(d(u, q.rey)).toBeLessThan(9);
  });
  it('defendiendo la aldea: a la horda sí, a la bestia tranquila que pasa no', () => {
    const q = campo(['lancero', 'espadachin', 'arquero', 'lancero'], { ciudad: { x: O, y: O, radio: 12, nivel: 2 } }); q.c.orden = 'defender';
    const b = q.malo('iguana', 0, 9); q.anda(6, 0, 0, () => { b.x = O; b.y = O + 9.5; }); expect(b.vida).toBe(C.vidaMax(b)); b.vida = 0;
    const h = C.crearUnidad(q.c, 'saqueador', 'horda', O + 9, O, { horda: true }); q.anda(10); expect(h.vida).toBeLessThanOrEqual(0);
  });
  it('las murallas de una ciudad enemiga no se tocan hasta que el Rey empieza', () => {
    let golpes = 0; const estructuras = { cerrada: () => false, cerca: (x: number, y: number, r: number) => (Math.hypot(x - O - 6, y - O) < r ? { x: O + 6, y: O } : null), golpear: () => { golpes++; }, torres: [] };
    const q = campo(['lancero', 'espadachin'], { estructuras }); q.anda(4); expect(golpes).toBe(0); q.c.rey.tajo = 0.2; q.anda(4); expect(golpes).toBeGreaterThan(0);
  });
  // v0.99.528 (H101): un pterodáctilo mataba a 12 de 40 sin que nadie contestara, porque el Rey estaba a más de 10 casillas
  it('con el Rey lejos, al que les pega le contestan todos los que están cerca, y no lo persiguen', () => {
    const q = campo(['lancero', 'rodelero', 'arquero', 'lancero']), m = mios(q.c); m.forEach((u, i) => { u.x = O + 26 + i; u.y = O; }); q.rey.x = O;
    const b = q.malo('pterodactilo', 28, 2); let menos = b.vida, lejos = 0; q.anda(12, 0, 0, () => { menos = Math.min(menos, b.vida); for (const u of m) lejos = Math.max(lejos, u.x - O); });
    expect(menos).toBeLessThan(C.vidaMax(b) * 0.5); expect(mios(q.c).length).toBe(4); expect(lejos).toBeLessThan(40);
  });
  it('con el Rey lejos, a la bestia que no ha pegado a nadie no se la busca', () => {
    const q = campo(['lancero', 'lancero', 'arquero']); mios(q.c).forEach((u, i) => { u.x = O + 26 + i; u.y = O; }); const b = q.malo('iguana', 27, 7.5, { calma: 99 }); q.anda(6); expect(b.vida).toBe(C.vidaMax(b));
  });
  it('uno que dispara y recula no se los lleva de golpe en golpe, ni del Rey, ni de la ciudad, ni de su puesto', () => {
    const T: C.TipoU[] = ['lancero', 'rodelero', 'arquero', 'lancero', 'rodelero', 'arquero', 'lancero', 'rodelero'], ciudad = { x: O, y: O, radio: 12, nivel: 2 };
    for (const [caso, x0, tope] of [['sigue', 6, 26], ['defiende', 14, 26], ['apostado', 17, 24]] as const) {
      const q = campo(T, caso === 'sigue' ? {} : { ciudad }); if (caso === 'defiende') q.c.orden = 'defender'; if (caso === 'apostado') mios(q.c).forEach((u) => { u.x += 12; u.orden = { x: u.x, y: u.y }; });
      const b = q.malo('lanzador', x0, 0); let lejos = 0;
      q.anda(40, 0, 0, () => { if (mios(q.c).some((u) => d(u, b) < 3.6)) b.x += 0.12; b.casa = { x: b.x, y: b.y }; b.vida = C.vidaMax(b); for (const u of mios(q.c)) lejos = Math.max(lejos, u.x - O); });
      expect(lejos, caso).toBeLessThan(tope);
    }
  });
  it('la respuesta tiene sitio y plazo: ni lejos del golpe ni pasados unos segundos', () => {
    const a = PA.nuevos(), e = { id: 1, x: 30, y: 0, vida: 10, bando: 'salvaje', nido: 'n' }, rey = { x: 0, y: 0, vx: 0, vy: 0, vivo: true }, va = (u: { x: number; y: number }, r = rey) => PA.permiso(a, e, 'sigue', r, null, u);
    expect(va({ x: 31, y: 0 })).toBe(false); PA.haPegado(a, e, { x: 31, y: 0 });
    expect(va({ x: 31, y: 0 })).toBe(true); expect(va({ x: 35, y: 0 })).toBe(true); expect(va({ x: 42, y: 0 })).toBe(false);
    e.x = 45; expect(va({ x: 38, y: 0 })).toBe(false); e.x = 30; PA.mirar(a, [e], PA.SOCORRO_S + 0.1); expect(va({ x: 31, y: 0 })).toBe(false);
    PA.haPegado(a, e, { x: 31, y: 0 }); expect(va({ x: 31, y: 0 }, { x: 22, y: 0, vx: -4, vy: 0, vivo: true })).toBe(false); // van andando con el Rey, que se va: siguen con él
  });
});
