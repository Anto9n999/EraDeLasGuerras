// Diplomacia y guerra entre jugadores (reglas puras, sin red ni DOM: se prueban con vitest).
// Sin facciones: cada rey decide con quién está en paz, aliado o en guerra.
// Ser conquistado solo cuesta RECURSOS (nunca edificios ni la ciudad).
import { RECURSOS, type Recurso } from './economia';
import { DEFU, type Unidad } from './combate';

export type Relacion = 'paz' | 'alianza' | 'guerra';
export const NOMBRE_RELACION: Record<Relacion, string> = { paz: 'En paz', alianza: 'Aliados', guerra: 'En guerra' };

/** Acciones diplomáticas que viajan por la red (Mensaje.tipo = 'dip'). */
export type AccionDip =
  | { a: 'proponer-alianza' }
  | { a: 'aceptar-alianza' }
  | { a: 'rechazar-alianza' }
  | { a: 'romper-alianza' }
  | { a: 'declarar-guerra' }
  | { a: 'proponer-paz' }
  | { a: 'aceptar-paz' }
  | { a: 'rechazar-paz' }
  | { a: 'regalo'; rec: Partial<Record<Recurso, number>> }
  | { a: 'camino'; ini: [number, number]; pasos: string }
  | { a: 'asalto'; fuerza: number; id: string }
  | { a: 'resultado-asalto'; id: string; exito: boolean; botin: Partial<Record<Recurso, number>>; texto: string };

/** Nueva relación tras recibir (o enviar) una acción. Las propuestas no cambian nada hasta que se aceptan. */
export function relacionTras(actual: Relacion, a: AccionDip['a']): Relacion {
  switch (a) {
    case 'aceptar-alianza': return 'alianza';
    case 'romper-alianza': return actual === 'alianza' ? 'paz' : actual;
    case 'declarar-guerra': return 'guerra';
    case 'aceptar-paz': return 'paz';
    default: return actual;
  }
}

// ---------------- Fuerza ----------------
/** Poder de combate de un grupo de unidades: vida × ataque, raíz para que no crezca sin freno. */
export function fuerzaDe(unidades: readonly Pick<Unidad, 'tipo' | 'vida' | 'mult'>[]) {
  let f = 0;
  for (const u of unidades) f += Math.sqrt(Math.max(0, u.vida) * DEFU[u.tipo].ataque * (u.mult ?? 1));
  return Math.round(f);
}
/** Fuerza del Rey con su montura. */
export const fuerzaRey = (vida: number, ataque: number) => Math.round(Math.sqrt(Math.max(0, vida) * ataque) * 1.5);
/** Defensa fija de una ciudad: murallas del castillo y torres. */
export const defensaCiudad = (nivelCastillo: number, torres: number, nivelesTorres: number) => 20 + nivelCastillo * 15 + torres * 12 + nivelesTorres * 6;

// ---------------- Asaltos ----------------
export const ESPERA_ASALTO = 10 * 60 * 1000; // ms entre asaltos a la misma ciudad
export const PROTECCION_NOVATO = 20 * 60 * 1000; // ms de escudo tras fundar
export const BOTIN_MAX = 0.25; // fracción máxima de cada recurso que se puede llevar un asalto
export const BOTIN_MIN = 0.08;

/**
 * Resultado de un asalto: lo calcula el DEFENSOR (dueño de sus recursos) con su defensa real.
 * Ganar depende de la proporción de fuerzas con algo de suerte; cuanto más clara la victoria, más botín.
 */
export function resolverAsalto(ataque: number, defensa: number, suerte = Math.random()) {
  const ventaja = ataque / Math.max(1, ataque + defensa); // 0..1, 0,5 = igualados
  const tirada = ventaja + (suerte - 0.5) * 0.3;
  const exito = tirada > 0.5;
  const fraccion = exito ? Math.min(BOTIN_MAX, BOTIN_MIN + (tirada - 0.5) * 0.6) : 0;
  return { exito, fraccion: Math.round(fraccion * 1000) / 1000, ventaja };
}
/** Lo que se lleva el atacante (redondeado; el oro también). */
export function botinDe(rec: Partial<Record<Recurso, number>>, fraccion: number): Partial<Record<Recurso, number>> {
  const b: Partial<Record<Recurso, number>> = {};
  for (const r of RECURSOS) { const v = Math.floor((rec[r] ?? 0) * fraccion); if (v > 0) b[r] = v; }
  return b;
}

/** ¿Puede este rey asaltar aquella ciudad ahora? Devuelve el motivo si no. */
export function motivoNoAsalto(p: {
  relacion: Relacion; enLinea: boolean; distancia: number; radio: number; ultimoAsalto: number; fundada: number; ahora: number; fuerza: number;
}): string | null {
  if (!p.enLinea) return 'Solo se puede asaltar a un rey que esté conectado.';
  if (p.relacion !== 'guerra') return 'Para asaltar hay que declarar la guerra primero.';
  if (p.distancia > p.radio + 1) return 'Acércate con tu ejército hasta el territorio de esa ciudad.';
  if (p.ahora - p.fundada < PROTECCION_NOVATO) return 'Esa ciudad es nueva y aún está protegida.';
  if (p.ahora - p.ultimoAsalto < ESPERA_ASALTO) return `Tus tropas descansan: podrás volver a asaltarla en ${Math.ceil((ESPERA_ASALTO - (p.ahora - p.ultimoAsalto)) / 60000)} min.`;
  if (p.fuerza < 10) return 'Necesitas un ejército para asaltar una ciudad.';
  return null;
}

/** Un regalo válido: cantidades enteras positivas que el que regala tiene. */
export function regaloValido(rec: Partial<Record<Recurso, number>>, regalo: Partial<Record<Recurso, number>>) {
  let algo = false;
  for (const r of RECURSOS) {
    const v = regalo[r] ?? 0;
    if (v < 0 || !Number.isFinite(v) || v > (rec[r] ?? 0)) return false;
    if (v > 0) algo = true;
  }
  return algo;
}

// ---------------- v0.19: PvP con reinos SIN CONEXIÓN (lo resuelve el servidor: era_asaltar) ----------------
export const TREGUA = 2 * 60 * 60 * 1000; // tras ser saqueado, nadie puede volver a asaltarte en 2 h
/** Puntos del reino (clasificación y límite de asaltos): edificios, castillo, era y población. */
export function puntosReino(p: { edificios: readonly { nivel: number; obra: number }[]; castillo: number; era: number; poblacion: number }) {
  let n = 0;
  for (const b of p.edificios) n += b.obra > 0 && b.nivel <= 1 ? 0 : b.nivel * 10;
  return Math.round(n + p.castillo * 50 + (p.era - 1) * 250 + p.poblacion);
}
/** Límite por tamaño (= servidor): con más de 300 puntos no puedes asaltar a quien tenga menos de la mitad que tú. */
export const demasiadoPequeno = (mios: number, suyos: number) => mios > 300 && suyos * 2 < mios;
/** ¿Puede asaltar a un reino sin conexión? (el servidor vuelve a comprobarlo todo). */
/** v0.85: INCURSIÓN: golpe rápido (poco ejército, poco botín, sin tregua para el otro, espera corta). */
export const ESPERA_INCURSION = 3 * 60 * 1000, FUERZA_INCURSION = 5;
export function motivoNoAsaltoLejano(p: {
  aliado: boolean; distancia: number; radio: number; fuerza: number; misPuntos: number; susPuntos: number;
  tregua: number; fundada: number; ultimoAsalto: number; ahora: number; tengoCiudad: boolean; incursion?: boolean;
}): string | null {
  const espera = p.incursion ? ESPERA_INCURSION : ESPERA_ASALTO;
  if (!p.tengoCiudad) return 'Funda tu ciudad antes de asaltar a nadie.';
  if (p.aliado) return 'Es tu aliado: rompe la alianza antes.';
  if (p.tregua > p.ahora) return `Está en tregua tras un saqueo: ${Math.ceil((p.tregua - p.ahora) / 60000)} min más.`;
  if (p.ahora - p.fundada < PROTECCION_NOVATO) return 'Esa ciudad es nueva y aún está protegida.';
  if (demasiadoPequeno(p.misPuntos, p.susPuntos)) return 'Ese reino es mucho más pequeño que el tuyo: no sería honroso (menos de la mitad de tus puntos).';
  if (p.ahora - p.ultimoAsalto < espera) return `Tus tropas descansan: ${Math.ceil((espera - (p.ahora - p.ultimoAsalto)) / 60000)} min.`;
  if (p.distancia > p.radio + 1) return 'Acércate con tu ejército hasta el territorio de esa ciudad.';
  if (p.fuerza < (p.incursion ? FUERZA_INCURSION : 10)) return p.incursion ? 'Necesitas algunos soldados para una incursión.' : 'Necesitas un ejército para asaltar una ciudad.';
  return null;
}
/** Errores del servidor (ERA_…) en palabras. */
export function textoErrorAsalto(msg: string): string {
  const m = /ERA_([A-Z_]+)(?::(\d+))?/.exec(msg);
  switch (m?.[1]) {
    case 'TREGUA': return `Ese reino está en tregua: ${m[2] ?? '?'} min más.`;
    case 'NOVATO': return 'Esa ciudad es nueva y aún está protegida.';
    case 'DEMASIADO_PEQUENO': return 'Ese reino es mucho más pequeño que el tuyo.';
    case 'ESPERA': return `Tus tropas descansan: ${m[2] ?? '?'} min.`;
    case 'SIN_EJERCITO': return 'Necesitas un ejército para asaltar.';
    case 'SIN_CIUDAD': return 'Tu ciudad aún no está en el mapa compartido (espera unos segundos).';
    case 'MISMA_ALIANZA': return 'Sois de la misma alianza: no podéis asaltaros.';
    case 'NO_AGRESION': return 'Tienes un pacto de no agresión con ese rey.';
    case 'SIN_ALIANZA': return 'No estás en ninguna alianza.';
    case 'NO_EXISTE': return 'Esa ciudad ya no existe.';
    case 'YA_ESCOLTADA': return 'Esa caravana ya tiene escolta.';
    case 'YA_ESCOLTAS': return 'Ya escoltas otra caravana: espera a que llegue.';
    case 'DEMASIADOS_MENSAJES': return 'Demasiados mensajes seguidos: espera un minuto.';
    default: return 'No se pudo: ' + msg.slice(0, 80);
  }
}
