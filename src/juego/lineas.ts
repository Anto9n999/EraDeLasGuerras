// v0.74 — TRANSPORTE PÚBLICO (idea del usuario: Cities Skylines, tematizado). Pones PARADAS sobre los caminos y
// forman una línea circular (en el orden en que las pusiste). Por ella van vehículos de la era: carreta tirada por un
// lagarto, diligencia de caballos, ómnibus de vapor, tranvía de vapor y tranvía de latón. Los vecinos que trabajan
// cerca de una parada van en ellos (si la línea pasa también junto al castillo): no llenan los caminos y su edificio
// rinde como si estuviera bien conectado, aunque la calle esté atascada. Lógica pura.
import type { Economia, Edificio } from './economia';
import { clave, deClave, viajeros, BONO_CONECTADO } from './caminos';

/** El vehículo de cada era (aspecto) y lo que cambia de verdad: plazas y velocidad (casillas/s). */
export const VEHICULOS = [
  { nombre: 'Carreta de lagarto', plazas: 10, vel: 2.2 },
  { nombre: 'Diligencia de caballos', plazas: 16, vel: 3.2 },
  { nombre: 'Ómnibus de vapor', plazas: 24, vel: 4 },
  { nombre: 'Tranvía de vapor', plazas: 34, vel: 5 },
  { nombre: 'Tranvía de latón', plazas: 48, vel: 6 },
];
export const vehiculoDe = (era: number) => VEHICULOS[Math.max(0, Math.min(4, era - 1))];
export const COSTE_PARADA = { madera: 20, piedra: 15 } as const;
/** Casillas a pie hasta una parada (desde el edificio o el castillo). */
export const RADIO_PARADA = 5;
/** Como mucho esta parte de los viajeros de un edificio coge la línea (el resto va andando). */
export const PARTE_MAX = 0.75;
/** Viajes que hace al día cada plaza: una plaza sirve a varias personas. */
export const ROTACION = 3;

/** Vehículos de la línea: uno por cada 2 paradas (hacen falta al menos 2). */
export const numVehiculos = (paradas: number) => (paradas < 2 ? 0 : Math.max(1, Math.floor(paradas / 2)));
/** Plazas de la línea entera. */
export const capacidad = (e: Economia) => numVehiculos(e.paradas?.length ?? 0) * vehiculoDe(e.era ?? 1).plazas * ROTACION;

/** Recorrido por los caminos de parada en parada y vuelta a la primera; null si algún tramo no está unido por camino. */
export function recorrido(caminos: ReadonlySet<number>, paradas: readonly number[]): number[] | null {
  if (paradas.length < 2) return null;
  const out: number[] = [];
  for (let i = 0; i < paradas.length; i++) {
    const tramo = bfs(caminos, paradas[i], paradas[(i + 1) % paradas.length]);
    if (!tramo) return null;
    out.push(...tramo.slice(0, -1));
  }
  return out;
}
function bfs(caminos: ReadonlySet<number>, a: number, b: number): number[] | null {
  const padre = new Map<number, number>([[a, a]]), cola = [a];
  for (let i = 0; i < cola.length && i < 20000; i++) {
    const k = cola[i];
    if (k === b) { const r = [b]; for (let p = padre.get(b)!; p !== a; p = padre.get(p)!) r.push(p); if (a !== b) r.push(a); return r.reverse(); }
    const [x, y] = deClave(k);
    for (const n of [clave(x + 1, y), clave(x - 1, y), clave(x, y + 1), clave(x, y - 1)]) if (caminos.has(n) && !padre.has(n)) { padre.set(n, k); cola.push(n); }
  }
  return null;
}

const cerca = (paradas: readonly number[], x: number, y: number) => paradas.some((k) => { const [px, py] = deClave(k); return Math.hypot(px + 0.5 - x, py + 0.5 - y) <= RADIO_PARADA; });
export interface Servicio { activa: boolean; motivo?: string; viajeros: Map<number, number>; total: number; capacidad: number }
/** Quién coge la línea: viajeros por edificio (para quitarlos de los caminos) y si la línea funciona. */
export function servicio(e: Economia, caminos: ReadonlySet<number>, castillo: { x: number; y: number }): Servicio {
  const p = e.paradas ?? [], cap = capacidad(e), viajes = new Map<number, number>();
  const nada = (motivo: string): Servicio => ({ activa: false, motivo, viajeros: viajes, total: 0, capacidad: cap });
  if (p.length < 2) return nada('Pon al menos 2 paradas en los caminos.');
  if (!cerca(p, castillo.x, castillo.y)) return nada('Pon una parada cerca del castillo: la gente va y viene de allí.');
  if (!recorrido(caminos, p)) return nada('Las paradas no están unidas por camino.');
  let queda = cap, total = 0;
  const servidos = e.edificios.filter((b) => b.obra <= 0 && cerca(p, b.x + 1, b.y + 1)).sort((a, b) => viajeros(b) - viajeros(a));
  for (const b of servidos) {
    const n = Math.min(queda, Math.floor(viajeros(b) * PARTE_MAX));
    if (n <= 0) continue;
    viajes.set(b.id, n); queda -= n; total += n;
  }
  return { activa: true, viajeros: viajes, total, capacidad: cap };
}
/** El rendimiento por caminos de un edificio servido: la parte que va en la línea llega como por un camino fluido. */
export function vialConLinea(vial: number, b: Edificio, enLinea: number) {
  const n = viajeros(b);
  if (!n || !enLinea) return vial;
  const f = Math.min(1, enLinea / n);
  return Math.max(vial, BONO_CONECTADO * f + vial * (1 - f));
}
