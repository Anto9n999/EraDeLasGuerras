// v0.99.518: LA COMIDA VA POR TEMPORADAS (pedido del usuario): no se produce todo el año. Cada alimento tiene la suya y hay una estación, como
// poco, en la que no da nada; por eso hay que llenar el almacén antes del invierno y no vivir de una sola cosa. Lo que no está en la
// tabla da siempre: el ganado y lo que crece bajo cristal o con luz de éter (invernadero termal y huerto de algas, de la última era). Sin DOM.
import { ESTACIONES, NOMBRE_ESTACION, type Estacion } from './clima';

export const COSECHA: Record<string, Record<Estacion, number>> = {
  granja: { primavera: 0.7, verano: 1.5, otono: 1.6, invierno: 0 }, // en invierno la tierra descansa
  pesqueria: { primavera: 0, verano: 1.3, otono: 1.4, invierno: 0.9 }, // en primavera desovan los peces: veda
  almejero: { primavera: 1, verano: 0, otono: 1.4, invierno: 1.4 }, // el marisco, solo en los meses con erre
  mejillonera: { primavera: 1, verano: 0, otono: 1.4, invierno: 1.4 },
  langostera: { primavera: 1.3, verano: 1.5, otono: 1, invierno: 0 },
};
/** estación de la ciudad; null (pruebas, IA) = todo da lo suyo de siempre */
let ahora: { est: Estacion; /** minutos que quedan de ella */ quedan: number } | null = null;
export const ponerTemporada = (est: Estacion | null, quedan = 0) => { ahora = est ? { est, quedan } : null; };
export const temporada = () => ahora;
export const cosecha = (tipo: string) => (ahora ? COSECHA[tipo]?.[ahora.est] ?? 1 : 1);
/** Hace una cuenta como si fuera otra estación (null = sin temporadas). */
export function enEstacion<T>(est: Estacion | null, f: () => T): T { const a = ahora; ahora = est ? { est, quedan: 0 } : null; try { return f(); } finally { ahora = a; } }
const enTexto = (l: Estacion[]) => l.map((e) => NOMBRE_ESTACION[e].toLowerCase()).join(' y ');
/** «Más en verano y otoño. En invierno no da nada.» */
export function textoTemporada(tipo: string): string {
  const c = COSECHA[tipo]; if (!c) return '';
  const mas = ESTACIONES.filter((e) => c[e] > 1.2), nada = ESTACIONES.filter((e) => c[e] === 0);
  return `Da más en ${enTexto(mas)}. En ${enTexto(nada)} no da nada: guarda antes.`;
}
