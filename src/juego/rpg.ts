// v0.99.211 — VISTA RPG DEL REY (idea del usuario): se juega como un RPG de acción.
// · Velocidad: casi igual en todos los biomas; solo frenan de verdad el agua, las ciénagas, manglares y la brea.
// · Resistencia (como en los souls, pero sin barra fija: un anillo junto al Rey, tipo Zelda, que solo se ve al gastarla):
//   la gastan la esquiva (dash), correr y parar golpes con el escudo/espada; se recupera sola al poco de dejar de gastarla.
// · Esquiva: un impulso corto con invulnerabilidad breve. Bloqueo: mantener la tecla reduce mucho el daño de frente.
// Lógica pura (con tests).
import { T, esAgua } from '../mundo/mundo';

const LENTOS = new Set<number>([T.CIENAGA, T.MANGLAR, T.BREA]);
/** Velocidad del Rey en un terreno (v = la de siempre del bioma). En tierra firme todo se parece (0,9–1). */
export function velBioma(t: number, v: number): number {
  if (v <= 0) return v;
  if (esAgua(t) || LENTOS.has(t)) return v; // agua, pantanos y brea siguen frenando
  return Math.min(1.02, 0.9 + Math.max(0, v - 0.35) * 0.16);
}
/** ¿El Rey va nadando (agua poco profunda, sin barco)? */
export const nadando = (t: number, navegando: boolean) => !navegando && esAgua(t);

export const RES = { max: 100, regen: 34, espera: 0.7, correr: 9, dash: 28, bloqueo: 22, golpe: 8 };
export interface Resistencia { v: number; espera: number }
export const nuevaRes = (): Resistencia => ({ v: RES.max, espera: 0 });
/** Gasta resistencia; false si no llega (no se hace la acción). `parcial`: se gasta lo que haya (correr). */
export function gastar(r: Resistencia, n: number, parcial = false): boolean {
  if (r.v < n && !parcial) return false;
  r.v = Math.max(0, r.v - n); r.espera = RES.espera;
  return true;
}
export function recuperar(r: Resistencia, dt: number, bloqueando = false) {
  if (r.espera > 0) { r.espera -= dt; return; }
  r.v = Math.min(RES.max, r.v + RES.regen * (bloqueando ? 0.35 : 1) * dt);
}

/** v0.99.528 (H100): en cuántos trozos se da un paso para no atravesar un muro (el más fino mide media casilla). */
export const trozosPaso = (largo: number) => Math.max(1, Math.min(40, Math.ceil(largo / 0.15)));
export const DASH = { dur: 0.2, dist: 3.2, invul: 0.26, cd: 0.45 };
/** Daño que recibe el Rey si está bloqueando: de frente para 80 % (y gasta resistencia); sin resistencia, se rompe la guardia. */
export function danoBloqueado(dano: number, bloqueando: boolean, deFrente: boolean, r: Resistencia, parada = 0.8, coste = RES.bloqueo): { dano: number; roto: boolean } {
  if (!bloqueando || !deFrente) return { dano, roto: false };
  if (!gastar(r, coste)) { r.v = 0; return { dano: dano * 0.7, roto: true } }
  return { dano: dano * (1 - parada), roto: false };
}
/** v0.99.494 (H504): PARADA PERFECTA: levantar la guardia justo cuando llega el golpe. Hay que haberla tenido bajada un momento: aporrear la tecla no vale. */
export const PARADA = { ventana: 0.22, reposo: 0.4, aturde: 0.8, aturdeJefe: 0.3 };
export interface Guardia { /** cuándo se levantó (s; null = bajada) y cuándo se bajó la última vez */ desde: number | null; soltada: number }
export const nuevaGuardia = (): Guardia => ({ desde: null, soltada: -99 });
/** Se llama en cada fotograma: apunta cuándo sube y cuándo baja. */
export function seguirGuardia(g: Guardia, arriba: boolean, ahora: number) {
  if (arriba && g.desde === null) g.desde = ahora;
  else if (!arriba && g.desde !== null) { g.desde = null; g.soltada = ahora; }
}
export const esPerfecta = (desde: number | null, soltada: number, ahora: number) => desde !== null && ahora - desde <= PARADA.ventana && desde - soltada >= PARADA.reposo;
/** Vista desde (dirX,dirY) del Rey: ¿el golpe que viene de (ax,ay) le llega de frente? */
export function deFrente(rx: number, ry: number, dirX: number, dirY: number, ax: number, ay: number): boolean {
  const dx = ax - rx, dy = ay - ry, m = Math.hypot(dx, dy) * Math.hypot(dirX, dirY);
  return m === 0 || (dx * dirX + dy * dirY) / m > 0.2;
}

/** v0.99.225: MANÁ (éter) del Rey: lo gastan las varas de éter; se recupera solo y con el elixir de éter. */
export const MANA = { max: 100, porNivel: 3, regen: 9, vara: 18 };
export const manaMax = (nivel: number) => MANA.max + MANA.porNivel * Math.max(0, nivel - 1);
export const esVara = (tipo?: string) => !!tipo && tipo.startsWith('vara_');

// v0.99.235: ALTURA del Rey (se elige al crear el personaje). Más alto = más vida y fuerza pero más lento; más bajo = más
// rápido (y esquiva antes) pero más frágil. Equilibrado: «poder» ≈ √(vida·fuerza)·velocidad se queda en ~1 en todas.
export interface Altura { id: number; nombre: string; escala: number; vida: number; fuerza: number; vel: number; esquiva: number }
export const ALTURAS: Altura[] = [ // v0.99.240: bonos suaves (el usuario quiere que casi no se noten)
  { id: -2, nombre: 'Muy bajo', escala: 0.84, vida: 0.96, fuerza: 0.965, vel: 1.04, esquiva: 0.96 },
  { id: -1, nombre: 'Bajo', escala: 0.92, vida: 0.98, fuerza: 0.98, vel: 1.02, esquiva: 0.98 },
  { id: 0, nombre: 'Normal', escala: 1, vida: 1, fuerza: 1, vel: 1, esquiva: 1 },
  { id: 1, nombre: 'Alto', escala: 1.08, vida: 1.02, fuerza: 1.02, vel: 0.98, esquiva: 1.02 },
  { id: 2, nombre: 'Muy alto', escala: 1.16, vida: 1.04, fuerza: 1.035, vel: 0.963, esquiva: 1.04 },
];
export const alturaDe = (id?: number) => ALTURAS.find((a) => a.id === (id ?? 0)) ?? ALTURAS[2];
export const poderAltura = (a: Altura) => Math.sqrt(a.vida * a.fuerza) * a.vel;
