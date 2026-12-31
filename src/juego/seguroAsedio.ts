// Seguro del ASEDIO FINAL: la fase no puede quedarse parada porque un enemigo se atasque (E059, E061). Si uno lleva 60 s de juego
// sin moverse más de una casilla ni pelear, se le coloca en suelo pisable más cerca del castillo, siempre fuera de la muralla.
export const ATASCO_S = 60, SALTO = 6, /** si se le ve, se espera hasta esto más antes de moverlo */ ESPERA_VISTO = 60;
export interface Atascable { x: number; y: number; golpe: number; cd: number; acerca?: { d: number; t: number }; flanco?: unknown; /** segundos esperando a que no se le vea */ visto?: number; parado?: { x: number; y: number; t: number }; ruta?: unknown }
export interface Terreno { pisable(x: number, y: number): boolean; /** muro o puerta */ muro(x: number, y: number): boolean }
interface P { x: number; y: number }

/** ¿Lleva ya demasiado parado? */
export function atascado(u: Atascable, dt: number): boolean {
  const p = u.parado;
  if (!p || u.golpe > 0 || u.cd > 0 || Math.hypot(u.x - p.x, u.y - p.y) > 1) { u.parado = { x: u.x, y: u.y, t: 0 }; return false; }
  return (p.t += dt) >= ATASCO_S;
}
/** v0.99.537: ¿lleva ese tiempo sin acercarse al castillo ni pelear? Unos raptores daban vueltas a 60 casillas: como se movían, no contaban y la fase no acababa. */
export function sinAcercarse(u: Atascable, dt: number, ci: P): boolean {
  const d = Math.hypot(u.x - ci.x, u.y - ci.y), a = u.acerca; if (!a || u.golpe > 0 || u.cd > 0 || d < a.d - 1) { u.acerca = { d, t: 0 }; return false; }
  return (a.t += dt) >= ATASCO_S;
}
/** Casillas encerradas por la muralla (desde el castillo, sin cruzar muros ni puertas). Vacío si la muralla no cierra. */
export function dentroDeMuralla(ci: P, muro: Terreno['muro'], radio: number): Set<string> {
  const x0 = Math.floor(ci.x), y0 = Math.floor(ci.y), v = new Set([`${x0},${y0}`]), cola: [number, number][] = [[x0, y0]];
  for (let i = 0; i < cola.length; i++) {
    const [x, y] = cola[i]; if (Math.max(Math.abs(x - x0), Math.abs(y - y0)) >= radio) return new Set();
    for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) { const k = `${a},${b}`; if (!v.has(k) && !muro(a + 0.5, b + 0.5)) { v.add(k); cola.push([a, b]); } }
  }
  return v;
}
/** El sitio al que llevarlo: unas casillas más cerca del castillo, pisable y fuera de la muralla (null si no hay ninguno). */
export function sitioCerca(u: P, ci: P, t: Terreno, radio = 60): P | null {
  const d0 = Math.hypot(u.x - ci.x, u.y - ci.y), a0 = Math.atan2(u.y - ci.y, u.x - ci.x), dentro = dentroDeMuralla(ci, t.muro, radio);
  const vale = (x: number, y: number) => t.pisable(x, y) && !t.muro(x, y) && !dentro.has(`${Math.floor(x)},${Math.floor(y)}`);
  for (let d = d0 - SALTO; d >= 3; d--) for (let k = 0; k <= 8; k++) for (const s of k ? [1, -1] : [1]) { // primero en línea recta; luego, a los lados
    const a = a0 + (s * k * 2) / Math.max(d, 4), x = Math.floor(ci.x + Math.cos(a) * d) + 0.5, y = Math.floor(ci.y + Math.sin(a) * d) + 0.5;
    if (Math.hypot(x - ci.x, y - ci.y) < d0 - 2 && vale(x, y)) return { x, y };
  }
  return null;
}
/** Vigila a los enemigos del asedio y recoloca a los atascados. Devuelve cuántos ha movido. */
export function vigilar(l: Atascable[], dt: number, ci: P, t: Terreno, radio?: number, seVe?: (p: P) => boolean): number {
  let n = 0;
  for (const u of l) if (+atascado(u, dt) | +sinAcercarse(u, dt, ci)) {
    u.flanco = null; if (seVe?.(u) && (u.visto = (u.visto ?? 0) + dt) < ESPERA_VISTO) continue; // que no dé un salto delante del jugador
    u.parado = u.acerca = u.visto = undefined; const s = sitioCerca(u, ci, t, radio); if (!s) continue; // pegado ya a la muralla: vuelve a mirarse en otros 60 s
    u.x = s.x; u.y = s.y; u.ruta = undefined; n++;
  }
  return n;
}
