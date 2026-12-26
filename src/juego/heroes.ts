import type { Blason } from './blason';
// v0.27: EL REY Y SUS HÉROES. Experiencia y nivel del Rey (con títulos), equipo, aspecto (corona, capa, estandarte),
// héroes que le acompañan con auras que mejoran al ejército, y el linaje: si el Rey cae, reina su heredero.
import type { Coste } from './economia';
import type { Mochila } from './flora';
import { PIEZAS } from './armeria';
import { PIEZAS_REY } from './arsenalRey';
import { ESCUDO, PARTE_CORTA, PARTE_CUCHILLO, type HuecoRey } from './equipoRey';

export interface Aspecto extends Blason { capa: string; corona: 'oro' | 'hierro' | 'laton' | 'eter'; estandarte: string; /** v0.99.235: creador de personaje */ peinado?: string; barba?: string; marca?: string; ojos?: string; complemento?: string; /** -2 (muy bajo) … 2 (muy alto) */ altura?: number }
export interface Linaje { dinastia: string; nombre: string; generacion: number; /** el número que lleva su nombre, cuando un hijo con nombre propio heredó la corona (si no, la generación) */ orden?: number; /** v0.99.234: nombre del imperio y de la capital elegidos al empezar */ imperio?: string; capital?: string; bautizado?: boolean }
export interface DatosRey {
  /** v0.99.222: zona más lejana a la que ha llegado (1-4; armas de efecto) */
  zonaMax?: number;
  xp: number; aspecto: Aspecto; equipo: { arma: IdEquipo | null; armadura: IdEquipo | null; amuleto: IdEquipo | null; /** v0.99.212 */ corta?: IdEquipo | null; cuchillo?: IdEquipo | null; escudo?: string | null };
  /** v0.99.212: escudos forjados */ escudos?: string[];
  linaje: Linaje; heroes: { tipo: IdHeroe; caido: number }[]; gritoCd: number;
  /** v0.92: piezas ya forjadas (se puede volver a ponerlas gratis) */ forjadas?: string[];
  /** v0.99.243: padre y madre elegidos al empezar (padres.ts) */ padres?: import('./padres').Origen; /** v0.99.496 (H506): el don del Rey que heredó */ don?: import('./padres').Don;
  /** v0.99.459: ya se ha pasado por el creador de personaje */ creado?: boolean;
}
export const nuevoRey = (): DatosRey => ({
  xp: 0, aspecto: { capa: '#b8322e', corona: 'oro', estandarte: '#b8322e' }, equipo: { arma: null, armadura: null, amuleto: null },
  linaje: { dinastia: 'Escama', nombre: 'Aldric', generacion: 1 }, heroes: [], gritoCd: 0,
});

// ---------------- nivel y títulos ----------------
export const NIVEL_MAX = 20;
/** XP total para llegar a un nivel (el 1 es gratis). */
export const xpPara = (n: number) => Math.round(60 * (n - 1) * (n - 1) + 40 * (n - 1));
export function nivelDe(xp: number) { let n = 1; while (n < NIVEL_MAX && xp >= xpPara(n + 1)) n++; return n; }
export const TITULOS: [number, string][] = [[1, 'Caudillo'], [3, 'Señor de la guerra'], [6, 'Rey'], [10, 'Gran Rey'], [15, 'Emperador'], [20, 'Leyenda viva']];
export const tituloDe = (n: number) => [...TITULOS].reverse().find(([m]) => n >= m)![1];
/** Bonos por nivel: +6 de vida y +1 de ataque cada nivel. */
export const bonoNivel = (n: number) => ({ vida: 6 * (n - 1), ataque: n - 1 });
/** XP que da cada enemigo abatido (según su vida). */
export const xpDe = (vidaEnemigo: number) => Math.max(1, Math.ceil(vidaEnemigo / 30));

// ---------------- equipo ----------------
/** Las piezas de siempre más las de la armería de trofeos (v0.92: armeria.ts). */
export type IdEquipo = string;
export interface DefEquipo { hueco: 'arma' | 'armadura' | 'amuleto'; nombre: string; desc: string; nivel: number; coste: Coste; ataque?: number; vida?: number; vel?: number; oro?: number; /** v0.52: trofeos de bestias que hacen falta (de la mochila) */ trofeos?: Mochila }
const EQUIPO_BASE: Record<string, DefEquipo> = {
  // v0.52: equipo de trofeos de bestias (escamas, colmillos, fósiles, ámbar)
  lanza_colmillo: { hueco: 'arma', nombre: 'Lanza de colmillos', desc: '+6 de ataque', nivel: 3, coste: { madera: 40, oro: 60 }, trofeos: { colmillo: 6 }, ataque: 6 },
  armadura_escamas: { hueco: 'armadura', nombre: 'Armadura de escamas', desc: '+70 de vida', nivel: 3, coste: { oro: 80 }, trofeos: { escama: 8, cuero: 2 }, vida: 70 },
  coraza_fosil: { hueco: 'armadura', nombre: 'Coraza de fósil', desc: '+160 de vida', nivel: 9, coste: { hierro: 100, oro: 300 }, trofeos: { fosil: 4, escama: 10 }, vida: 160 },
  amuleto_ambar: { hueco: 'amuleto', nombre: 'Amuleto de ámbar', desc: '+40 de vida y camina un 8 % más rápido', nivel: 5, coste: { oro: 150 }, trofeos: { ambar: 3 }, vida: 40, vel: 0.08 },
  espada_hierro: { hueco: 'arma', nombre: 'Espada de hierro', desc: '+4 de ataque', nivel: 1, coste: { hierro: 60, oro: 80 }, ataque: 4 },
  espada_laton: { hueco: 'arma', nombre: 'Espada de latón', desc: '+9 de ataque', nivel: 6, coste: { hierro: 150, laton: 60, oro: 300 }, ataque: 9 },
  hoja_eter: { hueco: 'arma', nombre: 'Hoja de éter', desc: '+18 de ataque', nivel: 12, coste: { laton: 150, eter: 60, oro: 900 }, ataque: 18 },
  cota: { hueco: 'armadura', nombre: 'Cota de malla', desc: '+40 de vida', nivel: 1, coste: { hierro: 80, oro: 60 }, vida: 40 },
  coraza_laton: { hueco: 'armadura', nombre: 'Coraza de latón', desc: '+100 de vida', nivel: 6, coste: { hierro: 200, laton: 80, oro: 300 }, vida: 100 },
  armadura_eter: { hueco: 'armadura', nombre: 'Armadura de éter', desc: '+220 de vida', nivel: 12, coste: { laton: 200, eter: 80, oro: 900 }, vida: 220 },
  amuleto_viento: { hueco: 'amuleto', nombre: 'Amuleto del viento', desc: 'camina un 12 % más rápido', nivel: 3, coste: { oro: 250 }, vel: 0.12 },
  amuleto_oro: { hueco: 'amuleto', nombre: 'Amuleto del mercader', desc: 'Tus vecinos pagan +10 % de impuestos', nivel: 4, coste: { oro: 400 }, oro: 0.1 },
  amuleto_vida: { hueco: 'amuleto', nombre: 'Amuleto de escama', desc: '+60 de vida', nivel: 8, coste: { oro: 600, comida: 300 }, vida: 60 },
};
export const EQUIPO: Record<IdEquipo, DefEquipo> = { ...EQUIPO_BASE, ...Object.fromEntries(PIEZAS.map((p) => [p.id, p])), ...Object.fromEntries(PIEZAS_REY.map((p) => [p.id, p])) }; // v0.99.64: arsenal del Rey
export const ORDEN_EQUIPO = Object.keys(EQUIPO).sort((a, b) => EQUIPO[a].nivel - EQUIPO[b].nivel) as IdEquipo[];
/** v0.99.496 (H027): lo mejor de lo que ya tiene guardado, hueco a hueco, si gana a lo que lleva (nunca le quita el escudo que lleva puesto; el amuleto, solo si no lleva ninguno). */
export function mejorGuardado(r: DatosRey, clase: (id: string) => 'larga' | 'corta' | 'cuchillo'): { hueco: HuecoRey; id: string }[] {
  const e = r.equipo, f = (r.forjadas ?? []).filter((id) => EQUIPO[id]), out: { hueco: HuecoRey; id: string }[] = [], usa = new Set<string>();
  const poner = (hueco: HuecoRey, puesto: string | null | undefined, vale: (id: string) => boolean, v: (id: string) => number) => {
    const m = f.filter((id) => !usa.has(id) && vale(id)).sort((a, b) => v(b) - v(a))[0], base = puesto && EQUIPO[puesto] && !usa.has(puesto) ? v(puesto) : 0;
    if (m && m !== puesto && v(m) > base) { out.push({ hueco, id: m }); usa.add(m); } else if (puesto) usa.add(puesto);
  };
  const at = (id: string) => EQUIPO[id].ataque ?? 0, arma = (id: string) => EQUIPO[id].hueco === 'arma';
  poner('larga', e.arma, (id) => arma(id) && clase(id) !== 'cuchillo' && !(e.escudo && clase(id) === 'larga'), at);
  poner('corta', e.corta, (id) => arma(id) && clase(id) === 'corta', at);
  poner('cuchillo', e.cuchillo, (id) => arma(id) && clase(id) === 'cuchillo', at);
  poner('armadura', e.armadura, (id) => EQUIPO[id].hueco === 'armadura', (id) => EQUIPO[id].vida ?? 0);
  if (!e.amuleto) poner('amuleto', null, (id) => EQUIPO[id].hueco === 'amuleto', (id) => EQUIPO[id].nivel + 1);
  return out;
}
/** Suma de bonos del equipo puesto. */
export function bonoEquipo(r: DatosRey) {
  const b = { ataque: 0, vida: 0, vel: 0, oro: 0 };
  for (const id of [r.equipo.arma, r.equipo.armadura, r.equipo.amuleto]) {
    if (!id) continue;
    const d = EQUIPO[id];
    b.ataque += d.ataque ?? 0; b.vida += d.vida ?? 0; b.vel += d.vel ?? 0; b.oro += d.oro ?? 0;
  }
  // v0.99.212: segunda arma, cuchillo y escudo (equipoRey.ts)
  for (const [id, parte] of [[r.equipo.corta, PARTE_CORTA], [r.equipo.cuchillo, PARTE_CUCHILLO]] as [string | null | undefined, number][]) if (id && EQUIPO[id]) b.ataque += Math.round((EQUIPO[id].ataque ?? 0) * parte);
  const es = r.equipo.escudo ? ESCUDO[r.equipo.escudo] : undefined;
  if (es) { b.vida += es.vida; b.vel += es.vel; }
  return b;
}

// ---------------- habilidad: grito de guerra ----------------
export const GRITO = { nivel: 3, dur: 12, cd: 60, bono: 0.3 };

// ---------------- héroes ----------------
export type IdHeroe = 'general' | 'domadora' | 'inventor';
export interface DefHeroe { nombre: string; desc: string; nivel: number; coste: Coste }
export const HEROE: Record<IdHeroe, DefHeroe> = {
  general: { nombre: 'General Varga', desc: 'Veterana de cien batallas: +15 % de ataque para tu ejército mientras te acompaña.', nivel: 4, coste: { comida: 300, hierro: 150, oro: 600 } },
  domadora: { nombre: 'Ixa la Domadora', desc: 'Domadora legendaria: las bestias que mandas al ejército tienen +25 % de vida y ataque.', nivel: 7, coste: { comida: 600, oro: 900 } },
  inventor: { nombre: 'Maese Tornillo', desc: 'Inventor genial: +12 % de producción en la ciudad y las obras van un 20 % más rápido.', nivel: 10, coste: { hierro: 300, laton: 120, oro: 1200 } },
};
export const ORDEN_HEROES = Object.keys(HEROE) as IdHeroe[];
/** Un héroe caído vuelve a los 3 minutos. */
export const REVIVIR_HEROE = 3 * 60 * 1000;
export const heroeActivo = (r: DatosRey | undefined, h: IdHeroe, ahora: number) => !!r?.heroes.some((x) => x.tipo === h && x.caido <= ahora);

// ---------------- linaje ----------------
const ROMANOS: [number, string][] = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
export function romano(n: number) { let s = ''; for (const [v, r] of ROMANOS) while (n >= v) { s += r; n -= v; } return s; }
export const nombreRey = (l: Linaje) => `${l.nombre} ${romano(l.orden ?? l.generacion)} de ${l.dinastia}`;
/** El Rey ha caído: reina su heredero (siguiente generación) y hereda el 80 % de la experiencia. */
/** `don`: el del hijo que hereda; sustituye al del Rey anterior (no se acumulan). */
export function heredar(r: DatosRey, hijo?: string, don?: import('./padres').Don) {
  const l = r.linaje; l.generacion++; if (don) r.don = don; else delete r.don;
  if (hijo && hijo !== l.nombre) { l.nombre = hijo; l.orden = 1; } else if (l.orden) l.orden++;
  r.xp = Math.floor(r.xp * 0.8);
  return nombreRey(r.linaje);
}
