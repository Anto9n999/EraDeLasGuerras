// CASTILLO MODULAR (pedido por el usuario, a lo Kingdoms and Castles): alrededor del núcleo (el castillo de siempre, que gana altura con cada
// nivel) el jugador añade estancias casilla a casilla y las apila en plantas, con la forma que quiera. Cada estancia da su ventaja.
// Cada casilla guarda sus plantas de abajo arriba en una cadena: 'ggv' = dos plantas de gran salón y una torre encima. Lógica pura.
import { coma } from './numeros';
import type { Coste, Economia } from './economia';
import { eraDe, pagar, puedePagar } from './economia';
import { clave, deClave } from './caminos';
import { casillaCastillo, deFrente, pasoCastillo } from './escalas';

export type Estancia = 'a' | 'g' | 't' | 'd' | 'm' | 's' | 'c' | 'v' | 'b' | 'j';
export interface Pieza { k: number; p: string }
export interface Base { x: number; y: number; w: number; h: number; rot?: number }
type Efecto = 'vivienda' | 'felicidad' | 'impuestos' | 'almacen' | 'ataque' | 'saber' | 'rey' | 'abrigo' | 'torres';
interface Def { nombre: string; coste: Coste; ef: Efecto; /** lo que da cada estancia y hasta dónde llega */ da: number; tope: number; txt: (v: number) => string }
const pct = (v: number) => `${coma(v * 100, 1)} %`, n1 = (v: number) => coma(v, 1);
export const ESTANCIAS: Record<Estancia, Def> = {
  a: { nombre: 'Aposentos', coste: { madera: 30, piedra: 25 }, ef: 'vivienda', da: 3, tope: 120, txt: (v) => `sitio para ${Math.round(v)} vecinos` },
  g: { nombre: 'Gran salón', coste: { madera: 20, piedra: 40, oro: 20 }, ef: 'felicidad', da: 0.6, tope: 8, txt: (v) => `+${n1(v)} de felicidad` },
  t: { nombre: 'Tesorería', coste: { piedra: 45, hierro: 8, oro: 30 }, ef: 'impuestos', da: 0.01, tope: 0.15, txt: (v) => `+${pct(v)} de impuestos` },
  d: { nombre: 'Despensa real', coste: { madera: 25, piedra: 30 }, ef: 'almacen', da: 150, tope: 6000, txt: (v) => `+${Math.round(v)} de almacén de cada recurso` },
  m: { nombre: 'Sala de armas', coste: { madera: 15, piedra: 40, hierro: 12 }, ef: 'ataque', da: 0.008, tope: 0.12, txt: (v) => `+${pct(v)} de ataque de las tropas` },
  s: { nombre: 'Escribanía', coste: { madera: 30, piedra: 30, oro: 20 }, ef: 'saber', da: 0.01, tope: 0.15, txt: (v) => `investigas un ${pct(v)} más rápido` },
  c: { nombre: 'Capilla real', coste: { piedra: 50, oro: 25 }, ef: 'rey', da: 4, tope: 60, txt: (v) => `+${Math.round(v)} de vida del Rey` },
  v: { nombre: 'Torre', coste: { madera: 15, piedra: 55 }, ef: 'torres', da: 1, tope: 99, txt: (v) => `${v} ${v === 1 ? 'torre dispara' : 'torres disparan'} al enemigo` },
  b: { nombre: 'Murallón', coste: { piedra: 30 }, ef: 'abrigo', da: 0.004, tope: 0.08, txt: (v) => `tus tropas reciben un ${pct(v)} menos de daño` },
  j: { nombre: 'Jardín', coste: { madera: 10, comida: 15 }, ef: 'felicidad', da: 0.3, tope: 8, txt: (v) => `+${n1(v)} de felicidad` },
};
export const IDS = Object.keys(ESTANCIAS) as Estancia[];
/** el castillo se amplía desde la Era del Hierro, con el núcleo a nivel 3 */
export const NIVEL_MIN = 3, LEJOS = 15;
export const abierto = (era: number, nivel: number) => era >= 2 && nivel >= NIVEL_MIN;
/** cuántas estancias (plantas sueltas) admite el castillo y cuántas se pueden apilar */
export const cabida = (nivel: number) => (nivel < NIVEL_MIN ? 0 : 14 + (nivel - NIVEL_MIN) * 16);
export const plantasMax = (nivel: number) => Math.max(2, Math.min(6, nivel - 1));
/** plantas del núcleo: sube con cada nivel hasta seis */
export const plantasNucleo = (nivel: number) => Math.max(1, Math.min(5, nivel - 2));
/** cada estancia nueva cuesta un poco más que la anterior; y en cada era rinden más */
export const encarece = (n: number) => 1 + n / 60;
export const POR_ERA = [1, 1, 1.2, 1.4, 1.6];

const cache = new WeakMap<Pieza[], { f: string; m: Map<number, string>; n: number }>();
export const firma = (e: Economia) => { let h = 7, n = 0; for (const q of e.alcazar ?? []) { n += q.p.length; h = (h * 31 + q.k) % 1000000007; for (let i = 0; i < q.p.length; i++) h = (h * 31 + q.p.charCodeAt(i)) % 1000000007; } return n + '.' + h; };
function indice(e: Economia) { const l = e.alcazar ?? [], f = firma(e); let c = cache.get(l); if (!c || c.f !== f) { c = { f, m: new Map(l.map((q) => [q.k, q.p])), n: l.reduce((a, q) => a + q.p.length, 0) }; cache.set(l, c); } return c; }
export const en = (e: Economia, x: number, y: number) => (e.alcazar?.length ? indice(e).m.get(clave(Math.floor(x), Math.floor(y))) ?? '' : '');
export const cuantas = (e: Economia) => (e.alcazar?.length ? indice(e).n : 0);
export const hay = (e: Economia) => !!e.alcazar?.length;
/** casillas que no se pueden pisar (los jardines sí) */
export const macizas = (e: Economia) => (e.alcazar ?? []).filter((q) => q.p !== 'j').map((q) => q.k);
export function coste(e: Economia, id: Estancia): Coste { const f = encarece(cuantas(e)), c: Coste = {}; for (const [r, v] of Object.entries(ESTANCIAS[id].coste)) (c as Record<string, number>)[r] = Math.round((v as number) * f); return c; }

/** el núcleo como casillas con plantas: 'n' cuerpo, 'b' muralla, 'l' patio de losas, 'j' jardín, 'v' torres de las esquinas; con los niveles sube también el centro. La fila de la puerta es el patio. */
export function nucleo(b: Base, nivel: number): Map<number, string> {
  const m = new Map<number, string>(); if (nivel <= 3) return m; const n = plantasNucleo(nivel), { w: W, h: alto } = deFrente(b), H = alto - 1, pon = (i: number, j: number, p: string) => m.set(clave(...casillaCastillo(b, i, j)), p);
  if (W >= 7 && H >= 5) { // castillo de verdad: muralla con adarve, patio de armas y torre del homenaje al fondo, más alta por el centro
    const muro = Math.max(1, Math.min(3, n - 1)), fondo = H - 3;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const orilla = i === 0 || j === 0 || i === W - 1 || j === H - 1, esq = (i === 0 || i === W - 1) && (j === 0 || j === H - 1), casa = i >= 2 && i < W - 2 && j < fondo, alta = i >= 3 && i < W - 3 && j >= 1 && j < fondo - 1;
      pon(i, j, esq ? 'v'.repeat(muro + 2) : casa ? 'nn' + 'g'.repeat(Math.max(0, n - 2 + (alta ? 2 : 0) - 1)) + 'n' : orilla ? 'b'.repeat(muro) : j === H - 2 && (i === 1 || i === W - 2) ? 'j' : 'l'); }
    return m; }
  const cx = W / 2, cy = H / 2;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const esq = (i === 0 || i === W - 1) && (j === 0 || j === H - 1), centro = nivel >= 5 && Math.abs(i + 0.5 - cx) < 1.1 && Math.abs(j + 0.5 - cy) < 1.1; pon(i, j, esq ? 'v'.repeat(n + 1) : 'n'.repeat(n + (centro ? (nivel >= 7 ? 2 : 1) : 0))); }
  return m; }

const VEC = [[0, 1], [-1, 0], [0, -1], [1, 0]];
const dentro = (b: Base, x: number, y: number) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h;
/** por qué no se puede poner esa estancia ahí (sin mirar el terreno ni si toca el castillo) */
export function motivo(e: Economia, b: Base, nivel: number, x: number, y: number, id: Estancia): string | null {
  if (!abierto(eraDe(e), nivel)) return 'El castillo se amplía desde la Era del Hierro.';
  if (dentro(b, x, y)) return 'Ahí está el castillo.';
  if (dentro(pasoCastillo(b, 2), x, y)) return 'Delante de la puerta hay que dejar paso.';
  if (Math.hypot(x + 0.5 - b.x - b.w / 2, y + 0.5 - b.y - b.h / 2) > LEJOS) return 'Demasiado lejos del castillo.';
  const p = en(e, x, y); if (!p) return null;
  if (id === 'j') return 'El jardín va en el suelo.';
  if (p === 'j') return 'Ahí hay un jardín: quítalo antes.';
  if (p.endsWith('v') && id !== 'v') return 'Encima de una torre solo va otra planta de torre.';
  return p.length >= plantasMax(nivel) ? `Como mucho ${plantasMax(nivel)} plantas: sube el nivel del castillo.` : null;
}
/** ¿se puede salir andando de la puerta del castillo? */
function puertaLibre(b: Base, tapa: (x: number, y: number) => boolean) {
  const R = LEJOS + 3, [cx, cy] = casillaCastillo(b, Math.floor(deFrente(b).w / 2), deFrente(b).h), vis = new Set<number>([clave(cx, cy)]), cola: [number, number][] = [[cx, cy]];
  for (let i = 0; i < cola.length; i++) { const [x, y] = cola[i]; if (Math.max(Math.abs(x - cx), Math.abs(y - cy)) >= R) return true; for (const [a, c] of VEC) { const k = clave(x + a, y + c); if (vis.has(k) || dentro(b, x + a, y + c) || tapa(x + a, y + c)) continue; vis.add(k); cola.push([x + a, y + c]); } }
  return false; }
/** qué casillas de un plano se pueden construir, en orden: cada una tiene que tocar el castillo, otra estancia u otra del plano */
export function planear(e: Economia, b: Base, nivel: number, id: Estancia, casillas: [number, number][], suelo: (x: number, y: number) => boolean): number[] {
  const hechas = new Set<number>(), sale: number[] = []; let quedan = casillas.filter(([x, y]) => !motivo(e, b, nivel, x, y, id) && (en(e, x, y) || suelo(x, y))), libres = cabida(nivel) - cuantas(e);
  const ocupa = (x: number, y: number) => { const p = en(e, x, y); return !!p && p !== 'j'; };
  for (let sigue = true; sigue && libres > 0;) { sigue = false; const luego: [number, number][] = [];
    for (const [x, y] of quedan) { const k = clave(x, y), toca = !!en(e, x, y) || VEC.some(([a, c]) => dentro(b, x + a, y + c) || !!en(e, x + a, y + c) || hechas.has(clave(x + a, y + c)));
      if (!toca || libres <= 0) { luego.push([x, y]); continue; }
      if (id !== 'j' && !en(e, x, y) && !puertaLibre(b, (p, q) => (p === x && q === y) || ocupa(p, q) || hechas.has(clave(p, q)))) continue; hechas.add(k); sale.push(k); libres--; sigue = true; }
    quedan = luego; }
  return sale; }
/** qué casillas se pueden quitar (la planta de arriba de cada una) sin dejar ninguna estancia suelta */
export function planearQuitar(e: Economia, b: Base, casillas: [number, number][]): number[] {
  const m = new Map((e.alcazar ?? []).map((q) => [q.k, q.p])), sale: number[] = [];
  const unidas = () => { const vis = new Set<number>(), cola: number[] = []; const mira = (x: number, y: number) => { const k = clave(x, y); if (m.has(k) && !vis.has(k)) { vis.add(k); cola.push(k); } };
    for (let i = 0; i < b.w; i++) { mira(b.x + i, b.y - 1); mira(b.x + i, b.y + b.h); } for (let j = 0; j < b.h; j++) { mira(b.x - 1, b.y + j); mira(b.x + b.w, b.y + j); }
    for (let i = 0; i < cola.length; i++) { const [x, y] = deClave(cola[i]); for (const [a, c] of VEC) mira(x + a, y + c); } return vis.size === m.size; };
  let quedan = casillas.map(([x, y]) => clave(x, y)).filter((k) => m.has(k));
  for (let sigue = true; sigue;) { sigue = false; const luego: number[] = []; for (const k of quedan) { const p = m.get(k)!; if (p.length > 1) { m.set(k, p.slice(0, -1)); sale.push(k); continue; } m.delete(k); if (unidas()) { sale.push(k); sigue = true; } else { m.set(k, p); luego.push(k); } } quedan = luego; }
  return sale; }
/** pone una estancia (encima de lo que haya) pagándola */
export function poner(e: Economia, k: number, id: Estancia): string | null {
  const c = coste(e, id); if (!puedePagar(e, c)) return 'Te falta material para seguir ampliando el castillo.'; pagar(e, c);
  const l = (e.alcazar ??= []), q = l.find((v) => v.k === k); if (q) q.p += id; else l.push({ k, p: id }); return null; }
/** quita la planta de arriba y devuelve la mitad del material */
export function quitar(e: Economia, k: number): boolean {
  const l = e.alcazar ?? [], i = l.findIndex((v) => v.k === k); if (i < 0) return false; const id = l[i].p.slice(-1) as Estancia; if (l[i].p.length > 1) l[i].p = l[i].p.slice(0, -1); else l.splice(i, 1);
  for (const [r, v] of Object.entries(coste(e, id))) (e.rec as Record<string, number>)[r] += Math.floor((v as number) / 2); return true; }

/** torres del castillo: disparan desde lo alto, mejor cuanto más altas */
export const torres = (e: Economia) => (e.alcazar ?? []).filter((q) => q.p.endsWith('v')).map((q) => { const [x, y] = deClave(q.k); return { x: x + 0.5, y: y + 0.5, plantas: q.p.length, nivel: Math.min(3, 1 + Math.floor(q.p.length / 3)) }; });
const memo = new WeakMap<Pieza[], { f: string; v: Record<Efecto, number> }>();
function efectos(e: Economia) {
  const l = e.alcazar!, era = eraDe(e), f = firma(e) + '/' + era, c = memo.get(l); if (c?.f === f) return c.v;
  const v = { vivienda: 0, felicidad: 0, impuestos: 0, almacen: 0, ataque: 0, saber: 0, rey: 0, abrigo: 0, torres: torres(e).length } as Record<Efecto, number>, k = POR_ERA[Math.max(0, Math.min(4, era - 1))];
  for (const q of l) for (const id of q.p as Iterable<Estancia>) { const d = ESTANCIAS[id]; if (d.ef !== 'torres') v[d.ef] = Math.min(d.tope * k, v[d.ef] + d.da * k); } memo.set(l, { f, v }); return v; }
/** lo que suma el castillo ampliado (0 si no hay nada) */
export const ef = (e: Economia, k: Efecto) => (e.alcazar?.length ? efectos(e)[k] : 0);
/** lista de ventajas para el panel */
export function resumen(e: Economia): string[] { const v = new Set<Efecto>(); return IDS.flatMap((id) => { const d = ESTANCIAS[id]; if (v.has(d.ef) || !ef(e, d.ef)) return []; v.add(d.ef); return [d.txt(ef(e, d.ef))]; }); }
