/** v0.99.181: los bosques se recuperan... o desaparecen (mapa mental: «si talas sin replantar se pierde; guardabosques»).
 *  Un tocón rebrota según cuánto se ha talado a su alrededor: poco → rebrota normal; mucho → tarda más;
 *  casi todo → el bosque se PIERDE (no rebrota nunca) salvo que un aserradero con VIVERO del guardabosques
 *  replante cerca. Se puede prevenir: tala con cabeza o pon un vivero antes. Módulo puro. */
export const REBROTE_BASE = 20 * 60 * 1000;
/** Radio (casillas) para medir lo talado alrededor de un tocón, y alcance del vivero. */
export const RADIO_TALA = 4, RADIO_VIVERO = 9;
/** Fracción de árboles talados alrededor a partir de la que el bosque sufre, y a partir de la que se pierde. */
export const SUFRE = 0.5, PIERDE = 0.8;
export const COSTE_VIVERO = { madera: 120, comida: 60, oro: 40 } as const;
/** Densidad de tala: tocones / (tocones + árboles vivos). 0 si no hay nada. */
export const densidad = (tocones: number, vivos: number) => (tocones + vivos > 0 ? tocones / (tocones + vivos) : 0);
/** Milisegundos que tarda un tocón en rebrotar (Infinity = bosque perdido). */
export function tiempoRebrote(d: number, vivero: boolean): number {
  if (vivero) return REBROTE_BASE * 0.6;
  if (d >= PIERDE) return Infinity;
  if (d >= SUFRE) return REBROTE_BASE * 2.5;
  return REBROTE_BASE;
}
export type EstadoBosque = 'sano' | 'sufre' | 'perdido' | 'vivero';
export function estadoBosque(d: number, vivero: boolean): EstadoBosque {
  return vivero ? 'vivero' : d >= PIERDE ? 'perdido' : d >= SUFRE ? 'sufre' : 'sano';
}
export const TEXTO_BOSQUE: Record<EstadoBosque, string> = {
  sano: '🌲 Bosque sano: lo talado rebrota en unos 20 min.',
  sufre: '🪓 Bosque castigado: más de la mitad talado, rebrota muy despacio.',
  perdido: '🏜 Bosque perdido: casi todo talado y no rebrotará solo. Pon un vivero del guardabosques.',
  vivero: '🌱 Vivero del guardabosques: replanta lo talado y rebrota más rápido.',
};
