// v0.99.40: traiciones. Tres nobles de la corte tienen una LEALTAD (0-100). Baja si el pueblo está triste, si
// ignoras a tus consejeros o si la ciudad pierde contra las hordas; sube con victorias y regalos. Si un noble baja
// de UMBRAL empieza a CONSPIRAR: tienes un tiempo para comprarlo (oro), desterrarlo (ánimo) o encarcelarlo (el Rey
// tiene que estar en la ciudad). Si se acaba el tiempo, se alza con parte del ejército: esas tropas se vuelven
// rebeldes y atacan la ciudad. Vencer la rebelión devuelve la calma y asusta a los demás nobles (+lealtad).

export type IdNoble = 'escama' | 'ceniza' | 'colmillo';
export interface DefNoble { nombre: string; titulo: string; icono: string; quiere: string }
export const NOBLES: Record<IdNoble, DefNoble> = {
  escama: { nombre: 'Conde Escama', titulo: 'conde', icono: '🦎', quiere: 'un pueblo contento' },
  ceniza: { nombre: 'Baronesa Ceniza', titulo: 'baronesa', icono: '🔥', quiere: 'victorias contra las hordas' },
  colmillo: { nombre: 'Duque Colmillo', titulo: 'duque', icono: '🐊', quiere: 'que se escuche a la corte' },
};
export const ORDEN_NOBLES = Object.keys(NOBLES) as IdNoble[];

export const LEAL_INICIAL = 70, UMBRAL = 25, PLAZO_S = 150;
/** Requisitos para que haya traiciones (no castigar al principio). */
export const MIN_DIA = 5, MIN_TROPAS = 4;
/** Parte del ejército que se lleva el traidor (entre 1 y MAX_REBELDES tropas). */
export const PARTE = 0.3, MAX_REBELDES = 8;

export interface Conjura { quien: IdNoble; queda: number }
export interface EstadoTraiciones {
  leal: Record<IdNoble, number>;
  conjura: Conjura | null;
  /** Hay rebeldes en el campo (tras alzarse un noble). */
  rebelion: IdNoble | null;
  sofocadas: number; compradas: number; desterrados: number;
  /** s que quedan de mal ánimo tras un destierro. */
  pena: number;
}
export const nuevo = (): EstadoTraiciones => ({ leal: { escama: LEAL_INICIAL, ceniza: LEAL_INICIAL, colmillo: LEAL_INICIAL }, conjura: null, rebelion: null, sofocadas: 0, compradas: 0, desterrados: 0, pena: 0 });
export function normalizar(e?: Partial<EstadoTraiciones>): EstadoTraiciones {
  const r = { ...nuevo(), ...(e ?? {}) };
  r.leal = { ...nuevo().leal, ...(e?.leal ?? {}) };
  for (const k of ORDEN_NOBLES) r.leal[k] = Math.max(0, Math.min(100, Number(r.leal[k]) || 0));
  if (r.conjura && !(r.conjura.quien in NOBLES)) r.conjura = null;
  if (r.rebelion && !(r.rebelion in NOBLES)) r.rebelion = null;
  return r;
}

const lim = (v: number) => Math.max(0, Math.min(100, v));
export function cambiar(e: EstadoTraiciones, quien: IdNoble | 'todos', d: number): void {
  for (const k of quien === 'todos' ? ORDEN_NOBLES : [quien]) e.leal[k] = lim(e.leal[k] + d);
}

export interface Foto { animo: number; dia: number; tropas: number }
/** Cambio por segundo según el ánimo (lo nota sobre todo el Conde Escama). */
export function deriva(animo: number): number { return animo < 40 ? -0.03 : animo < 55 ? -0.012 : animo > 75 ? 0.01 : 0; }

/** Avanza un paso. Devuelve el suceso para que main avise: empieza una conjura o un noble se alza. */
export function tick(e: EstadoTraiciones, f: Foto, dt: number): { suceso: 'conjura' | 'alzamiento'; quien: IdNoble } | null {
  e.pena = Math.max(0, e.pena - dt);
  const dv = deriva(f.animo) * dt;
  e.leal.escama = lim(e.leal.escama + dv * 1.5);
  e.leal.ceniza = lim(e.leal.ceniza + dv * 0.5);
  e.leal.colmillo = lim(e.leal.colmillo + dv * 0.7);
  if (e.rebelion) return null;
  if (e.conjura) {
    e.conjura.queda -= dt;
    if (e.conjura.queda <= 0) {
      const quien = e.conjura.quien; e.conjura = null;
      if (f.tropas < 1) { e.leal[quien] = 40; return null; } // sin ejército que robar: se queda en nada
      e.rebelion = quien; return { suceso: 'alzamiento', quien };
    }
    return null;
  }
  if (f.dia < MIN_DIA || f.tropas < MIN_TROPAS) return null;
  const peor = ORDEN_NOBLES.reduce((a, b) => (e.leal[b] < e.leal[a] ? b : a));
  if (e.leal[peor] < UMBRAL) { e.conjura = { quien: peor, queda: PLAZO_S }; return { suceso: 'conjura', quien: peor }; }
  return null;
}

/** Cuántas tropas se lleva el traidor. */
export function rebeldes(tropas: number): number { return tropas <= 0 ? 0 : Math.max(1, Math.min(MAX_REBELDES, Math.round(tropas * PARTE))); }

export type Salida = 'comprar' | 'desterrar' | 'encarcelar';
export const coste = (era: number) => ({ oro: 120 + 80 * era });
/** Ánimo que se pierde al desterrar a un noble (al pueblo no le gustan las purgas). */
export const ANIMO_DESTIERRO = 8, PENA_S = 300;
export const animo = (e: EstadoTraiciones) => (e.pena > 0 ? -ANIMO_DESTIERRO : 0);
/** Resuelve la conjura. Devuelve false si no hay conjura. */
export function resolver(e: EstadoTraiciones, s: Salida): boolean {
  if (!e.conjura) return false;
  const q = e.conjura.quien; e.conjura = null;
  if (s === 'comprar') { e.leal[q] = 55; e.compradas++; }
  else { e.leal[q] = LEAL_INICIAL; e.desterrados++; cambiar(e, 'todos', s === 'encarcelar' ? 6 : 3); if (s === 'desterrar') e.pena = PENA_S; } // llega un noble nuevo; los demás toman nota
  return true;
}
/** Todos los rebeldes vencidos. */
export function sofocar(e: EstadoTraiciones): IdNoble | null {
  const q = e.rebelion; if (!q) return null;
  e.rebelion = null; e.sofocadas++;
  e.leal[q] = LEAL_INICIAL; cambiar(e, 'todos', 15);
  return q;
}
export const premioSofocar = (era: number) => 100 * era;
