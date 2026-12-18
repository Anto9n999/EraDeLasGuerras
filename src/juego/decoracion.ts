/** v0.99.180: el INTERIOR DE TU CASTILLO se decora (apuntes/PLAN_COMPLEJOS.md, punto 4).
 *  Muebles y trofeos que se GANAN jugando (logros, bestias, dragones, reinas, la Z4…) y se colocan en el salón del trono.
 *  No chocan con el modo historia: solo se pueden poner en suelo libre, nunca encima de los puntos donde se colocan los
 *  personajes de las escenas (ni a su lado), y siempre tiene que quedar camino desde la puerta a todos esos puntos.
 *  Módulo puro (main.ts reúne el contexto; escenaCastillo.ts dibuja). */
import { SUELO, SOLIDOS, puntos, type Planta } from './escenasCastillo';

export type IdMueble = 'maceta' | 'alfombra' | 'armadura' | 'trofeo_bestia' | 'cabeza_jefe' | 'cuadro_reina' | 'cabeza_dragon' | 'cofre' | 'globo' | 'reloj' | 'estatua' | 'organo' | 'colmillo_mamut' | 'barco' | 'librero' | 'fuente';
export interface CtxDeco { era: number; jefes: number; capturas: number; tesoros: number; ruinas: number; reinas: number; dragones: number; reinosHielo: number; barcos: number; historias: number; hordas: number }
export interface Mueble { nombre: string; icono: string; desc: string; como: string; /** cuántos tienes según lo jugado */ cuantos: (c: CtxDeco) => number }
const si = (b: boolean, n = 1) => (b ? n : 0);
export const MUEBLES: Record<IdMueble, Mueble> = {
  maceta: { nombre: 'Maceta con flores', icono: '🪴', desc: 'Flores del jardín real.', como: 'Gratis (3).', cuantos: () => 3 },
  alfombra: { nombre: 'Alfombra bordada', icono: '🟥', desc: 'Con el escudo de tu reino.', como: 'Gratis (2).', cuantos: () => 2 },
  librero: { nombre: 'Librería', icono: '📚', desc: 'Crónicas de tu reinado.', como: 'Una por cada historia acabada (máx. 3).', cuantos: (c) => Math.min(3, c.historias) },
  armadura: { nombre: 'Armadura de gala', icono: '🛡', desc: 'Brilla aunque nadie la lleve.', como: 'Llega a la era 2 (2 armaduras).', cuantos: (c) => si(c.era >= 2, 2) },
  trofeo_bestia: { nombre: 'Trofeo de bestia', icono: '🦌', desc: 'Una cornamenta de las tierras salvajes.', como: 'Una por cada 5 bestias capturadas (máx. 4).', cuantos: (c) => Math.min(4, Math.floor(c.capturas / 5)) },
  cabeza_jefe: { nombre: 'Cabeza de caudillo', icono: '👹', desc: 'El casco de un jefe de horda vencido.', como: 'Una por cada 3 jefes vencidos (máx. 3).', cuantos: (c) => Math.min(3, Math.floor(c.jefes / 3)) },
  cofre: { nombre: 'Cofre del tesoro', icono: '💰', desc: 'Lleno de monedas de ruinas olvidadas.', como: 'Encuentra 5 tesoros o ruinas.', cuantos: (c) => si(c.tesoros + c.ruinas >= 5) },
  cuadro_reina: { nombre: 'Retrato de una reina', icono: '🖼', desc: 'Pintado al óleo para el salón.', como: 'Uno por cada dama de tu harén (máx. 4).', cuantos: (c) => Math.min(4, c.reinas) },
  estatua: { nombre: 'Estatua del Rey', icono: '🗿', desc: 'Tú, en mármol, algo más alto.', como: 'Llega a la era 3.', cuantos: (c) => si(c.era >= 3) },
  fuente: { nombre: 'Fuente interior', icono: '⛲', desc: 'El agua canta en el salón.', como: 'Rechaza 25 hordas.', cuantos: (c) => si(c.hordas >= 25) },
  reloj: { nombre: 'Reloj de latón', icono: '🕰', desc: 'Engranajes a la vista: tic, tac.', como: 'Llega a la era 4.', cuantos: (c) => si(c.era >= 4) },
  organo: { nombre: 'Órgano de vapor', icono: '🎹', desc: 'Suena con tubos de cobre.', como: 'Llega a la era 5.', cuantos: (c) => si(c.era >= 5) },
  barco: { nombre: 'Barco en una botella', icono: '⛵', desc: 'Una maqueta de tu flota.', como: 'Ten un puerto o un astillero.', cuantos: (c) => si(c.barcos > 0) },
  cabeza_dragon: { nombre: 'Cráneo de dragón', icono: '🐉', desc: 'De un dragón de las calderas del norte.', como: 'Captura un dragón de caldera.', cuantos: (c) => si(c.dragones > 0) },
  globo: { nombre: 'Globo del mundo', icono: '🌐', desc: 'Con el continente helado dibujado.', como: 'Rinde un reino del hielo (Z4).', cuantos: (c) => si(c.reinosHielo > 0) },
  colmillo_mamut: { nombre: 'Colmillos de mamut', icono: '🦣', desc: 'Regalo de los clanes del norte.', como: 'Rinde 2 reinos del hielo.', cuantos: (c) => si(c.reinosHielo >= 2) },
};
export const IDS_MUEBLE = Object.keys(MUEBLES) as IdMueble[];
export interface Pieza { id: IdMueble; x: number; y: number }
export interface EstadoDeco { piezas: Pieza[] }
export const MAX_PIEZAS = 40;
export const nuevaDeco = (): EstadoDeco => ({ piezas: [] });
export function normalizarDeco(x?: Partial<EstadoDeco> | null): EstadoDeco {
  const p = Array.isArray(x?.piezas) ? x!.piezas.filter((q) => q && IDS_MUEBLE.includes(q.id) && Number.isInteger(q.x) && Number.isInteger(q.y)) : [];
  return { piezas: p.slice(0, MAX_PIEZAS) };
}
/** Cuántos quedan por colocar de cada mueble. */
export function libres(e: EstadoDeco, c: CtxDeco): Record<IdMueble, number> {
  const r = {} as Record<IdMueble, number>;
  for (const id of IDS_MUEBLE) r[id] = Math.max(0, MUEBLES[id].cuantos(c) - e.piezas.filter((p) => p.id === id).length);
  return r;
}
/** Casillas reservadas para las historias: los puntos de las escenas y sus vecinas, y todo lo que no es suelo. */
export function reservadas(pl: Planta): Set<number> {
  const r = new Set<number>();
  for (let k = 0; k < pl.t.length; k++) if (pl.t[k] !== SUELO) r.add(k);
  for (const p of Object.values(puntos('castillo'))) {
    const cx = Math.floor(p.x), cy = Math.floor(p.y);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const x = cx + dx, y = cy + dy; if (x >= 0 && y >= 0 && x < pl.w && y < pl.h) r.add(y * pl.w + x); }
  }
  return r;
}
/** ¿Se llega desde la puerta a todos los puntos de las escenas con esas casillas ocupadas? */
export function conectado(pl: Planta, ocupadas: ReadonlySet<number>): boolean {
  const PT = puntos('castillo'), k0 = Math.floor(PT.puerta.y) * pl.w + Math.floor(PT.puerta.x);
  const libre = (k: number) => !SOLIDOS.has(pl.t[k]) && !ocupadas.has(k);
  const visto = new Set([k0]), cola = [k0];
  while (cola.length) {
    const k = cola.pop()!, x = k % pl.w, y = Math.floor(k / pl.w);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= pl.w || ny >= pl.h) continue; const j = ny * pl.w + nx; if (!visto.has(j) && libre(j)) { visto.add(j); cola.push(j); } }
  }
  // los puntos que caen dentro de un mueble fijo (trono, mesa) cuentan si se llega a su lado
  return Object.values(PT).every((p) => { const x = Math.floor(p.x), y = Math.floor(p.y), k = y * pl.w + x; return visto.has(k) || [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => visto.has((y + dy) * pl.w + x + dx)); });
}
/** Por qué no se puede poner ahí (o null). */
export function motivoPoner(e: EstadoDeco, c: CtxDeco, pl: Planta, id: IdMueble, x: number, y: number): string | null {
  if (x < 0 || y < 0 || x >= pl.w || y >= pl.h) return 'Fuera del salón.';
  const k = y * pl.w + x;
  if ((libres(e, c)[id] ?? 0) <= 0) return `No te quedan: ${MUEBLES[id].como}`;
  if (e.piezas.length >= MAX_PIEZAS) return `Como mucho ${MAX_PIEZAS} piezas.`;
  if (e.piezas.some((p) => p.x === x && p.y === y)) return 'Ya hay algo ahí.';
  if (reservadas(pl).has(k)) return 'Ese sitio lo usan las historias (o no es suelo).';
  const ocup = new Set(e.piezas.map((p) => p.y * pl.w + p.x)); ocup.add(k);
  if (!conectado(pl, ocup)) return 'Taparía el paso: tiene que quedar camino a todas las salas.';
  return null;
}
export function poner(e: EstadoDeco, c: CtxDeco, pl: Planta, id: IdMueble, x: number, y: number): string | null {
  const m = motivoPoner(e, c, pl, id, x, y); if (!m) e.piezas.push({ id, x, y }); return m;
}
export function quitar(e: EstadoDeco, x: number, y: number): IdMueble | null {
  const i = e.piezas.findIndex((p) => p.x === x && p.y === y); if (i < 0) return null;
  return e.piezas.splice(i, 1)[0].id;
}
