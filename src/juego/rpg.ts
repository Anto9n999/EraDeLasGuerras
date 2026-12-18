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

export const DASH = { dur: 0.2, dist: 3.2, invul: 0.26, cd: 0.45 };
/** Daño que recibe el Rey si está bloqueando: de frente para 80 % (y gasta resistencia); sin resistencia, se rompe la guardia. */
export function danoBloqueado(dano: number, bloqueando: boolean, deFrente: boolean, r: Resistencia, parada = 0.8): { dano: number; roto: boolean } {
  if (!bloqueando || !deFrente) return { dano, roto: false };
  if (!gastar(r, RES.bloqueo)) { r.v = 0; return { dano: dano * 0.7, roto: true } }
  return { dano: dano * (1 - parada), roto: false };
}
/** Vista desde (dirX,dirY) del Rey: ¿el golpe que viene de (ax,ay) le llega de frente? */
export function deFrente(rx: number, ry: number, dirX: number, dirY: number, ax: number, ay: number): boolean {
  const dx = ax - rx, dy = ay - ry, m = Math.hypot(dx, dy) * Math.hypot(dirX, dirY);
  return m === 0 || (dx * dirX + dy * dirY) / m > 0.2;
}

/** v0.99.225: MANÁ (éter) del Rey: lo gastan las varas de éter; se recupera solo y con el elixir de éter. */
export const MANA = { max: 100, porNivel: 3, regen: 9, vara: 18 };
export const manaMax = (nivel: number) => MANA.max + MANA.porNivel * Math.max(0, nivel - 1);
export const esVara = (tipo?: string) => !!tipo && tipo.startsWith('vara_');
