// v0.68 — MUROS A TRAMOS (idea del usuario: Going Medieval / Stronghold). Se dibujan casilla a casilla con la
// herramienta de caminos. Nadie los cruza: los tuyos pasan por las PUERTAS; los enemigos no, así que rodean la
// muralla buscando un hueco y, si la ciudad está cerrada, la golpean hasta romper un tramo.
// Regla de las eras (CLAUDE.md): el muro cambia de aspecto con la era Y aguanta más (VIDA_MURO). Lógica pura.
import type { Economia, Coste } from './economia';
import { eraDe, pagar, puedePagar } from './economia';
import { clave } from './caminos';
import { reparaRunas } from './tecnologia';

/** v0.69: clase de tramo: muro, puerta (los tuyos pasan) o torreón (dispara desde lo alto). */
export type Clase = 'muro' | 'puerta' | 'torreon';
export interface Muro { k: number; vida: number; puerta?: boolean; /** v0.99.478: hacia dónde mira la puerta (0-3), si el jugador la ha girado; sin poner, se orienta sola con el muro */ rot?: number; torreon?: boolean; /** era con la que se calculó su vida (al subir de era mejora solo) */ era?: number; /** s desde el último golpe (no se repara mientras le pegan) */ golpe?: number }
/** Nombre del tramo en cada era (lo que se ve en el dibujo). */
export const NOMBRE_MURO = ['Empalizada', 'Muro de piedra', 'Muro con contrafuertes', 'Muro de ladrillo y hierro', 'Muro blindado de vapor'];
/** Vida de un tramo en cada era: lo que cambia de verdad al mejorar. */
export const VIDA_MURO = [150, 400, 600, 850, 1200];
export const COSTE_MURO: Coste[] = [{ madera: 5 }, { piedra: 6 }, { piedra: 8, hierro: 1 }, { piedra: 7, hierro: 2 }, { piedra: 7, acero: 2 }];
/** Una puerta cuesta como 3 tramos y aguanta un 50 % más; un torreón, como 6 y el doble (y dispara). */
export const PUERTA_X = 3, TORREON_X = 6;
const MULT_VIDA: Record<Clase, number> = { muro: 1, puerta: 1.5, torreon: 2 }, MULT_COSTE: Record<Clase, number> = { muro: 1, puerta: PUERTA_X, torreon: TORREON_X };
export const claseDe = (m: Muro): Clase => (m.torreon ? 'torreon' : m.puerta ? 'puerta' : 'muro');
/** Vida que recupera un tramo por segundo (los albañiles lo arreglan) si nadie le ha pegado en `CALMA` s. */
export const REPARA = 0.02, CALMA = 8;

const idx = (era: number) => Math.max(0, Math.min(4, era - 1));
export const vidaMax = (era: number, clase: Clase = 'muro') => VIDA_MURO[idx(era)] * MULT_VIDA[clase];
export function costeMuro(era: number, clase: Clase = 'muro'): Coste {
  const c: Coste = {};
  for (const [r, v] of Object.entries(COSTE_MURO[idx(era)])) (c as Record<string, number>)[r] = (v as number) * MULT_COSTE[clase];
  return c;
}
export const nombreMuro = (era: number, clase: Clase = 'muro') => (clase === 'puerta' ? `Puerta (${NOMBRE_MURO[idx(era)].toLowerCase()})` : clase === 'torreon' ? `Torreón (${NOMBRE_MURO[idx(era)].toLowerCase()})` : NOMBRE_MURO[idx(era)]);

// índice por casilla: se rehace solo si cambia la lista
const cache = new WeakMap<Muro[], { n: number; m: Map<number, Muro> }>();
function indice(e: Economia) {
  const l = e.muros ?? [];
  let c = cache.get(l);
  if (!c || c.n !== l.length) { c = { n: l.length, m: new Map(l.map((m) => [m.k, m])) }; cache.set(l, c); }
  return c.m;
}
export const muroEn = (e: Economia, x: number, y: number) => (e.muros?.length ? indice(e).get(clave(Math.floor(x), Math.floor(y))) : undefined);
/** ¿Bloquea el paso? Un muro a todos; una puerta solo a los enemigos. */
export function bloquea(e: Economia, x: number, y: number, enemigo: boolean) {
  const m = muroEn(e, x, y);
  return !!m && (enemigo || !m.puerta);
}

/** hacia dónde mira una puerta si nadie la gira: siguiendo el muro. `v` = vecinos con muro: 1 sur, 2 oeste, 4 norte, 8 este */
export const giroSolo = (v: number) => ((v & 5) && !(v & 10) ? 1 : 0);
export const giroPuerta = (rot: number | undefined, v: number) => rot ?? giroSolo(v);
/** los muros que tocan una casilla, con el mismo código de vecinos */
export const vecinos = (e: Economia, x: number, y: number) => (muroEn(e, x, y + 1) ? 1 : 0) | (muroEn(e, x - 1, y) ? 2 : 0) | (muroEn(e, x, y - 1) ? 4 : 0) | (muroEn(e, x + 1, y) ? 8 : 0);
/** gira una puerta ya puesta un cuarto de vuelta (gratis). Devuelve hacia dónde mira, o null si ahí no hay puerta */
export function girarPuerta(e: Economia, x: number, y: number): number | null {
  const m = muroEn(e, x, y); if (!m?.puerta) return null;
  return (m.rot = (giroPuerta(m.rot, vecinos(e, x, y)) + 1) % 4);
}

/** Pone un tramo (o puerta) pagándolo. Devuelve un motivo si no se puede. Si ya hay un muro y se pide puerta, lo cambia. */
export function poner(e: Economia, x: number, y: number, clase: Clase = 'muro'): string | null {
  const era = eraDe(e), viejo = muroEn(e, x, y), puerta = clase === 'puerta' || undefined, torreon = clase === 'torreon' || undefined;
  if (viejo && claseDe(viejo) === clase) return 'Ya hay uno ahí.';
  const coste = costeMuro(era, clase);
  if (!puedePagar(e, coste)) return `Te falta material: ${Object.entries(coste).map(([r, v]) => `${v} de ${r}`).join(' y ')}.`;
  pagar(e, coste);
  if (viejo) { viejo.puerta = puerta; delete viejo.rot; viejo.torreon = torreon; viejo.vida = vidaMax(era, clase); viejo.era = era; return null; }
  (e.muros ??= []).push({ k: clave(Math.floor(x), Math.floor(y)), vida: vidaMax(era, clase), puerta, torreon, era });
  return null;
}
/** Quita un tramo y devuelve la mitad del material. */
export function quitar(e: Economia, x: number, y: number) {
  const m = muroEn(e, x, y);
  if (!m) return false;
  e.muros!.splice(e.muros!.indexOf(m), 1);
  for (const [r, v] of Object.entries(costeMuro(eraDe(e), claseDe(m)))) (e.rec as Record<string, number>)[r] += Math.floor((v as number) / 2);
  return true;
}
/** Un enemigo golpea el tramo. Devuelve true si lo derriba. */
export function golpear(e: Economia, x: number, y: number, d: number) {
  const m = muroEn(e, x, y);
  if (!m) return false;
  m.vida -= d; m.golpe = 0;
  if (m.vida > 0) return false;
  e.muros!.splice(e.muros!.indexOf(m), 1);
  return true;
}
/** Los tramos que nadie golpea se reparan poco a poco (y al subir de era aguantan más). */
export function reparar(e: Economia, dt: number) {
  const era = eraDe(e), ru = reparaRunas(e); // v0.81: runas de escamas
  for (const m of e.muros ?? []) {
    m.golpe = (m.golpe ?? CALMA) + dt;
    const max = vidaMax(era, claseDe(m));
    if (m.era !== era) { m.vida *= max / vidaMax(m.era ?? era, claseDe(m)); m.era = era; } // la nueva era lo refuerza
    if (m.golpe >= ru.calma && m.vida < max) m.vida = Math.min(max, m.vida + max * REPARA * ru.mult * dt);
  }
}
/** El tramo con enemigo más cercano a (x, y) a menos de `r` casillas que cierra el paso (para golpearlo). */
export function muroCerca(e: Economia, x: number, y: number, r = 1.3): [number, number] | null {
  let mejor: [number, number] | null = null, md = r;
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
    const cx = Math.floor(x) + i, cy = Math.floor(y) + j;
    if (!muroEn(e, cx, cy)) continue;
    const d = Math.hypot(cx + 0.5 - x, cy + 0.5 - y);
    if (d < md) { md = d; mejor = [cx, cy]; }
  }
  return mejor;
}
/** v0.69: los torreones disparan como una torre de vigía de su era, desde lo alto (más alcance). */
export const torreones = (e: Economia) => (e.muros ?? []).filter((m) => m.torreon);
