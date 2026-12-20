/** v0.99.327: EL GRAN IMPERIO TOPO (Z5, capa subterránea). Seres topo, reptil y hormiga que reinan las cuevas. Su capital,
 *  la Ciudadela de Hondura, está amurallada en la gran caverna del centro; a su alrededor, tres anillos de cámaras con PUEBLOS
 *  FORTÍN que hacen de 2.ª, 3.ª y 4.ª muralla: los túneles hacia dentro solo pasan por ellos (lo vigila un test del generador).
 *  Lógica pura: las posiciones salen de la capa subterránea (mundo/subterraneo.ts); el estado (qué está conquistado) va en estado.z5.topo. */
import type { TipoU } from './combate';
import { tropa } from './ejercitos';

export const NOMBRE = 'Gran Imperio Topo', GENTILICIO = 'los topos', FACCION = 'topo';
export const CAPITAL = 'Ciudadela de Hondura';
export const LEMA = 'Todo lo que hay bajo la roca es nuestro.';
/** Nombres de los pueblos fortín, del anillo de dentro (2.ª muralla) al de fuera (4.ª muralla). */
export const NOMBRES_PUEBLOS = [
  'Bastión de la Mandíbula', 'Fortín del Aguijón', 'Puerta de Ámbar', 'Atalaya de Quitina',
  'Fortín de la Raíz', 'Castro de Garra Honda', 'Fuerte del Túnel Negro', 'Bastión de la Reina Obrera', 'Torre del Hocico',
  'Fortín del Polvo', 'Castro de las Mil Patas', 'Muralla del Escarbo', 'Fuerte de la Cola Escamada', 'Fortín de la Grieta', 'Puesto de la Antena',
];
export interface PlazaTopo { clave: string; x: number; y: number; nombre: string; anillo: number; capital: boolean }
/** Capital y pueblos en coordenadas del mundo (y0 = fila del mundo donde empieza la capa subterránea). */
export function plazas(imp: { capital: { x: number; y: number }; pueblos: { x: number; y: number; anillo: number }[] }, y0: number): PlazaTopo[] {
  return [
    { clave: 'topo:0', x: imp.capital.x, y: imp.capital.y + y0, nombre: CAPITAL, anillo: 0, capital: true },
    ...imp.pueblos.map((p, i) => ({ clave: `topo:${i + 1}`, x: Math.floor(p.x) + 0.5, y: Math.floor(p.y) + y0 + 0.5, nombre: NOMBRES_PUEBLOS[i % NOMBRES_PUEBLOS.length], anillo: p.anillo, capital: false })),
  ];
}
export const conquistada = (topo: Record<string, number> | undefined, clave: string) => !!topo?.[clave];
/** Radio de la muralla de cada plaza (la capital es enorme). */
export const radio = (p: PlazaTopo) => (p.capital ? 30 : 28); // los pueblos: la muralla sigue el borde de su cámara y tapa los túneles
/** Guarnición: más soldados cuanto más dentro; la capital, además, con su Emperador. */
export function guarnicion(p: PlazaTopo): TipoU[] {
  const n = p.capital ? 22 : [0, 14, 11, 9][p.anillo] ?? 9;
  const g = tropa(FACCION, n, () => 0.5);
  return p.capital ? [...g, 'guardia_topo', 'guardia_topo', 'emperador_topo'] : g;
}
/** Fuerza de sus soldados (Z5: la zona más dura). */
export const fuerza = (p: PlazaTopo) => (p.capital ? 1.6 : 1 + (3 - p.anillo) * 0.15);
/** Premio al tomar la plaza. */
export function premio(p: PlazaTopo): { oro: number; hierro: number; piedra: number } {
  if (p.capital) return { oro: 20000, hierro: 3000, piedra: 4000 };
  const m = 3 - p.anillo; // los de dentro dan más
  return { oro: 2500 + m * 1500, hierro: 400 + m * 200, piedra: 600 };
}
export function textoConquista(p: PlazaTopo, todas: PlazaTopo[], topo: Record<string, number>): string {
  if (p.capital) return `Has tomado la ${CAPITAL}: el ${NOMBRE} se rinde y las cuevas son tuyas.`;
  const quedan = todas.filter((q) => !q.capital && !conquistada(topo, q.clave)).length;
  return `Has tomado ${p.nombre} (${p.anillo + 1}.ª muralla del ${NOMBRE}). Quedan ${quedan} pueblos fortín en pie.`;
}
