/** v0.99.459 (D020): niveles de dificultad. Una sola tabla que consultan las hordas, los robos, las desgracias y el daño al Rey.
 *  Se elige en Ajustes (o al crear una partida de Un jugador) y se puede cambiar cuando se quiera. En el mundo compartido, siempre Normal. */
export type IdDificultad = 'tranquilo' | 'normal' | 'dificil';
export interface Dificultad {
  nombre: string; desc: string;
  /** cuántos vienen en cada horda y cada cuánto (×) */ horda: number; entreHordas: number;
  /** lo fuerte que golpean las casas y el castillo (0,35 = normal) */ roban: number;
  /** probabilidad de incendios, crisis y calamidades (×) */ desgracias: number;
  /** lo rápido que crecen el fuego y la enfermedad (×) */ avance: number;
  /** daño que recibe el Rey (×) */ danoRey: number;
  /** ¿se puede perder la partida si el Rey muere sin familia? */ fin: boolean;
}
export const DIFICULTADES: Record<IdDificultad, Dificultad> = {
  tranquilo: { nombre: 'Tranquilo', desc: 'Hordas pequeñas y más separadas, golpes más flojos al castillo, pocas desgracias, y la partida nunca se acaba. Para construir a gusto.', horda: 0.6, entreHordas: 1.4, roban: 0.15, desgracias: 0.5, avance: 0.5, danoRey: 0.6, fin: false },
  normal: { nombre: 'Normal', desc: 'El juego tal como está pensado.', horda: 1, entreHordas: 1, roban: 0.35, desgracias: 1, avance: 1, danoRey: 1, fin: true },
  dificil: { nombre: 'Difícil', desc: 'Hordas mayores y más seguidas, golpes más fuertes al castillo, desgracias más duras, y el Rey aguanta menos.', horda: 1.35, entreHordas: 0.85, roban: 0.45, desgracias: 1.3, avance: 1.2, danoRey: 1.25, fin: true },
};
export const ORDEN_DIFICULTAD = Object.keys(DIFICULTADES) as IdDificultad[];
export const normalizarDif = (x: unknown): IdDificultad => (typeof x === 'string' && x in DIFICULTADES ? (x as IdDificultad) : 'normal');
/** lo que vale ahora: fuera de Un jugador, siempre Normal */
export const dificultad = (id: unknown, solo: boolean): Dificultad => DIFICULTADES[solo ? normalizarDif(id) : 'normal'];
/** cuánto dejan en los almacenes, juntando lo suave de las primeras hordas (fuerzaHorda.ts) con la dificultad */
export const dejaCon = (deja: number, d: Dificultad) => 1 - (1 - deja) * (d.roban / DIFICULTADES.normal.roban);
/** para las tiradas al azar («pasa si sale menos que p»): con ×0,5 pasa la mitad de veces */
export const azarCon = (d: Dificultad, azar: () => number = Math.random) => () => Math.min(0.999999, azar() / d.desgracias);
