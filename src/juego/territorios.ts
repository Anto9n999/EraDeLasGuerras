// v0.99.333 — TERRITORIOS (ÁREAS DE INFLUENCIA) (pedido del usuario). Alrededor de cada asentamiento (ciudades de jugadores y
// ciudades, pueblos y fortines NPC) hay una PROVINCIA: las casillas de tierra que están más cerca de él que de ningún otro
// asentamiento (diagrama de Voronoi), recortadas por un cuadrado de ±MEDIO casillas (por eso parecen rectángulos de provincia).
// Las colonias de los jugadores NO tienen provincia: su territorio es solo su zona edificable.
//  · Cada territorio que controlas te paga ORO, más cuanto más grande es (ORO_POR_MIL de oro por minuto por cada 1000 casillas).
//  · Al vencer una ciudad NPC pasas a dominar su provincia. Si otro jugador vence esa misma ciudad, pasa a ser suya al momento;
//    para recuperarla hay que volver a derrotarla (a la guarnición que ha puesto allí).
//  · IMPORTANTE (regla del usuario): dominar una zona no cambia NADA del juego base; solo da monedas de oro.
// El dueño de cada territorio NPC se guarda en la nube (tabla era_territorios); sin cuenta, solo en la partida. Lógica pura.

export const MEDIO = 240;
/** Rejilla con la que se cuentan las casillas de una provincia (cada muestra vale PASO×PASO casillas). */
export const PASO = 12;
export const ORO_POR_MIL = 0.05;
/** Guarnición que pone el jugador que te quita un territorio (hay que vencerla para recuperarlo). */
export const GUARNICION: string[] = ['lancero', 'lancero', 'espadachin', 'espadachin', 'ballestero', 'ballestero', 'jinete', 'mosquetero'];

export interface Sitio { clave: string; x: number; y: number; nombre: string }
export interface Territorio { nombre: string; x: number; y: number; casillas: number; t: number }
export interface Perdido { nombre: string; x: number; y: number; casillas: number; por: string }
export interface EstadoTerr { mios: Record<string, Territorio>; perdidos: Record<string, Perdido> }
export const nuevoTerr = (): EstadoTerr => ({ mios: {}, perdidos: {} });
export function normalizarTerr(x?: Partial<EstadoTerr> | null): EstadoTerr {
  const e = nuevoTerr(), n = (v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0);
  for (const [k, v] of Object.entries(x?.mios ?? {})) if (v && typeof v.nombre === 'string') e.mios[k] = { nombre: v.nombre, x: n(v.x), y: n(v.y), casillas: Math.max(0, Math.floor(n(v.casillas))), t: n(v.t) };
  for (const [k, v] of Object.entries(x?.perdidos ?? {})) if (v && typeof v.nombre === 'string' && !e.mios[k]) e.perdidos[k] = { nombre: v.nombre, x: n(v.x), y: n(v.y), casillas: Math.max(0, Math.floor(n(v.casillas))), por: String(v.por ?? '') };
  return e;
}

/** Casillas de la provincia de `s`: tierra dentro de su cuadrado que está más cerca de `s` que de cualquier `vecino`. */
export function casillasProvincia(s: { x: number; y: number }, vecinos: { x: number; y: number }[], tierra: (x: number, y: number) => boolean): number {
  const cerca = vecinos.filter((v) => (v.x !== s.x || v.y !== s.y) && Math.abs(v.x - s.x) < MEDIO * 2 && Math.abs(v.y - s.y) < MEDIO * 2);
  let n = 0;
  for (let dy = -MEDIO + PASO / 2; dy < MEDIO; dy += PASO) for (let dx = -MEDIO + PASO / 2; dx < MEDIO; dx += PASO) {
    const x = s.x + dx, y = s.y + dy, d = dx * dx + dy * dy;
    if (cerca.some((v) => (v.x - x) ** 2 + (v.y - y) ** 2 < d)) continue;
    if (tierra(x, y)) n++;
  }
  return n * PASO * PASO;
}
/** ¿De qué asentamiento es la casilla (x, y)? (el más cercano dentro de su cuadrado; null si ninguno). */
export function duenoCasilla(x: number, y: number, sitios: Sitio[]): Sitio | null {
  let mejor: Sitio | null = null, md = Infinity;
  for (const s of sitios) { if (Math.abs(s.x - x) > MEDIO || Math.abs(s.y - y) > MEDIO) continue; const d = (s.x - x) ** 2 + (s.y - y) ** 2; if (d < md) { md = d; mejor = s; } }
  return mejor;
}
/** Casillas de una colonia: solo su zona edificable (un círculo de radio r). */
export const casillasColonia = (r: number) => Math.round(Math.PI * r * r);
export const oroPorMin = (casillas: number) => (casillas / 1000) * ORO_POR_MIL;

export function ganar(e: EstadoTerr, s: Sitio, casillas: number, ahora: number) {
  delete e.perdidos[s.clave];
  e.mios[s.clave] = { nombre: s.nombre, x: s.x, y: s.y, casillas, t: ahora };
}
/** Otro jugador te la ha quitado: deja de pagarte y queda para reconquistar. */
export function perder(e: EstadoTerr, clave: string, por: string): Territorio | null {
  const t = e.mios[clave]; if (!t) return null;
  delete e.mios[clave]; e.perdidos[clave] = { nombre: t.nombre, x: t.x, y: t.y, casillas: t.casillas, por };
  return t;
}
/** Oro por minuto de todos los territorios NPC dominados (la provincia de tu ciudad y tus colonias se suman aparte). */
export const ingresoNpc = (e: EstadoTerr) => Object.values(e.mios).reduce((a, t) => a + oroPorMin(t.casillas), 0);
/** Cuántos territorios hay en total (para el panel). */
export const cuantos = (e: EstadoTerr) => Object.keys(e.mios).length;
export const claveGuarnicion = (clave: string) => 'terr:' + clave;
export const claveDeGuarnicion = (k: string) => (k.startsWith('terr:') ? k.slice(5) : null);
