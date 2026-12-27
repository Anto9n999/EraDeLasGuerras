/** v0.99.499 (viajes largos): VIAJAR CON GUÍA. Los reinos están a 12.000-52.000 casillas: de 1 a 4 horas a pie y media hora o más en el barco o el dragón
 *  más rápido, sin nada que hacer. Un guía lleva al Rey (y a la tropa que tiene al lado) cerca de donde pide la historia, o a un sitio en el que ya ha estado.
 *  Como el tren, pero desde cualquier parte. Para que no se abuse: ni peleando, ni con una horda anunciada o atacando, con un rato entre viajes y pagando la ida;
 *  y por el norte, las cuevas y el Poniente solo guía a quien ya ha llegado allí por su pie. Sin DOM. */
export interface Lugar { clave: string; nombre: string; x: number; y: number; /** más cerca que esto se va andando (si no, LEJOS) */ min?: number }
export type Zona = 'reinos' | 'norte' | 'cuevas' | 'poniente';
export interface Viajes { /** donde ya ha estado, lo último primero */ sitios: Lugar[]; zonas: Partial<Record<Zona, 1>>; /** segundos hasta poder volver a viajar */ espera: number }
export const nuevo = (): Viajes => ({ sitios: [], zonas: { reinos: 1 }, espera: 0 });
/** más cerca que esto se va andando · segundos entre viajes · sitios que se recuerdan */
export const LEJOS = 600, DESCANSO = 180, MAX_SITIOS = 24, CERCA = 80;
/** v0.99.525: las ciudades de otros reyes están desde a 480 casillas: también se viaja a las de al lado */
export const LEJOS_REY = 150;
export const lejos = (l: Lugar) => l.min ?? LEJOS;
export function normalizar(v?: Partial<Viajes>): Viajes {
  const n = (q: unknown): q is number => typeof q === 'number' && Number.isFinite(q);
  return { sitios: (Array.isArray(v?.sitios) ? v!.sitios : []).filter((s) => s && typeof s.clave === 'string' && typeof s.nombre === 'string' && n(s.x) && n(s.y)).slice(0, MAX_SITIOS), zonas: { reinos: 1, ...v?.zonas }, espera: n(v?.espera) ? Math.max(0, Math.min(DESCANSO, v!.espera!)) : 0 };
}
/** `ySup`: donde empiezan las cuevas */
export const zona = (x: number, y: number, ySup: number): Zona => (y >= ySup ? 'cuevas' : y < 0 ? 'norte' : x < 0 ? 'poniente' : 'reinos');
export function anotar(v: Viajes, l: Lugar) { v.sitios = [l, ...v.sitios.filter((s) => s.clave !== l.clave)].slice(0, MAX_SITIOS); }
export const conocido = (v: Viajes, clave: string) => v.sitios.some((s) => s.clave === clave);
export const SIN_GUIA = 'Ningún guía conoce esas tierras: la primera vez tienes que llegar tú.';
const redondo = (n: number) => Math.max(5, Math.round(n / 5) * 5);
/** oro del guía: volver a casa es gratis y a donde ya has estado (o a tus colonias), la mitad */
export const coste = (d: number, sabido: boolean, casa: boolean) => (casa ? 0 : redondo((d / 50) * (sabido ? 0.5 : 1)));
export interface CtxViaje { x: number; y: number; ySup: number; oro: number; muerto: boolean; navegando: boolean; pelea: boolean; /** hay una horda o un asedio encima */ atacan: boolean; /** la horda ya está anunciada */ anunciada: boolean; /** dentro de un interior, una mazmorra o disfrazado en una plaza */ dentro: boolean }
export function motivoNo(v: Viajes, l: Lugar, precio: number, c: CtxViaje): string | null {
  if (c.muerto) return 'El Rey se está recuperando.';
  if (c.dentro) return 'Sal primero de aquí.';
  if (c.pelea) return 'No se puede viajar con enemigos cerca.';
  if (c.atacan) return 'No se puede viajar con tu ciudad bajo ataque.';
  if (c.anunciada) return 'Viene una horda: ningún guía sale ahora.';
  if (c.navegando) return 'Desembarca primero.';
  if (Math.hypot(l.x - c.x, l.y - c.y) < lejos(l)) return 'Está cerca: ve por tu pie.';
  if (!v.zonas[zona(l.x, l.y, c.ySup)]) return SIN_GUIA;
  if (v.espera > 0 && l.clave !== 'casa') /* v0.99.501 (H072): a casa se vuelve siempre */ return `Acabas de viajar: espera ${v.espera > 90 ? `${Math.ceil(v.espera / 60)} min` : `${Math.ceil(v.espera)} s`}.`;
  if (c.oro < precio) return `El guía pide ${precio} de oro.`;
  return null;
}
