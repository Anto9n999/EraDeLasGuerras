// v0.99.57 — FERROCARRIL (idea del usuario: «que el ferrocarril sea algo importante»). La estación tiene SU tren: una
// locomotora (con su potencia) y los vagones que le vayas enganchando. Cada vagón trae algo en cada viaje (oro,
// mineral, comida, viajeros que se quedan a vivir, éter) o protege la estación (blindado), pero PESA: cuanto más peso
// para la potencia de la locomotora, más despacio va (y tarda más en volver), y si se pasa del límite NO ARRANCA.
// Encontrar el tren justo es la gracia. Lógica pura.
import type { Coste, Recurso } from './economia';
export type TipoVagon = 'carga' | 'tolva' | 'granero' | 'pasajeros' | 'eter' | 'blindado';

export interface Locomotora { id: string; nombre: string; desc: string; era: number; /** peso que puede arrastrar (parada) */ potencia: number; /** s de ida y vuelta sin vagones */ t0: number; coste: Coste; dib: number }
export const LOCOS: Locomotora[] = [
  { id: 'salamandra', nombre: 'Salamandra', desc: 'Locomotora de vapor de siempre: equilibrada.', era: 3, potencia: 7, t0: 120, coste: {}, dib: 0 },
  { id: 'lagartija', nombre: 'Lagartija (expreso)', desc: 'Muy rápida, pero arrastra poco: para trenes cortos.', era: 3, potencia: 4.5, t0: 70, coste: { hierro: 200, carbon: 80, oro: 200 }, dib: 1 },
  { id: 'dragon', nombre: 'Dragón de hierro', desc: 'Locomotora pesada de cuatro ejes: lenta, pero tira de trenes larguísimos.', era: 4, potencia: 14, t0: 160, coste: { hierro: 400, acero: 120, carbon: 150, oro: 400 }, dib: 2 },
  { id: 'wyvern', nombre: 'Wyvern de éter', desc: 'La mejor: rápida y fortísima.', era: 5, potencia: 18, t0: 95, coste: { laton: 300, acero: 200, eter: 60, oro: 800 }, dib: 3 },
];
export interface DefVagon { nombre: string; desc: string; era: number; peso: number; coste: Coste; carga: Partial<Record<Recurso, number>>; familias?: number; defensa?: number }
export const VAGONES: Record<TipoVagon, DefVagon> = {
  carga: { nombre: 'Vagón de mercancías', desc: 'Trae oro del comercio.', era: 3, peso: 1, coste: { madera: 60, hierro: 30 }, carga: { oro: 30 } },
  tolva: { nombre: 'Vagón tolva', desc: 'Trae mineral de hierro y carbón. Pesa mucho.', era: 3, peso: 1.6, coste: { madera: 40, hierro: 60 }, carga: { hierro: 22, carbon: 26 } },
  granero: { nombre: 'Vagón granero', desc: 'Trae sacos de grano.', era: 3, peso: 1, coste: { madera: 80, hierro: 20 }, carga: { comida: 55 } },
  pasajeros: { nombre: 'Coche de viajeros', desc: 'Trae turistas que gastan oro y, si hay casa libre, una familia que se queda a vivir. Ligero.', era: 3, peso: 0.7, coste: { madera: 70, hierro: 30, oro: 30 }, carga: { oro: 10 }, familias: 1 },
  blindado: { nombre: 'Vagón blindado', desc: 'Torreta con cañón: la estación defiende la ciudad. Pesadísimo y no trae nada.', era: 4, peso: 2.5, coste: { hierro: 150, acero: 60, carbon: 40 }, carga: {}, defensa: 25 },
  eter: { nombre: 'Cisterna de éter', desc: 'Trae éter de los pozos lejanos.', era: 5, peso: 1.3, coste: { laton: 60, hierro: 40 }, carga: { eter: 6 } },
};
export const ORDEN_VAGONES = Object.keys(VAGONES) as TipoVagon[];
export interface EstadoTren { loco: string; vagones: TipoVagon[]; /** locomotoras compradas (la Salamandra viene de serie) */ locos?: string[] }

/** Vagones que caben en el andén según el nivel de la estación. */
export const maxVagones = (nivelEstacion: number) => Math.min(14, 2 + 3 * Math.max(1, nivelEstacion));
export const loco = (t: EstadoTren) => LOCOS.find((l) => l.id === t.loco) ?? LOCOS[0];
export const peso = (t: EstadoTren) => t.vagones.reduce((a, v) => a + (VAGONES[v]?.peso ?? 1), 0);
/** Carga relativa: peso / potencia (1 o más = no arranca). */
export const ratio = (t: EstadoTren) => peso(t) / loco(t).potencia;
/** Velocidad relativa (1 = vacío, 0 = parado): baja despacio al principio y en picado al acercarse al límite. */
export const factorVel = (t: EstadoTren) => { const r = ratio(t); return r >= 1 ? 0 : 1 - r * r; };
export const arranca = (t: EstadoTren) => factorVel(t) > 0;
/** Segundos entre llegadas (Infinity si no arranca). */
export const duracion = (t: EstadoTren) => { const f = factorVel(t); return f > 0 ? Math.round(loco(t).t0 / f) : Infinity; };
/** Lo que trae cada viaje (por el nivel de la estación y la mejora de era `mEra`). */
export function cargaViaje(t: EstadoTren, nivel: number, mEra = 1): { rec: Partial<Record<Recurso, number>>; familias: number } {
  const m = (1 + 0.5 * (Math.max(1, nivel) - 1)) * mEra, rec: Partial<Record<Recurso, number>> = {};
  let familias = 0;
  for (const v of t.vagones) { const d = VAGONES[v]; if (!d) continue; for (const [r, q] of Object.entries(d.carga) as [Recurso, number][]) rec[r] = (rec[r] ?? 0) + q * m; familias += d.familias ?? 0; }
  for (const r of Object.keys(rec) as Recurso[]) rec[r] = Math.round(rec[r]!);
  return { rec, familias };
}
/** Por minuto (para enseñar y comparar). */
export function porMinuto(t: EstadoTren, nivel: number, mEra = 1) {
  const d = duracion(t), c = cargaViaje(t, nivel, mEra), out: Partial<Record<Recurso, number>> = {};
  if (!isFinite(d)) return out;
  for (const [r, q] of Object.entries(c.rec) as [Recurso, number][]) out[r] = Math.round((q * 60 / d) * 10) / 10;
  return out;
}
/** Defensa que dan los vagones blindados (cuentan aunque el tren esté parado en la estación). */
export const defensa = (t: EstadoTren | undefined) => (t?.vagones ?? []).reduce((a, v) => a + (VAGONES[v]?.defensa ?? 0), 0);
/** El tren de una partida (las antiguas empiezan con la Salamandra y dos vagones de mercancías, como el tren de antes). */
export function normalizar(t: EstadoTren | undefined): EstadoTren {
  const l = LOCOS.some((x) => x.id === t?.loco) ? t!.loco : 'salamandra';
  return { loco: l, vagones: (t?.vagones ?? ['carga', 'carga']).filter((v) => v in VAGONES).slice(0, 14), locos: [...new Set(['salamandra', ...(t?.locos ?? []), l])] };
}
export const locosDisponibles = (era: number) => LOCOS.filter((l) => l.era <= era);
export const vagonesDisponibles = (era: number) => ORDEN_VAGONES.filter((v) => VAGONES[v].era <= era);
/** Lo que te devuelven al desenganchar un vagón (la mitad de lo que costó). */
export function devolucion(v: TipoVagon): Partial<Record<Recurso, number>> {
  const out: Partial<Record<Recurso, number>> = {};
  for (const [r, q] of Object.entries(VAGONES[v].coste) as [Recurso, number][]) out[r] = Math.floor(q / 2);
  return out;
}
