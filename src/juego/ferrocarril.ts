// v0.99.57 — FERROCARRIL (idea del usuario: «que el ferrocarril sea algo importante»). La estación tiene SU tren: una
// locomotora (con su potencia) y los vagones que le vayas enganchando. Cada vagón trae algo en cada viaje (oro,
// mineral, comida, viajeros que se quedan a vivir, éter) o protege la estación (blindado), pero PESA: cuanto más peso
// para la potencia de la locomotora, más despacio va (y tarda más en volver), y si se pasa del límite NO ARRANCA.
// Encontrar el tren justo es la gracia. Lógica pura.
import type { Coste, Recurso } from './economia';
export type TipoVagon = 'carga' | 'tolva' | 'granero' | 'pasajeros' | 'eter' | 'blindado' | 'tropas' | 'hospital';

export interface Locomotora { id: string; nombre: string; desc: string; era: number; /** peso que puede arrastrar (parada) */ potencia: number; /** s de ida y vuelta sin vagones */ t0: number; coste: Coste; dib: number }
export const LOCOS: Locomotora[] = [
  { id: 'salamandra', nombre: 'Salamandra', desc: 'Locomotora de vapor de siempre: equilibrada.', era: 3, potencia: 7, t0: 120, coste: {}, dib: 0 },
  { id: 'lagartija', nombre: 'Lagartija (expreso)', desc: 'Muy rápida, pero arrastra poco: para trenes cortos.', era: 3, potencia: 4.5, t0: 70, coste: { hierro: 200, carbon: 80, oro: 200 }, dib: 1 },
  { id: 'dragon', nombre: 'Dragón de hierro', desc: 'Locomotora pesada de cuatro ejes: lenta, pero tira de trenes larguísimos.', era: 4, potencia: 14, t0: 160, coste: { hierro: 400, acero: 120, carbon: 150, oro: 400 }, dib: 2 },
  { id: 'wyvern', nombre: 'Wyvern de éter', desc: 'La mejor: rápida y fortísima.', era: 5, potencia: 18, t0: 95, coste: { laton: 300, acero: 200, eter: 60, oro: 800 }, dib: 3 },
];
export interface DefVagon { nombre: string; desc: string; era: number; peso: number; coste: Coste; carga: Partial<Record<Recurso, number>>; familias?: number; defensa?: number; /** v0.99.58: vagón de tropas (amplía a quién lleva el Rey y abarata el carbón) */ tropas?: boolean; /** v0.99.58: vida por segundo que cura a las tropas de la ciudad */ cura?: number }
export const VAGONES: Record<TipoVagon, DefVagon> = {
  carga: { nombre: 'Vagón de mercancías', desc: 'Trae oro del comercio.', era: 3, peso: 1, coste: { madera: 60, hierro: 30 }, carga: { oro: 30 } },
  tolva: { nombre: 'Vagón tolva', desc: 'Trae mineral de hierro y carbón. Pesa mucho.', era: 3, peso: 1.6, coste: { madera: 40, hierro: 60 }, carga: { hierro: 22, carbon: 26 } },
  granero: { nombre: 'Vagón granero', desc: 'Trae sacos de grano.', era: 3, peso: 1, coste: { madera: 80, hierro: 20 }, carga: { comida: 55 } },
  pasajeros: { nombre: 'Coche de viajeros', desc: 'Trae turistas que gastan oro y, si hay casa libre, una familia que se queda a vivir. Ligero.', era: 3, peso: 0.7, coste: { madera: 70, hierro: 30, oro: 30 }, carga: { oro: 10 }, familias: 1 },
  blindado: { nombre: 'Vagón blindado', desc: 'Torreta con cañón: la estación defiende la ciudad. Pesadísimo y no trae nada.', era: 4, peso: 2.5, coste: { hierro: 150, acero: 60, carbon: 40 }, carga: {}, defensa: 25 },
  tropas: { nombre: 'Vagón de tropas', desc: 'Bancos para soldados: cuando el Rey viaja en tren se lleva a las tropas de más lejos (+4 casillas por vagón) y el viaje gasta menos carbón (−15 % por vagón). No trae nada.', era: 3, peso: 0.9, coste: { madera: 80, hierro: 40, oro: 40 }, carga: {}, tropas: true },
  hospital: { nombre: 'Vagón hospital', desc: 'Camas y médicos: mientras está enganchado, tus tropas dentro de la ciudad se curan solas (+1,5 de vida por segundo cada vagón). No trae nada.', era: 4, peso: 1.2, coste: { madera: 60, hierro: 40, oro: 80 }, carga: {}, cura: 1.5 },
  eter: { nombre: 'Cisterna de éter', desc: 'Trae éter de los pozos lejanos.', era: 5, peso: 1.3, coste: { laton: 60, hierro: 40 }, carga: { eter: 6 } },
};
export const ORDEN_VAGONES = Object.keys(VAGONES) as TipoVagon[];
export interface EstadoTren { loco: string; vagones: TipoVagon[]; /** locomotoras compradas (la Salamandra viene de serie) */ locos?: string[]; /** v0.99.58: apeaderos construidos a lo largo de la vía (0-3) */ apeaderos?: number }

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
export const duracion = (t: EstadoTren) => { const f = factorVel(t); return f > 0 ? Math.round((loco(t).t0 + PARADA_APEADERO * (t.apeaderos ?? 0)) / f) : Infinity; };
/** Lo que trae cada viaje (por el nivel de la estación y la mejora de era `mEra`). */
export function cargaViaje(t: EstadoTren, nivel: number, mEra = 1): { rec: Partial<Record<Recurso, number>>; familias: number } {
  const m = (1 + 0.5 * (Math.max(1, nivel) - 1)) * mEra * (1 + BONO_APEADERO * (t.apeaderos ?? 0)), rec: Partial<Record<Recurso, number>> = {};
  let familias = 0;
  for (const v of t.vagones) { const d = VAGONES[v]; if (!d) continue; for (const [r, q] of Object.entries(d.carga) as [Recurso, number][]) rec[r] = (rec[r] ?? 0) + q * m; familias += (d.familias ?? 0) * (1 + Math.floor((t.apeaderos ?? 0) / 2)); }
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
  return { loco: l, vagones: (t?.vagones ?? ['carga', 'carga']).filter((v) => v in VAGONES).slice(0, 14), locos: [...new Set(['salamandra', ...(t?.locos ?? []), l])], apeaderos: Math.max(0, Math.min(MAX_APEADEROS, t?.apeaderos ?? 0)) };
}
export const locosDisponibles = (era: number) => LOCOS.filter((l) => l.era <= era);
export const vagonesDisponibles = (era: number) => ORDEN_VAGONES.filter((v) => VAGONES[v].era <= era);
/** Lo que te devuelven al desenganchar un vagón (la mitad de lo que costó). */
export function devolucion(v: TipoVagon): Partial<Record<Recurso, number>> {
  const out: Partial<Record<Recurso, number>> = {};
  for (const [r, q] of Object.entries(VAGONES[v].coste) as [Recurso, number][]) out[r] = Math.floor(q / 2);
  return out;
}

// ---------------- v0.99.58: apeaderos, vagones de tropas y hospital, y asaltos de bandidos ----------------
/** Apeaderos (estaciones intermedias en la vía): cada uno, +20 % de carga (más comercio por el camino) y 12 s de parada. */
export const MAX_APEADEROS = 3, BONO_APEADERO = 0.2, PARADA_APEADERO = 12;
export const costeApeadero = (n: number): Coste => ({ madera: 150 * (n + 1), piedra: 120 * (n + 1), hierro: 60 * (n + 1), oro: 100 * (n + 1) });
const cuenta = (t: EstadoTren | undefined, f: (d: DefVagon) => unknown) => (t?.vagones ?? []).filter((v) => VAGONES[v] && f(VAGONES[v])).length;
/** Casillas alrededor del Rey de las que se suben tropas al viajar en tren (12 de base). */
export const radioTropas = (t: EstadoTren | undefined) => 12 + 4 * Math.min(4, cuenta(t, (d) => d.tropas));
/** Lo que cuesta el carbón de un viaje del Rey (multiplicador). */
export const factorCarbon = (t: EstadoTren | undefined) => Math.max(0.4, 1 - 0.15 * cuenta(t, (d) => d.tropas));
/** Vida por segundo que se curan las tropas de la ciudad (vagones hospital). */
export const curaHospital = (t: EstadoTren | undefined) => (t?.vagones ?? []).reduce((a, v) => a + (VAGONES[v]?.cura ?? 0), 0);
/** Probabilidad de que los bandidos asalten un viaje: más vagones con carga = más tentador; cada blindado la divide entre 3. */
export function riesgoAsalto(t: EstadoTren): number {
  const ricos = cuenta(t, (d) => Object.keys(d.carga).length > 0), blind = cuenta(t, (d) => d.defensa);
  if (!ricos) return 0;
  return Math.min(0.45, 0.06 + 0.03 * ricos) / Math.pow(3, blind);
}
/** Parte de la carga que se llevan los bandidos si asaltan y ganan. */
export const PERDIDA_ASALTO = 0.4;
/** Resuelve un asalto con dos tiradas (0-1): ¿asaltan? y ¿los rechaza la escolta? (los blindados ayudan). */
export function asalto(t: EstadoTren, tirada: number, tiradaDefensa: number): 'nada' | 'rechazado' | 'robado' {
  if (tirada >= riesgoAsalto(t)) return 'nada';
  const blind = cuenta(t, (d) => d.defensa);
  return tiradaDefensa < Math.min(0.9, 0.25 + 0.35 * blind) ? 'rechazado' : 'robado';
}
