import { describe, it, expect } from 'vitest';
import * as T from './tregua';
import * as H from './historias';
import * as C from './combate';
import * as SG from './sagas';
import * as M from '../mundo/mundo';
import * as LH from './lugaresHistoria';
const horda = (x: Partial<T.Horda> = {}): T.Horda => ({ proxima: 600, oleada: 5, ...x });
let paso = 0;
/** el Rey lejos, andando, en un capítulo lejano */
const ctx = (x: Partial<T.Ctx> = {}): T.Ctx => ({ hechos: { laton: 3 }, capituloLejos: true, asaltoEspera: false, x: (paso += 10), y: 0, dist: 5000, radio: 20, pelea: false, horda: horda(), atacan: false, ...x });
/** corre `seg` segundos y dice cuántos ha estado parada la horda */
const correr = (t: T.Tregua, seg: number, x: () => Partial<T.Ctx> = () => ({})) => { let n = 0; const avisos: string[] = []; for (let i = 0; i < seg; i++) { const r = T.tick(t, ctx(x()), 1); if (r.congela) n++; if (r.aviso) avisos.push(r.aviso); } return { n, avisos }; };
describe('H018: tregua de historia', () => {
  it('solo con capítulo lejano y el Rey lejos, y sin parpadeo en el borde', () => {
    const t = T.nueva(); expect(T.tick(t, ctx({ capituloLejos: false, dist: 5 }), 1).congela).toBe(false); expect(T.tick(t, ctx({ dist: 265 }), 1).congela).toBe(false);
    expect(T.tick(t, ctx({ dist: 271 }), 1).congela).toBe(true); expect(T.tick(t, ctx({ dist: 225 }), 1).congela).toBe(true); expect(T.tick(t, ctx({ dist: 219 }), 1).congela).toBe(false); expect(T.tick(t, ctx({ dist: 260 }), 1).congela).toBe(false);
  });
  it('irse al ver el aviso no sirve: ni anunciada, ni por salir, ni atacando', () => {
    for (const h of [horda({ proxima: 100 }), horda({ prep: {} }), horda({ avisada: 6, proxima: 290 })]) { const t = T.nueva(), r = T.tick(t, ctx({ horda: h }), 1); expect(r.congela).toBe(false); expect(t.g).toBe(0); }
    expect(T.tick(T.nueva(), ctx({ atacan: true }), 1).congela).toBe(false);
  });
  it('tope por capítulo, avisado 2 min antes; entrar y salir no lo recarga', () => {
    const t = T.nueva(); let n = 0; const av: string[] = [];
    for (let k = 0; k < 50; k++) { const a = correr(t, 60); n += a.n; av.push(...a.avisos); correr(t, 60, () => ({ dist: 5 })); }
    expect(n).toBe(T.TOPE); expect(av).toHaveLength(2); expect(av[1]).toContain('se acaba'); expect(T.queda(t)).toBe(0);
  });
  it('cambiar de historia, reiniciarla o guardar y cargar no recarga; completar un capítulo nuevo sí', () => {
    let t = T.nueva(); correr(t, T.TOPE); const nada = (h: Record<string, number>) => correr(t, 5, () => ({ hechos: h })).n;
    expect(nada({ laton: 3, jade: 0 })).toBe(0); expect(nada({ laton: 0, jade: 0 })).toBe(0); expect(nada({ laton: 3, jade: 0 })).toBe(0);
    t = T.normalizar(JSON.parse(JSON.stringify(t))); expect(nada({ laton: 2 })).toBe(0); expect(nada({ laton: 4 })).toBe(5);
  });
  it('quieto 3 min no vale; moverse o pelear la devuelve', () => {
    const t = T.nueva(), q = () => ({ x: 7, y: 7 }); expect(correr(t, 400, q).n).toBeLessThanOrEqual(T.QUIETO + 1);
    expect(T.tick(t, ctx(q()), 1).quieto).toBe(true); expect(T.tick(t, ctx({ ...q(), pelea: true }), 1).congela).toBe(true);
  });
  it('H052: la tregua dura hasta que el Rey vuelve a casa, dentro del mismo tope, y no se enciende por estar lejos sin más', () => {
    const t = T.nueva(), casa = () => ({ hechos: { laton: 4 }, capituloLejos: false });
    expect(correr(t, 300, casa).n).toBe(0); correr(t, 600, () => ({ hechos: { laton: 4 } }));
    expect(correr(t, 1000, () => ({ hechos: { laton: 5 }, capituloLejos: false })).n).toBe(1000); // capítulo nuevo, en casa: la vuelta cuenta
    expect(T.normalizar(JSON.parse(JSON.stringify(t))).vuelta).toBe(true);
    expect(correr(t, 3000, () => ({ hechos: { laton: 5 }, capituloLejos: false })).n).toBe(T.TOPE - 1000); // el tope es el mismo
    T.tick(t, ctx({ hechos: { laton: 5 }, capituloLejos: false, dist: 5 }), 1); expect(correr(t, 60, () => ({ hechos: { laton: 6 }, capituloLejos: false })).n).toBe(0); // ya volvió: salir otra vez no vale
  });
  it('H053: montar guardia porque lo pide el capítulo no es estar quieto', () => {
    const t = T.nueva(), q = { x: 7, y: 7 }; expect(correr(t, 600, () => ({ ...q, guardia: true })).n).toBe(600); expect(correr(t, 600, () => q).n).toBeLessThanOrEqual(T.QUIETO + 1);
  });
  it('H041: las aventuras usan la misma tregua: ni se suma a la de una historia ni cambiar de una a otra da tiempo extra', () => {
    const e = SG.nuevo(); SG.empezar(e, 'topo'); const dist = (s: { x: number }) => s.x, lejos = () => SG.capituloLejos(e, dist, 80), p = e.prog.topo!;
    expect(lejos()).toBe(true); /* aún hay que volver a las cuevas */ p.sitio = { x: 40, y: 0, nombre: 'a', r: 5 }; expect(lejos()).toBe(false); p.sitio.x = 38000; expect(lejos()).toBe(true);
    e.seguida = null; expect(lejos()).toBe(false); e.seguida = 'topo'; // solo la que sigues
    const t = T.nueva(), hechos = () => ({ laton: 3, ...SG.capsHechos(e) });
    expect(correr(t, T.TOPE / 2, () => ({ hechos: hechos() })).n).toBe(T.TOPE / 2); // la historia gasta la mitad…
    expect(correr(t, T.TOPE, () => ({ hechos: hechos(), capituloLejos: lejos() })).n).toBe(T.TOPE / 2); // …y a la aventura le queda la otra media
    SG.empezar(e, 'hielo'); e.seguida = 'hielo'; expect(correr(t, 5, () => ({ hechos: hechos(), capituloLejos: lejos() })).n).toBe(0); e.seguida = 'topo';
    SG.avanzar(e, 'topo', 0); expect(correr(t, 5, () => ({ hechos: hechos(), capituloLejos: lejos() })).n).toBe(5); // capítulo nuevo: se recarga
    const m = SG.nuevo(); SG.empezar(m, 'mar'); if (SG.pasoDe(m, 'mar')!.obj.t === 'confesiones') expect(SG.capituloLejos(m, dist, 80)).toBe(false); // en tu calabozo
  });
  it('H088: picar en la cueva de al lado (73-110 casillas) ni para la horda ni gasta la tregua', () => {
    const t = T.nueva(); expect(correr(t, 720, () => ({ dist: 152 })).n).toBe(0); expect(t.g).toBe(0); expect(correr(t, 60).n).toBe(60);
  });
  it('H088: al volver se dice cuánto le queda a la horda, una vez, y siempre son más de 2 min', () => {
    const t = T.nueva(), h = horda({ proxima: 125 }); expect(T.tick(t, ctx({ horda: h }), 1).congela).toBe(true); const r = T.tick(t, ctx({ horda: h, dist: 215 }), 1);
    expect(r.congela).toBe(false); expect(r.mal).toBe(true); expect(r.aviso).toContain('llega en 2 min'); expect(T.tick(t, ctx({ horda: h, dist: 210 }), 1).aviso).toBeUndefined(); expect(T.MINIMO).toBeGreaterThanOrEqual(120);
    expect(T.VUELVE / (2.9 * 1.5)).toBeLessThan(60); // corriendo por campo llano, en casa en menos de un minuto
    const s = T.nueva(); T.tick(s, ctx({ capituloLejos: false }), 1); expect(T.tick(s, ctx({ capituloLejos: false, dist: 5 }), 1).aviso).toBeUndefined(); // sin historia no hay nada que decir
  });
  it('H088: todas las ciudades donde se juegan las historias están mucho más lejos que eso de donde empieza la partida', () => {
    const [x, y] = M.inicio();
    for (const id of H.IDS) for (const d of ['capital', 'aldea'] as const) { const p = LH.ciudadDe(H.HISTORIAS[id].imperio, d); expect(Math.hypot(p.x - x, p.y - y), `${id} ${d}`).toBeGreaterThan(T.SALE * 4); }
  }, 60000);
  it('partidas viejas: sin tregua gastada', () => { expect(T.normalizar(undefined)).toEqual(T.nueva()); expect(H.normalizarHistorias({}).tregua).toEqual(T.nueva()); });
  it('la horda parada cuenta el tiempo: ni más floja ni saltándose una grande', () => {
    const h = horda({ ultTam: 10 }), al = (dt: number) => T.ponerAlDia(h, dt, 1080, (o) => o % 4 === 0, C.topeTam);
    al(1000); expect(h.oleada).toBe(5); al(100); expect(h.oleada).toBe(6); expect(h.ultTam).toBe(C.topeTam(10)); al(1100); expect(h.oleada).toBe(7); al(2000); expect(h.oleada).toBe(7); h.oleada = 8; al(0); expect(h.oleada).toBe(9);
    const p = horda({ oleada: 0 }); T.ponerAlDia(p, 5000, 1080, () => false, C.topeTam); expect(p.oleada).toBe(0); // la primera de todas sigue siendo la primera
  });
});
