// v0.99.33: crisis de temporada (hambrunas y plagas). Tensión para el city builder: cada cierto tiempo la ciudad
// sufre una crisis propia de la estación. Tiene un efecto malo mientras dura; ciertos edificios la suavizan
// (a la mitad) y el Rey puede pagar un remedio para acabarla antes. Superarla sin remedio da una pequeña recompensa.
import type { Estacion } from './clima';
import type { Recurso, TipoEd } from './economia';

export type IdCrisis = 'plaga' | 'invierno_largo' | 'epidemia' | 'ratas' | 'sequia';
export interface DefCrisis {
  nombre: string; icono: string; texto: string; estaciones: Estacion[];
  /** Duración en segundos de juego. */
  dura: number;
  /** Efectos mientras dura (sin suavizar). */
  comida?: number; lena?: number; animo?: number; sinCrecer?: boolean;
  /** Parte de la comida guardada que se pierde al empezar (ratas). */
  pierde?: number;
  /** Edificios que la suavizan a la mitad (basta uno terminado). */
  suaviza: TipoEd[]; textoSuaviza: string;
  remedio: string; coste: (era: number) => Partial<Record<Recurso, number>>;
}
export const CRISIS: Record<IdCrisis, DefCrisis> = {
  plaga: { nombre: 'Plaga en las cosechas', icono: '🐛', texto: 'Un gusano se come los cultivos: −40 % de comida.', estaciones: ['verano', 'otono'], dura: 480, comida: -0.4,
    suaviza: ['biblioteca', 'academia'], textoSuaviza: 'Biblioteca o academia (saben de remedios)', remedio: 'Quemar los campos enfermos', coste: (e) => ({ madera: 80 * e }) },
  invierno_largo: { nombre: 'Invierno largo', icono: '🥶', texto: 'El frío no se va: las casas queman el doble de leña y la comida baja un 20 %.', estaciones: ['invierno'], dura: 600, lena: 2, comida: -0.2,
    suaviza: ['despensa', 'banos'], textoSuaviza: 'Despensa o baños', remedio: 'Repartir mantas y carbón', coste: (e) => (e >= 3 ? { carbon: 60 * e } : { madera: 120 * e }) },
  epidemia: { nombre: 'Epidemia', icono: '🤒', texto: 'Fiebre en los barrios: −10 de ánimo y no llega gente nueva.', estaciones: ['primavera', 'otono', 'invierno'], dura: 420, animo: -10, sinCrecer: true,
    suaviza: ['hospital', 'banos'], textoSuaviza: 'Hospital o baños', remedio: 'Pagar curanderos', coste: (e) => ({ oro: 150 * e }) },
  ratas: { nombre: 'Ratas en el granero', icono: '🐀', texto: 'Las ratas se han comido parte de la comida guardada y siguen royendo: −15 % de comida.', estaciones: ['primavera', 'verano', 'otono', 'invierno'], dura: 360, pierde: 0.25, comida: -0.15,
    suaviza: ['almacen', 'despensa'], textoSuaviza: 'Almacén nivel 2+ o despensa', remedio: 'Contratar cazarratas', coste: (e) => ({ oro: 80 * e }) },
  sequia: { nombre: 'Sequía', icono: '🏜', texto: 'No llueve: −30 % de comida y −4 de ánimo.', estaciones: ['verano'], dura: 540, comida: -0.3, animo: -4,
    suaviza: ['fuente', 'pesqueria'], textoSuaviza: 'Fuente o pesquería', remedio: 'Traer agua en carros', coste: (e) => ({ oro: 100 * e, madera: 40 * e }) },
};
export const ORDEN_CRISIS = Object.keys(CRISIS) as IdCrisis[];

/** Cada cuánto se mira si llega una crisis (s) y con qué probabilidad. */
export const CADA_S = 900, PROB = 0.45;
/** Requisitos para que empiecen (no castigar al principio). */
export const MIN_POB = 25, MIN_DIA = 3;

export interface Activa { id: IdCrisis; queda: number; suave: boolean }
export interface EstadoCrisis { activa: Activa | null; reloj: number; superadas: number; remediadas: number }
export const nuevo = (): EstadoCrisis => ({ activa: null, reloj: 0, superadas: 0, remediadas: 0 });
export function normalizar(e?: Partial<EstadoCrisis>): EstadoCrisis {
  const r = { ...nuevo(), ...(e ?? {}) };
  if (r.activa && !(r.activa.id in CRISIS)) r.activa = null;
  return r;
}

export interface Foto { pob: number; dia: number; estacion: Estacion; tiene: (t: TipoEd) => boolean; nivelAlmacen: number }
export function suavizada(id: IdCrisis, f: Foto): boolean {
  return CRISIS[id].suaviza.some((t) => (t === 'almacen' ? f.nivelAlmacen >= 2 : f.tiene(t)));
}

/** Avanza el reloj. Devuelve 'empieza' / 'acaba' (o null) para que main avise. */
export function tick(e: EstadoCrisis, f: Foto, dt: number, azar: () => number = Math.random): { suceso: 'empieza' | 'acaba'; id: IdCrisis } | null {
  if (e.activa) {
    e.activa.queda -= dt;
    if (e.activa.queda <= 0) { const id = e.activa.id; e.activa = null; e.superadas++; return { suceso: 'acaba', id }; }
    return null;
  }
  if (f.pob < MIN_POB || f.dia < MIN_DIA) return null;
  e.reloj += dt;
  if (e.reloj < CADA_S) return null;
  e.reloj = 0;
  if (azar() >= PROB) return null;
  const pos = ORDEN_CRISIS.filter((id) => CRISIS[id].estaciones.includes(f.estacion));
  const id = pos[Math.floor(azar() * pos.length) % pos.length];
  e.activa = { id, queda: CRISIS[id].dura, suave: suavizada(id, f) };
  return { suceso: 'empieza', id };
}

/** Efectos actuales (suavizados a la mitad si toca). */
export function efectos(e: EstadoCrisis) {
  const a = e.activa;
  if (!a) return { comida: 0, lena: 1, animo: 0, sinCrecer: false };
  const d = CRISIS[a.id], k = a.suave ? 0.5 : 1;
  return { comida: (d.comida ?? 0) * k, lena: 1 + ((d.lena ?? 1) - 1) * k, animo: Math.round((d.animo ?? 0) * k), sinCrecer: !!d.sinCrecer && !a.suave };
}
/** Comida que se pierde al empezar (ratas). */
export const perdidaInicial = (id: IdCrisis, comida: number, suave: boolean) => Math.floor(comida * (CRISIS[id].pierde ?? 0) * (suave ? 0.5 : 1));

/** Paga el remedio: acaba la crisis ya. */
export function remediar(e: EstadoCrisis): boolean {
  if (!e.activa) return false;
  e.activa = null; e.remediadas++;
  return true;
}
/** Premio por aguantarla entera sin remedio (oro). */
export const premioAguantar = (era: number) => 60 * era;
