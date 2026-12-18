/** v0.99.259 (petición del usuario, PLAN Z2 «después»): MAREAS, TORMENTAS y CORRIENTES en el Mar del Poniente.
 *  - Marea: sube y baja cada PERIODO_MAREA segundos. Con BAJAMAR, las aguas someras (costa) del Poniente encallan el barco
 *    (va muy lento), pero en los bajíos aparecen MARISCOS para recoger.
 *  - Tormentas: 4 temporales que cruzan el Poniente de este a oeste. Dentro, el barco va más lento, el viento lo arrastra y,
 *    si el casco no está reforzado (casco de vapor o Escuela de Capitanes en la era 3+), las olas hieren al Rey.
 *  - Corrientes: cada zona del mar tiene su corriente (dirección y fuerza): a favor el barco vuela, en contra se frena,
 *    y aunque no te muevas te arrastra. En los ríos el agua corre hacia el mar. Todo es determinista (igual para todos). */
export const PERIODO_MAREA = 8 * 60;
/** 0 = bajamar del todo, 1 = pleamar. */
export const nivel = (t: number) => 0.5 + 0.5 * Math.sin((2 * Math.PI * t) / PERIODO_MAREA);
export const esBajamar = (t: number) => nivel(t) < 0.22;
/** Segundos hasta la próxima bajamar (0 si ya lo es). */
export function hastaBajamar(t: number): number {
  if (esBajamar(t)) return 0;
  for (let s = 1; s <= PERIODO_MAREA; s++) if (esBajamar(t + s)) return s;
  return PERIODO_MAREA;
}
export const ENCALLA = 0.35;
/** Corriente del mar en (x, y): vector en casillas/segundo. Remolinos grandes que cambian poco a poco. */
export function corriente(x: number, y: number): { dx: number; dy: number } {
  const a = Math.sin(x / 190) * 2.2 + Math.cos(y / 160) * 2.2 + Math.sin((x + y) / 420);
  const f = 0.35 + 0.25 * Math.sin(x / 97 + y / 131);
  return { dx: Math.cos(a) * f, dy: Math.sin(a) * f };
}
/** Cuánto ayuda la corriente al ir en la dirección (ux, uy) (vector unidad): multiplicador de la velocidad (0.75 a 1.3). */
export function aFavor(c: { dx: number; dy: number }, ux: number, uy: number): number {
  const p = c.dx * ux + c.dy * uy; // -0.6 .. 0.6
  return Math.max(0.75, Math.min(1.3, 1 + p * 0.5));
}
export interface Tormenta { k: number; x: number; y: number; r: number }
export const N_TORMENTAS = 4, VEL_TORMENTA = 3;
/** Tormentas activas en el instante t (cruzan el Poniente, de x = 0 a x = -16384, y vuelven a empezar). */
export function tormentas(t: number, xMin = -16384, alto = 32768): Tormenta[] {
  const out: Tormenta[] = [];
  for (let k = 0; k < N_TORMENTAS; k++) {
    const largo = -xMin, recorrido = (t * VEL_TORMENTA + k * largo / N_TORMENTAS) % largo;
    const vuelta = Math.floor((t * VEL_TORMENTA + k * largo / N_TORMENTAS) / largo);
    const h = Math.abs(Math.sin((k + 1) * 12.9898 + vuelta * 78.233) * 43758.5453) % 1;
    out.push({ k, x: -recorrido, y: Math.round(alto * (0.15 + 0.7 * h) + Math.sin(t / 90 + k) * 300), r: 90 + ((k * 37) % 60) });
  }
  return out;
}
export function tormentaEn(x: number, y: number, t: number): Tormenta | null {
  if (x >= 0) return null;
  return tormentas(t).find((s) => Math.hypot(s.x - x, s.y - y) < s.r) ?? null;
}
/** Efecto de la tormenta sobre el barco: velocidad, empuje del viento (hacia el oeste y en remolino) y daño por segundo. */
export function efectoTormenta(s: Tormenta, x: number, y: number, reforzado: boolean, t: number) {
  const dx = x - s.x, dy = y - s.y, d = Math.max(1, Math.hypot(dx, dy)), cerca = 1 - d / s.r;
  const giro = { dx: -dy / d, dy: dx / d };
  return { vel: 0.6, empuje: { dx: (giro.dx - 0.6) * (0.4 + cerca), dy: giro.dy * (0.4 + cerca) }, dano: reforzado ? 0 : 2 + 6 * cerca, rayo: Math.sin(t * 7 + s.k) > 0.985 };
}
export const MARISCO = { cada: 6, oro: 4 } as const;
/** v0.99.265: VIENTO para todo el mundo: cambia de dirección poco a poco (una vuelta cada ~40 min) y de fuerza.
 *  Empuja a los barcos (en todos los mares) y a las monturas voladoras: a favor hasta +25 %, en contra hasta -20 %. */
export function viento(t: number): { dx: number; dy: number; fuerza: number } {
  const a = (t / 2400) * Math.PI * 2 + Math.sin(t / 700) * 0.8, f = 0.5 + 0.5 * Math.sin(t / 333);
  return { dx: Math.cos(a), dy: Math.sin(a), fuerza: f };
}
export function vientoFavor(t: number, ux: number, uy: number): number {
  const v = viento(t), p = (v.dx * ux + v.dy * uy) * v.fuerza; // -1 .. 1
  return p >= 0 ? 1 + 0.25 * p : 1 + 0.2 * p;
}
const RUMBOS = ['Este', 'Sureste', 'Sur', 'Suroeste', 'Oeste', 'Noroeste', 'Norte', 'Noreste'];
/** «sopla hacia el Oeste, fuerte». */
export function textoViento(t: number): string {
  const v = viento(t), i = Math.round(Math.atan2(v.dy, v.dx) / (Math.PI / 4) + 8) % 8;
  return `Viento hacia el ${RUMBOS[i]}, ${v.fuerza > 0.66 ? 'fuerte' : v.fuerza > 0.33 ? 'moderado' : 'flojo'}`;
}
