/** v0.99.183: volcanes activos (mapa mental): la ceniza hace la tierra muy fértil, pero el volcán entra en erupción de vez
 *  en cuando, CON SEÑALES PREVIAS (temblores y humo) para prepararse: apartar los edificios, tener bomberos, o un Observatorio
 *  que avisa mucho antes. Módulo puro: el reloj de erupciones es el mismo para todos (semilla por volcán). */
export const CICLO = 90 * 60 * 1000, AVISO = 5 * 60 * 1000, AVISO_OBS = 15 * 60 * 1000, DURA = 2 * 60 * 1000;
/** Radio (casillas) de la lluvia de fuego alrededor del cráter, y del abono de ceniza para las granjas. */
export const RADIO_ERUPCION = 7, RADIO_FERTIL = 10, BONO_FERTIL = 1.3;
/** Edificios que arden como mucho en cada erupción. */
export const MAX_QUEMA = 3;
const hash = (x: number, y: number) => { let h = (Math.floor(x) * 374761393 + Math.floor(y) * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Fase del volcán en el instante t: calma, temblores (aviso) o erupción. `falta` = ms hasta la próxima erupción. */
export function fase(cx: number, cy: number, t: number, observatorio = false): { f: 'calma' | 'aviso' | 'erupcion'; falta: number; n: number } {
  const off = hash(cx, cy) * CICLO, u = t - off, n = Math.floor(u / CICLO), dentro = u - n * CICLO;
  if (dentro < DURA) return { f: 'erupcion', falta: 0, n };
  const falta = CICLO - dentro;
  return { f: falta <= (observatorio ? AVISO_OBS : AVISO) ? 'aviso' : 'calma', falta, n: n + 1 };
}
/** ¿Hay volcán (o ceniza) a menos de r casillas? Devuelve el más cercano. */
export function volcanCerca(x: number, y: number, r: number, esVolcan: (x: number, y: number) => boolean): { x: number; y: number } | null {
  let mejor: { x: number; y: number } | null = null, d0 = Infinity;
  for (let j = -r; j <= r; j += 2) for (let i = -r; i <= r; i += 2) { const d = i * i + j * j; if (d < d0 && d <= r * r && esVolcan(x + i, y + j)) { d0 = d; mejor = { x: Math.floor(x + i), y: Math.floor(y + j) }; } }
  return mejor;
}
/** Qué edificios arden: los más cercanos al cráter dentro del radio (como mucho MAX_QUEMA), menos si hay bomberos. */
export function quemados<T extends { x: number; y: number }>(crater: { x: number; y: number }, eds: T[], bomberos: number): T[] {
  const max = Math.max(0, MAX_QUEMA - bomberos);
  return eds.map((b) => ({ b, d: Math.hypot(b.x - crater.x, b.y - crater.y) })).filter((q) => q.d <= RADIO_ERUPCION).sort((a, b) => a.d - b.d).slice(0, max).map((q) => q.b);
}
