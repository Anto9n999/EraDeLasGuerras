/**
 * Mercado global (mapa mental: Comercio y transporte → Mercado global).
 * Los precios suben y bajan con el reloj del mundo: dependen solo de la hora real,
 * así que TODOS los jugadores ven la misma cotización sin necesitar el servidor.
 * La cotización cambia cada VENTANA (10 min) y se mueve entre ~0,6× y ~1,6× del precio base.
 */
import type { Recurso } from './economia';

export const VENTANA = 10 * 60 * 1000; // ms entre cotizaciones
export const MIN = 0.6, MAX = 1.6;

/** Fase fija por recurso (para que no suban y bajen todos a la vez). */
function fase(r: string) {
  let h = 2166136261;
  for (const ch of r) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return ((h >>> 0) % 1000) / 1000 * Math.PI * 2;
}

/** Número de cotización (cambia cada 10 min). */
export const turno = (ahora: number) => Math.floor(ahora / VENTANA);

/** Multiplicador del precio de `r` en la cotización `n` (siempre el mismo para todos). */
export function factorEn(r: Recurso, n: number): number {
  if (r === 'oro') return 1;
  const f = fase(r);
  // Mezcla de olas lentas (días) y rápidas (horas): suave y difícil de adivinar.
  const v = 0.55 * Math.sin(n / 37 + f) + 0.3 * Math.sin(n / 9 + 2 * f) + 0.15 * Math.sin(n / 2.3 + 3 * f);
  const k = 1 + 0.42 * v; // ~0,58 .. ~1,42 → recortado al rango
  return Math.round(Math.min(MAX, Math.max(MIN, k)) * 100) / 100;
}

export const factorGlobal = (r: Recurso, ahora: number) => factorEn(r, turno(ahora));

/** ▲ sube / ▼ baja / = igual respecto a la cotización anterior. */
export function tendencia(r: Recurso, ahora: number): '▲' | '▼' | '=' {
  const n = turno(ahora), a = factorEn(r, n), b = factorEn(r, n - 1);
  return a > b + 0.005 ? '▲' : a < b - 0.005 ? '▼' : '=';
}

/** Minutos que faltan para la siguiente cotización. */
export const minutosParaCambio = (ahora: number) => Math.ceil((VENTANA - (ahora % VENTANA)) / 60000);

/** Hacia dónde va el precio, con palabras (al lado de «barato» o «caro» una flecha parecía contradecirlo). */
export const rumbo = (t: ReturnType<typeof tendencia>) => (t === '▲' ? 'subiendo' : t === '▼' ? 'bajando' : '');
/** Texto corto para el panel: «barato», «normal», «caro». */
export const etiqueta = (f: number) => (f <= 0.85 ? 'barato' : f >= 1.2 ? 'caro' : 'normal');
