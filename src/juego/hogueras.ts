// v0.99.301: HOGUERAS DE CAMPAMENTO del modo Rey. Si el Rey se queda quieto un rato lejos de la ciudad, herido o de noche y con
// madera en el almacén, enciende una hoguera: cura y devuelve el aliento a quien esté cerca, alumbra y crepita un par de minutos.
export const ESPERA_S = 3;        // quieto este tiempo antes de encenderla
export const COSTE_MADERA = 3;
export const DURA_S = 120;
export const RADIO = 4;           // casillas: cura a quien esté dentro
export const CURA_POR_S = 0.025;  // fracción de la vida máxima por segundo
export const DIST_CIUDAD = 25;    // más cerca de la ciudad no hace falta acampar
export const DIST_ENTRE = 10;     // sin hogueras pegadas
export const MAX_HOGUERAS = 3;
export interface Hoguera { x: number; y: number; t: number }
export interface Situacion { quietoS: number; madera: number; distCiudad: number; vida: number; vidaMax: number; noche: boolean; enAgua: boolean; x: number; y: number; /** dentro de tu castillo */ bajoTecho?: boolean; /** enemigos cerca */ peligro?: boolean }

/** ¿Debe encender una hoguera ahora? Devuelve el motivo para no hacerlo, o null si sí. */
export function motivoNo(s: Situacion, hogueras: readonly Hoguera[]): string | null {
  if (s.quietoS < ESPERA_S) return 'se mueve';
  if (s.enAgua) return 'agua';
  if (s.bajoTecho) return 'dentro de casa';
  if (s.peligro) return 'hay enemigos cerca';
  if (s.distCiudad < DIST_CIUDAD) return 'cerca de la ciudad';
  if (s.madera < COSTE_MADERA) return 'sin madera';
  if (!s.noche && s.vida >= s.vidaMax * 0.95) return 'no lo necesita';
  if (hogueras.length >= MAX_HOGUERAS) return 'demasiadas';
  if (hogueras.some((h) => Math.hypot(h.x - s.x, h.y - s.y) < DIST_ENTRE)) return 'ya hay una cerca';
  return null;
}
export const cerca = (h: Hoguera, x: number, y: number) => Math.hypot(h.x - x, h.y - y) <= RADIO;
/** Avanza el tiempo: las apagadas desaparecen. */
export const tick = (hogueras: Hoguera[], dt: number): Hoguera[] => hogueras.map((h) => ({ ...h, t: h.t - dt })).filter((h) => h.t > 0);
/** Vida que recupera quien está junto a alguna hoguera en `dt` segundos. */
export const cura = (hogueras: readonly Hoguera[], x: number, y: number, vidaMax: number, dt: number) => (hogueras.some((h) => cerca(h, x, y)) ? vidaMax * CURA_POR_S * dt : 0);
