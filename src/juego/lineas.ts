// v0.74 — TRANSPORTE PÚBLICO (idea del usuario: Cities Skylines, tematizado). Pones PARADAS sobre los caminos y
// forman una línea circular (en el orden en que las pusiste). Por ella van vehículos de la era: carreta tirada por un
// lagarto, diligencia de caballos, ómnibus de vapor, tranvía de vapor y tranvía de latón. Los vecinos que trabajan
// cerca de una parada van en ellos (si la línea pasa también junto al castillo): no llenan los caminos y su edificio
// rinde como si estuviera bien conectado, aunque la calle esté atascada. Lógica pura.
import type { Economia, Edificio } from './economia';
import { clave, deClave, viajeros, BONO_CONECTADO } from './caminos';
import { elegido, factorViajes, type Elegidos } from './modelos';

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

/** Vehículos de una línea: uno por cada 2 paradas (hacen falta al menos 2). */
export const numVehiculos = (paradas: number) => (paradas < 2 ? 0 : Math.max(1, Math.floor(paradas / 2)));
/** v0.76: varias líneas, cada una con su color (el de su letrero y su banderín). */
export const COLORES_LINEA = ['#d8432e', '#3a8ad8', '#f2c230', '#4aae4a', '#c060c0', '#e08a30'];
export const MAX_LINEAS = COLORES_LINEA.length;
/** Las líneas de la ciudad (las partidas de la v0.74 tenían una sola en `paradas`). */
export function lineasDe(e: Economia): number[][] {
  if (!e.lineas && e.paradas?.length) { e.lineas = [e.paradas]; delete e.paradas; }
  return (e.lineas ??= []);
}
/** Plazas de una línea. */
export const capacidadLinea = (era: number, paradas: number, el?: Elegidos) => { const m = elegido('linea', era, el); return Math.round(numVehiculos(paradas) * m.plazas * ROTACION * factorViajes(m, era)); };
/** v0.99.54: oro por minuto que cuestan los vehículos de todas las líneas (según el modelo elegido). */
export const mantenimiento = (e: Economia) => { const m = elegido('linea', e.era ?? 1, e.modelos); return lineasDe(e).reduce((a, l) => a + numVehiculos(l.length) * m.mant, 0); };
/** Plazas de todas las líneas. */
export const capacidad = (e: Economia) => lineasDe(e).reduce((a, l) => a + capacidadLinea(e.era ?? 1, l.length, e.modelos), 0);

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
export interface Servicio { activa: boolean; motivo?: string; viajeros: Map<number, number>; total: number; capacidad: number; /** v0.76: por línea: si funciona y por qué no */ lineas: { activa: boolean; motivo?: string; ruta: number[] | null }[] }
/** Motivo por el que una línea suelta no puede funcionar (sin contar el castillo). */
function motivoLinea(caminos: ReadonlySet<number>, p: readonly number[]) {
  if (p.length < 2) return 'necesita al menos 2 paradas';
  return recorrido(caminos, p) ? null : 'sus paradas no están unidas por camino';
}
/** Dos líneas con paradas a 1 casilla o menos: se puede hacer transbordo. */
const enlazan = (a: readonly number[], b: readonly number[]) => a.some((k) => { const [x, y] = deClave(k); return b.some((j) => { const [u, v] = deClave(j); return Math.abs(u - x) <= 1 && Math.abs(v - y) <= 1; }); });
/** Quién coge el transporte: viajeros por edificio (para quitarlos de los caminos) y qué líneas funcionan. Una línea
 *  funciona si para cerca del castillo o si enlaza (transbordo) con otra que funcione. */
export function servicio(e: Economia, caminos: ReadonlySet<number>, castillo: { x: number; y: number }): Servicio {
  const ls = lineasDe(e), viajes = new Map<number, number>();
  const est = ls.map((p) => { const m = motivoLinea(caminos, p); return { activa: false, motivo: m ?? undefined, ruta: m ? null : recorrido(caminos, p) }; });
  ls.forEach((p, i) => { if (!est[i].motivo && cerca(p, castillo.x, castillo.y)) est[i].activa = true; });
  for (let cambio = true; cambio;) { cambio = false; ls.forEach((p, i) => { if (!est[i].activa && !est[i].motivo && ls.some((q, j) => est[j].activa && enlazan(p, q))) { est[i].activa = true; cambio = true; } }); }
  est.forEach((x) => { if (!x.activa && !x.motivo) x.motivo = 'no pasa cerca del castillo ni enlaza con otra línea que lo haga'; });
  const activas = ls.filter((_, i) => est[i].activa), cap = activas.reduce((a, l) => a + capacidadLinea(e.era ?? 1, l.length, e.modelos), 0);
  const nada = (motivo: string): Servicio => ({ activa: false, motivo, viajeros: viajes, total: 0, capacidad: cap, lineas: est });
  if (!ls.some((l) => l.length)) return nada('Pon al menos 2 paradas en los caminos.');
  if (!activas.length) return nada(ls.length === 1 && est[0].motivo?.startsWith('no pasa') ? 'Pon una parada cerca del castillo: la gente va y viene de allí.' : ls.length === 1 && est[0].motivo?.startsWith('sus') ? 'Las paradas no están unidas por camino.' : 'Ninguna línea funciona: ' + est.map((x, i) => `línea ${i + 1} ${x.motivo}`).join('; ') + '.');
  let queda = cap, total = 0;
  const todas = activas.flat();
  const servidos = e.edificios.filter((b) => b.obra <= 0 && cerca(todas, b.x + 1, b.y + 1)).sort((a, b) => viajeros(b) - viajeros(a));
  for (const b of servidos) {
    const n = Math.min(queda, Math.floor(viajeros(b) * PARTE_MAX));
    if (n <= 0) continue;
    viajes.set(b.id, n); queda -= n; total += n;
  }
  return { activa: true, viajeros: viajes, total, capacidad: cap, lineas: est };
}
/** El rendimiento por caminos de un edificio servido: la parte que va en la línea llega como por un camino fluido. */
export function vialConLinea(vial: number, b: Edificio, enLinea: number) {
  const n = viajeros(b);
  if (!n || !enLinea) return vial;
  const f = Math.min(1, enLinea / n);
  return Math.max(vial, BONO_CONECTADO * f + vial * (1 - f));
}
/** v0.99.438: lo lejos que queda (x, y) del tramo recto de (a, b) a (c, d) */
export function distSegmento(x: number, y: number, a: number, b: number, c: number, d: number): number {
  const dx = c - a, dy = d - b, L2 = dx * dx + dy * dy, u = L2 ? Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / L2)) : 0;
  return Math.hypot(x - a - dx * u, y - b - dy * u);
}
