// v0.99.530 (H106): lo que ha derribado una horda se apunta entero (sitio, giro, nivel, campos, veta…) para poder levantarlo de nuevo en su sitio. Lógica pura.
import * as E from './economia';
import * as HU from './huella';
import type { Edificio } from './economia';
import type { Escombro } from './escombros';

/** El edificio como estaba al caer; `nuevo`: aún no se ha enseñado la lista del ataque. */
export interface Perdido { b: Edificio; nuevo?: 1 }
/** Los que se recuerdan como mucho (los más viejos se olvidan). */
export const MAX_PERDIDOS = 30;
type Con = { edificios: Edificio[]; perdidos?: Perdido[] };
const solapan = (a: HU.Rect, b: HU.Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** Apunta uno que acaba de caer: sin las obras, averías ni golpes que tuviera. Las colonias y los puestos no se recuerdan (se fundan yendo el Rey). */
export function apuntar(e: Con, b: Edificio) {
  if (b.colonia !== undefined || b.tipo === 'colonia' || b.tipo === 'puesto') return;
  const { golpes: _g, dano: _d, enMejora: _m, repara: _r, falta: _f, despejar: _p, limpia: _l, stock: _s, stockM: _k, asig: _a, desgaste: _t, prioridad: _i, levanta: _v, ...q } = b;
  e.perdidos = [...(e.perdidos ?? []).filter((p) => p.b.id !== b.id), { b: JSON.parse(JSON.stringify(q)) as Edificio, nuevo: 1 as const }].slice(-MAX_PERDIDOS);
}
const ADORNOS = new Set<string>(['parque', 'fuente', 'estatua']);
/** ¿Hace falta de verdad? No queda ninguno de su clase en la ciudad y no es una casa ni un adorno. */
export const esencial = (e: Con, b: Edificio) => !E.DEF[b.tipo].vivienda && !ADORNOS.has(b.tipo) && (E.puestos({ ...b, obra: 0 }) > 0 || !!E.DEF[b.tipo].almacen || b.tipo === 'mercado' || b.tipo === 'biblioteca') && !e.edificios.some((q) => q.tipo === b.tipo && q.colonia === undefined);
/** Los que siguen sin levantar, primero los que hacen falta. Se olvidan solos aquellos cuyo sitio ya tiene otro edificio. */
export function pendientes(e: Con): Perdido[] {
  if (!e.perdidos?.length) return [];
  const libres = e.perdidos.filter((p) => { const r = HU.rectDe(p.b); return !e.edificios.some((q) => solapan(r, HU.rectDe(q))); });
  if (libres.length !== e.perdidos.length) { if (libres.length) e.perdidos = libres; else delete e.perdidos; }
  return [...libres].sort((a, b) => +esencial(e, b.b) - +esencial(e, a.b));
}
/** Lo que cuesta: lo mismo que costó su último nivel, menos lo que se aprovecha de sus escombros (si no se han reciclado ya). */
export function precio(b: Edificio, esc: readonly Escombro[]): E.Coste {
  const c: E.Coste = { ...(b.nivel > 1 ? E.costeMejora(b.tipo, b.nivel - 1) : E.DEF[b.tipo].coste) }, r = HU.rectDe(b);
  for (const q of esc) if (solapan(q, r)) for (const [k, v] of Object.entries(q.rec)) { const n = (c[k as E.Recurso] ?? 0) - v; if (n > 0) c[k as E.Recurso] = n; else delete c[k as E.Recurso]; }
  return c;
}
/** Lo pone otra vez en obras en su sitio (ya pagado): los obreros llevan los materiales y lo levantan a su nivel. */
export function levantar(e: Con, id: number, pagado: E.Coste): Edificio | null {
  const p = e.perdidos?.find((q) => q.b.id === id); if (!p) return null;
  olvidar(e, id); const obra = E.obraMejora(p.b.tipo, p.b.nivel - 1);
  const b: Edificio = { ...p.b, asig: 0, obra, obraTotal: obra, falta: E.materiales(pagado), levanta: pagado }; e.edificios.push(b); return b;
}
/** Quita uno de la lista (o todos, sin `id`). */
export function olvidar(e: Con, id?: number) { const l = id === undefined ? [] : (e.perdidos ?? []).filter((q) => q.b.id !== id); if (l.length) e.perdidos = l; else delete e.perdidos; }
/** Al acabar el ataque: si hay algo sin enseñar, lo da por enseñado y devuelve cuántos son. */
export function porEnsenar(e: Con): number { let n = 0; for (const p of e.perdidos ?? []) if (p.nuevo) { delete p.nuevo; n++; } return n; }
