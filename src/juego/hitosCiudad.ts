// v0.99.55 — HITOS DE LA CIUDAD (para que crecer la ciudad dé alegría): al llegar a ciertos vecinos la ciudad cambia
// de rango (Caserío → Poblado → Aldea → … → Capital del mundo), hay fiesta y el pueblo te hace un regalo. Lógica pura.
import type { Coste } from './economia';

export interface HitoCiudad { pob: number; rango: string; premio: Coste; frase: string }
export const HITOS: HitoCiudad[] = [ // mismas cifras que las medallas de ciudad (medallas.ts); el rango que se enseña es el del hito (arbolSaber.ts)
  { pob: 15, rango: 'Poblado', premio: { madera: 60, piedra: 30 }, frase: 'Ya no sois cuatro chozas: los vecinos levantan un mayo en la plaza.' },
  { pob: 30, rango: 'Aldea', premio: { madera: 100, piedra: 60, oro: 40 }, frase: 'Llegan buhoneros de lejos: tu aldea sale en los mapas.' },
  { pob: 60, rango: 'Pueblo', premio: { piedra: 120, hierro: 50, oro: 80 }, frase: 'Las campanas repican: ¡un pueblo hecho y derecho!' },
  { pob: 100, rango: 'Villa', premio: { piedra: 200, hierro: 100, oro: 160 }, frase: 'Los gremios te entregan las llaves de la villa.' },
  { pob: 250, rango: 'Gran ciudad', premio: { hierro: 250, carbon: 150, oro: 400 }, frase: 'Fuegos artificiales sobre los tejados: la gente baila en las calles.' },
  { pob: 500, rango: 'Capital del reino', premio: { carbon: 300, laton: 150, oro: 800 }, frase: 'Tus calles no duermen: eres la envidia de los demás reinos.' },
  { pob: 1000, rango: 'Capital del mundo', premio: { acero: 300, eter: 80, oro: 1500 }, frase: 'Embajadores de todo el mundo vienen a ver tu capital.' },
];
/** Rango actual según los hitos ya cumplidos (0 = Caserío). */
export const rango = (hechos: number) => (hechos <= 0 ? 'Caserío' : HITOS[Math.min(hechos, HITOS.length) - 1].rango);
/** Hitos que se cumplen ahora con esta población (los que pasan de `hechos`). */
export function nuevos(pob: number, hechos: number): HitoCiudad[] {
  const out: HitoCiudad[] = [];
  for (let i = Math.max(0, hechos); i < HITOS.length && pob >= HITOS[i].pob; i++) out.push(HITOS[i]);
  return out;
}
/** Lo que falta para el siguiente rango (null si ya es el último). */
export const siguiente = (hechos: number) => HITOS[hechos] ?? null;
