/** v1.4: vida de los ciudadanos según la hora del día (lógica pura). */
export type Fase = 'trabajo' | 'fiesta' | 'sueno' | 'comida';
/** Horario de la ciudad (horas al día): duermen `sueno` horas desde las 22 h, antes tienen `ocio` horas libres; el resto trabajan.
 *  v0.67 (estilo Prison Architect): si hay `horas`, manda esa rejilla de 24 casillas (una actividad por hora) y
 *  `sueno`/`ocio` solo se guardan como resumen. */
export interface Horario { sueno: number; ocio: number; horas?: Fase[] }
export const HORARIO_INI: Horario = { sueno: 8, ocio: 3 };
export const FASES: Fase[] = ['trabajo', 'comida', 'fiesta', 'sueno'];
export const NOMBRE_FASE: Record<Fase, string> = { trabajo: 'Trabajo', comida: 'Comida', fiesta: 'Ocio', sueno: 'Dormir' };
export const COLOR_FASE: Record<Fase, string> = { trabajo: '#c8963c', comida: '#6fae4a', fiesta: '#c060c0', sueno: '#3c5a9a' };
/** Las 24 horas del horario (si es antiguo, se calcula de sueno/ocio). */
export function horasDe(hor: Horario = HORARIO_INI): Fase[] {
  if (hor.horas && hor.horas.length === 24) return hor.horas;
  const r: Fase[] = [];
  for (let h = 0; h < 24; h++) r.push((h - 22 + 24) % 24 < hor.sueno ? 'sueno' : hor.ocio > 0 && h >= 22 - hor.ocio && h < 22 ? 'fiesta' : 'trabajo');
  return r;
}
export const cuenta = (hor: Horario, f: Fase) => horasDe(hor).filter((x) => x === f).length;
export const horasTrabajo = (h: Horario) => cuenta(h, 'trabajo');
/** Pinta una hora del horario (como el pincel de Prison Architect) y deja el resumen al día. */
export function pintarHora(hor: Horario, hora: number, f: Fase) {
  const hs = [...horasDe(hor)];
  hs[((hora % 24) + 24) % 24] = f;
  hor.horas = hs; hor.sueno = cuenta(hor, 'sueno'); hor.ocio = cuenta(hor, 'fiesta');
}
/** Trozos seguidos de una actividad a lo largo del día (el día da la vuelta: 23 h y 0 h están juntas). */
export function bloques(hor: Horario, f: Fase) {
  const hs = horasDe(hor);
  if (hs.every((x) => x === f)) return 1;
  let n = 0;
  for (let h = 0; h < 24; h++) if (hs[h] === f && hs[(h + 23) % 24] !== f) n++;
  return n;
}
/** Mínimo de horas de trabajo al día (capital y colonias). */
export const MIN_TRABAJO = 4;
/** Rejilla de 24 horas escrita con letras: T trabajo, C comida, O ocio, D dormir. */
export const rejilla = (s: string): Fase[] => [...s].map((c) => ({ T: 'trabajo', C: 'comida', O: 'fiesta', D: 'sueno' } as Record<string, Fase>)[c]);
/** Horarios ya hechos para no tener que pintar hora a hora. */
export const PLANTILLAS: Record<string, { nombre: string; horas: Fase[] }> = (() => {
  const de = rejilla;
  return {
    normal: { nombre: 'Normal', horas: de('DDDDDDCTTTTTCTTTTTTOOODD') },
    duro: { nombre: 'Mucho trabajo', horas: de('DDDDDDTTTTTTCTTTTTTTTODD') },
    tranquilo: { nombre: 'Tranquilo', horas: de('DDDDDDDCTTTTCTTTTTOOOODD') },
  };
})();
/** Hora 0-24: con el horario por defecto, 6-19 trabajan, 19-22 fiesta en la plaza, 22-6 duermen. */
export function faseDe(hora: number, hor: Horario = HORARIO_INI): Fase {
  return horasDe(hor)[Math.floor(((hora % 24) + 24) % 24) % 24];
}
/** Oro que deja una noche de fiesta: depende de la gente y de los sitios donde celebrar. */
export function oroFiesta(poblacion: number, plazas: number, tabernas: number, templos: number, teatro = 0) {
  if (plazas + tabernas + templos + (teatro > 0 ? 1 : 0) === 0) return 0;
  return Math.round(poblacion * 0.4 * (1 + 0.5 * plazas + 0.3 * tabernas + 0.2 * templos + teatro));
}
