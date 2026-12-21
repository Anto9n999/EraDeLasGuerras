// v0.99.374: rutas comerciales fijas entre reyes. Una ruta manda sola una caravana (siempre la misma carga) al mismo
// rey cada cierto tiempo, mientras el juego esté abierto, haya sitio (máx. 3 caravanas en camino) y recursos.
// Reglas puras (sin red ni DOM); las caravanas reales las crea el servidor con era_enviar_caravana.
import type { Recurso } from './economia';
import { CARGA_MAX, motivoNoCarga } from './comercio';

/** Lo que admite el servidor en una caravana. */
export const RECURSOS_RUTA: Recurso[] = ['comida', 'madera', 'piedra', 'hierro', 'oro'];
export const MAX_RUTAS = 3;
export const MAX_CARAVANAS = 3; // = era_enviar_caravana
export const INTERVALOS_MIN = [10, 20, 30, 60] as const;
export interface Ruta { id: string; destino: string; destinoNombre: string; recurso: Recurso; cantidad: number; cadaMin: number; ultimo: number }

export function motivoNoRuta(rutas: Ruta[], destino: string, recurso: Recurso, cantidad: number, cadaMin: number, yo: string): string | null {
  if (!destino || destino === yo) return 'Elige otro rey como destino.';
  if (!RECURSOS_RUTA.includes(recurso)) return 'Recurso no válido.';
  if (!Number.isFinite(cantidad) || cantidad < 1) return 'Cantidad no válida.';
  if (cantidad > CARGA_MAX) return `Una caravana lleva como mucho ${CARGA_MAX}.`;
  if (!(INTERVALOS_MIN as readonly number[]).includes(cadaMin)) return 'Intervalo no válido.';
  if (rutas.length >= MAX_RUTAS) return `Ya tienes ${MAX_RUTAS} rutas: quita alguna.`;
  if (rutas.some((r) => r.destino === destino && r.recurso === recurso)) return 'Ya tienes una ruta con ese rey para ese recurso.';
  return null;
}
export const nuevaRuta = (destino: string, destinoNombre: string, recurso: Recurso, cantidad: number, cadaMin: number, ahora: number): Ruta =>
  ({ id: `${destino}:${recurso}`, destino, destinoNombre, recurso, cantidad: Math.floor(cantidad), cadaMin, ultimo: ahora });
/** Milisegundos que faltan para el próximo envío (0 = ya toca). */
export const faltaRuta = (r: Ruta, ahora: number) => Math.max(0, r.ultimo + r.cadaMin * 60000 - ahora);
/** La ruta que debe enviar ahora, si hay: le toca, caben más caravanas y hay recursos. */
export function rutaQueToca(rutas: Ruta[], ahora: number, rec: Partial<Record<Recurso, number>>, enCamino: number): Ruta | null {
  if (enCamino >= MAX_CARAVANAS) return null;
  for (const r of [...rutas].sort((a, b) => a.ultimo - b.ultimo)) {
    if (faltaRuta(r, ahora) > 0) continue;
    if (motivoNoCarga(rec, { [r.recurso]: r.cantidad })) continue;
    return r;
  }
  return null;
}
/** Quita rutas cuyo destino ya no existe o son datos corruptos (al leerlas del disco). */
export function limpiarRutas(x: unknown): Ruta[] {
  if (!Array.isArray(x)) return [];
  const o: Ruta[] = [];
  for (const r of x as Partial<Ruta>[]) {
    if (!r || typeof r.destino !== 'string' || !RECURSOS_RUTA.includes(r.recurso as Recurso)) continue;
    const c = Math.floor(Number(r.cantidad)), m = Number(r.cadaMin);
    if (!(c >= 1 && c <= CARGA_MAX) || !(INTERVALOS_MIN as readonly number[]).includes(m)) continue;
    o.push({ id: `${r.destino}:${r.recurso}`, destino: r.destino, destinoNombre: String(r.destinoNombre ?? ''), recurso: r.recurso as Recurso, cantidad: c, cadaMin: m, ultimo: Number(r.ultimo) || 0 });
    if (o.length >= MAX_RUTAS) break;
  }
  return o;
}
