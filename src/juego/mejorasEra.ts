// v1.0.0-rc.9 — Los edificios antiguos cambian de aspecto con la era Y mejoran de verdad.
// Todo lo que se ve en el dibujo (render/edificios.ts) corresponde a una mejora de aquí.
// El índice es la era - 1 (0 = Tribal ... 4 = Éter).
export type TipoMejorable = 'granja' | 'torre' | 'cuartel';

export const NOMBRES_ERA: Record<TipoMejorable, string[]> = {
  granja: ['Azada de hueso', 'Arado de hierro', 'Segadora de vapor', 'Tractor de carbón', 'Cultivo de éter'],
  torre: ['Arqueros de madera', 'Ballesta de torre', 'Mosquetes', 'Fusiles de repetición', 'Rayo de éter'],
  cuartel: ['Empalizada', 'Cuartel de piedra', 'Cuartel de vapor', 'Cuartel industrial', 'Cuartel de éter'],
};
/** Granja: multiplicador de comida. */
export const GRANJA_ERA = [1, 1.1, 1.25, 1.4, 1.6];
/** Torre de vigía: multiplicador de daño y casillas extra de alcance. */
export const TORRE_DANO = [1, 1.4, 2, 2.8, 4];
export const TORRE_ALCANCE = [0, 1, 2, 3, 4];
/** Cuartel: multiplicador del tiempo de entrenamiento (menos = más rápido). */
export const CUARTEL_TIEMPO = [1, 0.9, 0.8, 0.7, 0.6];

const idx = (era: number) => Math.min(4, Math.max(0, Math.floor(era) - 1));
export const multGranja = (era: number) => GRANJA_ERA[idx(era)];
export const danoTorre = (era: number) => TORRE_DANO[idx(era)];
export const alcanceTorre = (era: number) => TORRE_ALCANCE[idx(era)];
export const velEntreno = (era: number) => 1 / CUARTEL_TIEMPO[idx(era)];
/** Defensa extra que aporta cada torre contra asaltos de otros reyes. */
export const defensaTorreEra = (era: number) => 10 * idx(era);

/** Texto para el panel del edificio (null si no se mejora con la era). */
export function textoMejoraEra(tipo: string, era: number): string | null {
  const i = idx(era);
  switch (tipo) {
    case 'granja': return `${NOMBRES_ERA.granja[i]}: comida ×${GRANJA_ERA[i]}`;
    case 'torre': return `${NOMBRES_ERA.torre[i]}: daño ×${TORRE_DANO[i]}, alcance +${TORRE_ALCANCE[i]}`;
    case 'cuartel': return `${NOMBRES_ERA.cuartel[i]}: entrena ${Math.round((1 / CUARTEL_TIEMPO[i] - 1) * 100)} % más rápido`;
    default: return null;
  }
}
