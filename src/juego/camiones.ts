// v0.99.304 — CAMIONES DE LA INDUSTRIA (regla del usuario: nada se teletransporta). Lo que fabrica una planta espera en su puerta
// (`Edificio.stockM`); un camión va a por ello por las calles (andar.ts: las mismas reglas que los transportistas), lo carga y lo lleva
// a la terminal de carga más cercana (o, si no hay, al castillo o almacén). Hasta que no llega, no está en el almacén de mercancías.
// Sin calle que llegue hasta la planta, el camión no puede ir y la planta se para cuando se llena su puerta.
import * as HU from './huella';
import type { Economia, Ciudad } from './economia';
import { activo } from './economia';
import { bases } from './obras';
import * as AN from './andar';
import * as IND from './industria';
import type { Pisable } from './ruta';

export const VEL_CAMION = 3.6;
export const CARGA_CAMION = 40;
/** No van a por menos de esto (salvo que la puerta esté llena). */
export const MIN_CARGA = 10;
const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);
const puerta = (b: { tipo?: string; x: number; y: number; rot?: number }) => HU.puertaPunto({ ...b, tipo: b.tipo ?? '' }, 0.4);
/** Cuántos camiones: 1 y uno más por cada 2 plantas (máx. 8), y uno más por terminal. */
export function numCamiones(e: Economia) {
  const n = e.edificios.filter((b) => activo(b) && IND.esPlanta(b.tipo)).length, t = e.edificios.filter((b) => activo(b) && b.tipo === IND.TERMINAL).length;
  return n === 0 ? 0 : Math.min(8, 1 + Math.ceil(n / 2) + t);
}
/** Mueve los camiones. Devuelve lo descargado este paso (para los efectos). */
export function actualizarCamiones(e: Economia, ciudad: Ciudad, dt: number, pisable: Pisable): Partial<Record<IND.Merc, number>> {
  const cs = (e.camiones ??= []), n = numCamiones(e), hecho: Partial<Record<IND.Merc, number>> = {};
  const bs = bases(e, ciudad), casa = bs[0];
  const terminales = e.edificios.filter((b) => activo(b) && b.tipo === IND.TERMINAL);
  while (cs.length < n) cs.push({ id: cs.reduce((m, o) => Math.max(m, o.id), 0) + 1, x: (terminales[0] ?? casa).x + (cs.length % 4) * 0.6, y: (terminales[0] ?? casa).y + 0.8, estado: 'libre' });
  while (cs.length > n) { const i = cs.findIndex((o) => o.estado === 'libre'); if (i < 0) break; cs.splice(i, 1); }
  const alm = { rec: e.rec as Record<string, number>, merc: (e.merc ??= {}) };
  const almacenes = e.edificios.filter((b) => activo(b) && b.tipo === 'almacen').length;
  const cap = IND.capMerc(almacenes, terminales.length);
  for (const t of cs) {
    if (t.estado === 'libre') {
      const ya = new Set(cs.filter((o) => o.estado === 'va').map((o) => o.obj));
      const cand = e.edificios.filter((b) => !ya.has(b.id) && activo(b) && IND.esPlanta(b.tipo) && !(t.noLlega?.includes(b.id)) && (IND.totalPuerta(b) >= MIN_CARGA || IND.totalPuerta(b) >= IND.PUERTA_MAX * b.nivel * 0.9))
        .sort((a, b) => IND.totalPuerta(b) - IND.totalPuerta(a) || dist(a, t) - dist(b, t));
      for (const b of cand) {
        const p = puerta(b), r = AN.rumbo(t, p.x, p.y, pisable);
        if (r === 'espera') break;
        if (r === 'no') { (t.noLlega ??= []).push(b.id); continue; }
        t.estado = 'va'; t.obj = b.id; break;
      }
      continue;
    }
    if (t.estado === 'va') {
      const b = e.edificios.find((x) => x.id === t.obj);
      if (!b) { t.estado = 'vuelve'; t.ruta = undefined; continue; }
      if (!AN.avanzar(t, VEL_CAMION * dt)) continue;
      t.carga = IND.cargar(b, CARGA_CAMION) ?? undefined;
      t.estado = 'vuelve'; t.ruta = undefined;
      continue;
    }
    // vuelve: a la terminal más cercana o, si no hay, al castillo o almacén
    if (!t.ruta) {
      const meta = (terminales.length ? terminales : bs).reduce((m, b) => (dist(b, t) < dist(m, t) ? b : m));
      const p = terminales.length ? puerta(meta) : meta, r = AN.rumbo(t, p.x, p.y, pisable);
      if (r === 'espera') continue;
      if (r === 'no') { t.x = casa.x; t.y = casa.y; }
    }
    if (t.ruta && !AN.avanzar(t, VEL_CAMION * dt)) continue;
    if (t.carga) {
      const c = IND.descargar(alm, t.carga.m, t.carga.n, cap); hecho[t.carga.m] = (hecho[t.carga.m] ?? 0) + c;
      const resto = t.carga.n - c, b = e.edificios.find((x) => x.id === t.obj);
      if (resto > 0 && b) { b.stockM = b.stockM ?? {}; b.stockM[t.carga.m] = (b.stockM[t.carga.m] ?? 0) + resto; } // lo que no cabe vuelve a la puerta
      t.carga = undefined;
    }
    t.estado = 'libre'; t.obj = undefined; t.ruta = undefined;
    if (t.noLlega && Math.random() < 0.02) t.noLlega = undefined;
  }
  return hecho;
}
