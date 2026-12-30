// v0.99.512 (U028) — LO FUNERARIO, como en Cities: Skylines. Cuando un vecino muere se queda en su casa (o en el sitio donde cayó) hasta que un
// carro fúnebre va a recogerlo por las calles. El cementerio lo entierra y se va llenando; el crematorio no se llena nunca, pero va de uno en uno.
// Un cementerio se puede vaciar: sus carros llevan los restos al crematorio. Si nadie los recoge, el barrio se entristece y enferma. Sin DOM.
import * as AN from './andar';
import { activo, type Economia, type Edificio } from './economia';
import * as HU from './huella';
import { valorEra } from './mejorasEra';
import type { Pisable } from './ruta';

export interface Fallecido { id: number; x: number; y: number; /** la casa donde espera (sin ella, en la calle) */ ed?: number; /** segundos que lleva esperando */ t: number; soldado?: boolean }
export interface Coche extends AN.Andante { id: number; /** el edificio al que pertenece */ de: number; estado: 'libre' | 'va' | 'vuelve' | 'lleva'; obj?: number; carga: number; /** fallecidos a los que no llega */ no?: number[]; /** segundos hasta volver a mirar */ esp?: number }
export interface Funeraria { esperan: Fallecido[]; sig: number; /** muertes a medias (décimas de vecino) */ resto: number; /** tumbas ocupadas de cada cementerio */ tumbas: Record<number, number>; /** los que esperan dentro de cada crematorio */ horno: Record<number, number>; /** lo que lleva hecho el horno de cada uno (s) */ quema: Record<number, number>; /** cementerios que se están vaciando */ vacia: Record<number, boolean>; coches: Coche[]; enterrados: number; incinerados: number; sinRecoger: number }
/** B7: al quitar un carro, los que lleva no se pierden: los restos vuelven a sus tumbas y los recién recogidos esperan donde esté el carro */
function devolver(f: Funeraria, c: Coche) {
  if (!(c.carga > 0)) return;
  if (c.estado === 'lleva') f.tumbas[c.de] = (f.tumbas[c.de] ?? 0) + c.carga; else for (let i = 0; i < c.carga; i++) f.esperan.push({ id: f.sig++, x: c.x, y: c.y, t: 0 });
  c.carga = 0;
}
export const nueva = (): Funeraria => ({ esperan: [], sig: 1, resto: 0, tumbas: {}, horno: {}, quema: {}, vacia: {}, coches: [], enterrados: 0, incinerados: 0, sinRecoger: 0 });
export function normalizar(x: Partial<Funeraria> | undefined): Funeraria {
  const f = { ...nueva(), ...(x ?? {}) }; f.esperan = (Array.isArray(f.esperan) ? f.esperan : []).filter((q) => Number.isFinite(q?.x) && Number.isFinite(q?.y)); for (const c of Array.isArray(f.coches) ? f.coches : []) devolver(f, c); f.coches = []; // los carros salen de nuevo de su cochera
  return f;
}
/** a partir de aquí el barrio lo nota */ export const TARDA_S = 100;
/** la familia, harta, lo entierra por su cuenta (y no lo olvida) */ export const HARTOS_S = 420;
/** lo que cabe en un carro */ export const CABEN = 3;
export const VEL = 3.2;
/** vecinos que mueren de viejos al minuto: con 100 vecinos, uno cada 9 minutos */
export const porMinuto = (poblacion: number, enfermos = 0) => (poblacion < 25 ? 0 : (poblacion / 900) * (1 + 2 * enfermos));
export const cabenTumbas = (b: Edificio, era: number) => Math.round(40 * b.nivel * valorEra('cementerio', era));
/** segundos que tarda el horno con cada uno */
export const segundosHorno = (b: Edificio, era: number) => 30 / (b.nivel * valorEra('crematorio', era));
export const colaHorno = (b: Edificio) => 8 * b.nivel;
export const numCoches = (b: Edificio) => 1 + b.nivel;
export const esFunerario = (t: string) => t === 'cementerio' || t === 'crematorio';
const vivos = (e: Economia) => e.edificios.filter((b) => esFunerario(b.tipo) && activo(b));
const puerta = (b: { tipo: string; x: number; y: number; rot?: number }) => HU.puertaPunto(b, 0.4);
/** los que caben todavía en un edificio (contando los que ya van de camino) */
export function sitio(f: Funeraria, b: Edificio, era: number): number {
  const camino = f.coches.filter((c) => c.de === b.id && c.estado !== 'lleva').reduce((a, c) => a + c.carga, 0);
  if (b.tipo === 'cementerio') return f.vacia[b.id] ? 0 : cabenTumbas(b, era) - (f.tumbas[b.id] ?? 0) - camino;
  return colaHorno(b) - (f.horno[b.id] ?? 0) - camino;
}
const CASAS = new Set(['casa', 'bloque_pisos', 'mansion']);
/** muere un vecino en una de las casas. Devuelve null si no hay casas. */
export function muere(f: Funeraria, e: Economia, azar: () => number): Fallecido | null {
  const l = e.edificios.filter((b) => CASAS.has(b.tipo) && b.obra <= 0); if (!l.length) return null;
  const b = l[Math.floor(azar() * l.length)], p = puerta(b), q = { id: f.sig++, x: p.x, y: p.y, ed: b.id, t: 0 }; f.esperan.push(q); return q;
}
/** un soldado caído dentro de la ciudad también se recoge */
export function cae(f: Funeraria, x: number, y: number) { if (f.esperan.length < 60) f.esperan.push({ id: f.sig++, x, y, t: 0, soldado: true }); }
export const tardan = (f: Funeraria) => f.esperan.filter((q) => q.t > TARDA_S).length;
/** ánimo que quitan los que nadie recoge */
export const animo = (f: Funeraria, poblacion: number) => { const n = tardan(f); return n ? -Math.min(8, Math.max(1, Math.round((n * 60) / Math.max(30, poblacion)))) : 0; };

/** Un paso de la vida funeraria. Devuelve los sucesos que hay que contar. */
export function tick(f: Funeraria, e: Economia, dt: number, pisable: Pisable, era: number): { hartos: number; llenos: number[]; /** cementerios que dejan de vaciarse porque ya no hay crematorio */ reabre: number[] } {
  const eds = vivos(e), porId = new Map(eds.map((b) => [b.id, b])), out = { hartos: 0, llenos: [] as number[], reabre: [] as number[] };
  for (const l of [f.tumbas, f.horno, f.quema, f.vacia] as Record<number, unknown>[]) for (const k of Object.keys(l)) if (!e.edificios.some((b) => b.id === +k)) delete l[+k];
  if (!e.edificios.some((b) => b.tipo === 'crematorio')) for (const k of Object.keys(f.vacia)) { delete f.vacia[+k]; out.reabre.push(+k); } // B4: si no, no recogería a nadie nunca más
  for (const q of f.esperan) q.t += dt;
  { const antes = f.esperan.length; f.esperan = f.esperan.filter((q) => q.t < HARTOS_S || f.coches.some((c) => c.obj === q.id && c.estado === 'va')); out.hartos = antes - f.esperan.length; f.sinRecoger += out.hartos; }
  // el horno, de uno en uno
  for (const b of eds) if (b.tipo === 'crematorio') {
    if (!(f.horno[b.id] > 0)) { f.quema[b.id] = 0; continue; }
    f.quema[b.id] = (f.quema[b.id] ?? 0) + dt; const s = segundosHorno(b, era); while (f.quema[b.id] >= s && f.horno[b.id] > 0) { f.quema[b.id] -= s; f.horno[b.id]--; f.incinerados++; }
  }
  f.coches = f.coches.filter((c) => porId.has(c.de) || (devolver(f, c), false));
  for (const b of eds) { const n = f.coches.filter((c) => c.de === b.id).length; for (let i = n; i < numCoches(b); i++) { const p = puerta(b); f.coches.push({ id: f.sig++, de: b.id, x: p.x, y: p.y, estado: 'libre', carga: 0 }); } }
  const pillados = new Set(f.coches.filter((c) => c.estado === 'va').map((c) => c.obj));
  for (const c of f.coches) {
    const b = porId.get(c.de)!, casa = puerta(b);
    if (c.estado === 'libre') {
      if ((c.esp = (c.esp ?? 0) - dt) > 0) continue;
      if (b.tipo === 'cementerio' && f.vacia[b.id]) { // se vacía: los restos, al crematorio con más sitio
        const n = Math.min(CABEN * 2, f.tumbas[b.id] ?? 0); if (!n) { delete f.vacia[b.id]; continue; }
        const h = eds.filter((q) => q.tipo === 'crematorio' && colaHorno(q) - (f.horno[q.id] ?? 0) >= 1).sort((p, q) => (f.horno[p.id] ?? 0) / colaHorno(p) - (f.horno[q.id] ?? 0) / colaHorno(q))[0]; if (!h) { c.esp = 3; continue; }
        const p = puerta(h), r = AN.rumbo(c, p.x, p.y, pisable); if (r !== 'ok') { c.esp = r === 'no' ? 10 : 0; continue; }
        c.estado = 'lleva'; c.obj = h.id; c.carga = n; f.tumbas[b.id] -= n; continue;
      }
      if (sitio(f, b, era) < 1) { c.esp = 2; continue; }
      const q = f.esperan.filter((o) => !pillados.has(o.id) && !c.no?.includes(o.id)).sort((o, p) => Math.hypot(o.x - c.x, o.y - c.y) - o.t * 0.2 - (Math.hypot(p.x - c.x, p.y - c.y) - p.t * 0.2))[0];
      if (!q) { c.esp = 1; if (c.no && f.esperan.every((o) => c.no!.includes(o.id))) { c.no = undefined; c.esp = 8; } continue; }
      const r = AN.rumbo(c, q.x, q.y, pisable); if (r === 'espera') continue; if (r === 'no') { (c.no ??= []).push(q.id); continue; }
      c.estado = 'va'; c.obj = q.id; pillados.add(q.id); continue;
    }
    if (!AN.avanzar(c, VEL * dt)) continue;
    if (c.estado === 'va') {
      const i = f.esperan.findIndex((q) => q.id === c.obj); if (i >= 0) { f.esperan.splice(i, 1); c.carga++; }
      c.obj = undefined; c.ruta = undefined; c.estado = 'vuelve';
      if (c.carga < CABEN && sitio(f, b, era) >= 1) { // de paso, otro que esté cerca
        const o = f.esperan.filter((q) => !pillados.has(q.id) && Math.hypot(q.x - c.x, q.y - c.y) < 14).sort((p, q) => q.t - p.t)[0]; if (o && AN.rumbo(c, o.x, o.y, pisable) === 'ok') { c.estado = 'va'; c.obj = o.id; pillados.add(o.id); }
      }
      if (c.estado === 'vuelve') aCasa(c, casa, pisable);
      continue;
    }
    if (c.estado === 'lleva') { const h = c.obj !== undefined ? porId.get(c.obj) : undefined; if (h) f.horno[h.id] = (f.horno[h.id] ?? 0) + c.carga; else f.tumbas[b.id] = (f.tumbas[b.id] ?? 0) + c.carga; c.carga = 0; c.obj = undefined; c.estado = 'vuelve'; c.ruta = undefined; aCasa(c, casa, pisable); continue; }
    if (Math.hypot(c.x - casa.x, c.y - casa.y) > 1.6) { aCasa(c, casa, pisable); continue; }
    if (c.carga) {
      if (b.tipo === 'cementerio') { const antes = f.tumbas[b.id] ?? 0, tope = cabenTumbas(b, era); f.tumbas[b.id] = antes + c.carga; f.enterrados += c.carga; if (antes < tope && antes + c.carga >= tope) out.llenos.push(b.id); } else f.horno[b.id] = (f.horno[b.id] ?? 0) + c.carga;
      c.carga = 0;
    }
    c.estado = 'libre'; c.esp = 0.6;
  }
  return out;
}
/** de vuelta; si han cortado la calle, aparece en su puerta para no perderse */
function aCasa(c: Coche, casa: { x: number; y: number }, pisable: Pisable) { if (AN.rumbo(c, casa.x, casa.y, pisable) === 'no') { c.x = casa.x; c.y = casa.y; } }
