// v0.99.216 — BAGAJES (idea del usuario): con qué cargan sus víveres las compañías destacadas. Cada era abre un
// transporte nuevo (también la ERA POLAR, la era 6) y los de eras anteriores se pueden seguir fabricando siempre.
// Cada uno se fabrica en su edificio (regla «cada mecánica, su edificio»). Lógica pura.
import type { Compania } from './mando';
import type { Economia, Recurso, TipoEd } from './economia';

export type IdBagaje = 'porteador' | 'acemila' | 'carro_bueyes' | 'carreta_vapor' | 'camion' | 'zepelin_repostador' | 'trineo_perros' | 'oruga_polar';
/** v0.99.217: la ERA POLAR es la era 6 (nombre propio: «Era Polar»); hoy se alcanza con los hallazgos del continente helado */
export const ERA_POLAR = 6, NOMBRE_ERA_POLAR = 'Era Polar';
/** era que lo abre (1-6; 6 = Era Polar) */
export type EraBagaje = number;
export interface DefBagaje { nombre: string; era: EraBagaje; /** soldados·hora de comida que carga */ carga: number; coste: Partial<Record<Recurso, number>>; /** edificio donde se fabrica */ ed: TipoEd; desc: string; /** en la nieve y el hielo carga entera (los demás, la mitad) */ nieve?: boolean }
export const BAGAJES: Record<IdBagaje, DefBagaje> = {
  porteador: { nombre: 'Porteador', era: 1, carga: 8, coste: { oro: 15, comida: 10 }, ed: 'cuartel', desc: 'Un mozo con un cesto a la espalda. Barato y va por cualquier sitio.' },
  acemila: { nombre: 'Acémila', era: 1, carga: 20, coste: { oro: 30, comida: 10 }, ed: 'establo', desc: 'Mula con alforjas: el bagaje clásico.' },
  carro_bueyes: { nombre: 'Carro de bueyes', era: 2, carga: 50, coste: { oro: 60, madera: 40, comida: 20 }, ed: 'establo', desc: 'Carro de dos ruedas tirado por bueyes. Lento pero carga mucho.' },
  carreta_vapor: { nombre: 'Carreta de vapor', era: 3, carga: 110, coste: { oro: 150, hierro: 60, carbon: 30 }, ed: 'garaje', desc: 'Locomóvil de caldera con remolque de lona.' },
  camion: { nombre: 'Camión de intendencia', era: 4, carga: 220, coste: { oro: 300, hierro: 120, acero: 30 }, ed: 'garaje', desc: 'Camión de motor con caja cubierta.' },
  zepelin_repostador: { nombre: 'Zepelín repostador', era: 5, carga: 350, coste: { oro: 500, acero: 80, laton: 40, eter: 40 }, ed: 'taller_zepelines', desc: 'Dirigible cisterna de latón: vuela sobre la compañía y le baja los víveres con una manguera y una cesta, como los aviones cisterna que repostan a los cazas en vuelo. No le importan ríos, nieve ni montañas.', nieve: true },
  trineo_perros: { nombre: 'Trineo de perros', era: ERA_POLAR, carga: 70, coste: { oro: 80, madera: 30, comida: 30 }, ed: 'establo', desc: 'Trineo con perros de tiro: en la nieve no se atasca.', nieve: true },
  oruga_polar: { nombre: 'Oruga polar', era: ERA_POLAR, carga: 260, coste: { oro: 400, hierro: 100, acero: 60, carbon: 40 }, ed: 'garaje', desc: 'Tractor de orugas con caldera de piedra azul: arrastra un trineo de carga por el hielo.', nieve: true },
};
export const ORDEN_BAGAJES = Object.keys(BAGAJES) as IdBagaje[];
/** ¿Ha llegado el reino a la Era Polar? (algún hallazgo del continente helado) */
export const epocaPolar = (e: Pick<Economia, 'hallazgos'>) => (e.hallazgos ?? []).some((h) => ['forja', 'vuelo_polar', 'santuario_norte', 'princesas_norte'].includes(h));
/** ¿Está abierto ese transporte? Los de eras anteriores siguen abiertos siempre. */
/** era efectiva del reino: la Era Polar (6) si ya llegó al continente helado */
export const eraEfectiva = (era: number, polar: boolean) => (polar ? Math.max(era, ERA_POLAR) : era);
export const abierto = (id: IdBagaje, era: number, polar: boolean) => eraEfectiva(era, polar) >= BAGAJES[id].era;
/** Motivo por el que no se puede fabricar (o null). */
export function motivoNo(id: IdBagaje, e: Economia, edificioListo: (t: TipoEd) => boolean): string | null {
  const d = BAGAJES[id];
  if (!abierto(id, e.era ?? 1, epocaPolar(e))) return d.era === ERA_POLAR ? `Se abre en la ${NOMBRE_ERA_POLAR} (era 6: llega al continente helado).` : `Se abre en la era ${d.era}.`;
  if (!edificioListo(d.ed)) return `Hace falta un edificio: ${d.ed}.`;
  for (const [r, n] of Object.entries(d.coste)) if ((e.rec[r as Recurso] ?? 0) < (n ?? 0)) return `Falta ${r}.`;
  return null;
}
/** Bagaje de una compañía (las acémilas sueltas de antes cuentan como acémilas). */
export function bagajeDe(c: Compania): Partial<Record<IdBagaje, number>> {
  const b: Partial<Record<IdBagaje, number>> & { barcaza_eter?: number } = { ...(c.bagaje ?? {}) };
  if (b.barcaza_eter) { b.zepelin_repostador = (b.zepelin_repostador ?? 0) + b.barcaza_eter; delete b.barcaza_eter; } // v0.99.218: la barcaza pasó a ser el zepelín repostador
  b.acemila = (b.acemila ?? 0) + (c.acemilas ?? 0);
  return b;
}
/** Soldados·hora de comida que puede cargar (en la nieve, los que no son de nieve cargan la mitad). */
export function cargaDe(c: Compania, enNieve = false): number {
  let s = 0;
  for (const [id, n] of Object.entries(bagajeDe(c))) { const d = BAGAJES[id as IdBagaje]; if (d && n) s += n * d.carga * (enNieve && !d.nieve ? 0.5 : 1); }
  return s;
}
/** Total de bestias/vehículos de la compañía. */
export const totalBagaje = (c: Compania) => Object.values(bagajeDe(c)).reduce((a, n) => a + (n ?? 0), 0);
/** Añade (+1) o retira (−1) un transporte; pasa las acémilas viejas al bagaje. */
export function cambiar(c: Compania, id: IdBagaje, d: 1 | -1): boolean {
  const b = bagajeDe(c); c.acemilas = 0;
  if (d < 0 && !(b[id] ?? 0)) { c.bagaje = b; return false; }
  b[id] = (b[id] ?? 0) + d; c.bagaje = b; return true;
}
