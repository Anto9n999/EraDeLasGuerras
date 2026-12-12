// v0.28: LARGA DURACIÓN. Logros con recompensa, estadísticas del reino y temporadas competitivas de 14 días
// (puntos de temporada por jugador; la clasificación por alianzas suma a sus miembros).
import type { Coste } from './economia';

export interface Stats {
  hordas: number; campamentos: number; capturas: number; crias: number; abatidos: number; jefes: number; ruinas: number;
  tesoros: number; pasos: number; nivelRey: number; era: number; reliquias: number; edificios: number; poblacion: number; maravillas: number; viajes: number;
}
export interface DefLogro { nombre: string; desc: string; premio: Coste; cumple: (s: Stats) => boolean }
export const LOGROS: Record<string, DefLogro> = {
  primera_horda: { nombre: 'Primera sangre', desc: 'Rechaza tu primera horda', premio: { oro: 100 }, cumple: (s) => s.hordas >= 1 },
  diez_hordas: { nombre: 'Muralla viviente', desc: 'Rechaza 10 hordas', premio: { oro: 600, hierro: 100 }, cumple: (s) => s.hordas >= 10 },
  cazador: { nombre: 'Cazador de saurios', desc: 'Arrasa 5 campamentos', premio: { oro: 300 }, cumple: (s) => s.campamentos >= 5 },
  domador: { nombre: 'Domador', desc: 'Captura 3 bestias', premio: { comida: 300, oro: 200 }, cumple: (s) => s.capturas >= 3 },
  criador: { nombre: 'Criador', desc: 'Haz nacer 5 crías', premio: { comida: 500 }, cumple: (s) => s.crias >= 5 },
  cien: { nombre: 'Cien enemigos', desc: 'Abate a 100 enemigos', premio: { oro: 400 }, cumple: (s) => s.abatidos >= 100 },
  mil: { nombre: 'Mil enemigos', desc: 'Abate a 1000 enemigos', premio: { oro: 2000, laton: 100 }, cumple: (s) => s.abatidos >= 1000 },
  matadragones: { nombre: 'Matadragones', desc: 'Vence a un jefe de mundo', premio: { oro: 1500 }, cumple: (s) => s.jefes >= 1 },
  arqueologo: { nombre: 'Arqueólogo', desc: 'Explora 3 ruinas', premio: { oro: 500 }, cumple: (s) => s.ruinas >= 3 },
  pirata: { nombre: 'Buscador de tesoros', desc: 'Encuentra 5 tesoros de isla', premio: { oro: 500, madera: 300 }, cumple: (s) => s.tesoros >= 5 },
  guardian: { nombre: 'Señor de los pasos', desc: 'Conquista una fortaleza de paso', premio: { piedra: 400, oro: 300 }, cumple: (s) => s.pasos >= 1 },
  veterano: { nombre: 'Veterano', desc: 'Tu Rey llega a nivel 10', premio: { oro: 1000 }, cumple: (s) => s.nivelRey >= 10 },
  leyenda: { nombre: 'Leyenda viva', desc: 'Tu Rey llega a nivel 20', premio: { oro: 5000 }, cumple: (s) => s.nivelRey >= 20 },
  hierro: { nombre: 'Edad del Hierro', desc: 'Llega a la era 2', premio: { hierro: 200 }, cumple: (s) => s.era >= 2 },
  vapor: { nombre: 'Vapor y engranajes', desc: 'Llega a la era 3', premio: { carbon: 200, oro: 500 }, cumple: (s) => s.era >= 3 },
  eter: { nombre: 'Señor del éter', desc: 'Llega a la era 5', premio: { eter: 100, oro: 2000 }, cumple: (s) => s.era >= 5 },
  coleccionista: { nombre: 'Coleccionista', desc: 'Reúne 5 reliquias', premio: { oro: 2500 }, cumple: (s) => s.reliquias >= 5 },
  metropoli: { nombre: 'Metrópoli', desc: 'Llega a 40 habitantes', premio: { oro: 800 }, cumple: (s) => s.poblacion >= 40 },
  maravilla: { nombre: 'Constructor de maravillas', desc: 'Termina una maravilla', premio: { oro: 1500 }, cumple: (s) => s.maravillas >= 1 },
  viajero: { nombre: 'Viajero del tren', desc: 'Viaja en tren 3 veces', premio: { carbon: 300 }, cumple: (s) => s.viajes >= 3 },
};
export const ORDEN_LOGROS = Object.keys(LOGROS);
/** Logros recién cumplidos (no estaban en `hechos`). */
export const nuevosLogros = (s: Stats, hechos: readonly string[]) => ORDEN_LOGROS.filter((id) => !hechos.includes(id) && LOGROS[id].cumple(s));

// ---------------- temporadas ----------------
/** Las temporadas empiezan cada 14 días desde el 1-12-2026 (lunes). */
export const INICIO_TEMPORADAS = Date.UTC(2026, 11, 1);
export const DURACION_TEMPORADA = 14 * 24 * 60 * 60 * 1000;
export const temporadaDe = (t: number) => Math.max(1, Math.floor((t - INICIO_TEMPORADAS) / DURACION_TEMPORADA) + 1);
export const finTemporada = (n: number) => INICIO_TEMPORADAS + n * DURACION_TEMPORADA;
/** Puntos de temporada por cada cosa que haces. */
export const PUNTOS = { abatido: 1, horda: 25, campamento: 15, jefe: 300, ruina: 60, tesoro: 20, paso: 100, logro: 40, asalto: 120, captura: 20 } as const;
export type Hazana = keyof typeof PUNTOS;
/** Clasificación por alianzas: suma de los puntos de sus miembros. */
export function rankingAlianzas(jug: { uid: string; puntos: number }[], miembros: { uid: string; alianza: number }[], nombres: Map<number, string>) {
  const tot = new Map<number, number>();
  for (const j of jug) { const m = miembros.find((x) => x.uid === j.uid); if (m) tot.set(m.alianza, (tot.get(m.alianza) ?? 0) + j.puntos); }
  return [...tot.entries()].map(([id, puntos]) => ({ id, nombre: nombres.get(id) ?? '?', puntos })).sort((a, b) => b.puntos - a.puntos);
}
