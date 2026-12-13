/** v1.4: vida de los ciudadanos según la hora del día (lógica pura). */
export type Fase = 'trabajo' | 'fiesta' | 'sueno';
/** Hora 0-24: de 6 a 19 trabajan, de 19 a 22 hay fiesta en la plaza, de 22 a 6 duermen. */
export function faseDe(hora: number): Fase {
  const h = ((hora % 24) + 24) % 24;
  if (h >= 22 || h < 6) return 'sueno';
  if (h >= 19) return 'fiesta';
  return 'trabajo';
}
/** Oro que deja una noche de fiesta: depende de la gente y de los sitios donde celebrar. */
export function oroFiesta(poblacion: number, plazas: number, tabernas: number, templos: number) {
  if (plazas + tabernas + templos === 0) return 0;
  return Math.round(poblacion * 0.4 * (1 + 0.5 * plazas + 0.3 * tabernas + 0.2 * templos));
}
