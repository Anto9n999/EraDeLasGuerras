/** v0.99.260 (petición del usuario, PLAN Z2 «después»): PUERTOS LIBRES y PIRATAS CON REPUTACIÓN.
 *  - Puertos libres: ciudades comerciales neutrales en algunas islas vírgenes del Poniente (no se pueden colonizar).
 *    Se entra con el barco (E). Mercado de coral, capitán mercenario (un fragmento de la Carta de Mareas por puerto),
 *    médico de a bordo, tributo a la Hermandad y patente de corso.
 *  - Reputación con los piratas: dos medidas. TEMOR (lo que les pegas: hundir flotas, tomar guaridas, secuestrar)
 *    y RESPETO (cómo los tratas: comerciar, pagar tributo y liberar presos suben; interrogar y secuestrar bajan).
 *    Temido: los corsarios te atacan la mitad de veces. Odiado (respeto muy bajo): te buscan más y los puertos te
 *    cobran más (o te cierran la puerta). Respetado: descuento en los puertos. Respetado y temido: te CONTRATAN
 *    (patente de corso): los corsarios no te atacan y sacas más botín de las islas. */
import type { Isla } from '../mundo/mundo';

const h = (i: number, j: number, s: number) => { const v = Math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
export const esPuertoLibre = (l: Isla) => l.tipo === 'virgen' && !l.pueblo && h(l.i, l.j, 9101) < 0.75;
const NOMBRES = ['Puerto Franco', 'Bahía de los Tratos', 'Ancla Libre', 'Mercado de la Marea', 'Cala del Contrabando', 'Puerto Neutral', 'Muelle de las Banderas', 'Rada de la Hermandad'];
export const nombrePuerto = (l: Isla) => NOMBRES[Math.floor(h(l.i, l.j, 9102) * NOMBRES.length)] + ' de ' + l.nombre.replace(/^Isla /, '');
export const RADIO_PUERTO = 25;

export interface Reputacion { temor: number; respeto: number; patente: number; capitanes: string[] }
export const nuevo = (): Reputacion => ({ temor: 0, respeto: 0, patente: 0, capitanes: [] });
export function normalizar(x?: Partial<Reputacion> | null): Reputacion { const e = { ...nuevo(), ...(x ?? {}) }; e.capitanes = e.capitanes ?? []; return e; }
export type Suceso = 'hundir' | 'guarida' | 'secuestro' | 'interrogar' | 'liberar' | 'comerciar' | 'tributo';
export const SUCESOS: Record<Suceso, { temor: number; respeto: number }> = {
  hundir: { temor: 4, respeto: -1 }, guarida: { temor: 5, respeto: -2 }, secuestro: { temor: 6, respeto: -3 }, interrogar: { temor: 2, respeto: -4 },
  liberar: { temor: -2, respeto: 6 }, comerciar: { temor: 0, respeto: 2 }, tributo: { temor: -1, respeto: 8 },
};
const lim = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export function aplicar(r: Reputacion, s: Suceso) { r.temor = lim(r.temor + SUCESOS[s].temor, 0, 100); r.respeto = lim(r.respeto + SUCESOS[s].respeto, -100, 100); }
/** El temor se olvida poco a poco (1 punto cada 2 min); la patente se gasta. */
export function tick(r: Reputacion, dt: number) { r.temor = Math.max(0, r.temor - dt / 120); r.patente = Math.max(0, r.patente - dt); }
export type Fama = 'corsario' | 'temido' | 'respetado' | 'odiado' | 'desconocido';
export function fama(r: Reputacion): Fama {
  if (r.patente > 0) return 'corsario';
  if (r.respeto <= -40) return 'odiado';
  if (r.temor >= 50) return 'temido';
  if (r.respeto >= 40) return 'respetado';
  return 'desconocido';
}
export const TEXTO_FAMA: Record<Fama, string> = {
  corsario: 'Corsario con patente: los piratas no te atacan y sacas un 25 % más de botín en las islas.',
  temido: 'Te temen: los corsarios te atacan la mitad de veces.',
  respetado: 'Te respetan: un 20 % de descuento en los puertos libres.',
  odiado: 'Te odian: los corsarios te buscan más a menudo y los puertos te cobran un 30 % más.',
  desconocido: 'Los piratas aún no saben qué pensar de ti.',
};
/** Multiplicador del tiempo entre ataques corsarios (Infinity = no atacan). */
export function esperaCorsarios(r: Reputacion): number { const f = fama(r); return f === 'corsario' ? Infinity : f === 'temido' ? 2 : f === 'odiado' ? 0.6 : 1; }
export const botinIslas = (r: Reputacion) => (r.patente > 0 ? 1.25 : 1);
export function precio(r: Reputacion, base: number): number { return Math.round(base * (r.respeto >= 40 ? 0.8 : r.respeto <= -40 ? 1.3 : 1)); }
export const cerrado = (r: Reputacion) => r.respeto <= -70;
export const PATENTE = { oro: 600, dura: 30 * 60 } as const;
export function motivoNoPatente(r: Reputacion): string | null {
  if (r.patente > 0) return 'Ya tienes patente de corso.';
  if (r.respeto < 50 || r.temor < 30) return 'Te contratan solo si te respetan (50) y te temen (30).';
  return null;
}
export interface Oferta { id: 'mapa' | 'coral' | 'capitan' | 'medico' | 'tributo' | 'patente'; nombre: string; oro: number; texto: string }
export const OFERTAS: Oferta[] = [
  { id: 'mapa', nombre: 'Mapa de naufragio', oro: 250, texto: 'Lleva a un pecio hundido con tesoro (bajan los buzos de la Escuela de Capitanes).' },
  { id: 'coral', nombre: 'Comprar 5 de coral', oro: 140, texto: 'Coral vivo del mercado, para el Molino de coral.' },
  { id: 'capitan', nombre: 'Contratar un capitán mercenario', oro: 450, texto: 'Te vende su trozo de la Carta de Mareas (uno por puerto).' },
  { id: 'medico', nombre: 'Médico de a bordo', oro: 60, texto: 'Cura del todo al Rey.' },
  { id: 'tributo', nombre: 'Pagar tributo a la Hermandad', oro: 150, texto: 'Sube el respeto de los piratas.' },
  { id: 'patente', nombre: 'Patente de corso', oro: PATENTE.oro, texto: 'Los piratas te contratan durante 30 min.' },
];
