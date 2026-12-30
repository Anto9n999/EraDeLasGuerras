import { describe, it, expect } from 'vitest';
import * as VJ from './viajes';
const L = { clave: 'c:draconis', nombre: 'Draconia Magna', x: 20497, y: 12302 }, c: VJ.CtxViaje = { x: 8160, y: 8247, ySup: 40000, oro: 999, muerto: false, navegando: false, pelea: null, atacan: false, anunciada: false, dentro: false };
describe('v0.99.499: viajar con guía', () => {
  it('se puede en calma, y no peleando, con la horda anunciada o encima, dentro de algún sitio, muerto o navegando', () => {
    const v = VJ.nuevo(); expect(VJ.motivoNo(v, L, 250, c)).toBeNull();
    for (const k of ['muerto', 'navegando', 'pelea', 'atacan', 'anunciada', 'dentro'] as const) expect(VJ.motivoNo(v, L, 250, { ...c, [k]: k === 'pelea' ? 'Un raptor' : true }), k).not.toBeNull();
    expect(VJ.motivoNo(v, L, 250, { ...c, oro: 200 })).toMatch(/250 de oro/); expect(VJ.motivoNo(v, { ...L, x: 8400, y: 8247 }, 5, c)).toMatch(/cerca/);
  });
  it('hay que descansar entre viajes, y a tierras nuevas (norte, cuevas, Poniente) se llega la primera vez por su pie', () => {
    const v = VJ.nuevo(); v.espera = 170; expect(VJ.motivoNo(v, L, 0, c)).toMatch(/espera 3 min/); expect(VJ.motivoNo(v, { ...L, clave: 'casa' }, 0, c)).toBeNull(); /* H072: a casa se vuelve siempre */ v.espera = 0;
    for (const [x, y, z] of [[9000, -900, 'norte'], [800, 45696, 'cuevas'], [-900, 9000, 'poniente']] as const) {
      expect(VJ.zona(x, y, 40000)).toBe(z); expect(VJ.motivoNo(v, { ...L, x, y }, 0, c)).toMatch(/primera vez/); v.zonas[z] = 1; expect(VJ.motivoNo(v, { ...L, x, y }, 0, c)).toBeNull();
    }
  });
  it('volver a casa es gratis y a donde ya has estado, la mitad', () => { expect(VJ.coste(24000, false, false)).toBe(480); expect(VJ.coste(24000, true, false)).toBe(240); expect(VJ.coste(24000, true, true)).toBe(0); });
  it('recuerda los últimos sitios sin repetir, y una partida vieja (sin viajes) carga bien', () => {
    const v = VJ.normalizar(undefined); expect(v).toEqual(VJ.nuevo()); for (let i = 0; i < 28; i++) VJ.anotar(v, { ...L, clave: 'k' + (i % 26) });
    expect(v.sitios.length).toBe(VJ.MAX_SITIOS); expect(v.sitios[0].clave).toBe('k1'); expect(new Set(v.sitios.map((s) => s.clave)).size).toBe(VJ.MAX_SITIOS);
    expect(VJ.normalizar({ sitios: [null, { clave: 1 }] as never, espera: 1e9 })).toEqual({ ...VJ.nuevo(), espera: VJ.DESCANSO });
  });
});
describe('v0.99.526: a casa se vuelve a defenderla', () => {
  it('con la horda anunciada o encima se vuelve a casa y a ningún otro sitio; peleando, a ninguno', () => {
    const v = VJ.nuevo(), casa = { ...L, clave: 'casa' };
    for (const k of ['atacan', 'anunciada'] as const) { expect(VJ.motivoNo(v, casa, 0, { ...c, [k]: true }), k).toBeNull(); expect(VJ.motivoNo(v, L, 0, { ...c, [k]: true }), k).not.toBeNull(); }
    expect(VJ.motivoNo(v, casa, 0, { ...c, atacan: true, pelea: 'Un raptor' })).toBe('Un raptor');
  });
});
describe('v0.99.504 (H087): quién no deja viajar y dónde deja el guía', () => {
  const r = { x: 0, y: 0 }, u = (o: Partial<VJ.Cercano>): VJ.Cercano => ({ nombre: 'Raptor', x: 20, y: 0, tras: false, salvaje: false, vuela: false, ...o });
  it('cuentan los que persiguen y los que pueden llegar; ni el animal tranquilo ni el que está al otro lado del agua', () => {
    const si = () => true, no = () => false;
    expect(VJ.amenazas([u({ salvaje: true })], r, si)).toEqual([]); expect(VJ.amenazas([u({ salvaje: true, tras: true })], r, no)).toHaveLength(1);
    expect(VJ.amenazas([u({})], r, no)).toEqual([]); expect(VJ.amenazas([u({})], r, si)).toHaveLength(1); expect(VJ.amenazas([u({ vuela: true })], r, no)).toHaveLength(1); expect(VJ.amenazas([u({ x: 30, tras: true })], r, si)).toEqual([]);
  });
  it('dice quién es, a cuánto y hacia dónde', () => {
    expect(VJ.textoAmenaza([], r)).toBeNull(); expect(VJ.textoAmenaza(VJ.amenazas([u({ y: 20, x: 0, nombre: 'Bruto' }), u({ x: 12 })], r, () => true), r)).toContain('raptor, a 12 casillas al este (y 1 más)');
  });
  const l = { x: 500.5, y: 500.5, r: 30 }, corre = (c: VJ.CtxLlegada, base = 0) => { const g = VJ.buscarLlegada(l, base, c); let n = 0; for (;;) { const q = g.next(); if (q.done) return { p: q.value, n }; n++; } }, d = (p: { x: number; y: number }) => Math.hypot(p.x - l.x, p.y - l.y);
  it('campo abierto: a las puertas, y repartido en muchos trozos', () => { const { p, n } = corre({ seco: () => true, libre: () => true }); expect(d(p!)).toBeLessThan(l.r + 8); expect(n).toBeGreaterThan(30); });
  it('no deja al otro lado de un río sin puente, ni a tiro de una torre', () => {
    const seco = (x: number) => x < 520 || x > 524; const { p } = corre({ seco, libre: () => true }); expect(p!.x).toBeLessThan(520);
    expect(d(corre({ seco: () => true, libre: (x, y) => d({ x, y }) > 60 }).p!)).toBeGreaterThan(60);
  });
  it('isla pequeña: hacia dentro; centro cerrado: cerca y con sitio; nada pisable: null, y acaba', () => {
    expect(d(corre({ seco: (x, y) => d({ x, y }) < 25, libre: () => true }).p!)).toBeLessThan(25);
    expect(d(corre({ seco: (x, y) => d({ x, y }) > 32, libre: () => true }).p!)).toBeGreaterThan(32); expect(corre({ seco: () => false, libre: () => true }).p).toBeNull();
  });
});
