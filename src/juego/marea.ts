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
/** v0.99.266: ISLAS DE MAREA: algunas islas del Poniente están rodeadas de arrecifes que solo dejan desembarcar con BAJAMAR.
 *  A cambio, en ellas hay un tesoro de bajamar que se recoge una vez por cada bajamar (más oro cuanto más al oeste). */
const hs = (i: number, j: number, s: number) => { const v = Math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
export const esIslaDeMarea = (l: { i: number; j: number; tipo: string; pueblo?: string }) =>
  (l.tipo === 'virgen' || l.tipo === 'salvaje' || l.tipo === 'santuario' || l.tipo === 'mazmorra') && hs(l.i, l.j, 9301) < 0.3;
/** Número de la bajamar actual (sirve para saber si ya se recogió el tesoro de esta). */
export const cicloMarea = (t: number) => Math.floor((t - PERIODO_MAREA * 0.75) / PERIODO_MAREA);
export const tesoroBajamar = (x: number) => 80 * Math.max(1, Math.min(4, 1 + Math.floor(-x / 4096)));
/** v0.99.266: CORRIENTE DE LOS RÍOS: el agua baja hacia donde el terreno es más bajo. `bajada` es la dirección (unidad)
 *  hacia la casilla de río vecina más baja, o null si no hay pendiente. */
export const VEL_RIO = 0.7;
export function bajadaRio(x: number, y: number, esRio: (x: number, y: number) => boolean, altura: (x: number, y: number) => number, paso = 3): { dx: number; dy: number } | null {
  const h0 = altura(x, y); let mejor: { dx: number; dy: number; h: number } | null = null;
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2, dx = Math.cos(a), dy = Math.sin(a), nx = Math.round(x + dx * paso), ny = Math.round(y + dy * paso);
    if (!esRio(nx, ny)) continue;
    const h = altura(nx, ny); if (h < h0 - 1e-6 && (!mejor || h < mejor.h)) mejor = { dx, dy, h };
  }
  return mejor ? { dx: mejor.dx, dy: mejor.dy } : null;
}
/** v0.99.267: CORRIENTES DE ÉTER: ríos de luz azul que cruzan el cielo de este a oeste (o al revés) por todo el mundo.
 *  Volando dentro de una (montura voladora), a favor vas un 60 % más rápido y en contra un 30 % más lento, y te arrastra.
 *  Se ven en el cielo desde la Era del Éter (o mientras vuelas). Deterministas, iguales para todos. */
export const N_ETER = 14, ANCHO_ETER = 18, ALTO_MUNDO = 32768 + 16384;
export interface CorrEter { k: number; sentido: 1 | -1 }
const yEter = (k: number, x: number) => -16384 + ((k + 0.5) / N_ETER) * ALTO_MUNDO + Math.sin(x / (900 + k * 130) + k * 1.7) * 420 + Math.sin(x / 260 + k) * 60;
/** Corriente de éter en (x, y) o null; `dx, dy` es la dirección (unidad) del flujo. */
export function corrienteEter(x: number, y: number): { k: number; dx: number; dy: number; centro: number } | null {
  const k = Math.round(((y + 16384) / ALTO_MUNDO) * N_ETER - 0.5);
  for (const kk of [k - 1, k, k + 1]) {
    if (kk < 0 || kk >= N_ETER) continue;
    const yc = yEter(kk, x), d = Math.abs(y - yc);
    if (d > ANCHO_ETER) continue;
    const s = kk % 2 ? -1 : 1, pend = (yEter(kk, x + 1) - yc) * s, m = Math.hypot(1, pend);
    return { k: kk, dx: s / m, dy: pend / m, centro: 1 - d / ANCHO_ETER };
  }
  return null;
}
export const yCorrienteEter = yEter;
export function eterFavor(c: { dx: number; dy: number }, ux: number, uy: number): number { const p = c.dx * ux + c.dy * uy; return p >= 0 ? 1 + 0.6 * p : 1 + 0.3 * p; }
