/** v0.99.256 (petición del usuario): LOS HIJOS DEL REY. Cada esposa da como mucho un hijo y una hija (el primero de sexo
 *  al azar, el segundo del otro). Lo buenos que salen depende de la madre: damas del pueblo < damas nobles < nobles
 *  rescatadas del Poniente < princesas de las Tierras Reinadas < princesas del norte.
 *  Hijos de madre NOBLE: valen para todo (oficiales, héroes, bodas). De madre PLEBEYA: solo para lo que no es guerra
 *  (bodas, y con la mitad de efecto). Los chicos nobles pueden ser OFICIALES del ejército o HÉROES (un héroe por esposa:
 *  su hijo). Hijos e hijas se casan para la diplomacia: con nobles, mercaderes, un reino vecino u otro jugador.
 *  (Nota interna: el heredero que toma la corona al morir el Rey NO es uno de estos hijos; eso va aparte.) */
import * as AM from './armasMazmorra';
import { CLAVES_DON, type ClaveBono, type Don } from './padres';
export type Destino = 'oficial' | 'heroe' | 'nobles' | 'mercaderes' | 'reino' | 'jugador';
/** v0.99.257: `bebe` = segundos de juego que le quedan de bebé (envuelto en su trapo, no se puede usar); a 0 ya tiene 18 años. */
export interface Hijo { id: number; nombre: string; mujer: boolean; madre: string; madreNombre: string; nivel: number; destino?: Destino; con?: string; bebe?: number; /** v0.99.496 (H506): lo que aporta si llega a reinar */ don?: ClaveBono; /** v0.99.294: id de la colonia que gobierna como virrey */ virrey?: number }
/** v0.99.257: `emb` = embarazos en curso (clave de la madre -> segundos que faltan), desde el Dormitorio. */
export interface EstadoHijos { lista: Hijo[]; t: Record<string, number>; sig: number; emb: Record<string, number>; /** v0.99.496 (H506): id del hijo al que has nombrado heredero */ nombrado?: number }
export const nuevo = (): EstadoHijos => ({ lista: [], t: {}, sig: 1, emb: {} });
export function normalizar(x?: Partial<EstadoHijos> | null): EstadoHijos {
  const e = { ...nuevo(), ...(x ?? {}) };
  e.lista = (e.lista ?? []).filter((h) => h && typeof h.id === 'number' && typeof h.madre === 'string');
  for (const h of e.lista) if (!h.don || !CLAVES_DON.includes(h.don)) { const n = CLAVES_DON.length, i0 = (h.id * 5 + h.nombre.length * 7) % n, orden = CLAVES_DON.map((_, i) => CLAVES_DON[(i0 + i) % n]); h.don = orden.find((k) => !e.lista.some((q) => q.don === k)) ?? orden[0]; } // v0.99.496 (H506): los nacidos antes también tienen el suyo
  e.t = e.t ?? {}; e.emb = e.emb ?? {}; return e;
}
/** v0.99.257: el embarazo dura 5 min de juego y el bebé tarda 1 hora de juego en ser mayor de edad (18 años). */
export const EMBARAZO = 5 * 60, BEBE_S = 60 * 60;
export const esBebe = (h: Hijo) => (h.bebe ?? 0) > 0;
/** v0.99.524: bebé (en la cuna) el primer tercio; niño (ya anda por el castillo) hasta los 18; después, mayor */
export const etapa = (h: Hijo): 'bebe' | 'nino' | 'mayor' => (!esBebe(h) ? 'mayor' : h.bebe! > (BEBE_S * 2) / 3 ? 'bebe' : 'nino');
export const anos = (h: Hijo) => Math.min(18, Math.floor(18 * (1 - (h.bebe ?? 0) / BEBE_S)));
export const suyos = (e: EstadoHijos, clave: string) => e.lista.filter((h) => h.madre === clave);
/** Por qué no puede quedarse embarazada esta noche (o null si puede). */
export function motivoNoNoche(e: EstadoHijos, clave: string): string | null {
  if (e.emb[clave] !== undefined) return 'Ya espera un hijo.';
  if (suyos(e, clave).length >= 2) return 'Ya te ha dado un hijo y una hija.';
  return null;
}
/** Pasar la noche en el Dormitorio: empieza el embarazo. */
export function concebir(e: EstadoHijos, clave: string): string | null {
  const no = motivoNoNoche(e, clave); if (no) return no;
  e.emb[clave] = EMBARAZO; return null;
}
/** Nivel de la madre (1-5) según de dónde viene. `tipo` y `id` son los de la familia. */
export function nivelMadre(tipo: 'historia' | 'corte', id: string): number {
  if (tipo === 'historia') return 4; // princesas de las historias de los reinos
  if (id.startsWith('norte_')) return 5; // princesas del norte
  if (id.startsWith('cautiva_')) return 3; // nobles rescatadas del Poniente
  if (id === 'noble' || id === 'extranjera') return 2;
  return 1; // pueblo, mercader, veterano, sabia
}
export const esNoble = (h: Hijo) => h.nivel >= 2;
export const NOMBRES_H = ['Alarico', 'Bermudo', 'Ciro', 'Darío', 'Elías', 'Fadrique', 'Gonzalo', 'Héctor', 'Íñigo', 'Julián', 'León', 'Martín', 'Nuño', 'Osorio', 'Pelayo', 'Rodrigo', 'Sancho', 'Tristán'];
export const NOMBRES_M = ['Aldonza', 'Blanca', 'Constanza', 'Dulce', 'Elvira', 'Fátima', 'Guiomar', 'Inés', 'Jimena', 'Leonor', 'Mencía', 'Nuria', 'Oria', 'Sancha', 'Teresa', 'Urraca', 'Violante', 'Ximena'];
export interface Madre { clave: string; tipo: 'historia' | 'corte'; id: string; nombre: string }
// v0.99.496 (H506): cada hijo nace con un don, y ese don es lo que gana el reino cuando reina. Cuanto más alta la cuna, más fuerte.
/** Un don al azar, mejor uno que no tenga ningún hermano (así hay entre qué elegir). */
export function donNuevo(e: EstadoHijos, r: () => number): ClaveBono {
  const usados = new Set(e.lista.map((h) => h.don)), libres = CLAVES_DON.filter((k) => !usados.has(k)), l = libres.length ? libres : CLAVES_DON;
  return l[Math.min(l.length - 1, Math.floor(r() * l.length))];
}
export const dosisDon = (nivelMadre: number) => (nivelMadre >= 5 ? 3 : nivelMadre >= 3 ? 2 : 1);
export const donDe = (h: Hijo): Don => ({ clave: h.don ?? 'ataque', dosis: dosisDon(h.nivel) });
/** Avanza los embarazos (nacen los bebés) y el crecimiento de los bebés. Devuelve los recién nacidos. */
export function tick(e: EstadoHijos, madres: Madre[], dt: number, r: () => number): Hijo[] {
  const out: Hijo[] = [];
  for (const h of e.lista) if (h.bebe) h.bebe = Math.max(0, h.bebe - dt);
  for (const m of madres) {
    if (e.emb[m.clave] === undefined) continue;
    if ((e.emb[m.clave] -= dt) > 0) continue;
    delete e.emb[m.clave];
    const ya = suyos(e, m.clave); if (ya.length >= 2) continue;
    const mujer = ya.length ? !ya[0].mujer : r() < 0.5;
    const ns = mujer ? NOMBRES_M : NOMBRES_H, usados = new Set(e.lista.map((h) => h.nombre));
    const libres = ns.filter((n) => !usados.has(n)), nombre = (libres.length ? libres : ns)[Math.floor(r() * (libres.length || ns.length))];
    const h: Hijo = { id: e.sig++, nombre, mujer, madre: m.clave, madreNombre: m.nombre, nivel: nivelMadre(m.tipo, m.id), bebe: BEBE_S, don: donNuevo(e, r) };
    e.lista.push(h); out.push(h);
  }
  return out;
}
/** 0.5 -> «0,5» */
const cf = (n: number) => String(n).replace('.', ',');
export const DESTINOS: Record<Destino, { nombre: string; corto: string; guerra: boolean; soloChico?: boolean; /** `dote`: oro que trae la boda (sin él, solo lo que dura) */ texto: (n: number, dote?: number) => string }> = {
  oficial: { corto: 'Oficial', nombre: 'Oficial del ejército', guerra: true, soloChico: true, texto: (n) => `+${cf(n)} % de ataque de tus tropas` },
  heroe: { corto: 'Héroe', nombre: 'Héroe', guerra: true, soloChico: true, texto: (n) => `el Rey +${2 * n} de ataque y +${15 * n} de vida (lucha a su lado)` },
  nobles: { corto: 'Casa noble', nombre: 'Boda con una casa noble', guerra: false, texto: (n) => `los nobles se calman: +${cf(n)} de felicidad` },
  mercaderes: { corto: 'Comercio', nombre: 'Boda con mercaderes', guerra: false, texto: (n) => `+${cf(n)} % de impuestos` },
  reino: { corto: 'Reino vecino', nombre: 'Boda con un reino vecino', guerra: false, texto: (n, dt) => `${dt ? `dote de ${dt} de oro y ` : ''}+${cf(n)} % de obras` },
  jugador: { corto: 'Otro jugador', nombre: 'Boda con la corte de otro jugador', guerra: false, texto: (n, dt) => `${dt ? `dote de ${dt} de oro y ` : ''}+${cf(n)} % de ataque de tus tropas` },
};
/** Quién hereda la corona: el mayor de los hijos varones ya crecidos que no tiene otro destino ni gobierna una colonia. */
export const puedeReinar = (h: Hijo) => !h.mujer && !esBebe(h) && !h.destino && h.virrey === undefined;
/** v0.99.496 (H506): el que hayas nombrado, y si ya no puede (o no hay), el mayor. */
export const heredero = (e: EstadoHijos): Hijo | null => e.lista.find((h) => h.id === e.nombrado && puedeReinar(h)) ?? e.lista.find(puedeReinar) ?? null;
export function nombrar(e: EstadoHijos, id: number): boolean { const h = e.lista.find((x) => x.id === id); if (!h || !puedeReinar(h)) return false; e.nombrado = id; return true; }
export const ORDEN_DESTINOS = Object.keys(DESTINOS) as Destino[];
/** Fuerza de un hijo para un destino: los plebeyos valen la mitad (y no van a la guerra). */
export const fuerza = (h: Hijo) => (esNoble(h) ? h.nivel : 0.5);
export function motivoNo(e: EstadoHijos, h: Hijo, d: Destino, junto: string | null): string | null {
  const D = DESTINOS[d];
  if (h.destino) return 'Ya tiene su destino.';
  if (h.virrey !== undefined) return 'Gobierna una colonia como virrey.';
  if (esBebe(h)) return 'Aún es un bebé.';
  if (D.soloChico && h.mujer) return 'Solo los chicos.';
  if (D.guerra && !esNoble(h)) return 'Su madre no es noble: no sirve para la guerra.';
  if (d === 'heroe' && e.lista.some((x) => x.madre === h.madre && x.destino === 'heroe')) return 'Cada esposa da un solo héroe.';
  if (d === 'jugador' && !junto) return 'Lleva al Rey junto al castillo de otro jugador.';
  return null;
}
/** v0.99.495 (H021): la dote crece con el reino: tantos minutos de tus impuestos por cada punto de nobleza (nunca menos que la de antes). */
export const DOTE_MIN: Partial<Record<Destino, { base: number; minutos: number }>> = { reino: { base: 150, minutos: 6 }, jugador: { base: 200, minutos: 8 } };
export function dote(h: Hijo, d: Destino, oroMin = 0): number {
  const D = DOTE_MIN[d]; if (!D) return 0;
  const v = fuerza(h) * Math.max(D.base, D.minutos * Math.max(0, oroMin)); return v < 1000 ? Math.round(v) : Math.round(v / 50) * 50;
}
/** Le da su destino. Devuelve la dote en oro (las bodas con reinos y jugadores la traen). */
export function asignar(e: EstadoHijos, h: Hijo, d: Destino, junto: string | null, oroMin = 0): { no?: string; dote: number } {
  const no = motivoNo(e, h, d, junto); if (no) return { no, dote: 0 };
  h.destino = d; if (d === 'jugador') h.con = junto!;
  return { dote: dote(h, d, oroMin) };
}
export interface Efectos { tropas: number; ataqueRey: number; vidaRey: number; felicidad: number; impuestos: number; obras: number }
export function efectos(e?: EstadoHijos | null, armas?: AM.EstadoArmasMaz | null): Efectos {
  const t: Efectos = { tropas: 0, ataqueRey: 0, vidaRey: 0, felicidad: 0, impuestos: 0, obras: 0 };
  for (const h of e?.lista ?? []) {
    const n = fuerza(h);
    if (h.destino === 'oficial' || h.destino === 'jugador') t.tropas += 0.01 * n;
    else if (h.destino === 'heroe') { t.ataqueRey += 2 * n; t.vidaRey += 15 * n; }
    else if (h.destino === 'nobles') t.felicidad += n;
    else if (h.destino === 'mercaderes') t.impuestos += 0.01 * n;
    else if (h.destino === 'reino') t.obras += 0.01 * n;
    if (armas) { const b = AM.bonoHijo(armas.hijo[String(h.id)], h.destino); t.ataqueRey += b.ataqueRey; t.vidaRey += b.vidaRey; t.tropas += b.tropas; } // v0.99.271: armas de mazmorra
  }
  return t;
}
