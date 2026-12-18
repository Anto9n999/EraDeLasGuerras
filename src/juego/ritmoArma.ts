// v0.99.226: RUEDA DE RITMO de las armas cuerpo a cuerpo (regla del usuario).
// Un trozo de círculo gira alrededor de la esfera siguiendo un PATRÓN (p. ej. 2 vueltas a la derecha, 1 a la
// izquierda, medio círculo…). Si golpeas cuando pasa por la marca de arriba: CRÍTICO. Si no: golpe PESADO
// (más daño y empuje, pero más lento). Las armas largas llevan DOS trozos (el segundo, al lado contrario).
// Tras cada golpe el patrón cambia (y su dibujo del centro). 20 patrones.

/** un paso del patrón: vueltas (+ = derecha/horario, − = izquierda) y velocidad (vueltas por segundo) */
export interface PasoRitmo { giro: number; vel: number }
export interface PatronRitmo { id: string; nombre: string; pasos: PasoRitmo[] }

const P = (id: string, nombre: string, ...p: [number, number][]): PatronRitmo => ({ id, nombre, pasos: p.map(([giro, vel]) => ({ giro, vel })) });
export const PATRONES: PatronRitmo[] = [
  P('remolino', 'Remolino', [1, 0.8]),
  P('contragiro', 'Contragiro', [-1, 0.8]),
  P('vaiven', 'Vaivén', [0.5, 0.9], [-0.5, 0.9]),
  P('dos_y_una', 'Dos y una', [2, 1], [-1, 0.9], [0.5, 0.7], [1, 1]), // el ejemplo del usuario
  P('pendulo', 'Péndulo', [0.25, 0.6], [-0.5, 0.8], [0.25, 0.6]),
  P('tormenta', 'Tormenta', [1.5, 1.4], [-0.5, 0.5]),
  P('caracol', 'Caracol', [0.5, 0.4], [0.5, 0.8], [0.5, 1.3]),
  P('zigzag', 'Zigzag', [0.75, 1], [-0.5, 1], [0.75, 1]),
  P('serpiente', 'Serpiente', [-0.75, 0.9], [0.5, 0.9], [-0.75, 0.9]),
  P('latido', 'Latido', [0.25, 1.5], [0.25, 0.4], [0.25, 1.5], [0.25, 0.4]),
  P('eco', 'Eco', [1, 0.9], [-1, 0.9]),
  P('trueno', 'Trueno', [2, 1.6], [-0.25, 0.5]),
  P('marea', 'Marea', [0.5, 0.6], [-0.25, 0.6], [0.5, 0.6], [-0.25, 0.6]),
  P('espiral', 'Espiral', [-0.5, 0.5], [-0.5, 0.9], [-0.5, 1.4]),
  P('cruz', 'Cruz', [0.25, 1], [-0.25, 1], [-0.25, 1], [0.25, 1]),
  P('halcon', 'Halcón', [1.25, 1.2], [-0.75, 0.7]),
  P('molino', 'Molino', [3, 1.5]),
  P('duda', 'Duda', [0.4, 0.9], [-0.2, 0.5], [0.4, 0.9], [-0.2, 0.5]),
  P('ola', 'Ola', [-1, 1.1], [0.5, 0.5], [-0.5, 1.1]),
  P('baile', 'Baile', [0.5, 1], [-1, 1.2], [1.5, 1], [-0.5, 0.8]),
];

/** duración de una pasada completa del patrón (s) */
export const duracion = (p: PatronRitmo, vMul = 1) => p.pasos.reduce((a, s) => a + Math.abs(s.giro) / (s.vel * vMul), 0);
/** ángulo del trozo (en vueltas, 0..1, 0 = arriba, sentido horario) a los t segundos, empezando en `ini` */
export function angulo(p: PatronRitmo, t: number, ini = 0, vMul = 1): number {
  const D = duracion(p, vMul);
  let a = ini, r = ((t % D) + D) % D;
  // lo que se avanza en una pasada entera (para que al repetir siga donde se quedó)
  const neto = p.pasos.reduce((s, x) => s + x.giro, 0);
  a += neto * Math.floor(t / D);
  for (const s of p.pasos) {
    const d = Math.abs(s.giro) / (s.vel * vMul);
    if (r <= d) { a += Math.sign(s.giro) * r * s.vel * vMul; break; }
    a += s.giro; r -= d;
  }
  return ((a % 1) + 1) % 1;
}
/** medio ancho de la marca de arriba (en vueltas) y largo del trozo que gira */
export const VENTANA = 0.06, TROZO = 0.11;
/** distancia (en vueltas) del ángulo a la marca de arriba */
export const aMarca = (a: number) => Math.min(a, 1 - a);
/** ¿acierta? con un trozo (armas cortas) o dos opuestos (armas largas) */
export const acierta = (a: number, doble: boolean) => aMarca(a) <= VENTANA || (doble && aMarca((a + 0.5) % 1) <= VENTANA);
/** el golpe pesado (al fallar el ritmo): más daño y empuje, más lento */
export const PESADO = { mult: 1.3, cd: 1.35, empuje: 1.6 };
/** otro patrón distinto del actual */
export function otroPatron(actual: number, rnd: () => number): number {
  const n = Math.floor(rnd() * (PATRONES.length - 1));
  return n >= actual ? n + 1 : n;
}
