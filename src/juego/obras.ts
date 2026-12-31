// v0.45 — NADA SALE DE LA NADA: las obras las hacen obreros de verdad. Al colocar un edificio (o mejorarlo, o el
// castillo) sus materiales salen del almacén y quedan «por llevar»; los obreros los cargan en el castillo o el almacén
// más cercano, los llevan andando a la obra (CARGA unidades por viaje) y, cuando está todo, se quedan a construir.
// Sin obreros en la obra, la obra no avanza. Sin DOM.
import { frenteCastillo } from './escalas';
import * as HU from './huella';
import { PISABLES } from './calles';
import type { Economia, Ciudad, Edificio, Obrero, Recurso } from './economia';
import { RECURSOS, activo } from './economia';
import * as AN from './andar';
import type { Pisable } from './ruta';

export type Carga = Partial<Record<Recurso, number>>;
interface Punto { x: number; y: number }
/** Una obra en marcha: un edificio con obra > 0 o la mejora del castillo (id ID_CASTILLO). */
export interface Sitio { id: number; x: number; y: number; falta?: Carga; obra: number; /** v0.70: 0 pausa · 1 baja · 2 normal · 3 alta */ prio: number }
/** v0.70 (Going Medieval): prioridad de cada obra. En pausa, los obreros no van; con más prioridad, van antes. */
export const PRIORIDADES = ['En pausa', 'Baja', 'Normal', 'Alta'];
export const PRIO_NORMAL = 2;
/** Orden de las obras para un obrero: primero la prioridad, luego la cercanía. */
const orden = (o: Punto) => (a: Sitio, b: Sitio) => b.prio - a.prio || dist(a, o) - dist(b, o);

export const ID_CASTILLO = -1;
const dist = (a: Punto, b: Punto) => Math.hypot(a.x - b.x, a.y - b.y);
/** Unidades que lleva un obrero en cada viaje. */
export const CARGA = 40;
/** Casillas por segundo andando. */
export const VEL_OBRERO = 2.4;
/** Como mucho trabajan a la vez en la misma obra. */
export const MAX_POR_OBRA = 3;

/** Cuántos obreros tiene la ciudad: 2 y uno más por cada 6 vecinos (máximo 12). */
export const numObreros = (e: Economia) => Math.max(2, Math.min(12, 2 + Math.floor(e.poblacion / 6)));
export const vacia = (c?: Carga) => !c || !Object.values(c).some((v) => (v ?? 0) > 0);
/** Quita lo que ya no hace falta (cantidades a 0). */
export function limpiar(c?: Carga): Carga | undefined {
  if (!c) return undefined;
  const o: Carga = {};
  for (const r of RECURSOS) if ((c[r] ?? 0) > 0) o[r] = c[r];
  return vacia(o) ? undefined : o;
}
/** Donde trabajan los obreros: la puerta; lo que se pisa (parques, plazas, trampas…) no tiene: en medio. v0.99.535: se dejaba poner un parque con un edificio delante y su obra se quedaba parada para siempre. */
export const punto = (b: Edificio): Punto => (PISABLES.has(b.tipo) ? HU.centro(b) : HU.puertaPunto(b, 0.2));
export function sitios(e: Economia, ciudad: Ciudad): Sitio[] {
  const l: Sitio[] = e.edificios.filter((b) => b.obra > 0).map((b) => ({ id: b.id, ...punto(b), falta: b.falta, obra: b.obra, prio: b.prioridad ?? PRIO_NORMAL }));
  // v0.53: reparaciones (mantenimiento.ts): como una obra pequeña, sin parar el edificio
  for (const b of e.edificios) if (b.obra <= 0 && b.repara) l.push({ id: b.id, ...punto(b), falta: b.repara.falta, obra: Math.max(0.01, b.repara.t), prio: b.prioridad ?? PRIO_NORMAL });
  if (ciudad.mejora) l.push({ id: ID_CASTILLO, ...frenteCastillo(ciudad, 1.5, 0.5), falta: ciudad.mejora.falta, obra: ciudad.mejora.obra, prio: ciudad.mejora.prioridad ?? PRIO_NORMAL });
  return l.filter((s) => s.prio > 0);
}
/** Donde se cargan los materiales y descansan los obreros: el castillo y los almacenes terminados. */
/** v0.99.498 (H706): más lejos que esto, a una obra no se va andando desde la ciudad (el camino ni se encontraba: las colonias lejanas o de otra isla no se acababan nunca con el juego abierto). */
export const LEJOS = 120;
/** a las obras de una colonia no van andando desde la ciudad aunque esté a menos de `LEJOS`: a 118 casillas el núcleo tardaba más de 15 min, y a 121, minuto y medio */
export const CERCA_COLONIA = 30;
/** la obra de una colonia la hace su gente: salen de su núcleo; la del propio núcleo, quienes vinieron con el Rey */
export function cuadrilla(e: Economia, ciudad: Ciudad, s: Punto & { id: number }): Punto | null {
  const b = e.edificios.find((q) => q.id === s.id); if (b?.tipo === 'colonia') return { x: s.x, y: s.y };
  const m = b?.colonia !== undefined && e.edificios.find((q) => q.id === b.colonia && q.obra <= 0); if (m) return HU.puertaPunto(m, 0.2);
  const casa = frenteCastillo(ciudad, 1, 0.5); if (dist(casa, s) <= LEJOS) return casa;
  const n = nucleos(e).filter((q) => dist(q, s) <= LEJOS); return n.length ? cercana(n, s) : null;
}
const deColonia = (e: Economia, id: number) => { const b = e.edificios.find((q) => q.id === id); return b?.tipo === 'colonia' || b?.colonia !== undefined; };
const nucleos = (e: Economia) => e.edificios.filter((b) => b.tipo === 'colonia' && b.obra <= 0).map((b) => HU.puertaPunto(b, 0.2));
export function bases(e: Economia, ciudad: Ciudad): Punto[] {
  return [frenteCastillo(ciudad, 1, 0.5), ...e.edificios.filter((b) => b.tipo === 'almacen' && activo(b)).map((b) => (HU.puertaPunto(b, 0)))];
}
const cercana = (l: Punto[], p: Punto) => l.reduce((m, b) => (dist(b, p) < dist(m, p) ? b : m), l[0]);
/** Lo que ya va de camino a una obra. */
function enRuta(ob: Obrero[], id: number): Carga {
  const c: Carga = {};
  for (const o of ob) if (o.estado === 'lleva' && o.obj === id && o.carga) for (const r of RECURSOS) if (o.carga[r]) c[r] = (c[r] ?? 0) + o.carga[r]!;
  return c;
}
function mover(o: Obrero, a: Punto, paso: number) {
  const d = dist(o, a);
  if (d <= paso) { o.x = a.x; o.y = a.y; return true; }
  o.x += ((a.x - o.x) / d) * paso; o.y += ((a.y - o.y) / d) * paso;
  return false;
}
/** Obreros que están trabajando ahora mismo en la obra `id`. */
export const trabajando = (e: Economia, id: number) => (e.obreros ?? []).filter((o) => o.estado === 'obra' && o.obj === id).length;

/** Los obreros han probado a ir a la obra `id` y no hay camino por tierra. */
export const sinCamino = (e: Economia, id: number) => (e.obreros ?? []).some((o) => o.noLlega?.includes(id)) && !(e.obreros ?? []).some((o) => o.obj === id && o.estado !== 'vuelve');

/** ¿Está metido en un hueco cerrado (el patio de un almacén al que han rodeado de edificios)? Pocas casillas seguidas y sin llegar a `casa`. */
export function encerrado(p: Punto, casa: Punto, pisable: Pisable, tope = 200): boolean {
  const cola: [number, number][] = [[Math.floor(p.x), Math.floor(p.y)]], vistas = new Set([cola[0].join()]);
  for (let i = 0; i < cola.length; i++) {
    const [x, y] = cola[i]; if (cola.length > tope || Math.hypot(x + 0.5 - casa.x, y + 0.5 - casa.y) <= 2) return false;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q: [number, number] = [x + dx, y + dy], k = q.join(); if (!vistas.has(k) && pisable(q[0], q[1])) { vistas.add(k); cola.push(q); } }
  }
  return true;
}

/** Mueve a los obreros: cargar → llevar → construir → volver. `vel` en casillas/s. */
export function actualizarObreros(e: Economia, ciudad: Ciudad, dt: number, vel = VEL_OBRERO, pisable?: Pisable) {
  const ob = (e.obreros ??= []);
  const bs = bases(e, ciudad), casa = bs[0], vuelven = [...bs, ...nucleos(e).filter((q) => dist(q, casa) > LEJOS)];
  const acercar = (o: Obrero, s: Sitio) => { if (dist(o, s) <= (deColonia(e, s.id) ? CERCA_COLONIA : LEJOS)) return; const q = cuadrilla(e, ciudad, s); if (q) { o.x = q.x; o.y = q.y; o.ruta = undefined; o.dest = undefined; } };
  // tantos como toque (los que sobran se van cuando están libres)
  for (let n = numObreros(e); ob.length < n;) ob.push({ id: (ob.reduce((m, o) => Math.max(m, o.id), 0) + 1), x: casa.x + (ob.length % 3) * 0.6, y: casa.y + 0.4, estado: 'libre' });
  while (ob.length > numObreros(e)) { const i = ob.findIndex((o) => o.estado === 'libre'); if (i < 0) break; ob.splice(i, 1); }
  const lista = sitios(e, ciudad), porId = new Map(lista.map((s) => [s.id, s]));
  const quitarFalta = (s: Sitio, c: Carga) => {
    const f = { ...(s.falta ?? {}) };
    for (const r of RECURSOS) if (c[r]) f[r] = (f[r] ?? 0) - c[r]!;
    const lim = limpiar(f);
    if (s.id === ID_CASTILLO) { if (ciudad.mejora) ciudad.mejora.falta = lim; } else { const b = e.edificios.find((x) => x.id === s.id); if (b) { if (b.obra > 0 || !b.repara) b.falta = lim; else b.repara.falta = lim; } }
    s.falta = lim;
  };
  const paso = vel * dt;
  /** v0.47: con `pisable` andan por tierra con las reglas del Rey (A*); sin él (tests), en línea recta. 'no' = no se puede llegar. */
  const ir = (o: Obrero, a: Punto): boolean | 'no' => {
    if (!pisable) return mover(o, a, paso);
    const k = `${a.x.toFixed(1)},${a.y.toFixed(1)}`;
    if (o.dest !== k || !o.ruta) {
      if (dist(o, a) < 0.3) { o.dest = undefined; return true; }
      const r = AN.rumbo(o, a.x, a.y, pisable);
      if (r === 'espera') return false;
      if (r === 'no') return 'no';
      o.dest = k;
    }
    const ok = AN.avanzar(o, paso);
    if (ok) o.dest = undefined;
    return ok;
  };
  for (const o of ob) {
    if (o.estado === 'libre') {
      if (o.noLlega && Math.random() < dt / 20) o.noLlega = undefined; // lo vuelven a intentar de vez en cuando: si no tenían otra obra, no iban nunca más aunque ya hubiera paso
      // 1) llevar material a una obra a la que aún le falte algo que nadie lleva (la más cercana)
      let mejor: Sitio | null = null, carga: Carga = {};
      for (const s of [...lista].sort(orden(o))) {
        if (vacia(s.falta) || o.noLlega?.includes(s.id)) continue;
        const ya = enRuta(ob, s.id), c: Carga = {};
        let hueco = CARGA;
        for (const r of RECURSOS) { const q = Math.min(hueco, Math.max(0, (s.falta![r] ?? 0) - (ya[r] ?? 0))); if (q > 0) { c[r] = q; hueco -= q; } if (hueco <= 0) break; }
        if (!vacia(c)) { mejor = s; carga = c; break; }
      }
      if (mejor) {
        // carga en la base más cercana a él y sale hacia la obra
        // carga en la base donde está (descansan en el castillo o en un almacén)
        o.estado = 'lleva'; o.obj = mejor.id; o.carga = carga; acercar(o, mejor);
        continue;
      }
      // 2) ir a trabajar a una obra que ya tiene todo y le faltan manos
      const sit = lista.filter((s) => vacia(s.falta) && !o.noLlega?.includes(s.id) && ob.filter((x) => (x.estado === 'obra' || x.estado === 'va') && x.obj === s.id).length < MAX_POR_OBRA).sort(orden(o))[0];
      if (sit) { o.estado = 'va'; o.obj = sit.id; acercar(o, sit); }
      continue;
    }
    const s = o.obj !== undefined ? porId.get(o.obj) : undefined;
    if (o.estado === 'lleva' || o.estado === 'va') {
      if (!s) { o.estado = 'vuelve'; o.ruta = undefined; continue; } // la obra ya no existe: vuelve con lo que llevaba
      const llega = ir(o, s);
      if (llega === 'no') { // la colonia está cerca pero al otro lado del agua o de un barranco: también la levanta su gente
        const b = e.edificios.find((q) => q.id === s.id), n = b?.tipo === 'colonia' ? s : b?.colonia !== undefined ? nucleos(e).filter((q) => dist(q, s) <= LEJOS).sort((q, w) => dist(q, s) - dist(w, s))[0] : undefined;
        if (n && dist(o, n) > 3) { o.x = n.x; o.y = n.y; o.ruta = undefined; o.dest = undefined; continue; }
      }
      if (llega === 'no' && dist(o, s) > LEJOS && e.edificios.some((b) => b.id === s.id && b.tipo === 'puesto')) { o.x = s.x; o.y = s.y; o.ruta = undefined; continue; } // un puesto lejano sin camino conocido: van con provisiones y llegan
      if (llega === 'no' && pisable && dist(o, casa) <= LEJOS && encerrado(o, casa, pisable)) { o.x = casa.x; o.y = casa.y; o.ruta = undefined; o.dest = undefined; continue; } // el encerrado es él, no la obra: sale desde el castillo (si no, volvía siempre al mismo hueco y no trabajaba nunca más)
      if (llega === 'no') { (o.noLlega ??= []).push(s.id); o.estado = 'vuelve'; o.carga = undefined; o.ruta = undefined; continue; } // no hay camino por tierra. E122: lo que llevaba sigue apuntado en `falta`; si además se devolvía al almacén, salían materiales de la nada
      if (!llega) continue;
      for (const x of ob) if (x.noLlega) x.noLlega = x.noLlega.filter((i) => i !== s.id); // hay paso: que lo sepan todos
      if (o.estado === 'lleva' && o.carga) { quitarFalta(s, o.carga); o.carga = undefined; }
      o.estado = vacia(s.falta) ? 'obra' : 'vuelve';
      o.ruta = undefined;
      if (o.estado === 'obra' && ob.filter((x) => x.estado === 'obra' && x.obj === s.id).length > MAX_POR_OBRA) o.estado = 'vuelve';
      continue;
    }
    if (o.estado === 'obra') {
      if (!s || s.obra <= 0) { o.estado = 'vuelve'; o.ruta = undefined; }
      continue;
    }
    // vuelve: a la base más cercana; si traía material (obra cancelada) lo devuelve al almacén
    // en la obra de una colonia, el material está allí mismo (lo trajo la expedición): no vuelven a la ciudad a por cada carga
    const campo = s && s.obra > 0 && deColonia(e, s.id) ? cuadrilla(e, ciudad, s) : null;
    const vuelta = ir(o, campo && dist(campo, o) <= CERCA_COLONIA ? campo : cercana(vuelven, o));
    if (vuelta === 'no') { o.x = casa.x; o.y = casa.y; o.ruta = undefined; }
    if (vuelta) {
      if (o.carga) { for (const r of RECURSOS) if (o.carga[r]) e.rec[r] += o.carga[r]!; o.carga = undefined; }
      o.estado = 'libre'; o.obj = undefined; o.ruta = undefined;
      if (o.noLlega && Math.random() < 0.02) o.noLlega = undefined;
    }
  }
}
