// v0.99.415 — A CUBIERTO: cuando ataca una horda, todo el mundo corre a su casa y desaparece dentro (menos gente que mover en plena
// batalla). A quien pillan por el camino, lo matan; y si echan abajo una casa, mueren los que vivían en ella.
import * as AN from './andar';
import type { Pisable } from './ruta';
import { DEF, activo, vivienda, type Ciudad, type Economia, type Edificio } from './economia';

export interface Punto { x: number; y: number }
const dist = (a: Punto, b: Punto) => Math.hypot(a.x - b.x, a.y - b.y);
/** desde cuántas casillas más allá del territorio suena la alarma */
export const MARGEN_ALARMA = 14;
export const hayAlarma = (c: Ciudad, malos: Punto[]) => malos.some((m) => Math.hypot(m.x - c.x, m.y - c.y) < c.radio + MARGEN_ALARMA);
/** De los enemigos vivos, los que ponen en peligro la ciudad: los guardias de un campamento solo cuentan si han entrado en tu territorio
 *  (quietos en su sitio dejaban la alarma puesta para siempre y nadie trabajaba). */
export const amenazan = <T extends Punto & { bando: string; horda?: boolean; campamento?: string; zona?: string; casa?: Punto }>(c: Ciudad, us: T[]) =>
  us.filter((u) => u.horda || (u.bando === 'horda' && !enSuSitio(u) && (!(u.campamento || u.zona) || Math.hypot(u.x - c.x, u.y - c.y) < c.radio)));
/** v0.99.496 (H036): las bandas y los guardias parados en su guarida no son un ataque, aunque la ciudad haya crecido hasta ella */
const EN_CASA = 7;
const enSuSitio = (u: Punto & { zona?: string; casa?: Punto }) => !!u.zona && !!u.casa && Math.hypot(u.x - u.casa.x, u.y - u.casa.y) < EN_CASA;
const PUNTOS = ['este', 'sureste', 'sur', 'suroeste', 'oeste', 'noroeste', 'norte', 'noreste'];
/** Hacia dónde cae, desde el castillo, el enemigo más cercano a él (null = no hay ninguno). */
export function ladoPeligro(c: Ciudad, malos: Punto[]): string | null {
  if (!malos.length) return null;
  const m = malos.reduce((a, b) => (dist(b, c) < dist(a, c) ? b : a));
  return PUNTOS[(Math.round(Math.atan2(m.y - c.y, m.x - c.x) / (Math.PI / 4)) + 8) % 8];
}
// v0.99.530 (H104): cuántos mueren en la calle sale de una cuenta, no de las figuras dibujadas (hasta 220, 140 u 80 según el ordenador: un equipo potente perdía el triple de vecinos).
/** Lo que se lleva contado de un ataque: segundos desde la campana, vecinos que había, muertos en la calle, la parte de vecino que falta y lo que lleva callada. */
export interface Calle { t: number; pob: number; muertos: number; resto: number; calma: number }
/** `azar` (0 a 1): por dónde empieza la cuenta. Sin él, en un pueblo pequeño con pocos enemigos no moría nadie nunca; con él, alguna vez alcanzan a uno. */
export const nuevaCalle = (pob: number, azar = 0): Calle => ({ t: 0, pob, muertos: 0, resto: azar, calma: 0 });
/** Segundos desde la campana en que no pillan a nadie, y en los que ya están todos en casa. */
export const GRACIA = 12, EN_CASA_S = 40;
/** Lo más que puede morir en la calle en un ataque. */
export const TOPE_CALLE = 0.05;
export const topeCalle = (pob: number) => Math.max(1, Math.ceil(pob * TOPE_CALLE));
/** Parte de los vecinos que alcanza cada enemigo por segundo si nadie se hubiera refugiado. */
const PILLA = 0.0003;
/** Si la campana vuelve a sonar antes de esto, es el mismo ataque. */
export const MISMO_ATAQUE_S = 120;
export const mismoAtaque = (k: Calle | null): k is Calle => !!k && k.calma < MISMO_ATAQUE_S;
/** Parte de la gente que sigue en la calle a los `t` segundos de la campana. */
export const enLaCalle = (t: number) => (t < GRACIA ? 0 : Math.max(0, 1 - t / EN_CASA_S));
/** Avanza la cuenta y devuelve los que mueren ahora. `dentro`: enemigos dentro de la ciudad; `duermen`: es de noche y casi todos están ya en casa. */
export function bajasCalle(k: Calle, dentro: number, duermen: boolean, dt: number): number {
  if (k.calma > 10) k.t = 0; // habían vuelto a salir
  k.t += dt; k.calma = 0; k.resto += k.pob * PILLA * dentro * enLaCalle(k.t) * (duermen ? 0.2 : 1) * dt;
  const n = Math.min(Math.floor(k.resto), topeCalle(k.pob) - k.muertos); if (n <= 0) return 0;
  k.resto -= n; k.muertos += n; return n;
}
/** La figura a la que se ve caer: la que más cerca tiene a un enemigo (null si no hay ninguna a la vista de ellos). */
export function quienCae<T extends Punto>(gente: T[], malos: Punto[], r = 6): T | null {
  let m: T | null = null, dm = r; for (const g of gente) for (const q of malos) { const d = dist(g, q); if (d < dm) { dm = d; m = g; } } return m;
}

/** Lleva a cada uno a la puerta más cercana; devuelve los que siguen en la calle. `dentro` guarda a los que ya han entrado. */
export function aCubierto<T extends AN.Andante & { id: number }>(gente: T[], puertas: Punto[], dt: number, vel: number, pisable: Pisable, dentro: Set<number>) {
  const fuera: T[] = [];
  for (const g of gente) {
    if (dentro.has(g.id)) continue;
    const p = puertas.reduce((m, q) => (dist(q, g) < dist(m, g) ? q : m), puertas[0]);
    if (dist(g, p) < 0.5) { dentro.add(g.id); g.ruta = undefined; continue; }
    fuera.push(g);
    const r = g.ruta?.at(-1);
    if (!r || dist({ x: r[0], y: r[1] }, p) > 1.6) { const v = AN.rumbo(g, p.x, p.y, pisable); if (v === 'espera') continue; if (v === 'no') { dentro.add(g.id); continue; } }
    if (AN.avanzar(g, vel * dt)) { dentro.add(g.id); g.ruta = undefined; }
  }
  return fuera;
}

/** Cuántos vecinos viven en este edificio ahora mismo */
export function viven(e: Economia, c: Ciudad, b: Edificio) {
  const v = DEF[b.tipo].vivienda ?? 0; if (!v || !activo(b)) return 0;
  return Math.min(Math.round(v * b.nivel), Math.round((e.poblacion * v * b.nivel) / Math.max(1, vivienda(e, c))));
}
/** Aguante de una casa ante una horda: cada era se construye mejor */
export const aguante = (b: Edificio, era: number) => 130 * b.nivel * (1 + 0.7 * (era - 1));
/** Los enemigos pegados a una vivienda la golpean. Devuelve las que han caído (quedan en obras) y cuántos vivían dentro. */
export function golpearCasas(e: Economia, c: Ciudad, malos: (Punto & { ataque: number })[], era: number, dt: number) {
  const caidas: { b: Edificio; muertos: number }[] = [];
  for (const b of e.edificios) {
    if (!DEF[b.tipo].vivienda || !activo(b)) continue;
    const cx = b.x + 1, cy = b.y + 1; let d = 0;
    for (const m of malos) if (Math.abs(m.x - cx) < 2.1 && Math.abs(m.y - cy) < 2.1) d += m.ataque;
    if (d <= 0) { if (b.dano) b.dano = Math.max(0, b.dano - aguante(b, era) * 0.02 * dt); continue; }
    b.dano = (b.dano ?? 0) + d * dt;
    if (b.dano < aguante(b, era)) continue;
    const muertos = Math.min(viven(e, c, b), Math.max(0, Math.floor(e.poblacion) - 1));
    b.dano = undefined; b.enMejora = undefined; e.poblacion -= muertos; b.obra = b.obraTotal = Math.max(6, DEF[b.tipo].obra);
    caidas.push({ b, muertos });
  }
  return caidas;
}
