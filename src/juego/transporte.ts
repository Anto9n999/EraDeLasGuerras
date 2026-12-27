// v0.45 — NADA SALE DE LA NADA (regla del usuario). Todo lo que llega de fuera de tu ciudad (compras del mercado,
// comercio y tributos de los imperios, rentas de los pasos, regalos de otros jugadores) viaja FÍSICAMENTE en una
// caravana por el mapa desde su origen hasta tu almacén más cercano (o el castillo). Hasta que no llega, no lo tienes.
// Sin DOM: lo usa main.ts, que dibuja las caravanas y suma la carga al llegar.
import type { Recurso } from './economia';
import { VEL as VEL_CAMINO, enVia, largo } from './caminoReal';

export type Carga = Partial<Record<Recurso, number>>;
export interface Punto { x: number; y: number }
export interface Envio { id: number; /** v0.99.523: va por un camino real */ via?: Punto[]; de: string; desde: Punto; hasta: Punto; carga: Carga; t: number; dur: number; /** v0.51: barco o tren mercante (sin definir: caravana) */ medio?: 'barco' | 'tren'; /** edificio al que va */ ed?: number; /** v0.99.54: dibujo del modelo (modelos.ts) */ dib?: number; /** v0.99.57: tren: vagones enganchados y familias que trae */ vagones?: import('./ferrocarril').TipoVagon[]; familias?: number; /** v0.99.58: los bandidos asaltan este tren (se ve y se resuelve al llegar) */ asalto?: 'rechazado' | 'robado' }
/** Lo que se va juntando de una fuente que paga poco a poco (comercio, tributos…) hasta que sale una caravana. */
export interface Pendiente { de: string; desde: Punto; carga: Carga; t: number }
export interface Transporte { envios: Envio[]; pendiente: Record<string, Pendiente>; sig: number }

/** Casillas por segundo de una caravana por el mapa (Era Tribal: saurios de carga). */
export const VEL_CARAVANA = 20;
/** Más rápidas en cada era: carretas, trenes de vapor, camiones, dirigibles de éter. */
export const MULT_ERA_CARAVANA = [1, 1.3, 1.7, 2.2, 3];
export const velCaravana = (era: number) => VEL_CARAVANA * MULT_ERA_CARAVANA[Math.min(4, Math.max(0, Math.floor(era) - 1))];
/** Una fuente que paga poco a poco manda caravana cada tantos segundos (si ya lleva algo). */
export const CADA_CARAVANA = 120;
/** Aunque el origen esté al lado, el viaje dura al menos esto (cargar y descargar). */
export const DUR_MIN = 6;

export const nuevoTransporte = (): Transporte => ({ envios: [], pendiente: {}, sig: 1 });
const dist = (a: Punto, b: Punto) => Math.hypot(a.x - b.x, a.y - b.y);
export const vacia = (c: Carga) => !Object.values(c).some((v) => (v ?? 0) >= 1);

/** Pone en marcha una caravana. Devuelve el envío (con su duración en segundos). */
export function enviar(t: Transporte, de: string, desde: Punto, hasta: Punto, carga: Carga, vel = VEL_CARAVANA, via?: Punto[]): Envio {
  const limpia: Carga = {};
  for (const [r, v] of Object.entries(carga) as [Recurso, number][]) if (v > 0) limpia[r] = v;
  const e: Envio = { id: t.sig++, de, desde: { x: desde.x, y: desde.y }, hasta: { x: hasta.x, y: hasta.y }, carga: limpia, t: 0, dur: Math.max(DUR_MIN, via ? Math.min(dist(desde, hasta), largo(via) / VEL_CAMINO) / vel : dist(desde, hasta) / vel), ...(via ? { via } : {}) };
  t.envios.push(e);
  return e;
}
/** v0.99.502: tratos seguidos con el mismo pueblo: la carga se suma a la caravana que se está cargando (acaba de salir), en vez de mandar otra. */
export const CARGANDO_S = 30;
export function enviarJunto(t: Transporte, de: string, desde: Punto, hasta: Punto, carga: Carga, vel = VEL_CARAVANA): { envio: Envio; nueva: boolean } {
  const e = t.envios.find((q) => q.de === de && !q.medio && q.t < Math.min(CARGANDO_S, q.dur / 2)); if (!e) return { envio: enviar(t, de, desde, hasta, carga, vel), nueva: true };
  for (const [r, v] of Object.entries(carga) as [Recurso, number][]) if (v > 0) e.carga[r] = (e.carga[r] ?? 0) + v;
  return { envio: e, nueva: false };
}
/** Avanza las caravanas; devuelve las que han llegado (ya quitadas de la lista). */
export function avanzar(t: Transporte, dt: number): Envio[] {
  const llegan: Envio[] = [];
  for (const e of t.envios) e.t += dt;
  t.envios = t.envios.filter((e) => (e.t >= e.dur ? (llegan.push(e), false) : true));
  return llegan;
}
export function posicion(e: Envio): Punto {
  const f = Math.min(1, e.t / e.dur); if (e.via) return enVia(e.via, f);
  return { x: e.desde.x + (e.hasta.x - e.desde.x) * f, y: e.desde.y + (e.hasta.y - e.desde.y) * f };
}
export const faltan = (e: Envio) => Math.max(0, Math.ceil(e.dur - e.t));

/** Suma a lo que se está juntando en una fuente (p. ej. 'comercio:jade'). */
export function acumular(t: Transporte, clave: string, de: string, desde: Punto, carga: Carga) {
  const p = (t.pendiente[clave] ??= { de, desde, carga: {}, t: 0 });
  p.de = de; p.desde = desde;
  for (const [r, v] of Object.entries(carga) as [Recurso, number][]) if (v > 0) p.carga[r] = (p.carga[r] ?? 0) + v;
}
/** Cada CADA_CARAVANA segundos, cada fuente con algo juntado manda una caravana con la parte entera (lo decimal espera). */
export function despachar(t: Transporte, dt: number, destino: (desde: Punto) => Punto, cada = CADA_CARAVANA, vel = VEL_CARAVANA): Envio[] {
  const salen: Envio[] = [];
  for (const p of Object.values(t.pendiente)) {
    p.t += dt;
    if (p.t < cada) continue;
    const carga: Carga = {};
    for (const [r, v] of Object.entries(p.carga) as [Recurso, number][]) { const n = Math.floor(v); if (n >= 1) { carga[r] = n; p.carga[r] = v - n; } }
    if (vacia(carga)) continue;
    p.t = 0;
    salen.push(enviar(t, p.de, p.desde, destino(p.desde), carga, vel));
  }
  return salen;
}
/** El punto de llegada: el almacén (o castillo) más cercano al origen de la caravana. */
export function masCercano(bases: Punto[], desde: Punto): Punto {
  let m = bases[0], dm = Infinity;
  for (const b of bases) { const d = dist(b, desde); if (d < dm) { dm = d; m = b; } }
  return m;
}
/** Lo que viene de camino, sumado (para el panel). */
export function enCamino(t: Transporte): Carga {
  const c: Carga = {};
  for (const e of t.envios) for (const [r, v] of Object.entries(e.carga) as [Recurso, number][]) c[r] = (c[r] ?? 0) + v;
  return c;
}
