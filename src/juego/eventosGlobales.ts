// v0.49: eventos globales (PvE). Como el clima y los eventos de temporada, salen del reloj real: todos los
// jugadores del mundo viven el mismo evento a la vez. Cada 2 h hay un 55 % de que ocurra uno durante 20 min.
// Nada sale de la nada: los eventos cambian cuántos enemigos y bestias hay y cuánto botín llevan encima,
// pero el botín hay que ganarlo luchando.
import { azar } from '../mundo/mundo';

export type IdGlobal = 'gran_invasion' | 'luna_sangre' | 'estampida' | 'marea_saurios';
export interface EventoGlobal {
  id: IdGlobal; nombre: string; icono: string; texto: string;
  /** Multiplicador del tamaño de las hordas que atacan ciudades. */
  horda?: number;
  /** Multiplicador del botín de los campamentos arrasados. */
  botin?: number;
  /** Multiplicador de la probabilidad de bestias raras y legendarias. */
  rareza?: number;
  /** Multiplicador de vida y ataque de las bestias salvajes. */
  fiereza?: number;
  /** Bestias de más en cada nido y en cada zona de aparición. */
  manada?: number;
  /** Multiplicador del tiempo que tarda un campamento arrasado en volver a llenarse (0,25 = 4 veces antes). */
  repoblar?: number;
  /** Color con el que se tiñe la pantalla (o nada). */
  tinte?: string;
}
export const GLOBALES: EventoGlobal[] = [
  { id: 'gran_invasion', nombre: 'Gran invasión saurio', icono: '⚔', texto: 'Los saurios atacan todos los reinos a la vez: las hordas son un 60 % más grandes, pero sus campamentos llevan un 50 % más de botín. Cada horda rechazada suma al contador común de todos los reyes: al acabar cobráis botín por tramos (10, 30, 60 y 120 hordas).', horda: 1.6, botin: 1.5, tinte: 'rgba(120,40,10,0.08)' },
  { id: 'luna_sangre', nombre: 'Luna de sangre', icono: '🌕', texto: 'Las bestias salvajes enloquecen: pegan y aguantan un 25 % más, pero salen muchas más raras y legendarias.', rareza: 2.5, fiereza: 1.25, tinte: 'rgba(160,0,0,0.12)' },
  { id: 'estampida', nombre: 'Gran estampida', icono: '🦖', texto: 'Manadas enteras cruzan el mundo: cada nido y cada zona tiene 2 bestias más que capturar.', manada: 2 },
  { id: 'marea_saurios', nombre: 'Marea de saurios', icono: '🏕', texto: 'Los campamentos saurios se vuelven a llenar 4 veces más rápido y llevan un 30 % más de botín.', repoblar: 0.25, botin: 1.3, tinte: 'rgba(60,80,20,0.07)' },
];
export const BLOQUE_G = 2 * 60 * 60 * 1000, DURACION_G = 20 * 60 * 1000;
/** Desfase para que no coincidan siempre con los eventos de temporada (que van por medias horas). */
export const DESFASE = 50 * 60 * 1000;

/** Evento global activo en el instante t (o null) y cuándo acaba. */
export function globalEn(t: number): { ev: EventoGlobal; desde: number; hasta: number } | null {
  const b = Math.floor((t - DESFASE) / BLOQUE_G), ini = b * BLOQUE_G + DESFASE;
  if (t - ini >= DURACION_G) return null;
  if (azar(b, 11, 991) >= 0.55) return null;
  return { ev: GLOBALES[Math.floor(azar(b, 13, 992) * GLOBALES.length) % GLOBALES.length], desde: ini, hasta: ini + DURACION_G };
}
/** El próximo evento global a partir de t (para avisar con tiempo). */
export function proximoGlobal(t: number, max = 48): { ev: EventoGlobal; desde: number; hasta: number } | null {
  const b0 = Math.floor((t - DESFASE) / BLOQUE_G);
  for (let b = b0 + 1; b <= b0 + max; b++) {
    const g = globalEn(b * BLOQUE_G + DESFASE);
    if (g) return g;
  }
  return null;
}
export interface EfectosGlobal { horda: number; botin: number; rareza: number; fiereza: number; manada: number; repoblar: number }
export function efectosGlobal(ev: EventoGlobal | null | undefined): EfectosGlobal {
  return { horda: ev?.horda ?? 1, botin: ev?.botin ?? 1, rareza: ev?.rareza ?? 1, fiereza: ev?.fiereza ?? 1, manada: ev?.manada ?? 0, repoblar: ev?.repoblar ?? 1 };
}
