// TROPAS REZAGADAS (C004): las que se quedan muy lejos de su sitio (el Rey, o el punto de su orden) y no avanzan no se pierden:
// tras un rato emprenden el regreso y aparecen en el cuartel, más tarde cuanto más lejos estaban.
export const LEJOS = 150;
/** Segundos sin acercarse antes de darse la vuelta, y cuánto hay que acercarse para que cuente como avanzar. */
export const PACIENCIA = 30, AVANCE = 8;
export const viaje = (d: number) => Math.max(20, Math.min(240, d / 10));
interface Punto { x: number; y: number }
export interface Rezagada extends Punto { id: number; bando: string; vida: number; orden?: Punto; nocturno?: boolean; /** mejor distancia vista, segundos sin mejorar y, ya de regreso, los que faltan */ lejos?: { d: number; t: number; llega?: number } }
const dist = (a: Punto, b: Punto) => Math.hypot(a.x - b.x, a.y - b.y);
/** v0.99.533 (H111): el Rey ha muerto lejos: los que iban con él (a menos de `CON_REY`) se dan ya la vuelta, sin esperar a que se vea que están perdidos, y sueltan
 *  la orden que tuvieran allí. Tardan lo mismo que cualquier rezagada: el guía ya trae a casa gratis y al momento, así que morirse no ahorra nada. */
export const CON_REY = 60;
export function sinRey<U extends Rezagada>(unidades: U[], rey: Punto, casa: Punto & { radio: number }): { n: number; min: number } {
  let n = 0, s = 0; if (dist(rey, casa) <= casa.radio + LEJOS) return { n, min: 0 };
  for (const u of unidades) if (u.bando === 'rey' && u.vida > 0 && dist(u, rey) <= CON_REY) { const llega = viaje(dist(u, casa)); delete u.orden; u.lejos = { d: dist(u, casa), t: PACIENCIA, llega }; n++; s = Math.max(s, llega); }
  return { n, min: Math.ceil(s / 60) };
}
/** Adelanta el reloj de las rezagadas. `dentro`: el Rey está bajo techo o en una cueva, y su sitio no dice nada de quién se ha quedado atrás; solo siguen su camino las que ya volvían (v0.99.533). Devuelve las que se dan la vuelta ahora y las que ya han llegado a casa. */
export function tick<U extends Rezagada>(unidades: U[], rey: Punto, casa: Punto & { radio: number }, dt: number, dentro = false): { salen: U[]; llegan: U[] } {
  const salen: U[] = [], llegan: U[] = [];
  for (const u of unidades) {
    if (u.bando !== 'rey' || u.vida <= 0) continue;
    if (dentro) { if (u.lejos?.llega !== undefined && (u.lejos.llega -= dt) <= 0) { delete u.lejos; llegan.push(u); } continue; }
    const d = dist(u, u.orden ?? rey);
    if (d <= LEJOS || dist(u, casa) <= casa.radio + 25) { if (u.lejos) delete u.lejos; continue; }
    const l = (u.lejos ??= { d, t: 0 });
    if (l.llega !== undefined) { if ((l.llega -= dt) <= 0) { delete u.lejos; llegan.push(u); } continue; }
    if (d < l.d - AVANCE) { l.d = d; l.t = 0; } else if ((l.t += dt) >= PACIENCIA) { l.llega = viaje(dist(u, casa)); salen.push(u); }
  }
  return { salen, llegan };
}
