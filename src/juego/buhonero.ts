// v0.99.501: EL BUHONERO. En la primera hora, mientras no hay Mercado, si los almacenes de madera o de comida están casi llenos y falta piedra,
// un vendedor ambulante la cambia. Así una ciudad que crece despacio tiene en qué gastar lo que le sobra. No es un sistema: una tarjeta en «Qué hago ahora».
import { capacidad, eraDe, type Ciudad, type Coste, type Economia } from './economia';

export const DESDE_MIN = 18, ESPERA_S = 180, VECES = 4;
/** cuánta piedra da por cada unidad de lo que se lleva (en el Mercado, vender y comprar sale a 0,33) */
export const CAMBIO = 0.4;
/** Lo que ofrece ahora, o null. `prox`: minuto de juego desde el que vuelve; `n`: tratos ya hechos o rechazados. */
export function oferta(e: Economia, c: Ciudad): { da: Coste; recibe: Coste } | null {
  const min = (e.tActivo ?? 0) / 60, b = e.buhonero;
  if (eraDe(e) > 1 || min < DESDE_MIN || min > 90 || (b && (b.n >= VECES || min < b.prox)) || e.edificios.some((x) => x.tipo === 'mercado')) return null;
  const tope = capacidad(e, c); if (e.rec.piedra > tope * 0.5) return null;
  const da: Coste = {}; let n = 0;
  for (const r of ['madera', 'comida'] as const) if (e.rec[r] >= tope * 0.65) { const q = Math.round(tope * 0.025) * 10; da[r] = q; n += q; }
  return n ? { da, recibe: { piedra: Math.round((n * CAMBIO) / 5) * 5 } } : null;
}
/** Se acepta o se le dice que no: vuelve más tarde. Devuelve si hubo trato. */
export function responder(e: Economia, c: Ciudad, si: boolean): boolean {
  const o = oferta(e, c); if (!o) return false;
  if (si) { for (const [r, q] of Object.entries(o.da) as ['madera' | 'comida', number][]) e.rec[r] -= q; e.rec.piedra = Math.min(capacidad(e, c), e.rec.piedra + o.recibe.piedra!); }
  e.buhonero = { n: (e.buhonero?.n ?? 0) + 1, prox: ((e.tActivo ?? 0) + ESPERA_S) / 60 };
  return si;
}
