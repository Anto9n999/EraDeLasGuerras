// v0.99.3 «Peticiones del pueblo». De vez en cuando un vecino con nombre se presenta ante el Rey en nombre de su barrio
// y pide algo CONCRETO que la ciudad necesita de verdad (sale del diagnóstico de balance.ts): una granja si se pasa
// hambre, casas si no cabe nadie, una fuente si las casas no tienen agua cerca… Tiene plazo. Si cumples, el pueblo
// te paga y se pone contento un buen rato; si no, se decepciona un poco. Así el jugador siempre tiene un objetivo
// pequeño y con sentido mientras construye. Lógica pura (sin DOM).
import * as E from './economia';
import type { Economia, TipoEd } from './economia';
import type { Diagnostico } from './balance';

export interface Peticion {
  diag: Diagnostico['id'];
  /** cualquiera de estos edificios (terminado) cumple la petición */
  tipos: TipoEd[];
  /** cuántos había terminados al pedirlo */
  base: number;
  quien: string; icono: string; texto: string;
  /** segundos que quedan y plazo total */
  t: number; plazo: number;
  oro: number; xp: number;
}
export interface Estado {
  actual: Peticion | null;
  /** segundos hasta la próxima petición */
  espera: number;
  cumplidas: number; falladas: number;
  /** ánimo extra (+ o −) que dura `animoT` segundos */
  animo: number; animoT: number;
  ultima?: Diagnostico['id'];
  /** la última que se cumplió o falló (para el aviso) */
  previa?: Peticion;
}
export const PLAZO = 600; // 10 min
export const ESPERA_PRIMERA = 180;
export const ANIMO_BIEN = 10, ANIMO_BIEN_T = 480, ANIMO_MAL = -5, ANIMO_MAL_T = 300;

export const nuevo = (): Estado => ({ actual: null, espera: ESPERA_PRIMERA, cumplidas: 0, falladas: 0, animo: 0, animoT: 0 });
export function normalizar(x: Partial<Estado> | undefined | null): Estado {
  const n = nuevo();
  if (!x || typeof x !== 'object') return n;
  return { ...n, ...x, actual: x.actual && Array.isArray(x.actual.tipos) ? x.actual : null };
}

const FEM = new Set<TipoEd>(['fuente', 'torre']);
/** «una granja», «un almacén», «unos baños de vapor» */
/** v0.99.495 (H015): si ya hay uno, el vecino pide «otra cantera», no «una cantera» */
export const otro = (t: TipoEd, e: Pick<Economia, 'edificios'>): string => { const s = conArticulo(t); return e.edificios.some((b) => b.tipo === t) ? s.replace(/^un(a|os)? /, (_, f) => `otr${f ?? 'o'} `) : s; };
export function conArticulo(t: TipoEd): string {
  const nom = E.DEF[t].nombre, pal = nom.split(' ')[0];
  const art = /s$/.test(pal) ? 'unos' : FEM.has(t) || /a$/.test(pal) ? 'una' : 'un';
  return `${art} ${nom.charAt(0).toLowerCase()}${nom.slice(1)}`;
}

const esFem = (t: TipoEd) => FEM.has(t) || /as?$/.test(E.DEF[t].nombre.split(' ')[0]);
/** v0.99.438: «la granja», «el almacén», «los baños de vapor» */
export function conEl(t: TipoEd): string {
  const nom = E.DEF[t].nombre, pl = /s$/.test(nom.split(' ')[0]);
  return `${esFem(t) ? (pl ? 'las' : 'la') : pl ? 'los' : 'el'} ${nom.charAt(0).toLowerCase()}${nom.slice(1)}`;
}
/** «a la granja», «al almacén» / «de la granja», «del almacén» */
export const conA = (t: TipoEd) => `a ${conEl(t)}`.replace(/^a el /, 'al ');
export const conDe = (t: TipoEd) => `de ${conEl(t)}`.replace(/^de el /, 'del ');
/** Terminación del participio: reducid + «o», «a», «os», «as» */
export const terminacion = (t: TipoEd) => (esFem(t) ? 'a' : 'o') + (/s$/.test(E.DEF[t].nombre.split(' ')[0]) ? 's' : '');

/** Edificios terminados (de la ciudad, no colonias) de alguno de esos tipos. */
export const contar = (e: Economia, tipos: TipoEd[]) => e.edificios.filter((b) => tipos.includes(b.tipo) && b.obra <= 0 && b.colonia === undefined).length;

type Frase = (ed: string) => string;
const FRASES: Record<Diagnostico['id'], Frase[]> = {
  comida: [(ed) => `Majestad, en mi barrio pasamos hambre. ¿Podríais construir ${ed}?`, (ed) => `Los graneros se vacían, Majestad. El pueblo pide ${ed}.`],
  vivienda: [(ed) => `Mis primos quieren venir a vivir aquí, Majestad, pero no caben. Hace falta ${ed}.`, (ed) => `Hay familias durmiendo al raso fuera de la muralla. Pedimos ${ed}.`],
  trabajo: [(ed) => `Hay vecinos parados, Majestad. Con ${ed} tendrían trabajo.`, (ed) => `Estamos mano sobre mano, Majestad. El gremio pide ${ed} para trabajar.`],
  felicidad: [(ed) => `La gente está triste, Majestad. Un poco de alegría: ¡${ed}!`, (ed) => `Aquí no hay nada que hacer después del trabajo. ¿Y si hubiera ${ed}?`],
  lena: [(ed) => `¡Nos congelamos, Majestad! Pedimos ${ed} para tener leña.`, (ed) => `Este invierno es crudo. Sin ${ed} no habrá leña para todos.`],
  almacen: [(ed) => `Se está tirando lo que sobra, Majestad: no cabe más. Pedimos ${ed}.`, (ed) => `Los carros esperan sin poder descargar. Hace falta ${ed}.`],
  piedra: [(ed) => `Falta piedra para las obras del castillo, Majestad. Con ${ed} podríamos comprarla.`],
  servicios: [(ed) => `Las casas de nuestra calle piden ${ed} cerca, Majestad. Subirían de categoría.`, (ed) => `En el barrio echamos de menos ${ed}. ¿Lo pondríais cerca de las casas?`],
};
const FALTAN_MANOS: Frase[] = [(ed) => `Faltan brazos en los talleres, Majestad. Con ${ed} más vendrían trabajadores.`];
const ICONO: Record<Diagnostico['id'], string> = { comida: '🍞', vivienda: '🏠', trabajo: '👷', felicidad: '🎉', lena: '🔥', almacen: '📦', piedra: '🪨', servicios: '🏘' };

/**
 * Crea una petición a partir del diagnóstico (el problema más urgente que tenga solución construible ya).
 * `posible(t)` dice si el jugador puede construir ese tipo ahora. Devuelve null si la ciudad va bien.
 */
export function crear(est: Estado, ds: Diagnostico[], e: Economia, posible: (t: TipoEd) => boolean, quien: string, tier: number, r: number): Peticion | null {
  const candidatos = ds.filter((d) => d.nivel !== 'bien' && d.sugiere.some(posible));
  // si se puede, no repetir la misma petición dos veces seguidas
  const d = candidatos.find((x) => x.id !== est.ultima) ?? candidatos[0];
  if (!d) return null;
  const tipos = [...new Set(d.sugiere.filter(posible))];
  const fr = d.id === 'trabajo' && tipos[0] === 'casa' ? FALTAN_MANOS : FRASES[d.id], txt = fr[Math.floor(r * fr.length) % fr.length](otro(tipos[0], e));
  const urgente = d.nivel === 'mal';
  return { diag: d.id, tipos, base: contar(e, tipos), quien, icono: ICONO[d.id], texto: txt, t: PLAZO, plazo: PLAZO,
    oro: Math.round((urgente ? 60 : 40) * Math.max(1, tier)), xp: urgente ? 30 : 20 };
}

export type Resultado = 'cumplida' | 'fallada' | null;
/** Avanza el reloj. Devuelve si la petición actual se ha cumplido o se ha pasado el plazo. */
export function tick(est: Estado, e: Economia, dt: number): Resultado {
  if (est.animoT > 0) { est.animoT = Math.max(0, est.animoT - dt); if (!est.animoT) est.animo = 0; }
  const p = est.actual;
  if (!p) { est.espera = Math.max(0, est.espera - dt); return null; }
  if (contar(e, p.tipos) > p.base) {
    est.actual = null; est.cumplidas++; est.ultima = p.diag; est.previa = p;
    est.animo = ANIMO_BIEN; est.animoT = ANIMO_BIEN_T; est.espera = 300 + (est.cumplidas % 3) * 60;
    return 'cumplida';
  }
  p.t -= dt;
  if (p.t <= 0) {
    est.actual = null; est.falladas++; est.ultima = p.diag; est.previa = p;
    est.animo = ANIMO_MAL; est.animoT = ANIMO_MAL_T; est.espera = 360;
    return 'fallada';
  }
  return null;
}
/** ¿Toca que alguien venga a pedir algo? */
export const toca = (est: Estado) => !est.actual && est.espera <= 0;
/** Ánimo extra que da (o quita) la última petición. */
export const animoExtra = (est: Estado) => (est.animoT > 0 ? est.animo : 0);
/** «9:41» */
export const reloj = (s: number) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;
