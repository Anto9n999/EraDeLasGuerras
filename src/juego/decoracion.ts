/** v0.99.180: el INTERIOR DE TU CASTILLO se decora (apuntes/PLAN_COMPLEJOS.md, punto 4).
 *  Muebles y trofeos que se GANAN jugando (logros, bestias, dragones, reinas, la Z4…) y se colocan en el salón del trono.
 *  No chocan con el modo historia: solo se pueden poner en suelo libre, nunca encima de los puntos donde se colocan los
 *  personajes de las escenas (ni a su lado), y siempre tiene que quedar camino desde la puerta a todos esos puntos.
 *  Módulo puro (main.ts reúne el contexto; escenaCastillo.ts dibuja). */
import { SUELO, MADERA, CESPED, MURO, SOLIDOS, puntos, type Planta } from './escenasCastillo';
import * as AD from './adornosCastillo';
import * as CC from './casaCastillo';

export type IdMueble = 'maceta' | 'alfombra' | 'armadura' | 'trofeo_bestia' | 'cabeza_jefe' | 'cuadro_reina' | 'cabeza_dragon' | 'cofre' | 'globo' | 'reloj' | 'estatua' | 'organo' | 'colmillo_mamut' | 'barco' | 'librero' | 'fuente';
export interface CtxDeco { /** v0.99.272: nivel del castillo (planos de adornos y alas) */ nivel?: number; era: number; jefes: number; capturas: number; tesoros: number; ruinas: number; reinas: number; dragones: number; reinosHielo: number; barcos: number; historias: number; hordas: number }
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
  cuadro_reina: { nombre: 'Retrato de una reina', icono: '🖼', desc: 'Pintado al óleo para el salón.', como: 'Uno por cada dama de tu familia (máx. 4).', cuantos: (c) => Math.min(4, c.reinas) },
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
/** v0.99.272: una pieza puede ser un mueble ganado (MUEBLES) o un adorno fabricado (adornosCastillo). */
export interface Pieza { id: string; x: number; y: number; /** v0.99.478: girada (mira al otro lado); v0.99.508: cuartos de vuelta */ e?: 1 | 2 | 3 }
/** `hechos`: adornos fabricados (id -> cuántos). Las piezas se guardan en coordenadas del castillo de siempre. */
export interface EstadoDeco { piezas: Pieza[]; hechos: Record<string, number>; /** v0.99.513: los muebles de la casa y los adornos puestos fuera del salón */ casa: CC.CasaDeco }
/** adornos colocados en todo el castillo */
export const puestas = (e: EstadoDeco) => e.piezas.length + e.casa.piezas.length;
export const MAX_PIEZAS = 40;
export const maxPiezas = (nivel = 1) => MAX_PIEZAS + 8 * Math.max(0, Math.min(15, nivel) - 1);
export const nuevaDeco = (): EstadoDeco => ({ piezas: [], hechos: {}, casa: CC.nueva() });
export const existe = (id: string) => (IDS_MUEBLE as string[]).includes(id) || !!AD.ADORNO[id];
export function normalizarDeco(x?: Partial<EstadoDeco> | null): EstadoDeco {
  const p = Array.isArray(x?.piezas) ? x!.piezas.filter((q) => q && existe(q.id) && Number.isInteger(q.x) && Number.isInteger(q.y)) : [];
  const h: Record<string, number> = {}; for (const [k, n] of Object.entries(x?.hechos ?? {})) if (AD.ADORNO[k] && n > 0) h[k] = Math.floor(n);
  return { piezas: p.slice(0, maxPiezas(15)), hechos: h, casa: CC.normalizar(x?.casa, existe) };
}
export const colocacion = (id: string): AD.Colocacion => (id === 'alfombra' ? 'plano' : AD.ADORNO[id]?.fam.pon ?? 'suelo');
/** ¿Ocupa la casilla (no se puede pasar)? Las alfombras y lo colgado en la pared no. */
export const bloquea = (id: string) => colocacion(id) === 'suelo';
/** Cuántos quedan por colocar de cada mueble y adorno. */
export function libres(e: EstadoDeco, c: CtxDeco): Record<string, number> {
  const r: Record<string, number> = {}, puestos: Record<string, number> = {};
  for (const p of [...e.piezas, ...e.casa.piezas]) puestos[p.id] = (puestos[p.id] ?? 0) + 1;
  for (const id of IDS_MUEBLE) r[id] = Math.max(0, MUEBLES[id].cuantos(c) - (puestos[id] ?? 0));
  for (const [id, n] of Object.entries(e.hechos ?? {})) r[id] = Math.max(0, n - (puestos[id] ?? 0));
  return r;
}
/** Suelos donde se puede poner algo. */
export const SUELOS_DECO = new Set([SUELO, MADERA, CESPED]);
const desp = (pl: Planta) => [pl.ox ?? 0, pl.oy ?? 0];
/** Casillas reservadas para las historias: los puntos de las escenas y sus vecinas, y todo lo que no es suelo. */
export function reservadas(pl: Planta): Set<number> {
  const r = new Set<number>(), [ox, oy] = desp(pl);
  for (let k = 0; k < pl.t.length; k++) if (!SUELOS_DECO.has(pl.t[k])) r.add(k);
  for (const p of Object.values(puntos('castillo'))) {
    const cx = Math.floor(p.x) + ox, cy = Math.floor(p.y) + oy;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const x = cx + dx, y = cy + dy; if (x >= 0 && y >= 0 && x < pl.w && y < pl.h) r.add(y * pl.w + x); }
  }
  return r;
}
/** ¿Se llega desde la puerta a todos los puntos de las escenas con esas casillas ocupadas? */
export function conectado(pl: Planta, ocupadas: ReadonlySet<number>): boolean {
  const [ox, oy] = desp(pl), PT = Object.values(puntos('castillo')).map((p) => ({ x: p.x + ox, y: p.y + oy })), pu = puntos('castillo').puerta;
  const k0 = (Math.floor(pu.y) + oy) * pl.w + Math.floor(pu.x) + ox;
  const libre = (k: number) => !SOLIDOS.has(pl.t[k]) && !ocupadas.has(k);
  const visto = new Set([k0]), cola = [k0];
  while (cola.length) {
    const k = cola.pop()!, x = k % pl.w, y = Math.floor(k / pl.w);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= pl.w || ny >= pl.h) continue; const j = ny * pl.w + nx; if (!visto.has(j) && libre(j)) { visto.add(j); cola.push(j); } }
  }
  // los puntos que caen dentro de un mueble fijo (trono, mesa) cuentan si se llega a su lado
  return PT.every((p) => { const x = Math.floor(p.x), y = Math.floor(p.y), k = y * pl.w + x; return visto.has(k) || [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => visto.has((y + dy) * pl.w + x + dx)); });
}
/** Piezas en coordenadas del plano (ampliado o no). */
export const piezasEn = (e: EstadoDeco, pl: Planta): Pieza[] => { const [ox, oy] = desp(pl); return e.piezas.map((p) => ({ id: p.id, x: p.x + ox, y: p.y + oy, ...(p.e ? { e: p.e } : {}) })); };
/** Por qué no se puede poner ahí (o null). x, y en coordenadas del plano. */
export function motivoPoner(e: EstadoDeco, c: CtxDeco, pl: Planta, id: string, x: number, y: number): string | null {
  if (x < 0 || y < 0 || x >= pl.w || y >= pl.h) return 'Fuera del salón.';
  const k = y * pl.w + x, como = colocacion(id), en = piezasEn(e, pl);
  if ((libres(e, c)[id] ?? 0) <= 0) return AD.ADORNO[id] ? 'No te queda ninguno: fabrica más.' : `No te quedan: ${MUEBLES[id as IdMueble]?.como ?? ''}`;
  if (puestas(e) >= maxPiezas(c.nivel)) return `Como mucho ${maxPiezas(c.nivel)} piezas con este castillo (mejóralo para poner más).`;
  if (como === 'pared') {
    if (pl.t[k] !== MURO || y + 1 >= pl.h || !SUELOS_DECO.has(pl.t[k + pl.w]) && SOLIDOS.has(pl.t[k + pl.w])) return 'Esto se cuelga en un muro con suelo delante.';
    if (en.some((p) => p.x === x && p.y === y)) return 'Ya hay algo colgado ahí.';
  } else {
    if (en.some((p) => p.x === x && p.y === y && (colocacion(p.id) === 'plano') === (como === 'plano'))) return 'Ya hay algo ahí.';
    if (reservadas(pl).has(k)) return 'Ese sitio lo usan las historias (o no es suelo).';
    if (como === 'suelo') { const ocup = new Set(en.filter((p) => bloquea(p.id)).map((p) => p.y * pl.w + p.x)); ocup.add(k); if (!conectado(pl, ocup)) return 'Taparía el paso: tiene que quedar camino a todas las salas.'; }
  }
  return null;
}
export function poner(e: EstadoDeco, c: CtxDeco, pl: Planta, id: string, x: number, y: number): string | null {
  const m = motivoPoner(e, c, pl, id, x, y), [ox, oy] = desp(pl); if (!m) e.piezas.push({ id, x: x - ox, y: y - oy }); return m;
}
/** Gira lo que hay en (x, y): mira al otro lado (`vueltas` = 4: de cuarto en cuarto, en 3D). Devuelve si había algo. */
export function girar(e: EstadoDeco, x: number, y: number, pl?: Planta, vueltas = 2): boolean {
  const [ox, oy] = pl ? desp(pl) : [0, 0], aqui = e.piezas.filter((p) => p.x === x - ox && p.y === y - oy), q = aqui.find((p) => colocacion(p.id) !== 'plano') ?? aqui[0];
  if (!q) return false; const n = ((q.e ?? 0) + 1) % vueltas; if (!n || (vueltas === 2 && q.e)) delete q.e; else q.e = n as 1 | 2 | 3; return true;
}
/** Quita lo que hay en (x, y) del plano: primero lo de encima (suelo o pared), luego la alfombra. */
export function quitar(e: EstadoDeco, x: number, y: number, pl?: Planta): string | null {
  const [ox, oy] = pl ? desp(pl) : [0, 0], qx = x - ox, qy = y - oy;
  let i = e.piezas.findIndex((p) => p.x === qx && p.y === qy && colocacion(p.id) !== 'plano');
  if (i < 0) i = e.piezas.findIndex((p) => p.x === qx && p.y === qy); if (i < 0) return null;
  return e.piezas.splice(i, 1)[0].id;
}
/** v0.99.272: fabricar un adorno (el pago lo hace quien llama). */
export function motivoFabricar(id: string, c: AD.CtxAdorno): string | null {
  if (!AD.ADORNO[id]) return 'Ese adorno no existe.';
  if (!AD.desbloqueado(id, c)) return `Aún no sabes hacerlo: ${AD.comoAdorno(id)}.`;
  return null;
}
export function fabricado(e: EstadoDeco, id: string) { (e.hechos ??= {})[id] = (e.hechos[id] ?? 0) + 1; }
