import { describe, expect, it } from 'vitest';
import * as P from './partida';
import { ESCALERAS, LADO, cosasDe, esAgua, nivel, paso } from './mapa';

const pasa = (p: P.Partida, seg: number) => { const S: P.Suceso[] = []; for (let t = 0; t < seg; t += 0.5) S.push(...P.avanzar(p, 0.5, () => 0.5)); return S; };
/** busca el primer sitio bueno cerca del centro */
function sitio(p: P.Partida, tipo: P.Tipo): [number, number, number] {
  const L: [number, number, number, number][] = [], q = P.suelo(p), oc = P.ocupadas(p); for (let i = 0; i < LADO; i++) for (let j = 0; j < LADO; j++) for (let r = 0; r < 4; r++) if (!P.pega(p, { tipo, i, j, r }, 0, oc)) L.push([Math.hypot(i - 17, j - 16) - P.rinde(p, { tipo, i, j, r }) * 6, i, j, r]);
  const m = L.sort((a, b) => a[0] - b[0]).find(([, i, j, r]) => P.camino(q, [17, 14], P.puerta({ tipo, i, j, r }))); if (!m) throw new Error('sin sitio: ' + tipo); return [m[1], m[2], m[3]]; }
const pon = (p: P.Partida, t: P.Tipo) => { const e = P.construir(p, t, ...sitio(p, t)); if (typeof e === 'string') throw new Error(e); return e; };

describe('mapa', () => {
  it('por las escaleras se sube y se baja, y por los cortados no', () => { for (const [i, j, d] of ESCALERAS) { const [a, b] = d ? [i, j - 1] : [i - 1, j]; expect(nivel(a, b)).toBe(nivel(i, j) + 1); expect(paso(i, j, a, b) && paso(a, b, i, j)).toBe(true); const [e, f] = d ? [i, j + 1] : [i + 1, j]; expect(paso(i, j, e, f)).toBe(true); } expect(paso(20, 4, 20, 5)).toBe(false); });
  it('se llega andando a todas las terrazas y desde la entrada', () => { const q = P.suelo(P.nueva()); for (const c of [[12, 3], [26, 17], [18, 30], [32, 14]] as [number, number][]) expect(P.camino(q, [17, 14], c), c.join()).not.toBeNull(); expect(P.camino(q, P.LLEGADA, [17, 14])).not.toBeNull(); });
  it('no crece nada en el agua', () => { for (let i = 0; i < LADO; i++) for (let j = 0; j < LADO; j++) if (esAgua(i, j)) expect(cosasDe(i, j).length).toBe(0); });
});
describe('partida', () => {
  it('se puede jugar de principio a fin: todas las metas salen con el orden que piden', () => {
    const p = P.nueva(); expect(p.ed.every((b) => !P.pega(p, b, b.id))).toBe(true); const haz = (t: P.Tipo) => { for (let k = 0; k < 400 && !P.llega(p, t); k++) pasa(p, 5); pon(p, t); };
    haz('granja'); haz('lenador'); haz('choza'); haz('cantera'); pasa(p, 120); expect(p.meta).toBeGreaterThanOrEqual(4); haz('choza'); haz('almacen'); haz('granja'); haz('choza'); haz('choza'); haz('totem'); haz('choza'); haz('granja'); haz('choza'); pasa(p, 500);
    expect(p.meta).toBe(P.METAS.length); expect(p.vecinos.length).toBeGreaterThanOrEqual(30); expect(P.ritmo(p).comida).toBeGreaterThan(0);
  });
  it('construir cuesta, respeta lo ocupado y derribar devuelve la mitad', () => { const p = P.nueva(), a = p.rec.madera, [i, j, r] = sitio(p, 'choza'), e = P.construir(p, 'choza', i, j, r) as P.Edificio; expect(p.rec.madera).toBeGreaterThanOrEqual(a - 30); expect(P.construir(p, 'choza', i, j, r)).toBe('Ya está ocupado'); e.obra = 1; const b = p.rec.madera; expect(P.derribar(p, e.id)).toBe(true); expect(p.rec.madera).toBe(b + 15); expect(P.derribar(p, p.ed[0].id)).toBe(false); });
  it('no se guarda más de lo que cabe', () => { const p = P.nueva(); p.rec.madera = 299; const e = pon(p, 'lenador'); e.obra = 1; p.rec.madera = 299; pasa(p, 60); expect(p.rec.madera).toBe(300); });
  it('sin comida la gente se va, pero nunca del todo', () => { const p = P.nueva(); p.rec.comida = 0; const S = pasa(p, 1500); expect(S.some((s) => s.q === 'marcha')).toBe(true); expect(p.vecinos.length).toBe(2); });
  it('de noche no se trabaja ni se come', () => { const p = P.nueva(); p.hora = 22; const c = p.rec.comida; pasa(p, 10); expect(p.rec.comida).toBe(c); });
  it('los edificios se giran y se cambian de sitio', () => { const p = P.nueva(), b = p.ed.find((x) => x.tipo === 'tienda')!; expect(P.mover(p, b.id, b.i, b.j, 0)).toBe(''); expect(b.r).toBe(0); expect(P.mover(p, b.id, 16, 12, 0)).toBe('Ya está ocupado'); });
  it('los puestos se reparten y se pueden cambiar', () => { const p = P.nueva(), g = pon(p, 'granja'), l = pon(p, 'lenador'); g.obra = l.obra = 1; P.repartir(p); expect(P.plantilla(p, g.id)).toBe(3); expect(P.plantilla(p, l.id)).toBe(3); P.plantillaDeseada(p, l.id, 1); expect(P.plantilla(p, l.id)).toBe(1); expect(P.plantilla(p, g.id)).toBe(4); });
  it('la partida se guarda y se lee', () => { const p = P.nueva(); expect(P.leer(JSON.stringify(p))).toEqual(p); expect(P.leer('roto')).toBeNull(); expect(P.leer(null)).toBeNull(); });
});
