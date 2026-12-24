/** v0.99.293: MODOS DE JUEGO (lógica pura).
 *  - Un jugador: partida en este navegador, sin red (tu propio servidor local).
 *  - Multijugador privado: un amigo hace de anfitrión y los invitados entran a su sala por código.
 *  - Mundial: el mundo de siempre, un único servidor para todos (sobrevive el más fuerte).
 *  En Un jugador y en Privado se elige mapa: el ACTUAL (semilla original aprobada) o uno PROCEDURAL (otra semilla: cambia
 *  el relieve, pero las zonas son las mismas: Z1 en el centro, Z2 el Poniente al oeste, Z3 las Reinadas al este, Z4 al norte). */
export type Modo = 'solo' | 'privado' | 'mundial';
export type TipoMapa = 'actual' | 'procedural';
export interface ConfigModo {
  modo: Modo;
  mapa: TipoMapa;
  /** semilla del mapa procedural (en el actual no se usa) */
  semilla: number;
  /** solo en Privado: código de la sala */
  sala?: string;
  /** solo en Privado: true si este jugador es el anfitrión */
  anfitrion?: boolean;
  /** v0.99.294: solo en Un jugador: la ranura de guardado (varias partidas a la vez) */
  partida?: string;
}
/** v0.99.294: una partida guardada de Un jugador (índice en este navegador). */
export interface PartidaSolo { id: string; nombre: string; mapa: TipoMapa; semilla: number; creada: number; /** v0.99.459: dificultad.ts */ dif?: string }
export const CLAVE_PARTIDAS = 'era.partidas.solo';
export const MAX_PARTIDAS = 12;
export const CLAVE_MODO = 'era.modo';
export const NOMBRE_MODO: Record<Modo, string> = { solo: 'Un jugador', privado: 'Multijugador privado', mundial: 'Mundial' };
export const NOMBRE_MAPA: Record<TipoMapa, string> = { actual: 'Mapa del mundo', procedural: 'Mapa procedural' };
export const DESC_MODO: Record<Modo, string> = {
  solo: 'Tu propio mundo sin conexión. La partida se guarda en este aparato.',
  privado: 'Partida privada con tus amigos: uno hace de anfitrión y los demás entran a su sala.',
  mundial: 'Un único mundo para todos los jugadores: sobrevive el más fuerte.',
};
const MODOS: Modo[] = ['solo', 'privado', 'mundial'];
/** Letras sin las que se confunden (ni 0/O ni 1/I/L). */
const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const LARGO_CODIGO = 6;

export const MUNDIAL: ConfigModo = { modo: 'mundial', mapa: 'actual', semilla: 0 };
export function normalizarModo(x: unknown): ConfigModo | null {
  if (!x || typeof x !== 'object') return null;
  const o = x as Partial<ConfigModo>;
  if (!MODOS.includes(o.modo as Modo)) return null;
  const modo = o.modo as Modo;
  if (modo === 'mundial') return { ...MUNDIAL };
  const mapa: TipoMapa = o.mapa === 'procedural' ? 'procedural' : 'actual';
  const semilla = Number.isFinite(o.semilla) && (o.semilla as number) > 0 ? Math.floor(o.semilla as number) : 0;
  if (mapa === 'procedural' && !semilla) return null;
  const c: ConfigModo = { modo, mapa, semilla: mapa === 'procedural' || semilla === SEMILLA_MAPA_NUEVO ? semilla : 0 };
  if (modo === 'privado') {
    if (!codigoValido(o.sala)) return null;
    c.sala = o.sala; c.anfitrion = !!o.anfitrion;
  } else c.partida = idValido(o.partida) ? o.partida : idLegado(c); // las de v0.99.293 (una por mapa) siguen valiendo
  return c;
}
export function leerModo(store: Pick<Storage, 'getItem'> | undefined): ConfigModo | null {
  try { return normalizarModo(JSON.parse(store?.getItem(CLAVE_MODO) ?? 'null')); } catch { return null; }
}
/** v0.99.440: las semillas de este rango (caben en un entero de 32 bits) dan la forma nueva del mundo; las de antes llegaban a 2 000 000 000. */
export const SEMILLA_FORMA2 = 2_000_000_001, SEMILLAS_FORMA2 = 140_000_000;
export const esForma2 = (s: number) => s >= SEMILLA_FORMA2 && s < SEMILLA_FORMA2 + SEMILLAS_FORMA2;
/** el «Mapa del mundo» de las partidas nuevas (las antiguas siguen con el original: semilla 0) */
export const SEMILLA_MAPA_NUEVO = 2_020_261_212;
/** La semilla del mapa: Mundial usa la del servidor; los demás, la original o la suya procedural. */
export function semillaDe(c: ConfigModo | null, semillaMundial: number, original: number): number {
  if (!c || c.modo === 'mundial') return semillaMundial;
  return c.semilla || original;
}
/** Cada modo (y cada mapa o sala) tiene su propio guardado: no se pisan. '' = el de siempre (Mundial). */
export function sufijoGuardado(c: ConfigModo | null): string {
  if (!c || c.modo === 'mundial') return '';
  if (c.modo === 'solo') return `solo.${c.partida ?? idLegado(c)}`;
  return `priv.${c.sala}`;
}
/** Sala de la red en tiempo real: null = sin red (Un jugador); undefined = la del mundo de siempre. */
export function salaRed(c: ConfigModo | null): string | null | undefined {
  if (!c || c.modo === 'mundial') return undefined;
  if (c.modo === 'solo') return null;
  return 'eradelasguerras-priv-' + c.sala;
}
/** Solo el modo Mundial usa el mundo compartido de la nube (ciudades de todos, asaltos, alianzas, buzón, temporadas). */
export const usaMundoCompartido = (c: ConfigModo | null) => !c || c.modo === 'mundial';
/** Un jugador no necesita cuenta; Privado (amigos) y Mundial sí. */
export const necesitaCuenta = (c: ConfigModo | null) => !c || c.modo !== 'solo';
export function nuevaSemilla(azar: () => number = Math.random): number { return SEMILLA_FORMA2 + Math.floor(azar() * SEMILLAS_FORMA2); }
export function nuevoCodigo(azar: () => number = Math.random): string {
  let s = '';
  for (let i = 0; i < LARGO_CODIGO; i++) s += LETRAS[Math.floor(azar() * LETRAS.length) % LETRAS.length];
  return s;
}
export function limpiarCodigo(t: string): string { return t.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, LARGO_CODIGO); }
export function codigoValido(t: unknown): t is string {
  return typeof t === 'string' && t.length === LARGO_CODIGO && [...t].every((ch) => LETRAS.includes(ch));
}
const idLegado = (c: Pick<ConfigModo, 'mapa' | 'semilla'>) => (c.mapa === 'procedural' ? `p${c.semilla}` : 'actual');
const idValido = (t: unknown): t is string => typeof t === 'string' && /^[a-z0-9]{1,24}$/.test(t);
export const nuevoIdPartida = (ahora: number, azar: () => number = Math.random) => 'r' + ahora.toString(36) + Math.floor(azar() * 1296).toString(36);
/** Índice de partidas de Un jugador; `existe(sufijo)` dice si hay guardado (para recuperar las de antes del índice). */
export function leerPartidas(store: Pick<Storage, 'getItem'> | undefined, legado: { id: string; mapa: TipoMapa; semilla: number; nombre: string; creada: number }[] = []): PartidaSolo[] {
  let l: PartidaSolo[] = [];
  try { const v = JSON.parse(store?.getItem(CLAVE_PARTIDAS) ?? '[]'); if (Array.isArray(v)) l = v.filter((p) => p && idValido(p.id) && typeof p.nombre === 'string'); } catch { /* nada */ }
  for (const g of legado) if (!l.some((p) => p.id === g.id)) l.push({ ...g });
  return l.sort((a, b) => b.creada - a.creada);
}
export function motivoNoNuevaPartida(l: readonly PartidaSolo[], nombre: string): string | null {
  if (!nombre.trim()) return 'Ponle un nombre a la partida.';
  if (l.length >= MAX_PARTIDAS) return `Como mucho ${MAX_PARTIDAS} partidas: borra alguna.`;
  return null;
}
export const configDePartida = (p: PartidaSolo): ConfigModo => ({ modo: 'solo', mapa: p.mapa, semilla: p.mapa === 'procedural' || p.semilla === SEMILLA_MAPA_NUEVO ? p.semilla : 0, partida: p.id });
export function describir(c: ConfigModo | null): string {
  if (!c || c.modo === 'mundial') return NOMBRE_MODO.mundial;
  const mapa = c.mapa === 'procedural' ? `${NOMBRE_MAPA.procedural} (n.º ${c.semilla})` : NOMBRE_MAPA.actual;
  return c.modo === 'solo' ? `${NOMBRE_MODO.solo} · ${mapa}` : `${NOMBRE_MODO.privado} · sala ${c.sala}${c.anfitrion ? ' (anfitrión)' : ''} · ${mapa}`;
}

// ---------------- Amigos ----------------
export type EstadoAmistad = 'pendiente' | 'aceptada';
export interface Amistad { de: string; a: string; estado: EstadoAmistad }
export interface VistaAmigo { uid: string; estado: 'amigo' | 'me-pide' | 'le-pedi' }
/** Lista de amigos vista desde `yo`: amigos, solicitudes que me han hecho y las que he hecho yo (sin repetidos). */
export function vistaAmigos(lista: readonly Amistad[], yo: string): VistaAmigo[] {
  const m = new Map<string, VistaAmigo>();
  for (const f of lista) {
    if (f.de !== yo && f.a !== yo) continue;
    const otro = f.de === yo ? f.a : f.de;
    if (otro === yo) continue;
    const v: VistaAmigo = { uid: otro, estado: f.estado === 'aceptada' ? 'amigo' : f.de === yo ? 'le-pedi' : 'me-pide' };
    const prev = m.get(otro);
    if (!prev || v.estado === 'amigo') m.set(otro, v);
  }
  const orden = { 'me-pide': 0, amigo: 1, 'le-pedi': 2 };
  return [...m.values()].sort((x, y) => orden[x.estado] - orden[y.estado]);
}
