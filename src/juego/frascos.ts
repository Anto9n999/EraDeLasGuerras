// v0.99.220 — FRASCOS DEL REY (jugabilidad RPG, estilo souls): dos frascos que se rellenan solos al volver a casa.
//  · Cantimplora de curación (R): cura poco a poco mientras bebes (vas más lento: hay que buscar el momento).
//  · Tónico de vigor (F): llena la resistencia y la recupera más deprisa un rato.
// Tienen más cargas cuanto más avanzada la era (la Era Polar, 6, es la que más). Se rellenan en la ciudad o en un
// puesto avanzado (donde se abastece el ejército). Si la cantimplora está vacía, R bebe la mejor poción de la mochila.
// Lógica pura.
export type IdFrasco = 'cura' | 'vigor';
export interface Frascos { cura: number; vigor: number }
export const FRASCO = {
  cura: { nombre: 'Cantimplora de curación', tecla: 'R', cura: 0.4, dur: 1.2, lento: 0.45, cd: 0.6 },
  vigor: { nombre: 'Tónico de vigor', tecla: 'F', dur: 15, regenMult: 1.8, cd: 0.6 },
} as const;
/** cargas máximas según la era (1-6) */
export const maxCargas = (id: IdFrasco, era: number) => (id === 'cura' ? 3 + Math.floor(era / 2) : 2 + Math.floor(era / 3));
export const nuevos = (era: number): Frascos => ({ cura: maxCargas('cura', era), vigor: maxCargas('vigor', era) });
/** Rellena (en casa). Devuelve true si había algo que rellenar. */
export function rellenar(f: Frascos, era: number): boolean {
  const c = maxCargas('cura', era), v = maxCargas('vigor', era), habia = f.cura < c || f.vigor < v;
  f.cura = c; f.vigor = v; return habia;
}
/** Gasta una carga; false si no quedan. */
export function beber(f: Frascos, id: IdFrasco): boolean { if (f[id] <= 0) return false; f[id]--; return true; }
/** Mejor poción de curación de la mochila (de más a menos cura), o null. */
export function mejorCura(curas: Record<string, number>, tengo: (id: string) => number): string | null {
  return Object.entries(curas).filter(([id, c]) => c > 0 && tengo(id) > 0).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}
