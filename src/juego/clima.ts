// v0.26: MUNDO VIVO — día y noche, estaciones y clima. Todo sale del reloj real (Date.now), así que todos los
// jugadores ven lo mismo a la vez sin mandar nada por la red. Funciones puras: se les pasa el tiempo en ms.
import { azar } from '../mundo/mundo';

/** Un día del juego dura 24 minutos reales (1 min = 1 h). */
export const DIA_MS = 24 * 60 * 1000;
/** Cada estación dura 30 minutos reales (el año, 2 h: cinco días justos). v0.99.518: antes eran 2 horas, y un invierno sin cosecha no lo aguantaba ningún almacén. */
export const ESTACION_MS = 30 * 60 * 1000;
export type Estacion = 'primavera' | 'verano' | 'otono' | 'invierno';
export const ESTACIONES: Estacion[] = ['primavera', 'verano', 'otono', 'invierno'];
export const NOMBRE_ESTACION: Record<Estacion, string> = { primavera: 'Primavera', verano: 'Verano', otono: 'Otoño', invierno: 'Invierno' };

/** v0.99.521: con amigos y en el Mundial el reloj (el día y la noche) es el mismo para todos, pero cada reino lleva SUS estaciones,
 *  contadas desde que se fundó: así nadie empieza en invierno. En Un jugador es 0: allí se mueve el reloj entero (primeraManana). */
let desfaseEst = 0;
export const ponerDesfaseEstacion = (ms: number) => { desfaseEst = Number.isFinite(ms) ? ms : 0; };
export const verDesfaseEstacion = () => desfaseEst;
/** lo que hay que correr las estaciones para que la primavera empiece justo en `t` */
export const desfasePrimavera = (t: number) => -(t % (ESTACION_MS * 4));
export const estacionDe = (t: number): Estacion => ESTACIONES[Math.floor((t + desfaseEst) / ESTACION_MS) % 4];
/** milisegundos que le quedan a la estación */
export const quedaEstacion = (t: number) => ESTACION_MS - ((t + desfaseEst) % ESTACION_MS);
/** El primer amanecer de primavera desde `t` (las 8:00 del primer día): ahí empieza toda partida nueva. Si ya se está en esa mañana, `t`. */
export function primeraManana(t: number): number {
  const anio = ESTACION_MS * 4, ini = Math.floor(t / anio) * anio, a = ini + DIA_MS * (8 / 24), b = ini + DIA_MS * 0.5;
  return t < a ? a : t <= b ? t : a + anio;
}
export const indiceEstacion = (t: number) => Math.floor((t + desfaseEst) / ESTACION_MS);
/** Hora del día 0-24. */
export const horaDe = (t: number) => ((t % DIA_MS) / DIA_MS) * 24;
/** Luz 0 (noche cerrada) a 1 (mediodía): amanece a las 6 y anochece a las 20. */
export function luzDe(t: number) {
  const h = horaDe(t);
  if (h >= 8 && h <= 18) return 1;
  if (h <= 5 || h >= 21) return 0;
  return h < 8 ? (h - 5) / 3 : (21 - h) / 3;
}
export const esDeNoche = (t: number) => luzDe(t) < 0.35;

export type Tiempo = 'despejado' | 'lluvia' | 'nieve' | 'niebla' | 'tormenta' | 'arena' | 'ventisca' | 'monzon';
export const NOMBRE_TIEMPO: Record<Tiempo, string> = { despejado: 'Despejado', lluvia: 'Lluvia', nieve: 'Nieve', niebla: 'Niebla', tormenta: 'Tormenta', arena: 'Tormenta de arena', ventisca: 'Ventisca', monzon: 'Monzón' };
/** v0.99.183: clima marcado por bioma (mapa mental). Cada temporal tiene su edificio que lo previene. */
export type Zona = 'templado' | 'seco' | 'frio' | 'humedo';
export type Temporal = 'arena' | 'ventisca' | 'monzon';
export const TEMPORAL: Record<Temporal, { zona: Zona; estaciones: Estacion[]; prob: number; icono: string; protege: string[]; nombreProtege: string; texto: string }> = {
  arena: { zona: 'seco', estaciones: ['verano', 'primavera'], prob: 0.25, icono: '🌪', protege: ['parque'], nombreProtege: 'un Parque (sus árboles hacen de cortavientos)', texto: 'la arena entierra los cultivos' },
  ventisca: { zona: 'frio', estaciones: ['invierno', 'otono'], prob: 0.3, icono: '🌨', protege: ['caldera', 'refugio'], nombreProtege: 'una Caldera de barrio o un Refugio', texto: 'el frío hiela los campos y la gente no sale' },
  monzon: { zona: 'humedo', estaciones: ['primavera', 'otono'], prob: 0.3, icono: '⛈', protege: ['dique'], nombreProtege: 'un Dique', texto: 'las lluvias torrenciales anegan los campos' },
};
export const esTemporal = (t: Tiempo): t is Temporal => t === 'arena' || t === 'ventisca' || t === 'monzon';
/** Bloques de 6 minutos y regiones de 600 casillas: el tiempo cambia por zonas y a ratos. */
export const BLOQUE = 6 * 60 * 1000, REGION = 600;
/** Tiempo que hace en (x, y). `frio` = la casilla es fría (tundra, glaciar, cumbre) → nieva en vez de llover. */
export function tiempoEn(x: number, y: number, t: number, frio = false, zona: Zona = 'templado'): Tiempo {
  const b = Math.floor(t / BLOQUE), i = Math.floor(x / REGION), j = Math.floor(y / REGION);
  const est = estacionDe(t);
  for (const k of ['arena', 'ventisca', 'monzon'] as const) { const d = TEMPORAL[k]; if (d.zona === zona && d.estaciones.includes(est) && azar(i * 13 + b, j * 7 - b, 4244) < d.prob) return k; }
  const r = azar(i * 31 + b, j * 17 - b, 4242);
  const pLluvia = est === 'otono' ? 0.4 : est === 'primavera' ? 0.3 : est === 'invierno' ? 0.35 : 0.15;
  if (r < pLluvia) return frio || est === 'invierno' ? 'nieve' : azar(i, j + b, 4243) < 0.2 ? 'tormenta' : 'lluvia';
  if (r < pLluvia + 0.1 && est !== 'verano') return 'niebla';
  return 'despejado';
}
/** Efectos del tiempo: velocidad a pie y comida. */
export const EFECTO: Record<Tiempo, { vel: number; comida: number }> = {
  despejado: { vel: 1, comida: 1 },
  lluvia: { vel: 0.9, comida: 1.1 },
  tormenta: { vel: 0.8, comida: 1.05 },
  nieve: { vel: 0.75, comida: 0.85 },
  niebla: { vel: 0.95, comida: 1 },
  arena: { vel: 0.7, comida: 0.8 },
  ventisca: { vel: 0.6, comida: 0.8 },
  monzon: { vel: 0.8, comida: 0.8 },
};
/** Lo que el tiempo sube o baja la comida de una ciudad (la estación va aparte, por alimento: cosechas.ts). */
/** `protegido`: la ciudad tiene el edificio que frena ese temporal (entonces no quita comida). */
export const factorComida = (tiempo: Tiempo, protegido = false) => (esTemporal(tiempo) && protegido ? 1 : EFECTO[tiempo].comida);
