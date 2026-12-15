// v0.99.12: BESTIARIO NOCTURNO. Monstruos propios del juego (inspirados en la idea de una ciudadela que se
// defiende de la noche, no copiados de ningún libro). Cada noche se acercan más, según los días desde la fundación.
// Cada uno tiene su contra: luz, murallas con foso, guardias con Elixir de la verdad o un ejército de verdad.
import { DIA_MS } from './clima';
import { INFILTRADOS, ORDEN_INF, type TipoInf } from './infiltrados';

export type TipoNoc = 'lamesombras' | 'trepatejados' | 'cambiapiel' | 'acechador' | 'polilla' | 'bruma' | TipoInf;
export interface DefNoc { nombre: string; icono: string; desc: string; contra: string; dia: number }
export const NOCTURNOS: Record<TipoNoc, DefNoc> = {
  lamesombras: { nombre: 'Lamesombras', icono: '🌑', dia: 2, desc: 'Manchas de sombra con ojos que reptan por las calles a oscuras y roban comida de las casas.', contra: 'La luz: huyen en cuanto entran en el círculo de una farola, el castillo o una taberna.' },
  trepatejados: { nombre: 'Trepatejados', icono: '🦎', dia: 6, desc: 'Lagartos negros de garras largas: suben murallas en un suspiro y saltan de tejado en tejado.', contra: 'Fosos junto a las murallas (los frenan) y luz (también la temen).' },
  cambiapiel: { nombre: 'Cambiapiel', icono: '🎭', dia: 4, desc: 'Se cuela entre los colonos que llegan con otra cara. Cada noche se lleva a un vecino.', contra: 'Un Cuerpo de guardia con Elixir de la verdad: los guardias lo desenmascaran y lo cazan.' },
  acechador: { nombre: 'Acechador del pantano', icono: '🐊', dia: 12, desc: 'Una bestia enorme que sale de las ciénagas cada pocas noches. La luz no le asusta.', contra: 'Torres, guardias y tu ejército. Con Sangre de toro, tus guardias le pegan un 60 % más.' },
  // v0.99.19: más monstruos (plan de 100 horas)
  polilla: { nombre: 'Polilla de brasa', icono: '🦋', dia: 8, desc: 'Polillas grandes como gatos con las alas encendidas. La luz las ATRAE: vuelan a las farolas y las queman hasta el amanecer.', contra: 'Son frágiles: torres y guardias cerca de las farolas. Cuantas más farolas, más repartidas van.' },
  bruma: { nombre: 'Bruma ciega', icono: '🌫', dia: 10, desc: 'Una niebla viva que avanza despacio. Las farolas que toca se apagan, y entonces vuelven los lamesombras.', contra: 'Los golpes la atraviesan (recibe un tercio del daño) salvo los de guardias con Ojo de lechuza.' },
  // v0.99.68: los infiltrados (como el cambiapiel, se esconden en la ciudad): infiltrados.ts
  ...(Object.fromEntries(ORDEN_INF.map((t) => { const d = INFILTRADOS[t]; return [t, { nombre: d.nombre, icono: d.icono, dia: d.dia, desc: `${d.entra} ${d.hace}`, contra: `${d.remedio.icono} ${d.remedio.nombre} (Cuerpo de guardia): ${d.remedio.desc}` }]; })) as Record<TipoInf, DefNoc>),
};
export const ORDEN_NOC = Object.keys(NOCTURNOS) as TipoNoc[];
/** Los que no soportan la luz (huyen al entrar en ella). */
export const TEMEN_LUZ = new Set<string>(['lamesombras', 'trepatejados']);
/** v0.99.19: radio (casillas) en el que una Bruma ciega apaga las farolas. */
export const RADIO_BRUMA = 3.5;
/** Daño que se quita la Bruma ciega (divisor) sin Ojo de lechuza. */
export const ESQUIVA_BRUMA = 3;

/** Día de tu reino (1 = el de la fundación). Un día del juego = DIA_MS. */
export const diaDe = (fundada: number, ahora: number) => (fundada > 0 ? 1 + Math.max(0, Math.floor((ahora - fundada) / DIA_MS)) : 1);

/** Cuántos de cada uno vienen esta noche. Sube con los días. */
export function incursion(dia: number): Partial<Record<TipoNoc, number>> {
  const r: Partial<Record<TipoNoc, number>> = {};
  if (dia >= NOCTURNOS.lamesombras.dia) r.lamesombras = Math.min(24, 2 + Math.floor(dia * 0.8));
  if (dia >= NOCTURNOS.trepatejados.dia) r.trepatejados = Math.min(14, 1 + Math.floor((dia - 6) * 0.5));
  if (dia >= NOCTURNOS.acechador.dia && dia % 3 === 0) r.acechador = Math.min(4, 1 + Math.floor((dia - 12) / 9));
  if (dia >= NOCTURNOS.polilla.dia && dia % 2 === 0) r.polilla = Math.min(16, 3 + Math.floor((dia - 8) * 0.6));
  if (dia >= NOCTURNOS.bruma.dia && dia % 4 === 2) r.bruma = Math.min(5, 1 + Math.floor((dia - 10) / 8));
  return r;
}

// ---------------- impostores (cambiapieles entre los colonos) ----------------
export interface Noche { impostores: number; elixir: number; vistos: string[]; cazados: number; victimas: number; pobAyer: number; ultimaNoche: number; /** v0.99.19: dosis de cada pócima */ pocimas: Partial<Record<IdPocima, number>>; /** v0.99.26: lunas rojas superadas y esquirlas de luna ganadas */ lunas?: number; esquirlas?: number; /** v0.99.27: guardianes legendarios reclutados y tipos nocturnos abatidos */ guardianes?: string[]; abatidos?: string[];
  /** v0.99.68: infiltrados escondidos y dosis de sus remedios */ inf?: Partial<Record<TipoInf, number>>; rem?: Partial<Record<TipoInf, number>> }
export const nuevaNoche = (): Noche => ({ impostores: 0, elixir: 0, vistos: [], cazados: 0, victimas: 0, pobAyer: 0, ultimaNoche: 0, pocimas: {} });
export const normalizar = (n?: Partial<Noche> | null): Noche => ({ ...nuevaNoche(), ...(n ?? {}), pocimas: { ...(n?.pocimas ?? {}) }, inf: { ...(n?.inf ?? {}) }, rem: { ...(n?.rem ?? {}) } });

// ---------------- v0.99.19: pócimas de los guardias (cada una contra un monstruo) ----------------
export type IdPocima = 'lechuza' | 'toro' | 'sabueso';
export interface DefPocima { nombre: string; icono: string; contra: TipoNoc; desc: string; coste: Partial<Record<'comida' | 'oro' | 'madera' | 'hierro' | 'piedra', number>> }
export const POCIMAS: Record<IdPocima, DefPocima> = {
  lechuza: { nombre: 'Ojo de lechuza', icono: '🦉', contra: 'bruma', desc: 'Vista nocturna: los guardias ven dentro de la Bruma ciega y le hacen daño completo.', coste: { comida: 40, oro: 60 } },
  toro: { nombre: 'Sangre de toro', icono: '🐂', contra: 'acechador', desc: 'Valor: esa noche tus guardias pegan un 60 % más (lo justo para tumbar a un Acechador).', coste: { comida: 80, oro: 70 } },
  sabueso: { nombre: 'Hocico de sabueso', icono: '🐕', contra: 'cambiapiel', desc: 'Olfato: +25 % de probabilidad de oler a un cambiapiel (y lo huelen incluso sin Elixir, a medias).', coste: { comida: 50, oro: 50 } },
};
export const ORDEN_POCIMAS = Object.keys(POCIMAS) as IdPocima[];
export const DOSIS_POCIMA = 3;
export const ATAQUE_TORO = 1.6;
/** Bebe una dosis si esta noche viene el monstruo contra el que sirve (y hay guardias). Devuelve las pócimas bebidas. */
export function beberPocimas(n: Noche, viene: Partial<Record<TipoNoc, number>>, guardias: number): IdPocima[] {
  const bebidas: IdPocima[] = [];
  if (guardias <= 0) return bebidas;
  for (const p of ORDEN_POCIMAS) {
    const hace = p === 'sabueso' ? n.impostores > 0 : (viene[POCIMAS[p].contra] ?? 0) > 0;
    if (hace && (n.pocimas[p] ?? 0) > 0) { n.pocimas[p]!--; bebidas.push(p); }
  }
  return bebidas;
}
export const COSTE_ELIXIR = { comida: 60, oro: 80 };
export const DOSIS_ELIXIR = 3;

/** Cuántos impostores se cuelan entre los vecinos nuevos (desde el día 4). */
export function llegaImpostor(dia: number, nuevos: number, azar: () => number) {
  if (dia < NOCTURNOS.cambiapiel.dia || nuevos <= 0) return 0;
  const p = Math.min(0.2, 0.04 + 0.004 * dia);
  let n = 0;
  for (let i = 0; i < Math.min(nuevos, 20); i++) if (azar() < p) n++;
  return n;
}
/** Probabilidad de desenmascarar a un impostor con `guardias` guardias y elixir. */
export const probCaza = (guardias: number, olfato = false) => Math.min(0.95, 0.3 + 0.15 * guardias + (olfato ? 0.25 : 0));
/** Lo que pasa con los impostores esta noche. Gasta 1 dosis de elixir si hay guardias e impostores.
 *  v0.99.19: con Hocico de sabueso (olfato) se cazan mejor, y sin elixir también, a la mitad. */
export function nocheImpostores(n: Noche, guardias: number, azar: () => number, olfato = false) {
  let desenmascarados = 0, victimas = 0;
  const conElixir = guardias > 0 && n.elixir > 0 && n.impostores > 0;
  if (conElixir) n.elixir--;
  const p = conElixir ? probCaza(guardias, olfato) : olfato && guardias > 0 ? probCaza(guardias, true) / 2 : 0;
  for (let i = 0; i < n.impostores; i++) {
    if (p > 0 && azar() < p) desenmascarados++;
    else if (azar() < 0.6) victimas++;
  }
  n.impostores -= desenmascarados;
  n.victimas += victimas;
  return { desenmascarados, victimas, conElixir };
}

// ---------------- v0.99.26: noches de luna roja ----------------
/** Cada 10 días (desde el 10) sale la luna roja: incursión enorme. */
export const esLunaRoja = (dia: number, cada = 10) => dia >= cada && dia % cada === 0;
/** Días que faltan hasta la próxima luna roja (0 = esta noche). */
export const diasHastaLuna = (dia: number, cada = 10) => (dia < cada ? cada - dia : (cada - (dia % cada)) % cada);
export const MULT_LUNA = 2.5, VIDA_LUNA = 1.3;
/** La incursión de una noche de luna roja: lo de siempre ×2,5 y, si no tocaba, al menos lamesombras y trepatejados. */
export function incursionLuna(dia: number): Partial<Record<TipoNoc, number>> {
  const base = incursion(dia), out: Partial<Record<TipoNoc, number>> = {};
  for (const t of ORDEN_NOC) { const n = base[t] ?? 0, v = Math.round(n * MULT_LUNA); if (v) out[t] = v; }
  out.lamesombras = Math.max(out.lamesombras ?? 0, 8 + dia / 2 | 0);
  out.trepatejados = Math.max(out.trepatejados ?? 0, 3 + dia / 10 | 0);
  return out;
}
/** Premio al amanecer según la parte de criaturas abatidas (0-1). Con menos de un tercio, nada. */
export function premioLuna(dia: number, era: number, abatidas: number): { oro: number; esquirlas: number } {
  if (abatidas < 1 / 3) return { oro: 0, esquirlas: 0 };
  const f = abatidas >= 0.8 ? 1 : 0.5;
  return { oro: Math.round((150 + dia * 8) * Math.max(1, era) * f), esquirlas: Math.max(1, Math.round((1 + Math.floor(dia / 30)) * f)) };
}
