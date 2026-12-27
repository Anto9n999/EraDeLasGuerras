// v0.99 — RECADOS (regla del usuario: «nada de pollos sin cabeza»). Los vecinos que no trabajan (familias, mayores, niños)
// salen de su casa CON UN MOTIVO: a por agua a la fuente, a comprar al mercado o la despensa, a rezar al templo o a la
// taberna/plaza. Van, se quedan un rato y vuelven a casa con lo que han ido a buscar (cubo, cesta…). Así se VE qué
// servicios tiene cada casa (confort.ts). Lógica pura (sin DOM).
import * as HU from './huella';
import type { Economia, Edificio } from './economia';
import * as CF from './confort';
import * as AN from './andar';
import * as HOG from './hogares';
import type { Pisable } from './ruta';

interface Punto { x: number; y: number }
export interface Recado extends AN.Andante {
  id: number; casa: Punto; sitio: Punto; nec: CF.Necesidad | 'ronda' | 'visita' | 'juego'; ropa: number; vel: number;
  fase: 'ida' | 'alli' | 'vuelta' | 'fin'; t: number; nino?: boolean; dest?: string;
}
/** v0.99.502 (H080): lo que está haciendo, para cuando el Rey le habla. Con el tipo entero: si se añade un recado sin texto, no compila. */
const QUE: Record<Recado['nec'], string> = { agua: 'va a por agua', comida: 'va a comprar', fe: 'va a rezar', ocio: 'sale a tomar algo', educacion: 'va a clase', ronda: 'sereno: hace la ronda', visita: 'va de visita', juego: 'sale a jugar con otros niños' };
export const queHace = (r: Pick<Recado, 'nec' | 'fase'>): string => (r.fase === 'vuelta' ? 'vuelve a casa' : QUE[r.nec] ?? 'paseando');
const dist = (a: Punto, b: Punto) => Math.hypot(a.x - b.x, a.y - b.y);
/** Cuántos vecinos pueden andar de recados a la vez (los que no trabajan, con tope para no saturar). */
export const maxRecados = (e: Economia, asignados: number, tope = 24) => Math.max(0, Math.min(tope, Math.floor((e.poblacion - asignados) * 0.5) + Math.floor(e.poblacion * 0.08)));
/** Puerta de un edificio de 2×2 (abajo en el centro). */
export const puerta = (b: Edificio): Punto => HU.puertaPunto(b, 0.1);

/** v0.99.524: solo salen niños si los hay (las partidas viejas no los cuentan) */
const hayNinos = (e: Economia) => e.ninos === undefined || HOG.ninos(e) > 0;
/** Crea un recado nuevo desde una casa al azar hacia uno de los servicios que la cubren (null si no hay ninguno). */
export function nuevo(e: Economia, id: number, azar: () => number, cerca?: (b: Edificio) => boolean): Recado | null {
  const todas = e.edificios.filter((b) => b.tipo === 'casa' && b.obra <= 0 && b.colonia === undefined);
  if (!todas.length) return null;
  const vistas = cerca ? todas.filter(cerca) : todas, casas = vistas.length ? vistas : todas; // v0.99.379: salen sobre todo de las casas que se ven
  const casa = casas[Math.floor(azar() * casas.length)];
  const cu = CF.cubiertas(e, casa), opciones = CF.NECESIDADES.filter((n) => cu[n.id]);
  if (cerca && todas.length > 3 && (!opciones.length || azar() < 0.3)) { // v0.99.379: de visita a casa de un vecino
    const am = todas.filter((b) => b !== casa && Math.hypot(b.x - casa.x, b.y - casa.y) < 14); if (!am.length) return null;
    const p = puerta(casa), q = puerta(am[Math.floor(azar() * am.length)]);
    return { id, x: p.x, y: p.y, casa: p, sitio: { x: q.x + azar() * 0.6 - 0.3, y: q.y + 0.1 }, nec: 'visita', ropa: Math.floor(azar() * 8), vel: 1.2 + azar() * 0.6, fase: 'ida', t: 0, nino: azar() < 0.3 && hayNinos(e) };
  }
  if (!opciones.length) return null;
  const n = opciones[Math.floor(azar() * opciones.length)];
  const sitios = e.edificios.filter((s) => s.obra <= 0 && n.tipos.includes(s.tipo) && Math.hypot(s.x - casa.x, s.y - casa.y) <= CF.radioDe(n, e.era ?? 1))
    .sort((a, b) => Math.hypot(a.x - casa.x, a.y - casa.y) - Math.hypot(b.x - casa.x, b.y - casa.y));
  const s = sitios[0];
  if (!s) return null;
  const p = puerta(casa), q = puerta(s), a = azar() * 6.28, r = 0.3 + azar() * 0.6;
  return { id, x: p.x, y: p.y, casa: p, sitio: { x: q.x + Math.cos(a) * r, y: q.y + Math.abs(Math.sin(a)) * r * 0.6 }, nec: n.id, ropa: Math.floor(azar() * 8), vel: 1.3 + azar() * 0.6, fase: 'ida', t: 0, nino: (n.id === 'educacion' || azar() < 0.25) && hayNinos(e) };
}
/** v0.99.524 (pedido del usuario): LOS HIJOS DE LOS VECINOS, A LA CALLE. Salen en grupo de su casa, corretean en la plaza, el parque, la fuente o la calle de un
 *  vecino, y vuelven. Nunca hay más jugando que niños tiene la ciudad. */
export const maxJuego = (e: Economia, tope = 24) => Math.min(tope, Math.ceil(HOG.ninos(e) * 0.6));
export const DE_JUEGO = new Set(['plaza', 'parque', 'fuente', 'estatua']);
export function juego(e: Economia, id: number, cuantos: number, azar: () => number, cerca?: (b: Edificio) => boolean): Recado[] {
  const todas = e.edificios.filter((b) => b.tipo === 'casa' && b.obra <= 0 && b.colonia === undefined), vistas = cerca ? todas.filter(cerca) : todas, casas = vistas.length ? vistas : todas;
  if (!casas.length || cuantos <= 0) return [];
  const casa = casas[Math.floor(azar() * casas.length)], d = (b: Edificio) => Math.hypot(b.x - casa.x, b.y - casa.y), sitios = e.edificios.filter((b) => DE_JUEGO.has(b.tipo) && b.obra <= 0 && d(b) < 18), otras = todas.filter((b) => b !== casa && d(b) < 12);
  const l = sitios.length && azar() < 0.7 ? sitios : otras.length ? otras : [casa], s = puerta(l[Math.floor(azar() * l.length)]), p = puerta(casa), sitio = { x: s.x, y: s.y + 0.7 }, n = Math.min(cuantos, 2 + Math.floor(azar() * 3));
  return Array.from({ length: n }, (_, i) => ({ id: id + i, x: p.x, y: p.y, casa: p, sitio, nec: 'juego' as const, ropa: Math.floor(azar() * 8), vel: 1.7 + azar() * 0.5, fase: 'ida' as const, t: 0, nino: true }));
}
/** El hijo que va de la mano de quien sale a un recado: mismo camino y mismo paso. */
export const acompana = (r: Recado, id: number): Recado => ({ ...r, id, x: r.x + 0.35, sitio: { x: r.sitio.x + 0.4, y: r.sitio.y + 0.1 }, ropa: (r.ropa + 3) % 8, vel: r.vel * 0.75 / 0.95, nino: true, ruta: undefined });
/** De noche, el sereno hace la ronda con su farol: del castillo a una casa y vuelta. */
export function ronda(e: Economia, desde: Punto, id: number, azar: () => number): Recado | null {
  const casas = e.edificios.filter((b) => b.tipo === 'casa' && b.obra <= 0 && b.colonia === undefined);
  if (!casas.length) return null;
  const q = puerta(casas[Math.floor(azar() * casas.length)]);
  return { id, x: desde.x, y: desde.y, casa: { ...desde }, sitio: q, nec: 'ronda', ropa: 3, vel: 1.1, fase: 'ida', t: 0 };
}
export const maxRondas = (e: Economia) => Math.min(4, 1 + Math.floor(e.edificios.filter((b) => b.tipo === 'casa' && b.obra <= 0).length / 8));
/** por dónde va cada niño al jugar al corro: dan vueltas persiguiéndose */
export const corro = (r: Pick<Recado, 'id' | 't' | 'sitio'>, dt = 0): Punto => { const a = (r.t - dt) * -1.9 + r.id * 1.7; return { x: r.sitio.x + Math.cos(a) * 0.95, y: r.sitio.y + Math.sin(a) * 0.5 }; };
/** Mueve los recados; quita los terminados. */
export function actualizar(lista: Recado[], dt: number, pisable: Pisable): Recado[] {
  for (const r of lista) {
    if (r.fase === 'alli') {
      r.t -= dt; if (r.nec === 'juego') { const p = corro(r); if (pisable(Math.floor(p.x), Math.floor(p.y))) { const k = Math.min(1, dt * 4); r.x += (p.x - r.x) * k; r.y += (p.y - r.y) * k; } }
      if (r.t <= 0) { r.fase = 'vuelta'; r.ruta = undefined; }
      continue;
    }
    const d = r.fase === 'ida' ? r.sitio : r.casa, k = r.fase;
    if (dist(r, d) < 0.15) {
      if (r.fase === 'ida') { r.fase = 'alli'; r.t = r.nec === 'juego' ? 15 + Math.random() * 15 : 2.5 + Math.random() * 4; r.ruta = undefined; } else r.fase = 'fin';
      continue;
    }
    if (r.dest !== k || !r.ruta) {
      const ru = AN.rumbo(r, d.x, d.y, pisable);
      if (ru === 'espera') continue;
      if (ru === 'no') { r.fase = 'fin'; continue; } // sin camino: se queda en casa
      r.dest = k;
    }
    if (AN.avanzar(r, r.vel * (r.nino ? 0.95 : 0.75) * dt)) { r.x = d.x; r.y = d.y; }
  }
  return lista.filter((r) => r.fase !== 'fin');
}
