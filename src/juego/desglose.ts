// I063: de dónde sale cada recurso y en qué se va, por minuto. Lo cuenta la propia economía (tasas), así que siempre suma lo
// mismo que el ritmo que se ve arriba. Sin DOM.
import * as E from './economia';
import type { Economia, Ciudad, Recurso, TipoEd } from './economia';

export interface Parte { causa: string; nombre: string; v: number; /** cuántos edificios de ese tipo */ n?: number }
const NOMBRE: Record<string, string> = { ganado: 'Animales de granja', bonos: 'Bonos y trabajo', clima: 'Tiempo y estación', lena: 'Leña para calentarse', vecinos: 'Lo que comen los vecinos', tropa: 'Lo que comen los soldados', fieras: 'Lo que comen las bestias', castillo: 'Castillo', impuestos: 'Impuestos de los vecinos', gastos: 'Sueldos y mantenimiento' };
export function desglose(e: Economia, c: Ciudad): Record<Recurso, Parte[]> {
  const m = Object.fromEntries(E.RECURSOS.map((r) => [r, new Map<string, number>()])) as Record<Recurso, Map<string, number>>;
  E.tasas(e, c, (r, causa, v) => m[r].set(causa, (m[r].get(causa) ?? 0) + v));
  return Object.fromEntries(E.RECURSOS.map((r) => [r, [...m[r]].filter(([, v]) => Math.abs(v) >= 0.05).map(([causa, v]) => {
    const t = causa.startsWith('ed:') ? causa.slice(3) as TipoEd : null;
    return { causa, v, nombre: t ? E.DEF[t].nombre : NOMBRE[causa] ?? causa, ...(t ? { n: e.edificios.filter((b) => b.tipo === t && b.colonia === undefined).length } : {}) };
  }).sort((a, b) => b.v - a.v)])) as Record<Recurso, Parte[]>;
}
/** En texto, una línea por causa («+20 Granja (2)»), para el cartel que sale al pasar el ratón. */
export const enTexto = (l: Parte[]): string => l.map((p) => `${E.textoRitmo(p.v)}  ${p.nombre}${p.n && p.n > 1 ? ` (${p.n})` : ''}`).join('\n');
