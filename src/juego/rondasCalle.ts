/** v0.99.524 (idea del usuario): LO QUE HACE LA TROPA QUE GUARDA LA CIUDAD cuando no hay peligro: rondas por las calles, guardia en las puertas y desfiles.
 *  Se manda desde la plaza de armas. La ronda es una vuelta cerrada por casillas de calle; cada pareja va por un punto de la vuelta según el reloj, así que
 *  no hace falta guardar por dónde anda cada uno. Con el enemigo cerca del castillo todos vuelven a defender (combate.ts). Sin DOM. */
import { clave, deClave } from './caminos';

export interface P { x: number; y: number }
export interface Guardia { /** parte de la tropa que hace la ronda (0 a 1) */ ronda: number; /** parejas en las puertas */ puertas: boolean; /** cuándo empezó el último desfile (ms) */ desfile?: number }
export const PARTES = [0, 0.25, 0.5, 1] as const;
export const nueva = (): Guardia => ({ ronda: 0, puertas: false });
export function normalizar(g: unknown): Guardia {
  const q = (g ?? {}) as Partial<Guardia>, r = (PARTES as readonly number[]).includes(q.ronda as number) ? q.ronda! : 0;
  return { ronda: r, puertas: q.puertas === true, ...(Number.isFinite(q.desfile) ? { desfile: q.desfile } : {}) };
}
/** casillas por segundo a las que avanza la ronda y el desfile */
export const VEL = 0.9, RADIO = 45, PARADAS = 12;
export const DESFILE_S = 75, DESFILE_CADA_S = 1200, ANIMO_S = 600, ANIMO = 4, MIN_DESFILE = 5;
const VEC = [[1, 0], [0, 1], [-1, 0], [0, -1]] as const;

/** La vuelta: de `desde`, por las calles unidas a él, pasando por una docena de esquinas repartidas, y otra vez al principio. [] si no hay calles. */
export function vuelta(calles: ReadonlySet<number>, desde: P): P[] {
  const cerca: [number, number, number][] = []; let ini = -1, di = Infinity;
  for (const k of calles) { const [x, y] = deClave(k), d = Math.hypot(x - desde.x, y - desde.y); if (d <= RADIO) { cerca.push([k, x, y]); if (d < di) { di = d; ini = k; } } }
  if (cerca.length < 6) return [];
  const dentro = new Set(cerca.map((q) => q[0]));
  const inunda = (a: number) => { // de dónde se viene a cada casilla
    const de = new Map<number, number>([[a, a]]), cola = [a];
    for (let i = 0; i < cola.length; i++) { const [x, y] = deClave(cola[i]); for (const [dx, dy] of VEC) { const n = clave(x + dx, y + dy); if (dentro.has(n) && !de.has(n)) { de.set(n, cola[i]); cola.push(n); } } }
    return de;
  };
  const unidas = [...inunda(ini).keys()]; if (unidas.length < 6) return [];
  const xy = unidas.map(deClave), lejos = xy.map(([x, y]) => { const [a, b] = deClave(ini); return Math.hypot(x - a, y - b); }), paradas: number[] = [];
  for (let n = 0; n < PARADAS; n++) { // siempre la casilla más apartada de las ya elegidas
    let m = 0; for (let i = 1; i < lejos.length; i++) if (lejos[i] > lejos[m]) m = i;
    if (lejos[m] < 4) break; paradas.push(unidas[m]); const [a, b] = xy[m]; for (let i = 0; i < lejos.length; i++) lejos[i] = Math.min(lejos[i], Math.hypot(xy[i][0] - a, xy[i][1] - b));
  }
  if (!paradas.length) return [];
  const l: number[] = [ini]; let a = ini;
  const tramo = (b: number) => { const de = inunda(b); let q = a; while (q !== b) { q = de.get(q)!; l.push(q); } a = b; };
  while (paradas.length) { const [ax, ay] = deClave(a); paradas.sort((p, q) => { const [px, py] = deClave(p), [qx, qy] = deClave(q); return Math.hypot(px - ax, py - ay) - Math.hypot(qx - ax, qy - ay); }); tramo(paradas.shift()!); }
  tramo(ini); l.pop();
  return l.map((k) => { const [x, y] = deClave(k); return { x: x + 0.5, y: y + 0.5 }; });
}
/** el punto de la vuelta a `s` casillas del principio */
export function punto(v: readonly P[], s: number): P {
  const n = v.length, q = ((s % n) + n) % n, i = Math.floor(q), f = q - i, a = v[i], b = v[(i + 1) % n]; return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
}
export const desfila = (g: Guardia, ahora: number) => g.desfile !== undefined && ahora - g.desfile >= 0 && ahora - g.desfile < DESFILE_S * 1000;
/** el desfile alegra un rato después de acabar */
export const alegra = (g: Guardia, ahora: number) => g.desfile !== undefined && ahora - g.desfile >= DESFILE_S * 1000 && ahora - g.desfile < (DESFILE_S + ANIMO_S) * 1000;
export const esperaDesfile = (g: Guardia, ahora: number) => (g.desfile === undefined || ahora < g.desfile ? 0 : Math.max(0, DESFILE_CADA_S - (ahora - g.desfile) / 1000));
export const cuantosRonda = (n: number, g: Guardia) => (g.ronda ? Math.max(1, Math.round(n * g.ronda)) : 0);
/** De los `ids` que están libres, quién va a la ronda, quién a una puerta y adónde. Los demás no salen (forman en la plaza). */
export function repartir(ids: readonly number[], g: Guardia, v: readonly P[], puertas: readonly P[], ahora: number): Map<number, P> {
  const m = new Map<number, P>(), s = (ahora / 1000) * VEL; if (!ids.length) return m;
  if (desfila(g, ahora) && v.length) { ids.forEach((id, i) => { const p = punto(v, s - Math.floor(i / 2) * 1.1), q = i % 2 ? 0.28 : -0.28; m.set(id, { x: p.x + q, y: p.y + q }); }); return m; } // en columna de a dos
  let i = 0;
  if (g.puertas) for (const p of puertas) { if (i >= ids.length) break; m.set(ids[i++], p); }
  const resto = ids.slice(i), n = v.length ? Math.min(resto.length, cuantosRonda(resto.length, g)) : 0, parejas = Math.ceil(n / 2);
  for (let k = 0; k < n; k++) m.set(resto[k], punto(v, s + (Math.floor(k / 2) * v.length) / parejas - (k % 2) * 0.9)); // las parejas, repartidas por toda la vuelta
  return m;
}
/** lo que baja la delincuencia por minuto con `n` soldados de ronda o en las puertas */
export const bajaCrimen = (n: number) => Math.min(1.5, 0.1 * n);
