/** v0.99.513 (U029): coger, soltar, girar y recoger cosas dentro del castillo. Cada cosa tiene una clave: la de un mueble de la casa («alcoba:cama:0»),
 *  «p:3» (adorno puesto en una sala) o «v:12,5» (adorno del plano del salón y sus alas, el que ven las historias). Función pura. */
import * as CC from './casaCastillo';
import * as DCO from './decoracion';
import * as S3 from './salon3d';
import * as M3 from './mazmorra3d';
import type { Interior } from './interiorCastillo';

export interface Taller { deco: DCO.EstadoDeco; ctx: DCO.CtxDeco; nivel: number; /** el castillo por dentro con esa decoración */ montar: (d: DCO.EstadoDeco) => Interior }
/** lo que se lleva en la mano: un adorno o un mueble de la casa */
export type Cosa = { id: string; r: number } | { k: string; r: number };
export const CASA = 'casa:';
export const comoVa = (c: Cosa): CC.Colocacion => ('k' in c ? CC.comoVa(CC.tipoDe(c.k)) : DCO.colocacion(c.id));
const copia = (d: DCO.EstadoDeco): DCO.EstadoDeco => JSON.parse(JSON.stringify(d));
const vieja = (k: string) => { const [x, y] = k.slice(2).split(',').map(Number); return { x, y }; };
/** ¿se llega a todas las salas, a todo lo que se usa y a los sitios de las esposas? */
export function conectado(l: Interior): boolean {
  const w = l.capa.w, tapa = new Set(l.tapas), v = M3.alcanza(l.capa.t, w, l.ini, tapa), pisa = (x: number, y: number) => !!v[Math.floor(y) * w + Math.floor(x)];
  const lado = (x: number, y: number) => pisa(x, y) || pisa(x + 1, y) || pisa(x - 1, y) || pisa(x, y + 1) || pisa(x, y - 1);
  return pisa(l.salida.x, l.salida.y - 1) && l.pasos.every((p) => pisa(p.x, p.y)) && l.puntos.every((p) => lado(p.x, p.y)) && l.damas.every((p) => lado(p.x, p.y));
}
/** quita la cosa del castillo y la devuelve (o null si no estaba) */
function sacar(d: DCO.EstadoDeco, l: Interior, k: string): Cosa | null {
  const m = l.muebles.find((q) => q.k === k); if (!m) return null;
  if (k.startsWith('p:')) { const [q] = d.casa.piezas.splice(+k.slice(2), 1); return q ? { id: q.id, r: q.r } : null; }
  if (k.startsWith('v:')) { const { x, y } = vieja(k), i = d.piezas.findIndex((p) => p.x === x && p.y === y && S3.modelo(p.id).m === m.m); if (i < 0) return null; const [p] = d.piezas.splice(i, 1); return { id: p.id, r: p.e ?? 0 }; }
  delete d.casa.mov[k]; if (!d.casa.fuera.includes(k)) d.casa.fuera.push(k); return { k, r: m.r };
}
/** la pone en la casilla (x, y) del castillo; devuelve por qué no se puede, o null */
function dejar(t: Taller, d: DCO.EstadoDeco, l: Interior, c: Cosa, x: number, y: number, r: number): string | null {
  const q = l.cuartos.find((o) => x >= o.x && x < o.x + o.w && y >= o.y && y < o.y + o.h), plano = S3.aPlano(l.zonas, x, y), como = comoVa(c);
  if ('id' in c && plano) { // en el plano de siempre, si cabe: así también lo ven las historias
    const pl = S3.planta(t.nivel), ox = pl.ox ?? 0, oy = pl.oy ?? 0, py = plano.y - (como === 'pared' && r === 0 ? 1 : 0); let no: string | null = null;
    if (como === 'pared' && (r !== 0 || S3.HUECOS.some(([a, b]) => a === plano.x && b === py))) no = 'Ahí no se puede colgar.';
    else if (como !== 'plano' && como !== 'pared' && l.tapas.includes(y * l.capa.w + x)) return 'Ahí ya hay algo.';
    else no = DCO.poner(d, t.ctx, pl, c.id, plano.x + ox, py + oy);
    if (!no) { const p = d.piezas[d.piezas.length - 1]; if (c.r && como !== 'pared') p.e = c.r as 1 | 2 | 3; return null; }
    if (plano.zona === 'trono') return no;
  }
  if (plano?.zona === 'trono') return 'El salón del trono es de las historias: ahí solo van adornos.';
  if (!q) return 'Ahí no hay suelo.';
  const s: CC.Sitio = { s: q.id, x: x - q.ox, y: y - q.oy, r: como === 'pared' ? r : c.r };
  if ('id' in c) {
    if ((DCO.libres(d, t.ctx)[c.id] ?? 0) <= 0) return 'No te queda ninguno.';
    if (DCO.puestas(d) >= DCO.maxPiezas(t.nivel)) return `Como mucho ${DCO.maxPiezas(t.nivel)} piezas con este castillo (mejóralo para poner más).`;
    d.casa.piezas.push({ id: c.id, ...s });
  } else { d.casa.fuera = d.casa.fuera.filter((k) => k !== c.k); if (CC.tipoDe(c.k) !== 'tira') d.casa.mov[c.k] = s; }
  return null;
}
/** hace el cambio en una copia y solo lo da por bueno si todo sigue teniendo sitio y paso */
function probar(t: Taller, f: (d: DCO.EstadoDeco, l: Interior) => string | null): string | null {
  const d = copia(t.deco), l0 = t.montar(d), no = f(d, l0); if (no) return no; const l = t.montar(d);
  if (l.sobran.length > l0.sobran.length) return 'Ahí no cabe: ya hay algo o no hay muro libre.';
  if (!conectado(l) && conectado(l0)) return 'Taparía el paso: tiene que poder llegarse a todas las salas.';
  Object.assign(t.deco, d); return null;
}
export const mover = (t: Taller, k: string, x: number, y: number, r: number) => probar(t, (d, l) => { const c = sacar(d, l, k); return c ? dejar(t, d, t.montar(d), c, x, y, r) : 'Eso ya no está.'; });
/** `id`: un adorno, o «casa:cama» para un mueble recogido */
export function poner(t: Taller, id: string, x: number, y: number, r: number): string | null {
  if (!id.startsWith(CASA)) return probar(t, (d, l) => dejar(t, d, l, { id, r: 0 }, x, y, r));
  const k = t.deco.casa.fuera.find((q) => CC.tipoDe(q) === id.slice(CASA.length)); return k ? probar(t, (d, l) => dejar(t, d, l, { k, r: 0 }, x, y, r)) : 'No tienes ninguno recogido.';
}
export const recoger = (t: Taller, k: string) => probar(t, (d, l) => (sacar(d, l, k) ? null : 'Ahí no hay nada que recoger.'));
export const girar = (t: Taller, k: string) => probar(t, (d, l) => {
  const m = l.muebles.find((q) => q.k === k); if (!m) return 'Ahí no hay nada que girar.'; const r = (m.r + 1) % 4;
  if (k.startsWith('p:')) { const q = d.casa.piezas[+k.slice(2)]; if (DCO.colocacion(q.id) === 'pared') return 'Lo que cuelga de la pared no se gira.'; q.r = r; return null; }
  if (k.startsWith('v:')) { const { x, y } = vieja(k), p = d.piezas.find((o) => o.x === x && o.y === y && S3.modelo(o.id).m === m.m); if (!p || DCO.colocacion(p.id) === 'pared') return 'Lo que cuelga de la pared no se gira.'; if (r) p.e = r as 1 | 2 | 3; else delete p.e; return null; }
  if (CC.comoVa(CC.tipoDe(k)) === 'pared' || CC.tipoDe(k) === 'tira') return 'Eso no se gira.';
  const x = Math.floor(m.x), y = Math.floor(m.y), q = l.cuartos.find((o) => x >= o.x && x < o.x + o.w && y >= o.y && y < o.y + o.h); if (!q) return 'Eso no se gira.'; d.casa.mov[k] = { s: q.id, x: x - q.ox, y: y - q.oy, r }; return null;
});
/** todo como vino: los muebles de la casa, a su sitio de siempre (los adornos no se tocan) */
export const comoAlPrincipio = (t: Taller) => probar(t, (d) => { d.casa.mov = {}; d.casa.fuera = []; return null; });
/** la cosa que se toca: primero la de esa casilla (lo de encima antes que la alfombra) y, si no, la más cercana, que lo alto se toca por arriba */
export function enPunto(l: Interior, x: number, y: number): string | null {
  const c = l.muebles.filter((m) => m.k).map((m) => ({ k: m.k!, a: Math.floor(m.x) === Math.floor(x) && Math.floor(m.y) === Math.floor(y), p: !l.tapas.includes(Math.floor(m.y) * l.capa.w + Math.floor(m.x)), d: Math.hypot(m.x - x, m.y - y) }));
  const aqui = c.filter((m) => m.a).sort((a, b) => +a.p - +b.p || a.d - b.d)[0]; if (aqui && !aqui.p) return aqui.k;
  const lejos = c.filter((m) => m.d < 1.9).sort((a, b) => a.d + (a.p ? 0.6 : 0) - b.d - (b.p ? 0.6 : 0))[0]; return aqui?.k ?? lejos?.k ?? null;
}
/** casilla donde caería: lo de pared busca el muro más cercano (al pinchar un muro se señala el suelo de detrás) */
export function casilla(l: Interior, como: CC.Colocacion, x: number, y: number): { x: number; y: number; r: number } {
  const c = { x: Math.floor(x), y: Math.floor(y), r: 0 }; if (como !== 'pared') return c; const { w, t } = l.capa, V = [[0, -1], [1, 0], [0, 1], [-1, 0]]; let d = 2.8, m = c;
  for (let j = c.y - 3; j <= c.y + 3; j++) for (let i = c.x - 3; i <= c.x + 3; i++) if (t[j * w + i] === M3.SUELO) V.forEach(([a, b], r) => { if (t[(j + b) * w + i + a]) return; const q = Math.hypot(i + 0.5 + a - x, j + 0.5 + b - y) + (r === 1 || r === 2 ? 0.5 : 0); if (q < d) { d = q; m = { x: i, y: j, r }; } });
  return m;
}
