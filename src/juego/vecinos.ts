// Ciudades de otros jugadores en el mundo compartido: reglas puras (sin red ni DOM), para poder probarlas.

/** Distancia mínima entre castillos, en casillas (la misma que el disparador de supabase/esquema.sql). */
export const DIST_MIN = 480;

/** `r`: cuartos de vuelta (sin él, sin girar) */
export interface EdificioPublico { t: string; x: number; y: number; n: number; r?: number }
/** Cuartos de vuelta que llegan de fuera (nube u otro navegador): siempre 0, 1, 2 o 3. */
export const giroDe = (r: unknown): number => { const n = Number(r); return Number.isInteger(n) && n >= 0 && n <= 3 ? n : 0; };
export interface CiudadPublica {
  uid: string;
  jugador: string;
  nombre: string;
  x: number;
  y: number;
  nivel: number;
  radio: number;
  edificios: EdificioPublico[];
  /** v0.19: puntos de clasificación, defensa publicada, recursos a la vista (lo que se puede saquear), era, tregua y fundación (ms). */
  puntos?: number; defensa?: number; riqueza?: Record<string, number>; era?: number; tregua?: number; fundada?: number; /** v0.99.37: juega en modo reto (fuera del PvP) */ reto?: boolean;
  /** v0.99.20: bandera del reino (96 caracteres 0-f) */
  bandera?: string;
  /** v0.99.445: hacia dónde mira el castillo (cuartos de vuelta) */
  rot?: number;
}

/** Primera ciudad ajena demasiado cerca de (x, y), o null si se puede fundar. */
export function ciudadDemasiadoCerca(x: number, y: number, otras: readonly CiudadPublica[], miUid?: string | null): CiudadPublica | null {
  let mejor: CiudadPublica | null = null, dm = Infinity;
  for (const c of otras) {
    if (miUid && c.uid === miUid) continue;
    const d = Math.hypot(c.x - x, c.y - y);
    if (d < DIST_MIN && d < dm) { dm = d; mejor = c; }
  }
  return mejor;
}

/** ¿La casilla (x, y) cae dentro del territorio de alguna ciudad ajena? */
export function territorioAjeno(x: number, y: number, otras: readonly CiudadPublica[]): CiudadPublica | null {
  for (const c of otras) if (Math.hypot(c.x - x, c.y - y) <= c.radio + 2) return c;
  return null;
}

/** Fila de la tabla era_ciudades → CiudadPublica (con defensas frente a datos raros). */
export function deFila(f: Record<string, unknown>): CiudadPublica | null {
  const x = Number(f.x), y = Number(f.y);
  if (!Number.isFinite(x) || !Number.isFinite(y) || typeof f.user_id !== 'string') return null;
  const eds = Array.isArray(f.edificios) ? f.edificios : [];
  return {
    uid: f.user_id,
    jugador: String(f.jugador ?? 'Rey').slice(0, 20),
    nombre: String(f.nombre ?? 'Ciudad').slice(0, 24),
    x, y,
    nivel: Math.max(1, Math.min(99, Number(f.nivel) || 1)),
    radio: Math.max(1, Math.min(60, Number(f.radio) || 14)),
    edificios: eds
      .filter((e): e is Record<string, unknown> => !!e && typeof e === 'object')
      .map((e) => ({ t: String(e.t), x: Number(e.x), y: Number(e.y), n: Number(e.n) || 1, ...(giroDe(e.r) ? { r: giroDe(e.r) } : {}) }))
      .filter((e) => Number.isFinite(e.x) && Number.isFinite(e.y)),
    puntos: Math.max(0, Number(f.puntos) || 0),
    defensa: Math.max(0, Number(f.defensa) || 20),
    riqueza: f.riqueza && typeof f.riqueza === 'object' ? Object.fromEntries(Object.entries(f.riqueza as Record<string, unknown>).map(([k, v]) => [k, Math.max(0, Number(v) || 0)])) : {},
    era: Math.max(1, Math.min(5, Number(f.era) || 1)),
    tregua: f.tregua_hasta ? Date.parse(String(f.tregua_hasta)) || 0 : 0,
    fundada: f.fundada ? Date.parse(String(f.fundada)) || 0 : 0,
    reto: f.reto === true, rot: giroDe(f.rot),
    bandera: typeof f.bandera === 'string' && /^[0-9a-f]{96}$/.test(f.bandera) ? f.bandera : undefined,
  };
}

/** Texto del error del servidor cuando la ciudad cae cerca de otra. */
export function nombreDeError(msg: string): string | null {
  const m = /ERA_DEMASIADO_CERCA:(.*)/.exec(msg);
  return m ? m[1].trim() || 'otra ciudad' : null;
}
