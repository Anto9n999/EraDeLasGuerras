// v1.9: eventos de temporada. Salen del reloj real (como el clima): todos los jugadores ven el mismo evento a la vez.
// Cada media hora hay un 65 % de que ocurra uno (de la estación actual) durante sus primeros 10 minutos.
import { azar } from '../mundo/mundo';
import { estacionDe, verDesfaseEstacion, type Estacion } from './clima';

export interface EventoEst {
  id: string; estacion: Estacion; nombre: string; icono: string; texto: string;
  /** Multiplicadores (1 = nada) y sumas. */
  comida?: number; oro?: number; felicidad?: number; lena?: number; vel?: number; floresX2?: boolean; setasX2?: boolean; luciernagas?: boolean;
}
export const EVENTOS: EventoEst[] = [
  { id: 'festival_flores', estacion: 'primavera', nombre: 'Festival de las Flores', icono: '🌸', texto: 'La gente celebra: +10 de ánimo y las flores se recogen por duplicado.', felicidad: 10, floresX2: true },
  { id: 'lluvias_primavera', estacion: 'primavera', nombre: 'Lluvias de primavera', icono: '🌦', texto: 'Los campos beben: +25 % de comida.', comida: 1.25 },
  { id: 'solsticio', estacion: 'verano', nombre: 'Fiesta del Solsticio', icono: '☀', texto: 'Ferias y hogueras: +20 % de oro y +8 de ánimo.', oro: 1.2, felicidad: 8 },
  { id: 'ola_calor', estacion: 'verano', nombre: 'Ola de calor', icono: '🥵', texto: 'Sequía y sudor: −20 % de comida y −6 de ánimo. El Rey va más lento.', comida: 0.8, felicidad: -6, vel: 0.9 },
  { id: 'luciernagas', estacion: 'verano', nombre: 'Noche de luciérnagas', icono: '✨', texto: 'Las noches se llenan de luces: +5 de ánimo.', felicidad: 5, luciernagas: true },
  { id: 'temporada_setas', estacion: 'otono', nombre: 'Gran temporada de setas', icono: '🍄', texto: 'El bosque rebosa de setas: se recogen por duplicado.', setasX2: true },
  { id: 'cosecha_dorada', estacion: 'otono', nombre: 'Cosecha dorada', icono: '🌾', texto: 'Graneros llenos: +30 % de comida.', comida: 1.3 },
  { id: 'ventisca', estacion: 'invierno', nombre: 'Ventisca', icono: '🌨', texto: 'Las casas gastan el doble de leña y el Rey avanza un 15 % más despacio.', lena: 2, vel: 0.85 },
  { id: 'feria_invierno', estacion: 'invierno', nombre: 'Feria de invierno', icono: '🎄', texto: 'Mercadillo junto al fuego: +20 % de oro y +5 de ánimo.', oro: 1.2, felicidad: 5 },
];
/** v0.99.438: ¿perjudica? (la ola de calor y la ventisca salían como buenas noticias) */
export const malo = (e: EventoEst) => (e.comida ?? 1) < 1 || (e.felicidad ?? 0) < 0 || (e.lena ?? 1) > 1;
export const BLOQUE_MS = 30 * 60 * 1000, DURACION_MS = 10 * 60 * 1000;
/** Evento activo en el instante t (o null) y cuándo acaba. */
export function eventoEn(t: number): { ev: EventoEst; hasta: number } | null {
  const d = verDesfaseEstacion(), b = Math.floor((t + d) / BLOQUE_MS), ini = b * BLOQUE_MS - d; // va con las estaciones del reino
  if (t - ini >= DURACION_MS) return null;
  const est = estacionDe(ini);
  if (azar(b, 3, 777) >= 0.65) return null;
  const lista = EVENTOS.filter((e) => e.estacion === est);
  return { ev: lista[Math.floor(azar(b, 5, 778) * lista.length) % lista.length], hasta: ini + DURACION_MS };
}
/** Efectos combinados (sin evento: todo neutro). */
export function efectosDe(ev: EventoEst | null) {
  return { comida: ev?.comida ?? 1, oro: ev?.oro ?? 1, felicidad: ev?.felicidad ?? 0, lena: ev?.lena ?? 1, vel: ev?.vel ?? 1, floresX2: !!ev?.floresX2, setasX2: !!ev?.setasX2, luciernagas: !!ev?.luciernagas };
}
