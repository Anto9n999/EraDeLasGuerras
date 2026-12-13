// v1.8: aspecto del castillo por nivel (15 niveles, 3 por era) y rango de nobleza del soberano.
// El Rey empieza de hidalgo (el rango más bajo) y asciende al mejorar el castillo hasta ser Rey; su aspecto de Rey cambia
// con las eras; y con suficiente dominio del territorio se corona Emperador. Lógica pura (sin DOM).
export const NOMBRES_CASTILLO = [
  'Campamento tribal', 'Fortín de troncos', 'Ciudadela de madera',
  'Torre de piedra', 'Castillo de hierro', 'Fortaleza real',
  'Castillo de vapor', 'Ciudadela de latón', 'Palacio de engranajes',
  'Fortaleza industrial', 'Ciudadela de acero', 'Gran palacio de hierro',
  'Palacio de éter', 'Ciudadela de cristal', 'Trono del Éter',
];
export const nombreCastillo = (nivel: number) => NOMBRES_CASTILLO[Math.max(0, Math.min(14, nivel - 1))];
/** Era del aspecto del castillo (1-5). */
export const eraCastillo = (nivel: number) => Math.floor((Math.max(1, Math.min(15, nivel)) - 1) / 3) + 1;
/** Variante dentro de la era (0, 1 o 2). */
export const subnivelCastillo = (nivel: number) => (Math.max(1, Math.min(15, nivel)) - 1) % 3;

export interface Rango { id: string; titulo: string; skin: number; /** nivel de castillo desde el que se tiene */ desde: number }
/** Rangos de nobleza por nivel de castillo, hasta llegar a Rey. */
export const NOBLEZA: Rango[] = [
  { id: 'hidalgo', titulo: 'Hidalgo', skin: 0, desde: 1 },
  { id: 'caballero', titulo: 'Caballero', skin: 1, desde: 2 },
  { id: 'baron', titulo: 'Barón', skin: 2, desde: 3 },
  { id: 'conde', titulo: 'Conde', skin: 3, desde: 4 },
  { id: 'duque', titulo: 'Duque', skin: 4, desde: 5 },
];
export const NIVEL_REY = 6;
export const NIVEL_EMPERADOR = 10;
/** Puntos de dominio que hacen falta para ser Emperador. */
export const CONTROL_EMPERADOR = 8;
export const SKIN_EMPERADOR = 9;
export const NUM_SKINS_REY = 10;
/** Puntos de dominio del territorio: poblados vencidos bajo tu influencia, imperios aliados (doble) y colonias propias. */
export const controlTerritorio = (p: { poblados: number; alianzas: number; colonias: number }) => p.poblados + 2 * p.alianzas + p.colonias;

export function rangoDe(nivel: number, era: number, control: number): Rango {
  if (nivel >= NIVEL_EMPERADOR && control >= CONTROL_EMPERADOR) return { id: 'emperador', titulo: 'Emperador', skin: SKIN_EMPERADOR, desde: NIVEL_EMPERADOR };
  if (nivel >= NIVEL_REY) {
    const e = Math.max(2, Math.min(5, era));
    return { id: 'rey', titulo: 'Rey', skin: 3 + e, desde: NIVEL_REY };
  }
  return [...NOBLEZA].reverse().find((r) => nivel >= r.desde)!;
}
/** Qué falta para el siguiente título (texto para el jugador), o null si ya es Emperador. */
export function proximoRango(nivel: number, control: number): string | null {
  if (nivel < NIVEL_REY) { const sig = NOBLEZA.find((r) => r.desde > nivel); return `Sube el castillo a nivel ${sig ? sig.desde : NIVEL_REY} para ser ${sig ? sig.titulo : 'Rey'}.`; }
  if (nivel < NIVEL_EMPERADOR) return `Para ser Emperador: castillo nivel ${NIVEL_EMPERADOR} y ${CONTROL_EMPERADOR} puntos de dominio.`;
  if (control < CONTROL_EMPERADOR) return `Para ser Emperador te faltan ${CONTROL_EMPERADOR - control} puntos de dominio (poblados en tu influencia, alianzas ×2, colonias).`;
  return null;
}
