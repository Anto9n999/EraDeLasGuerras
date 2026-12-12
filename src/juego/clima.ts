// v0.26: MUNDO VIVO — día y noche, estaciones y clima. Todo sale del reloj real (Date.now), así que todos los
// jugadores ven lo mismo a la vez sin mandar nada por la red. Funciones puras: se les pasa el tiempo en ms.
import { azar } from '../mundo/mundo';

/** Un día del juego dura 24 minutos reales (1 min = 1 h). */
export const DIA_MS = 24 * 60 * 1000;
/** Cada estación dura 2 horas reales (el año, 8 h). */
export const ESTACION_MS = 2 * 60 * 60 * 1000;
export type Estacion = 'primavera' | 'verano' | 'otono' | 'invierno';
export const ESTACIONES: Estacion[] = ['primavera', 'verano', 'otono', 'invierno'];
export const NOMBRE_ESTACION: Record<Estacion, string> = { primavera: 'Primavera', verano: 'Verano', otono: 'Otoño', invierno: 'Invierno' };
/** Comida según la estación (las cosechas). */
export const COMIDA_ESTACION: Record<Estacion, number> = { primavera: 1.15, verano: 1, otono: 1.1, invierno: 0.75 };

export const estacionDe = (t: number): Estacion => ESTACIONES[Math.floor(t / ESTACION_MS) % 4];
export const indiceEstacion = (t: number) => Math.floor(t / ESTACION_MS);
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

export type Tiempo = 'despejado' | 'lluvia' | 'nieve' | 'niebla' | 'tormenta';
export const NOMBRE_TIEMPO: Record<Tiempo, string> = { despejado: 'Despejado', lluvia: 'Lluvia', nieve: 'Nieve', niebla: 'Niebla', tormenta: 'Tormenta' };
/** Bloques de 6 minutos y regiones de 600 casillas: el tiempo cambia por zonas y a ratos. */
const BLOQUE = 6 * 60 * 1000, REGION = 600;
/** Tiempo que hace en (x, y). `frio` = la casilla es fría (tundra, glaciar, cumbre) → nieva en vez de llover. */
export function tiempoEn(x: number, y: number, t: number, frio = false): Tiempo {
  const b = Math.floor(t / BLOQUE), i = Math.floor(x / REGION), j = Math.floor(y / REGION);
  const est = estacionDe(t);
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
};
/** Multiplicador total de comida en una ciudad. */
export const factorComida = (t: number, tiempo: Tiempo) => COMIDA_ESTACION[estacionDe(t)] * EFECTO[tiempo].comida;
