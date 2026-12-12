// Comercio y tratados entre reyes (v0.20): reglas puras (sin red ni DOM), para probarlas con vitest.
// Las caravanas viajan en línea recta de castillo a castillo; cualquiera que no sea su dueño ni su destinatario
// puede asaltarlas por el camino (se lleva la mitad). Lo decide el servidor (supabase/comercio_v020.sql).
import { RECURSOS, type Recurso } from './economia';

export const CARGA_MAX = 3000; // = era_enviar_caravana
export const SEG_POR_CASILLA = 1.2; // = era_enviar_caravana (mín. 60 s)
export const ALCANCE_ASALTO = 2.5; // casillas del Rey a la caravana para asaltarla

export interface Caravana {
  id: number; de: string; para: string; deNombre: string; paraNombre: string;
  x0: number; y0: number; x1: number; y1: number; salida: number; llegada: number;
  carga: Partial<Record<Recurso, number>>; asaltada: boolean;
}
export interface Tratado {
  id: number; a: string; b: string; tipo: 'no-agresion' | 'tributo'; estado: 'propuesto' | 'activo';
  datos: { paga?: string; recurso?: Recurso; cantidad?: number }; creado: number; ultimoPago: number;
}

/** Dónde va la caravana ahora mismo (y si ya ha llegado). */
export function posicionCaravana(k: Pick<Caravana, 'x0' | 'y0' | 'x1' | 'y1' | 'salida' | 'llegada'>, ahora: number) {
  const t = k.llegada > k.salida ? Math.max(0, Math.min(1, (ahora - k.salida) / (k.llegada - k.salida))) : 1;
  return { x: k.x0 + (k.x1 - k.x0) * t, y: k.y0 + (k.y1 - k.y0) * t, t, llegada: t >= 1, mira: k.x1 >= k.x0 ? 1 : -1 };
}
/** Duración del viaje en segundos (igual que el servidor). */
export const duracionViaje = (dist: number) => Math.max(60, dist * SEG_POR_CASILLA);
/** ¿Se puede mandar esta carga? Devuelve el motivo si no. */
export function motivoNoCarga(rec: Partial<Record<Recurso, number>>, carga: Partial<Record<Recurso, number>>): string | null {
  let tot = 0;
  for (const r of RECURSOS) {
    const v = carga[r] ?? 0;
    if (!Number.isFinite(v) || v < 0) return 'Cantidad no válida.';
    if (v > (rec[r] ?? 0)) return 'No tienes tanto.';
    tot += v;
  }
  if (tot <= 0) return 'La caravana va vacía.';
  if (tot > CARGA_MAX) return `Una caravana lleva como mucho ${CARGA_MAX}.`;
  return null;
}
/** ¿Puede el Rey asaltar esta caravana? */
export function motivoNoAsaltarCaravana(k: Caravana, yo: string, rey: { x: number; y: number }, ahora: number, noAgresionCon: (uid: string) => boolean): string | null {
  if (k.de === yo || k.para === yo) return 'Es tu caravana (o va para ti).';
  if (k.asaltada) return 'Esa caravana ya fue asaltada.';
  const p = posicionCaravana(k, ahora);
  if (p.llegada) return 'Ya ha llegado.';
  if (noAgresionCon(k.de)) return 'Tienes un tratado de no agresión con su dueño.';
  if (Math.hypot(p.x - rey.x, p.y - rey.y) > ALCANCE_ASALTO) return 'Acércate más a la caravana.';
  return null;
}
/** Texto corto de un tratado visto por mí. */
export function textoTratado(t: Tratado, yo: string, nombreDe: (uid: string) => string) {
  const otro = t.a === yo ? t.b : t.a;
  if (t.tipo === 'no-agresion') return `No agresión con ${nombreDe(otro)}`;
  const pagoYo = t.datos.paga === yo;
  return `Tributo: ${pagoYo ? 'pagas a' : 'te paga'} ${nombreDe(otro)} ${t.datos.cantidad ?? 0} de ${t.datos.recurso ?? '?'} por hora`;
}

// ---------------- v0.20b: alianzas (mismas reglas que las funciones del servidor) ----------------
export type Rango = 'lider' | 'oficial' | 'miembro';
export const NOMBRE_RANGO: Record<Rango, string> = { lider: '👑 Líder', oficial: '⭐ Oficial', miembro: 'Miembro' };
export const MAX_MIEMBROS = 20;
export const puedeInvitar = (yo: Rango | null) => yo === 'lider' || yo === 'oficial';
export const puedeExpulsar = (yo: Rango | null, el: Rango) => yo === 'lider' || (yo === 'oficial' && el === 'miembro');
export const puedeCambiarRango = (yo: Rango | null) => yo === 'lider';
/** Nombre y etiqueta válidos para una alianza nueva. */
export function motivoNoAlianza(nombre: string, etiqueta: string): string | null {
  if (nombre.trim().length < 3 || nombre.trim().length > 24) return 'El nombre debe tener entre 3 y 24 letras.';
  if (etiqueta.trim().length < 2 || etiqueta.trim().length > 5) return 'La etiqueta debe tener entre 2 y 5 letras.';
  return null;
}
