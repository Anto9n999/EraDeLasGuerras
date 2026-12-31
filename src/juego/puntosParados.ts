// v0.99.534: puntos del Árbol del Saber sin gastar. El único aviso era el de subir de nivel, que se pierde entre los demás: una partida llegó al minuto 790
// con cientos de puntos parados. Aquí se decide cuándo se dice, sin cansar. Lógica pura.
import * as SAB from './arbolSaber';
import type { Saber } from './economia';
import type { Consejo } from './consejoSaber';

/** Se dice con lo que dan tres niveles sin gastar, tras diez minutos sin aprender nada ni abrir el Árbol; con ocho, es un aviso y no una petición. */
export const NIVELES = 3, MUCHOS = 8, ESPERA_S = 600;
export const montones = (s: Saber) => (s.pd ?? 0) / SAB.puntosNivel(s.nivel ?? 1);
const bastan = (s: Saber) => montones(s) >= NIVELES && (s.callaPd === undefined || (s.pd ?? 0) >= s.callaPd * 1.5);
export function mirado(s: Saber) { delete s.parado; }
/** Adelanta el reloj. Aprender algo (cambia `ap`) o abrir el Árbol (`mirado`) lo pone a cero. */
export function tick(s: Saber, dt: number) {
  if (s.parado && s.parado.ap !== s.ap.length) mirado(s);
  if (!bastan(s)) { mirado(s); return; }
  const p = (s.parado ??= { t: 0, ap: s.ap.length }); p.t = Math.min(ESPERA_S, p.t + dt);
}
/** «Ahora no»: no vuelve hasta tener la mitad más de puntos. */
export function callar(s: Saber) { s.callaPd = s.pd ?? 0; mirado(s); }
/** ¿Ha pasado el rato? Lo barato, antes de mirar si hay algo que aprender. */
export const toca = (s: Saber | undefined): boolean => !!s?.parado && bastan(s) && s.parado.t >= ESPERA_S;
/** De los consejos del Árbol, los que se pueden aprender ya y sirven de algo. */
export const utiles = (l: readonly Consejo[], n = 2): Consejo[] => l.filter((c) => c.falta === null && c.tema !== 'otro').slice(0, n);
