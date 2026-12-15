// v0.51: el Puerto y la Estación ya no dan oro «porque sí»: cada pocos minutos llega de verdad un barco mercante
// (desde alta mar, navegando solo por agua) o un tren de mercancías, y lo que traen se descarga al llegar.
import type { Edificio, Recurso } from './economia';
import * as FC from './ferrocarril';
import { activo } from './economia';
import { valorEra } from './mejorasEra';
import { elegido, type Elegidos } from './modelos';
import { navegable, ORO_PUERTO } from './mar';
import type { Punto } from './transporte';

export const CADA_MERCANTE = 180; // s entre llegadas a cada puerto o estación
export const ORO_TREN = 15;
export type Medio = 'barco' | 'tren';
/** Oro que trae cada llegada (el mismo ritmo que antes: 12 o 15 por minuto y nivel). */
export const oroLlegada = (medio: Medio, nivel: number) => Math.round((medio === 'barco' ? ORO_PUERTO : ORO_TREN) * nivel * (CADA_MERCANTE / 60));

/** ¿Se va de a a b solo por agua? (muestras cada media casilla) */
export function porAgua(a: Punto, b: Punto, tipoEn: (x: number, y: number) => number) {
  const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * 2);
  for (let i = 0; i <= n; i++) { const f = i / n; if (!navegable(tipoEn(Math.floor(a.x + (b.x - a.x) * f), Math.floor(a.y + (b.y - a.y) * f)))) return false; }
  return true;
}
/** De dónde sale el barco: el punto de agua más lejano (hasta 60 casillas) desde el que se llega en línea recta al muelle. */
export function salidaBarco(muelle: Punto, tipoEn: (x: number, y: number) => number): Punto | null {
  for (let r = 60; r >= 8; r -= 4)
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2, p = { x: muelle.x + Math.cos(a) * r, y: muelle.y + Math.sin(a) * r };
      if (porAgua(p, muelle, tipoEn)) return p;
    }
  return null;
}
/** El muelle: la casilla de agua junto al puerto más cercana a su centro. */
export function muelleDe(b: Edificio, tipoEn: (x: number, y: number) => number): Punto | null {
  let m: Punto | null = null, dm = Infinity;
  for (let y = b.y - 2; y <= b.y + 3; y++) for (let x = b.x - 2; x <= b.x + 3; x++)
    if (navegable(tipoEn(x, y))) { const d = Math.hypot(x + 0.5 - (b.x + 1), y + 0.5 - (b.y + 1)); if (d < dm) { dm = d; m = { x: x + 0.5, y: y + 0.5 }; } }
  return m;
}
/** De dónde viene el tren: siempre del mismo lado para cada estación (la vía), a 70 casillas. */
export function salidaTren(b: Edificio): Punto {
  const a = (b.id * 2.39996) % (Math.PI * 2);
  return { x: b.x + 1 + Math.cos(a) * 70, y: b.y + 1.5 + Math.sin(a) * 70 };
}
export interface Llegada { ed: Edificio; medio: Medio; desde: Punto; hasta: Punto; oro: number; /** v0.99.54: dibujo del modelo (modelos.ts) */ dib?: number; /** v0.99.57: tren: lo que trae, familias, vagones y velocidad relativa */ carga?: Partial<Record<Recurso, number>>; familias?: number; vagones?: FC.TipoVagon[]; vel?: number }
/**
 * Cuenta el tiempo de cada puerto y estación terminados y devuelve los barcos/trenes que salen ahora hacia ellos.
 * `enCamino(id)`: si ya viene uno hacia ese edificio (no se manda otro hasta que llegue).
 */
export function actualizarMercantes(eds: Edificio[], dt: number, tipoEn: (x: number, y: number) => number, enCamino: (id: number) => boolean, era = 1, el?: Elegidos, tren?: FC.EstadoTren): Llegada[] {
  const out: Llegada[] = [];
  for (const b of eds) {
    if ((b.tipo !== 'puerto' && b.tipo !== 'estacion') || !activo(b)) continue;
    b.llegada = (b.llegada ?? 60) - dt;
    if (b.llegada > 0 || enCamino(b.id)) continue;
    if (b.tipo === 'puerto') {
      const md = elegido('barco', era, el);
      b.llegada = md.cada;
      const muelle = muelleDe(b, tipoEn), desde = muelle && salidaBarco(muelle, tipoEn);
      if (!muelle || !desde) continue;
      out.push({ ed: b, medio: 'barco', desde, hasta: muelle, oro: Math.round(oroLlegada('barco', b.nivel) * valorEra('puerto', era) * md.carga), dib: md.dib });
    } else { // v0.99.57: el tren de la estación (locomotora + vagones)
      const t = FC.normalizar(tren), d = FC.duracion(t);
      if (!isFinite(d)) { b.llegada = 5; continue; } // demasiado peso: no arranca
      b.llegada = d;
      const c = FC.cargaViaje(t, b.nivel, valorEra('estacion', era));
      out.push({ ed: b, medio: 'tren', desde: salidaTren(b), hasta: { x: b.x + 1, y: b.y + 1.5 }, oro: c.rec.oro ?? 0, carga: c.rec, familias: c.familias, dib: FC.loco(t).dib, vagones: [...t.vagones], vel: FC.factorVel(t) });
    }
  }
  return out;
}
