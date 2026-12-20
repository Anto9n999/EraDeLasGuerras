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
  const n = p.capital ? 16 : [0, 14, 11, 9][p.anillo] ?? 9;
  const g = tropa(FACCION, n, () => 0.5);
  return p.capital ? [...g, 'guardia_topo', 'guardia_topo', 'emperador_topo'] : g;
}
/** Fuerza de sus soldados (Z5: la zona más dura). */
export const fuerza = (p: PlazaTopo) => (p.capital ? 1.35 : 1 + (3 - p.anillo) * 0.15);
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

// ---------------- v0.99.328: tributo, tregua y patrullas ----------------
/** Lo que pide el Emperador por una tregua (más cuanto menos le has quitado: si ya te teme, pide menos). */
export function costeTributo(topo: Record<string, number> | undefined, total: number): { oro: number; hierro: number } {
  const tomadas = Object.keys(topo ?? {}).length, f = Math.max(0.4, 1 - tomadas / Math.max(1, total));
  return { oro: Math.round(4000 * f), hierro: Math.round(400 * f) };
}
export const TREGUA_MIN = 20;
export const enTregua = (hasta: number | undefined, ahora: number) => !!hasta && hasta > ahora;
/** ¿Gobierna aún el Imperio? (cae con su capital) */
export const vivo = (topo: Record<string, number> | undefined) => !conquistada(topo, 'topo:0');
/** Las patrullas recorren los túneles del dominio topo (hasta 260 casillas fuera de su zona): una nueva cada pocos minutos. */
export const PATRULLA_MS = 3 * 60 * 1000, DOMINIO = 260;
export const ranuraPatrulla = (ahora: number) => Math.floor(ahora / PATRULLA_MS);
export function guardiaPatrulla(ranura: number): TipoU[] { return tropa(FACCION, 4 + (ranura % 3), () => ((ranura * 0.37) % 1)); }
/** Ángulo y distancia (desde el Rey) donde buscar sitio a la patrulla de esta ranura. */
export function rumboPatrulla(ranura: number): { ang: number; dist: number } { const h = Math.sin(ranura * 127.1) * 43758.5453; const u = h - Math.floor(h); return { ang: u * Math.PI * 2, dist: 26 + (ranura % 4) * 4 }; }
/** v0.99.329: fuerza de sus incursiones contra una colonia bajo tierra: más con más pueblos en pie y más cerca de la capital. */
export function multIncursion(dist: number, enPie: number, total: number): number {
  return Math.round((0.5 + 0.5 * (enPie / Math.max(1, total)) + Math.max(0, 1 - dist / 900) * 0.4) * 100) / 100; // v0.99.330: más suave (máx. 1,4)
}
