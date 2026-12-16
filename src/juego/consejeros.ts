// v0.99.34: consejeros con personalidad. Cada pocos minutos uno de los tres consejeros del Rey propone un plan
// con un coste, una ganancia y SU opinión de la probabilidad de éxito. Pero cada uno tiene su carácter:
// el tesorero es un optimista (dice más de lo que es), la sabia es prudente (dice menos) y el mariscal acierta
// en la cuenta pero sus planes son a todo o nada. El Rey aprende con el tiempo de quién fiarse (historial).
import type { Recurso } from './economia';

export type IdConsejero = 'tesorero' | 'mariscal' | 'sabia';
type Res = Partial<Record<Recurso, number>>;
interface DefPlan { texto: string; coste: (e: number) => Res; premio: (e: number) => Res; /** lo que se pierde de más si sale mal */ castigo?: (e: number) => Res }
export interface DefConsejero {
  nombre: string; cargo: string; icono: string; caracter: string;
  /** probabilidad que dice y la real (se suma a la base del plan) */
  dice: number; real: number; planes: DefPlan[];
}
export const CONSEJEROS: Record<IdConsejero, DefConsejero> = {
  tesorero: { nombre: 'Don Ávaro', cargo: 'tesorero', icono: '🪙', caracter: 'Optimista: siempre ve el negocio claro.', dice: 0.85, real: 0.55, planes: [
    { texto: 'Invirtamos en la feria de los mercaderes del sur.', coste: (e) => ({ oro: 100 * e }), premio: (e) => ({ oro: 260 * e }) },
    { texto: 'Prestemos oro al gremio de canteros: nos pagarán en piedra.', coste: (e) => ({ oro: 120 * e }), premio: (e) => ({ piedra: 300 * e }) },
    { texto: 'Compremos grano barato antes de que suba.', coste: (e) => ({ oro: 80 * e }), premio: (e) => ({ comida: 350 * e }) },
  ] },
  mariscal: { nombre: 'Sir Grava', cargo: 'mariscal', icono: '🛡', caracter: 'Honesto con las cuentas, pero va a todo o nada.', dice: 0.65, real: 0.65, planes: [
    { texto: 'Mandemos una partida a saquear el nido de saurios de la colina.', coste: (e) => ({ comida: 80 * e }), premio: (e) => ({ oro: 220 * e, hierro: e >= 2 ? 40 * e : 0 }), castigo: (e) => ({ comida: 40 * e }) },
    { texto: 'Requisemos la madera de los bosques del conde vecino.', coste: (e) => ({ oro: 40 * e }), premio: (e) => ({ madera: 320 * e }), castigo: (e) => ({ oro: 60 * e }) },
    { texto: 'Escoltemos la caravana de sal: pagan bien si llega.', coste: (e) => ({ comida: 60 * e, oro: 40 * e }), premio: (e) => ({ oro: 280 * e }), castigo: (e) => ({ comida: 60 * e }) },
  ] },
  sabia: { nombre: 'Madre Ruda', cargo: 'sabia', icono: '🌿', caracter: 'Prudente: dice menos de lo que sabe.', dice: 0.55, real: 0.8, planes: [
    { texto: 'Plantemos huertos en las laderas: la tierra es buena.', coste: (e) => ({ madera: 80 * e }), premio: (e) => ({ comida: 260 * e }) },
    { texto: 'Celebremos la fiesta de la cosecha: el pueblo dará generoso.', coste: (e) => ({ comida: 120 * e }), premio: (e) => ({ oro: 180 * e }) },
    { texto: 'Hay piedra buena bajo el viejo pozo; cavemos.', coste: (e) => ({ comida: 70 * e }), premio: (e) => ({ piedra: 220 * e }) },
  ] },
};
export const ORDEN_CONSEJEROS = Object.keys(CONSEJEROS) as IdConsejero[];

export const CADA_S = 300, VALIDA_S = 150, MIN_POB = 10, MIN_DIA = 2;

export interface Propuesta { quien: IdConsejero; plan: number; era: number; queda: number }
export interface Historial { aciertos: number; fallos: number }
export interface EstadoConsejeros { actual: Propuesta | null; reloj: number; turno: number; hist: Record<IdConsejero, Historial> }
export const nuevo = (): EstadoConsejeros => ({ actual: null, reloj: 0, turno: 0, hist: { tesorero: { aciertos: 0, fallos: 0 }, mariscal: { aciertos: 0, fallos: 0 }, sabia: { aciertos: 0, fallos: 0 } } });
export function normalizar(e?: Partial<EstadoConsejeros>): EstadoConsejeros {
  const n = nuevo(), r = { ...n, ...(e ?? {}), hist: { ...n.hist, ...(e?.hist ?? {}) } };
  if (r.actual && !(r.actual.quien in CONSEJEROS)) r.actual = null;
  return r;
}

const limpio = (r: Res): Res => Object.fromEntries(Object.entries(r).filter(([, v]) => (v ?? 0) > 0));
export const plan = (p: Propuesta) => { const d = CONSEJEROS[p.quien].planes[p.plan]; return { texto: d.texto, coste: limpio(d.coste(p.era)), premio: limpio(d.premio(p.era)), castigo: d.castigo ? limpio(d.castigo(p.era)) : {} }; };

/** Avanza el reloj; devuelve la propuesta nueva si llega una. */
export function tick(e: EstadoConsejeros, pob: number, dia: number, era: number, dt: number, azar: () => number = Math.random): Propuesta | null {
  if (e.actual) { e.actual.queda -= dt; if (e.actual.queda <= 0) e.actual = null; return null; }
  if (pob < MIN_POB || dia < MIN_DIA) return null;
  e.reloj += dt;
  if (e.reloj < CADA_S) return null;
  e.reloj = 0;
  const quien = ORDEN_CONSEJEROS[e.turno++ % ORDEN_CONSEJEROS.length];
  e.actual = { quien, plan: Math.floor(azar() * CONSEJEROS[quien].planes.length) % CONSEJEROS[quien].planes.length, era: Math.max(1, Math.min(5, era)), queda: VALIDA_S };
  return e.actual;
}
export const ignorar = (e: EstadoConsejeros) => { e.actual = null; };
/** Acepta (el coste lo paga main antes): sale bien o mal según la probabilidad REAL. */
export function resolver(e: EstadoConsejeros, azar: () => number = Math.random): { bien: boolean; quien: IdConsejero; premio: Res; castigo: Res } | null {
  const p = e.actual;
  if (!p) return null;
  const pl = plan(p), bien = azar() < CONSEJEROS[p.quien].real;
  e.hist[p.quien][bien ? 'aciertos' : 'fallos']++;
  e.actual = null;
  return { bien, quien: p.quien, premio: bien ? pl.premio : {}, castigo: bien ? {} : pl.castigo };
}
/** Fiabilidad vista por el Rey (null si aún no hay datos). */
export const fiabilidad = (h: Historial) => (h.aciertos + h.fallos ? h.aciertos / (h.aciertos + h.fallos) : null);
