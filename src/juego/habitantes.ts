// v0.47 — VECINOS CON OFICIO (regla del usuario: «nada de pollos sin cabeza»). Cada trabajador colocado en un
// edificio (Edificio.asig) es una persona con CASA (la casa terminada más cercana a su trabajo, o el castillo) y
// PUESTO (un sitio concreto: el campo de la granja, junto a la pila de troncos, la boca de la mina…). Sigue el
// horario de la ciudad (vida.ts): de día va a su puesto y TRABAJA allí; de noche vuelve a casa y duerme; en las
// fiestas va a la plaza. Anda con las reglas del Rey (andar.ts). Los recursos los mueven los transportistas
// (transportistas.ts) y las obras los obreros (obras.ts): cada uno hace lo suyo. Sin DOM.
import { frenteCastillo } from './escalas';
import * as HU from './huella';
import * as PA from './parcelas';
import { arbolDeTurno } from './bosqueAserradero';
import type { Economia, Ciudad, Edificio, TipoEd } from './economia';
import { DEF, activo, CLASE } from './economia';
import * as AN from './andar';
import type { Pisable } from './ruta';
import type { Fase } from './vida';

export type Oficio = 'campo' | 'lena' | 'pico' | 'pesca' | 'forja' | 'tienda' | 'sabio' | 'guardia' | 'cura' | 'ingeniero' | 'domador' | 'noble' | 'otro';
interface Punto { x: number; y: number }
export interface Habitante extends AN.Andante {
  id: number; ed: number; oficio: Oficio; ropa: number; casa: Punto; puesto: Punto; fiesta?: Punto;
  /** v0.99.177: id del núcleo de su colonia (sigue el horario de la colonia, no el de la capital) */
  col?: number;
  /** v0.99.23: dónde se le ve mientras trabaja: ENCIMA de su puesto (en los surcos, en la torre…); null = dentro del edificio */
  sobre?: Sobre | null;
  /** 'casa' = dentro (no se dibuja), 'anda', 'trabaja', 'fiesta' */
  estado: 'casa' | 'anda' | 'trabaja' | 'fiesta';
  dest?: string; vel: number; /** destino al que no hay camino (no se reintenta hasta que cambie) */ bloq?: string;
}

const OFICIO: Partial<Record<TipoEd, Oficio>> = {
  granja: 'campo', ganaderia: 'campo', aserradero: 'lena', cantera: 'pico', mina: 'pico', mina_carbon: 'pico', mina_cobre: 'pico', mina_yac: 'pico', pozo_eter: 'pico',
  pesqueria: 'pesca', almejero: 'pesca', mejillonera: 'pesca', langostera: 'pesca', ostreria: 'pesca', algario: 'pesca', herreria: 'forja', forja: 'forja', fundicion: 'forja', latoneria: 'forja', aceria: 'forja', taller: 'forja', fabrica: 'forja', garaje: 'forja',
  mercado: 'tienda', almacen: 'tienda', despensa: 'tienda', taberna: 'tienda', banco: 'tienda', gremio: 'tienda', cochera: 'tienda', puerto: 'tienda', estacion: 'tienda',
  biblioteca: 'sabio', universidad: 'sabio', observatorio: 'sabio', academia: 'sabio', gabinete: 'sabio', laboratorio: 'sabio', embajada: 'sabio', ayuntamiento: 'sabio',
  cuartel: 'guardia', torre: 'guardia', canon: 'guardia', tesla: 'guardia', muralla: 'guardia', comisaria: 'guardia', arsenal: 'guardia', campo_tiro: 'guardia', ballesta: 'guardia', bomberos: 'guardia',
  hospital: 'cura', templo: 'cura', banos: 'cura',
};
export const oficioDe = (t: TipoEd): Oficio => CLASE[t] ?? OFICIO[t] ?? 'otro';

/** De cada cuatro leñadores, tres van a los árboles que tocan y uno se queda en la sierra */
const alArbol = (b: Edificio, i: number): Punto | null => { const a = b.arboles && i % 4 !== 3 ? arbolDeTurno(b, i % 4) : null; return a && { x: a[0] + 0.5 + (i % 2 ? 0.3 : -0.3), y: a[1] + 0.95 }; };
/** El sitio concreto donde trabaja el i-ésimo trabajador de un edificio (los edificios ocupan 2×2 casillas). */
export function puestoEn(b: Edificio, i: number): Punto {
  const o = oficioDe(b.tipo);
  if (o === 'campo') return PA.sitioEnParcela(b, i); // v0.99.66: en su parcela
  if (o === 'lena') { const a = alArbol(b, i); if (a) return a; }
  if (o === 'lena') return { x: b.x + 2.7, y: b.y + 1.2 + (i % 4) * 0.6 }; // junto a la pila de troncos
  if (o === 'pico') return { x: b.x - 0.6, y: b.y + 1.0 + (i % 4) * 0.6 }; // en la pared de roca / boca de la mina
  if (o === 'pesca') return { x: b.x + 0.3 + (i % 3) * 0.7, y: b.y + HU.tam(b)[1] + 0.8 };
  return { x: b.x + 0.3 + (i % 4) * 0.5, y: b.y + HU.tam(b)[1] + 0.6 + Math.floor(i / 4) * 0.5 }; // a la puerta
}
/** v0.99.23: el sitio ENCIMA del edificio donde se ve trabajar al i-ésimo (los edificios son de 2×2 casillas; el
 *  dibujo ocupa la mitad de abajo con su parcela). `alto` = casillas que sube (en lo alto de una torre). `orden` = y para
 *  ordenar el dibujo (justo delante del edificio, para que no lo tape). null = trabaja dentro (no se ve). */
export interface Sobre extends Punto { alto?: number; orden: number }
const ARRIBA = new Set<TipoEd>(['torre', 'muralla', 'canon', 'ballesta', 'tesla']);
export function sobreEn(b: Edificio, i: number): Sobre | null {
  const o = oficioDe(b.tipo), orden = b.y + HU.tam(b)[1] + 0.02, x0 = b.x, y0 = b.y;
  if (o === 'campo') { const p = PA.sitioEnParcela(b, i); return { x: p.x, y: p.y, orden: p.y + 0.02 }; } // v0.99.66: repartidos por la parcela (campos y corrales)
  if (o === 'pico') return b.tipo === 'cantera' ? { x: x0 + 0.35 + (i % 3) * 0.45, y: y0 + 1.7 + (Math.floor(i / 3) % 2) * 0.2, orden } : { x: x0 + 0.45 + (i % 3) * 0.55, y: y0 + 1.55 + (Math.floor(i / 3) % 2) * 0.3, orden }; // en el foso de la cantera / boca de la mina
  if (o === 'lena') { const a = alArbol(b, i); if (a) return { ...a, orden: a.y + 0.02 }; }
  if (o === 'lena') return { x: x0 + 1.25 + (i % 2) * 0.5, y: y0 + 1.75, orden }; // en la sierra, delante del cobertizo
  if (o === 'pesca') return { x: x0 + 0.4 + (i % 3) * 0.6, y: y0 + 1.7, orden }; // en el embarcadero
  if (o === 'forja') return null; // v0.99.63: herreros, fundidores y mecánicos trabajan DENTRO (se ve la fragua encendida)
  if (o === 'guardia' && ARRIBA.has(b.tipo)) return i < 2 ? { x: x0 + 0.65 + i * 0.7, y: y0 + 1.0, alto: 1.3, orden } : null; // de guardia en lo alto
  if (b.tipo === 'mercado') return { x: x0 + 0.5 + (i % 3) * 0.5, y: y0 + 1.65, orden }; // tras los puestos
  if (o === 'domador') return { x: x0 + 0.5 + (i % 3) * 0.5, y: y0 + 1.6, orden }; // en el corral
  return null; // v0.99.63: los oficios de interior trabajan dentro (no se quedan a la puerta)
}
/** Cuántos trabajan en un edificio (la cifra de verdad: Edificio.asig; partidas antiguas: lo que pide). */
export const trabajadoresDe = (b: Edificio) => (b.asig !== undefined ? b.asig : Math.round(DEF[b.tipo].trabajadores * (1 + 0.5 * (b.nivel - 1))));

const dist = (a: Punto, b: Punto) => Math.hypot(a.x - b.x, a.y - b.y);
/**
 * Pone una persona por cada trabajador (hasta `tope`, para el rendimiento), conservando a las que ya había en su
 * sitio. `foco` (v0.99.379): si hay más trabajadores que hueco, se ven los de los edificios más cercanos a ese punto (la cámara), y
 * los nuevos aparecen ya en su puesto si es hora de trabajar. `fiestas` = puntos de la plaza/taberna/templo (o vacío si no hay).
 */
export function repartir(e: Economia, ciudad: Ciudad, viejos: Habitante[], tope: number, fiestas: Punto[], nivel?: (x: number, y: number) => number, foco?: Punto & { trabaja: boolean }): Habitante[] {
  const casas = e.edificios.filter((b) => b.tipo === 'casa' && activo(b)).map((b) => ({ x: b.x + 1, y: b.y + 2.3, col: b.colonia }));
  const castillo = frenteCastillo(ciudad, 1.6, 0.5);
  const porClave = new Map(viejos.map((h) => [`${h.ed}:${h.id % 1000}`, h]));
  const out: Habitante[] = [];
  let eds = e.edificios.filter((b) => activo(b) && b.tipo !== 'casa');
  if (foco) { let tot = 0; for (const b of eds) tot += trabajadoresDe(b); if (tot > tope) eds = eds.map((b) => ({ b, d: dist(b, foco) })).sort((p, q) => p.d - q.d).map((p) => p.b); }
  const porCol = new Map<number | undefined, typeof casas>(); for (const c of casas) { const l = porCol.get(c.col); if (l) l.push(c); else porCol.set(c.col, [c]); }
  for (const b of eds) {
    if (out.length >= tope) break;
    const n = trabajadoresDe(b);
    for (let i = 0; i < n && out.length < tope; i++) {
      const puesto = puestoEn(b, i);
      // v0.91: mejor una casa en su mismo nivel del terreno (así no rodean un acantilado cada día); si no hay, la más cercana
      const np = nivel?.(Math.floor(puesto.x), Math.floor(puesto.y)), coste = (c: Punto) => dist(c, puesto) + (nivel && nivel(Math.floor(c.x), Math.floor(c.y)) !== np ? 1000 : 0);
      const mias = porCol.get(b.colonia) ?? []; // v0.99.177: cada uno vive en su colonia (o en la capital)
      let casa0: Punto | undefined = undefined, mc = Infinity;
      for (const c of mias) { if (dist(c, puesto) >= mc) continue; const q = coste(c); if (q < mc) { mc = q; casa0 = c; } }
      casa0 ??= b.colonia === undefined ? castillo : { x: b.x + 1, y: b.y + 2.3 };
      const casa = { x: casa0.x, y: casa0.y };
      const viejo = porClave.get(`${b.id}:${i}`);
      const fiesta = fiestas.length ? fiestas[out.length % fiestas.length] : undefined;
      const sobre = sobreEn(b, i);
      if (viejo) { viejo.col = b.colonia; viejo.puesto = puesto; viejo.casa = casa; viejo.fiesta = fiesta; viejo.oficio = oficioDe(b.tipo); viejo.sobre = sobre; out.push(viejo); continue; }
      out.push({ col: b.colonia, id: b.id * 1000 + i, ed: b.id, oficio: oficioDe(b.tipo), ropa: (b.id * 7 + i * 3) % 97, casa, puesto, fiesta, sobre, x: foco?.trabaja ? puesto.x : casa.x, y: foco?.trabaja ? puesto.y : casa.y, estado: foco?.trabaja ? 'trabaja' : 'casa', vel: 2.4 + ((b.id + i) % 5) * 0.15 });
    }
  }
  return out;
}
/** A dónde tiene que ir según la hora del día. */
export const destinoDe = (h: Habitante, fase: Fase): Punto => (fase === 'trabajo' ? h.puesto : fase === 'fiesta' ? h.fiesta ?? h.casa : h.casa);

/** Mueve a todos según la fase del día. Un vecino al que no hay camino espera en casa (no atraviesa acantilados). */
/** v0.99.248 (IA): `peligro` = ¿hay enemigos cerca de este punto? Entonces el vecino deja lo que hace y corre a esconderse en casa. */
export function actualizar(hab: Habitante[], fase: Fase | ((h: Habitante) => Fase), dt: number, pisable: Pisable, peligro?: (x: number, y: number) => boolean, prisa = false) {
  for (const h of hab) {
    const huye = h.estado !== 'casa' && !!peligro?.(h.x, h.y);
    const d = huye ? h.casa : destinoDe(h, typeof fase === 'function' ? fase(h) : fase), k = `${d.x.toFixed(2)},${d.y.toFixed(2)}`;
    if (dist(h, d) < 0.15) {
      h.x = d.x; h.y = d.y; h.ruta = undefined; h.dest = k;
      h.estado = d === h.casa ? 'casa' : d === h.puesto ? 'trabaja' : 'fiesta';
      continue;
    }
    if (h.bloq === k) continue;
    if (h.dest !== k || !h.ruta) {
      const r = AN.rumbo(h, d.x, d.y, pisable);
      if (r === 'espera') continue;
      if (r === 'no') { h.bloq = k; if (h.estado === 'casa') continue; h.x = h.casa.x; h.y = h.casa.y; h.estado = 'casa'; continue; } // sin camino: se queda en casa
      h.dest = k;
    }
    h.estado = 'anda';
    if (AN.avanzar(h, h.vel * (prisa ? 2 : huye ? 1.5 : 0.7) * dt)) { h.x = d.x; h.y = d.y; }
  }
}
