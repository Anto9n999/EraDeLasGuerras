// v0.99.12: BESTIARIO NOCTURNO. Monstruos propios del juego (inspirados en la idea de una ciudadela que se
// defiende de la noche, no copiados de ningún libro). Cada noche se acercan más, según los días desde la fundación.
// Cada uno tiene su contra: luz, murallas con foso, guardias con Elixir de la verdad o un ejército de verdad.
import { DIA_MS } from './clima';

export type TipoNoc = 'lamesombras' | 'trepatejados' | 'cambiapiel' | 'acechador';
export interface DefNoc { nombre: string; icono: string; desc: string; contra: string; dia: number }
export const NOCTURNOS: Record<TipoNoc, DefNoc> = {
  lamesombras: { nombre: 'Lamesombras', icono: '🌑', dia: 2, desc: 'Manchas de sombra con ojos que reptan por las calles a oscuras y roban comida de las casas.', contra: 'La luz: huyen en cuanto entran en el círculo de una farola, el castillo o una taberna.' },
  trepatejados: { nombre: 'Trepatejados', icono: '🦎', dia: 6, desc: 'Lagartos negros de garras largas: suben murallas en un suspiro y saltan de tejado en tejado.', contra: 'Fosos junto a las murallas (los frenan) y luz (también la temen).' },
  cambiapiel: { nombre: 'Cambiapiel', icono: '🎭', dia: 4, desc: 'Se cuela entre los colonos que llegan con otra cara. Cada noche se lleva a un vecino.', contra: 'Un Cuerpo de guardia con Elixir de la verdad: los guardias lo desenmascaran y lo cazan.' },
  acechador: { nombre: 'Acechador del pantano', icono: '🐊', dia: 12, desc: 'Una bestia enorme que sale de las ciénagas cada pocas noches. La luz no le asusta.', contra: 'Torres, guardias y tu ejército: hay que pararlo a golpes.' },
};
export const ORDEN_NOC = Object.keys(NOCTURNOS) as TipoNoc[];
/** Los que no soportan la luz (huyen al entrar en ella). */
export const TEMEN_LUZ = new Set<string>(['lamesombras', 'trepatejados']);

/** Día de tu reino (1 = el de la fundación). Un día del juego = DIA_MS. */
export const diaDe = (fundada: number, ahora: number) => (fundada > 0 ? 1 + Math.max(0, Math.floor((ahora - fundada) / DIA_MS)) : 1);

/** Cuántos de cada uno vienen esta noche. Sube con los días. */
export function incursion(dia: number): Partial<Record<TipoNoc, number>> {
  const r: Partial<Record<TipoNoc, number>> = {};
  if (dia >= NOCTURNOS.lamesombras.dia) r.lamesombras = Math.min(24, 2 + Math.floor(dia * 0.8));
  if (dia >= NOCTURNOS.trepatejados.dia) r.trepatejados = Math.min(14, 1 + Math.floor((dia - 6) * 0.5));
  if (dia >= NOCTURNOS.acechador.dia && dia % 3 === 0) r.acechador = Math.min(4, 1 + Math.floor((dia - 12) / 9));
  return r;
}

// ---------------- impostores (cambiapieles entre los colonos) ----------------
export interface Noche { impostores: number; elixir: number; vistos: string[]; cazados: number; victimas: number; pobAyer: number; ultimaNoche: number }
export const nuevaNoche = (): Noche => ({ impostores: 0, elixir: 0, vistos: [], cazados: 0, victimas: 0, pobAyer: 0, ultimaNoche: 0 });
export const normalizar = (n?: Partial<Noche> | null): Noche => ({ ...nuevaNoche(), ...(n ?? {}) });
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
export const probCaza = (guardias: number) => Math.min(0.9, 0.3 + 0.15 * guardias);
/** Lo que pasa con los impostores esta noche. Gasta 1 dosis de elixir si hay guardias e impostores. */
export function nocheImpostores(n: Noche, guardias: number, azar: () => number) {
  let desenmascarados = 0, victimas = 0;
  const conElixir = guardias > 0 && n.elixir > 0 && n.impostores > 0;
  if (conElixir) n.elixir--;
  for (let i = 0; i < n.impostores; i++) {
    if (conElixir && azar() < probCaza(guardias)) desenmascarados++;
    else if (azar() < 0.6) victimas++;
  }
  n.impostores -= desenmascarados;
  n.victimas += victimas;
  return { desenmascarados, victimas, conElixir };
}
