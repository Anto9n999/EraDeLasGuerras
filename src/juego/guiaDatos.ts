// Lo que comparten las secciones «Ejército» y «Transporte» de la Guía del Jugador: cuándo llega cada cosa (mismas cuentas que la línea del
// tiempo) y cómo se ordena en filas. Los datos los ponen guiaMilitar.ts y guiaTransporte.ts; los pinta interfaz/filasVista.ts.
import type { TipoEd } from './economia';
import { ERA_POLAR, HITO_DE, HITOS, nombreEra, nuevo } from './arbolSaber';
import { minutosDe, textoMin } from './lineaTiempo';

export interface Llega { era: number; pob: number; min: number }
const de = (h: { era: number; pob: number }): Llega => ({ era: h.era, pob: h.pob, min: minutosDe(h.pob) });
/** Desde que se funda la ciudad. */
export const AL_EMPEZAR: Llega = { era: 1, pob: 0, min: 0 };
/** No va con el crecimiento: hay que ganárselo explorando el continente helado. */
export const EXPLORANDO: Llega = { era: ERA_POLAR, pob: Infinity, min: Infinity };
export const llegaEra = (era: number): Llega => (era <= 1 ? AL_EMPEZAR : era >= ERA_POLAR ? EXPLORANDO : de(HITOS.find((h) => h.era === era)!));
export function llegaEd(t: TipoEd): Llega { const id = 'ed:' + t, i = HITO_DE[id]; return i !== undefined ? de(HITOS[i]) : nuevo().ap.includes(id) ? AL_EMPEZAR : EXPLORANDO; }
/** Cuando ya se cumple todo a la vez: manda lo último que llega. */
export const juntas = (...l: Llega[]): Llega => l.reduce((a, b) => (b.pob > a.pob || (b.pob === a.pob && b.era > a.era) ? b : a), AL_EMPEZAR);
/** «Era Medieval, con 125 vecinos, hacia 1 h 50 min» */
export const textoLlega = (l: Llega) => (l.era >= ERA_POLAR ? `${nombreEra(ERA_POLAR)}, explorando el norte` : !l.pob ? 'Desde que fundas la ciudad' : `${nombreEra(l.era)}, con ${l.pob} vecinos, hacia ${l.min < 60 ? 'el minuto ' + Math.round(l.min) : textoMin(l.min)}`);

/** Una cosa de la guía (un dibujo que se toca). */
export interface Cosa {
  /** con prefijo: «tr:lancero», «ed:torre», «mo:arqueria», «li:tranvia»… (lo miran los tests: nada del juego puede faltar) */ id: string;
  clase: string; nombre: string; /** clave del dibujo (main.ts, fotoGuia) o «ico:nombre» de iconoUI */ foto: string;
  llega: Llega; /** qué más pide */ pide: string[]; texto: string;
  /** lo que hay que saber del Árbol para tenerlo ya (null: no se puede comprobar) */ sabe: string[] | null;
}
export interface Grupo { /** «Con la Arquería» (y al tocarlo, su ficha) */ cab?: Cosa; cosas: Cosa[] }
export interface Fila { id: string; era: number; nombre: string; llega: Llega; /** frase corta si no llega por vecinos */ nota?: string; grupos: Grupo[] }
export const cosasDe = (F: Fila[]): Cosa[] => F.flatMap((f) => f.grupos.flatMap((g) => [...(g.cab ? [g.cab] : []), ...g.cosas]));
const antes = (a: Llega, b: Llega) => (a.pob === b.pob ? a.era - b.era : a.pob < b.pob ? -1 : 1);
/** Filas por orden de llegada, y dentro de cada una, sus cosas también. La fila llega con lo primero nuevo que trae (los módulos de antes salen como título, pero no cuentan). */
export function ordenar(F: Fila[]): Fila[] {
  for (const f of F) { for (const g of f.grupos) g.cosas.sort((a, b) => antes(a.llega, b.llega)); f.llega = cosasDe([f]).map((c) => c.llega).filter((l) => l.era >= f.era).sort(antes)[0] ?? f.llega; }
  return F.filter((f) => cosasDe([f]).length).sort((a, b) => antes(a.llega, b.llega));
}
/** ¿Ya la tiene esta partida? */
export const yaTiene = (c: Cosa, x: { era: number; sabe: (id: string) => boolean }) => !!c.sabe && x.era >= Math.min(ERA_POLAR, c.llega.era) && c.sabe.every((id) => x.sabe(id));

/** Las primeras frases de una descripción larga, sin lo que la guía ya dice en otro sitio (dónde se hace, qué pide). */
export function breve(desc: string, tope = 130): string {
  const fr = desc.replace(/^Tier \d[^·]*· [^.]+\. /, '').replace(/^Edificio de la ERA POLAR(?: \(era 6\))?(?: \([^)]*\))?: /, '').split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚ¡¿])/).filter((f) => !/^(Se construye|Necesita|Entrena|Pide saberes|Una? por (ciudad|reino)|Uno por|Cambia con cada era|Lleva \d|Cada barco necesita)/.test(f));
  let s = ''; for (const f of fr) { if (s && s.length + f.length > tope) break; s += (s ? ' ' : '') + f; }
  s = (s || desc).replace(/[A-ZÁÉÍÓÚÑ]{4,}/g, (p) => p.toLowerCase()).replace(/×(\d+)\.(\d)/g, '×$1,$2');
  return s.replace(/(^|[.!?] )(\p{Ll})/gu, (_, a: string, b: string) => a + b.toUpperCase());
}
/** «Lancero, Arquero y 3 más» */
export const lista = (l: string[], max = 4) => (l.length <= max ? l.join(', ') : `${l.slice(0, max).join(', ')} y ${l.length - max} más`);
