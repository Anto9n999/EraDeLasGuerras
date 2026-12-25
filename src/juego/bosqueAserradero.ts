// EL BOSQUE DEL ASERRADERO (pedido del usuario): el aserradero ya no saca madera del aire. El jugador le pone parcelas de
// árboles, casilla a casilla como los campos de la granja, y sus leñadores cortan un árbol, dejan el tocón, replantan y el
// brote crece hasta poder cortarse otra vez. Sin árboles no hay madera. Los árboles silvestres que ya estaban ahí cuentan.
// Un aserradero sin `arboles` (partidas viejas sin convertir, simulaciones) sigue con la regla antigua del terreno.
import { clave, deClave } from './caminos';
import { rectDe } from './huella';

/** una casilla de la parcela. `t`: segundos que lleva creciendo (menos de 0 = casilla sin árbol).
 *  `m`: ya ha sido adulto alguna vez (cuenta para la madera). `s`: es un árbol silvestre del mapa, aún sin cortar */
export interface ArbolParcela { k: number; t: number; m?: 1; s?: 1 }
/** lo que hace falta de un edificio */
export interface Aserradero { tipo: string; x: number; y: number; nivel: number; obra: number; rot?: number; vivero?: boolean; arboles?: ArbolParcela[]; /** partida de antes sin hueco para la parcela: rinde según el terreno */ sinSitio?: 1; /** segundos de tala acumulados */ tala?: number; /** segundos que lleva el guardabosques con el próximo brote */ siembra?: number }
/** la economía, para gastar las semillas del Rey */
export interface ConSemillas { edificios: Aserradero[]; semillas?: number }

/** segundos de brote a árbol que se puede cortar, y cada cuánto le toca a cada árbol (así siempre hay alguno hecho) */
export const CRECE = 240, CICLO = 300;
/** hasta dónde llegan los leñadores y cuánto tarda el guardabosques en plantar una casilla vacía */
export const ALCANCE = 7, SIEMBRA = 60;
/** oro que cuesta comprar un brote para una casilla vacía */
export const ORO_BROTE = 4;
export const maxArboles = (nivel = 1) => 12 + (nivel - 1) * 4;

export type Fase = 'vacia' | 'tocon' | 'brote' | 'joven' | 'adulto';
export const faseDe = (a: ArbolParcela): Fase => (a.t < 0 ? 'vacia' : a.t >= CRECE ? 'adulto' : a.m && a.t < CRECE * 0.12 ? 'tocon' : a.t < CRECE * 0.5 ? 'brote' : 'joven');
const listo = (a: ArbolParcela) => a.t >= CRECE;

export const arbolesDe = (b: Aserradero): ArbolParcela[] => b.arboles ?? [];
export const enBosque = (b: Aserradero, x: number, y: number) => { const k = clave(x, y); return b.tipo === 'aserradero' && arbolesDe(b).some((a) => a.k === k); };

/** ¿toca la casilla el aserradero u otra casilla suya? (van seguidas) */
export function toca(b: Aserradero, x: number, y: number, l: readonly ArbolParcela[] = arbolesDe(b)): boolean {
  const r = rectDe(b as Parameters<typeof rectDe>[0]), dx = x >= r.x && x < r.x + r.w, dy = y >= r.y && y < r.y + r.h;
  if ((dx && (y === r.y - 1 || y === r.y + r.h)) || (dy && (x === r.x - 1 || x === r.x + r.w))) return true;
  return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => { const k = clave(x + i, y + j); return l.some((a) => a.k === k); });
}
export const lejos = (b: Aserradero, x: number, y: number) => { const r = rectDe(b as Parameters<typeof rectDe>[0]); return Math.max(r.x - x, x - (r.x + r.w - 1), r.y - y, y - (r.y + r.h - 1)) > ALCANCE; };

/** añade una casilla; `silvestre` = ya hay un árbol en pie, que cuenta desde el primer momento */
export function ponCasilla(b: Aserradero, x: number, y: number, silvestre: boolean): boolean {
  const l = arbolesDe(b);
  if (enBosque(b, x, y) || l.length >= maxArboles(b.nivel) || lejos(b, x, y) || !toca(b, x, y)) return false;
  b.arboles = [...l, silvestre ? { k: clave(x, y), t: CRECE, m: 1, s: 1 } : { k: clave(x, y), t: -1 }]; return true;
}
/** quita una casilla y las que se quedan sueltas */
export function quitaCasilla(b: Aserradero, x: number, y: number): boolean {
  if (!enBosque(b, x, y)) return false;
  const k = clave(x, y); let quedan = arbolesDe(b).filter((a) => a.k !== k); const out: ArbolParcela[] = [];
  for (let sigue = true; sigue;) { sigue = false; quedan = quedan.filter((a) => { const [i, j] = deClave(a.k); if (!toca(b, i, j, out)) return true; out.push(a); sigue = true; return false; }); }
  b.arboles = out; return true;
}
/** elige sola las casillas más cercanas hasta llenar; primero las que ya tienen árbol */
export function rellenar(b: Aserradero, puede: (x: number, y: number) => boolean, silvestre: (x: number, y: number) => boolean): number {
  const r = rectDe(b as Parameters<typeof rectDe>[0]), cx = r.x + r.w / 2 - 0.5, cy = r.y + r.h / 2 - 0.5, l: [number, number, number, boolean][] = [];
  for (let y = r.y - ALCANCE; y < r.y + r.h + ALCANCE; y++) for (let x = r.x - ALCANCE; x < r.x + r.w + ALCANCE; x++) if (puede(x, y)) l.push([Math.hypot(x - cx, y - cy), x, y, silvestre(x, y)]);
  const arb = l.filter((q) => q[3]); for (const q of l) if (q[3]) q[0] -= 5; else { let d = 6; for (const a of arb) d = Math.min(d, Math.hypot(a[1] - q[1], a[2] - q[2])); q[0] += d * 0.9; } // las vacías, camino de los árboles
  l.sort((p, q) => p[0] - q[0]); let n = 0;
  for (let puso = true; puso;) { puso = false; for (const [, x, y, s] of l) if (ponCasilla(b, x, y, s)) { n++; puso = true; break; } }
  return n;
}

/** planta un brote en una casilla vacía de la parcela. false si ahí no hay ninguna */
export function plantar(b: Aserradero, x: number, y: number): boolean {
  if (b.tipo !== 'aserradero') return false;
  const k = clave(x, y), a = arbolesDe(b).find((q) => q.k === k); if (!a || a.t >= 0) return false;
  a.t = 0; return true;
}
/** El Rey planta una de sus semillas (`eco.semillas`) en una casilla libre de la parcela de un aserradero.
 *  Devuelve false, y no gasta nada, si no lleva semillas o si en (x, y) no hay una casilla libre. */
export function plantarSemilla(eco: ConSemillas, x: number, y: number): boolean {
  if (!((eco.semillas ?? 0) >= 1)) return false;
  const i = Math.floor(x), j = Math.floor(y);
  if (!eco.edificios.some((b) => plantar(b, i, j))) return false;
  eco.semillas = eco.semillas! - 1; return true;
}

/** lo que rinde según sus árboles: con la parcela llena, como el mejor bosque de antes. Los brotes que nunca han sido adultos no cuentan */
export const factorArboles = (b: Aserradero): number => (1.5 * arbolesDe(b).filter((a) => a.m).length) / maxArboles(b.nivel);

/** Partidas de antes: el aserradero ya puesto recibe su parcela llena de árboles, para que nadie se quede sin madera de golpe.
 *  Si alrededor no caben ni la mitad, se queda con la regla de antes (`sinSitio`). */
export function adoptar(b: Aserradero, puede: (x: number, y: number) => boolean, silvestre: (x: number, y: number) => boolean): boolean {
  if (b.tipo !== 'aserradero' || b.arboles || b.sinSitio) return false;
  b.arboles = []; rellenar(b, puede, silvestre);
  if (b.arboles.length < maxArboles(b.nivel) / 2) { delete b.arboles; b.sinSitio = 1; return false; }
  for (const a of arbolesDe(b)) { a.t = CRECE; a.m = 1; }
  return true;
}
/** Pasa el tiempo: los árboles crecen y, si hay leñadores (`ritmo` 0-1), cortan los hechos y replantan. Devuelve los árboles cortados. */
export function avanzar(b: Aserradero, dt: number, ritmo: number): ArbolParcela[] {
  const l = arbolesDe(b), caidos: ArbolParcela[] = [];
  for (const a of l) if (a.t >= 0 && a.t < CRECE && (ritmo > 0 || faseDe(a) !== 'tocon')) { a.t = Math.min(CRECE, a.t + dt); if (listo(a)) a.m = 1; } // el tocón espera a que alguien replante
  if (ritmo <= 0) return caidos;
  const vacia = b.vivero ? l.find((a) => a.t < 0) : undefined;
  if (vacia) { b.siembra = (b.siembra ?? 0) + dt; if (b.siembra >= SIEMBRA) { b.siembra = 0; vacia.t = 0; } }
  const n = l.filter((a) => a.m).length; if (!n) { b.tala = 0; return caidos; }
  const cada = CICLO / n; b.tala = Math.min(CICLO, (b.tala ?? 0) + dt * ritmo);
  while (b.tala >= cada) { const a = l.find(listo); if (!a) break; b.tala -= cada; caidos.push({ ...a }); a.t = 0; delete a.s; l.push(l.splice(l.indexOf(a), 1)[0]); } // al final de la cola: se turnan
  return caidos;
}
/** v0.99.494 (H005): segundos hasta que caiga el próximo árbol (la madera llega de golpe, con el árbol); null si no hay ninguno para cortar */
export function proximoCorte(b: Aserradero, ritmo: number): number | null {
  const n = arbolesDe(b).filter((a) => a.m).length; return !n || ritmo <= 0 ? null : Math.max(0, CICLO / n - (b.tala ?? 0)) / ritmo;
}
/** Avisa de cada árbol que cae (main.ts: el golpe, las hojas y la madera de su especie). Se llama antes de limpiar la casilla. */
export const alCaer: { f: ((b: Aserradero, x: number, y: number, silvestre: boolean, madera: number) => void) | null } = { f: null };
/** Por qué no da madera (null: va bien). Lo dice la ficha. */
export function porQueNo(b: Aserradero, trabajadores: number): string | null {
  const l = arbolesDe(b), vivos = l.filter((a) => a.t >= 0);
  if (!l.length) return 'No da madera porque no tiene parcelas de árboles. Pulsa «Elegir parcelas de árboles» y marca casillas a su lado.';
  if (!vivos.length) return 'No da madera porque sus parcelas están vacías. Planta brotes o elige casillas que ya tengan árboles.';
  if (!trabajadores) return 'No da madera porque no tiene leñadores. Asígnale trabajadores.';
  if (!l.some((a) => a.m)) { const s = CRECE - Math.max(...vivos.map((a) => a.t)); return `Aún no da madera: los brotes están creciendo. El primero se podrá cortar en ${s > 90 ? Math.ceil(s / 60) + ' minutos' : Math.ceil(s) + ' segundos'}.`; }
  return null;
}
/** el árbol al que va el i-ésimo leñador (null: no hay ninguno hecho) */
export function arbolDeTurno(b: Aserradero, i: number): [number, number] | null { const l = arbolesDe(b).filter(listo); return l.length ? deClave(l[i % Math.min(l.length, 3)].k) : null; }
