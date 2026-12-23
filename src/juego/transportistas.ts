// v0.47 — LOS RECURSOS LOS MUEVEN TRANSPORTISTAS (regla del usuario). Lo que produce una granja, un aserradero,
// una mina… se queda en la puerta del edificio (Edificio.stock, hasta stockMax) y un transportista va a por ello,
// lo carga y lo lleva andando (con las reglas del Rey: andar.ts) al castillo o al almacén más cercano. Hasta que
// no llega, no está en tu almacén. Con una Cochera llevan más y van más rápido (carretas, vapor, camiones…).
import * as HU from './huella';
import type { Economia, Ciudad, Recurso } from './economia';
import { capacidad, DEF, activo, stockMax } from './economia';
import { recursoDe } from './minas';
import type { VetaMina } from './minas';
import { bases } from './obras';
import * as AN from './andar';
import type { Pisable } from './ruta';

export const CARGA_T = 30;
export const VEL_T = 2.5;
/** No van a por menos de esto (salvo que el edificio esté lleno). */
export const MIN_RECOGIDA = 8;

/** Qué recurso sale de este edificio (null si no produce). */
export function recursoEd(b: { tipo: keyof typeof DEF; yac?: { kind: string } }): Recurso | null {
  const p = DEF[b.tipo].produce;
  if (p) return p.r;
  if (b.yac) return recursoDe((b.yac as unknown as VetaMina).kind);
  return null;
}
/** 2 transportistas y uno más por cada 2 edificios que producen (máximo 16). */
export function numTransportistas(e: Economia) {
  const n = e.edificios.filter((b) => activo(b) && recursoEd(b)).length;
  return Math.max(2, Math.min(16, 2 + Math.ceil(n / 2)));
}
const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);
export const puerta = (b: { tipo?: string; x: number; y: number; rot?: number }) => HU.puertaPunto({ ...b, tipo: b.tipo ?? '' }, 0.4);

/** v0.99.415: con el Rey lejos no se dibuja a nadie andando, pero la entrega sigue costando viajes: lo que hay en las puertas llega al
 *  almacén al ritmo de los transportistas que tengas (un viaje de ida y vuelta cada VIAJE segundos), nunca de golpe. */
export const VIAJE = 24;
export function entregarLejos(e: Economia, ciudad: Ciudad, dt: number, carga = CARGA_T) {
  let q = (numTransportistas(e) * carga * dt) / VIAJE; const cap = capacidad(e, ciudad), l = e.edificios.filter((b) => (b.stock ?? 0) > 0 && b.colonia === undefined && recursoEd(b)).sort((a, b) => (b.stock ?? 0) - (a.stock ?? 0));
  for (const b of l) { if (q <= 0) break; const r = recursoEd(b)!, n = Math.min(q, b.stock!, r === 'oro' ? Infinity : Math.max(0, cap - e.rec[r])); if (n <= 0) continue; e.rec[r] += n; b.stock! -= n; q -= n; }
}
/** Mueve a los transportistas. `carga` y `vel` ya incluyen la cochera. Devuelve lo que han descargado este paso. */
export function actualizarTransportistas(e: Economia, ciudad: Ciudad, dt: number, pisable: Pisable, carga = CARGA_T, vel = VEL_T) {
  const tr = (e.transportistas ??= []);
  const bs = bases(e, ciudad), casa = bs[0];
  const n = numTransportistas(e);
  while (tr.length < n) tr.push({ id: tr.reduce((m, o) => Math.max(m, o.id), 0) + 1, x: casa.x + (tr.length % 4) * 0.5 - 0.75, y: casa.y + 0.6, estado: 'libre' });
  while (tr.length > n) { const i = tr.findIndex((o) => o.estado === 'libre'); if (i < 0) break; tr.splice(i, 1); }
  const descargado: Partial<Record<Recurso, number>> = {};
  const cap = capacidad(e, ciudad);
  for (const t of tr) {
    if (t.estado === 'libre') {
      // el edificio con más producción esperando al que no vaya ya nadie (que se pueda alcanzar)
      const ya = new Set(tr.filter((o) => o.estado === 'va').map((o) => o.obj));
      const cand = e.edificios.filter((b) => !ya.has(b.id) && (b.stock ?? 0) >= Math.min(MIN_RECOGIDA, stockMax(b) - 1) && recursoEd(b) && !(t.noLlega?.includes(b.id)))
        .sort((a, b) => (b.stock ?? 0) - (a.stock ?? 0) || dist(a, t) - dist(b, t));
      for (const b of cand) {
        const p = puerta(b), r = AN.rumbo(t, p.x, p.y, pisable);
        if (r === 'espera') break;
        if (r === 'no') { (t.noLlega ??= []).push(b.id); continue; }
        t.estado = 'va'; t.obj = b.id;
        break;
      }
      continue;
    }
    if (t.estado === 'va') {
      const b = e.edificios.find((x) => x.id === t.obj);
      if (!b) { t.estado = 'vuelve'; t.ruta = undefined; continue; }
      if (!AN.avanzar(t, vel * dt)) continue;
      const r = recursoEd(b), q = Math.min(carga, b.stock ?? 0);
      if (r && q > 0) { t.carga = { r, n: q }; b.stock = (b.stock ?? 0) - q; }
      t.estado = 'vuelve'; t.ruta = undefined;
      continue;
    }
    // vuelve: al castillo o almacén más cercano
    if (!t.ruta) {
      const base = bs.reduce((m, b) => (dist(b, t) < dist(m, t) ? b : m), bs[0]);
      const r = AN.rumbo(t, base.x, base.y, pisable);
      if (r === 'espera') continue;
      if (r === 'no') { t.x = casa.x; t.y = casa.y; } // atrapado (p. ej. le han quitado el puente): vuelve a casa como pueda
    }
    if (t.ruta && !AN.avanzar(t, vel * dt)) continue;
    if (t.carga) {
      const { r, n } = t.carga, cabe = r === 'oro' ? n : Math.max(0, Math.min(n, cap - e.rec[r]));
      e.rec[r] += cabe;
      descargado[r] = (descargado[r] ?? 0) + cabe;
      t.carga = undefined;
    }
    t.estado = 'libre'; t.obj = undefined; t.ruta = undefined;
    if (t.noLlega && Math.random() < 0.02) t.noLlega = undefined; // de vez en cuando vuelven a intentarlo (quizá ya hay puente)
  }
  return descargado;
}
