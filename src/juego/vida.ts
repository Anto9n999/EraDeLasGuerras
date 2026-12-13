/** v1.4: vida de los ciudadanos según la hora del día (lógica pura). */
export type Fase = 'trabajo' | 'fiesta' | 'sueno';
/** Horario de la ciudad (horas al día): duermen `sueno` horas desde las 22 h, antes tienen `ocio` horas libres; el resto trabajan. */
export interface Horario { sueno: number; ocio: number }
export const HORARIO_INI: Horario = { sueno: 8, ocio: 3 };
export const horasTrabajo = (h: Horario) => 24 - h.sueno - h.ocio;
/** Hora 0-24: con el horario por defecto, 6-19 trabajan, 19-22 fiesta en la plaza, 22-6 duermen. */
export function faseDe(hora: number, hor: Horario = HORARIO_INI): Fase {
  const h = ((hora % 24) + 24) % 24;
  if ((h - 22 + 24) % 24 < hor.sueno) return 'sueno';
  if (hor.ocio > 0 && h >= 22 - hor.ocio && h < 22) return 'fiesta';
  return 'trabajo';
}
/** Oro que deja una noche de fiesta: depende de la gente y de los sitios donde celebrar. */
export function oroFiesta(poblacion: number, plazas: number, tabernas: number, templos: number, teatro = 0) {
  if (plazas + tabernas + templos + (teatro > 0 ? 1 : 0) === 0) return 0;
  return Math.round(poblacion * 0.4 * (1 + 0.5 * plazas + 0.3 * tabernas + 0.2 * templos + teatro));
}
