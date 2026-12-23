/** v0.93: RECETARIO DEL REINO. 30 recetas que se preparan UNA vez y dan una mejora PERMANENTE (al Rey o a la ciudad).
 *  Cada una pide muestras de plantas concretas (del registro del reino: se gastan), un ingrediente de la mochila y oro.
 *  Entre todas piden TODAS las plantas del juego: lo común primero, lo raro y de temporada en las últimas. */
import { coma } from './numeros';
import { PLANTAS, IDS_PLANTAS, rarezaPlanta, type IdItem } from './flora';

export const NUM_RECETAS = 30;
export type Mejora = 'vida' | 'ataque' | 'comida' | 'madera' | 'piedra' | 'obras';
export const MEJORAS: Mejora[] = ['vida', 'comida', 'ataque', 'madera', 'obras', 'piedra'];
const NOMBRE: Record<Mejora, string> = { vida: 'Elixir', ataque: 'Tónico de guerra', comida: 'Abono', madera: 'Savia', piedra: 'Ungüento de cantero', obras: 'Cerveza de obreros' };
export const ICONO: Record<Mejora, string> = { vida: '💚', ataque: '💪', comida: '🌾', madera: '🪵', piedra: '🪨', obras: '🔨' };
/** Ingrediente de la mochila (casi siempre de animales) que pide cada receta, por turnos. */
const EXTRA: IdItem[] = ['miel', 'leche', 'carne', 'huevo', 'pescado', 'plumas', 'cuero', 'grasa', 'colmillo', 'cuerno', 'escama', 'perla'];

export interface RecetaReino { id: string; nombre: string; mejora: Mejora; valor: number; plantas: Record<string, number>; extra: [IdItem, number]; oro: number; desc: string }

/** Muestras que pide de cada planta, según lo común que es. */
export const muestrasDe = (id: string) => { const r = rarezaPlanta(id); return r === 'Común' ? 3 : r === 'Poco común' ? 2 : 1; };
/** Valor de la mejora: vida y ataque en puntos; el resto, en tanto por uno (0.03 = +3 %). */
export const valorDe = (m: Mejora, i: number) => (m === 'vida' ? 15 + i * 3 : m === 'ataque' ? 1 + Math.floor(i / 6) : Math.round((0.02 + i * 0.001) * 1000) / 1000);
const textoMejora = (m: Mejora, v: number) => (m === 'vida' ? `+${v} de vida máxima del Rey` : m === 'ataque' ? `+${v} de ataque del Rey` : m === 'obras' ? `obras un ${coma(v * 100, 1)} % más rápidas` : `+${coma(v * 100, 1)} % de ${m}`);

const orden = [...IDS_PLANTAS].sort((a, b) => (PLANTAS[b].rar ?? PLANTAS[b].peso) - (PLANTAS[a].rar ?? PLANTAS[a].peso));
export const RECETAS_REINO: RecetaReino[] = Array.from({ length: NUM_RECETAS }, (_, i) => {
  const ps = orden.slice(Math.round((orden.length * i) / NUM_RECETAS), Math.round((orden.length * (i + 1)) / NUM_RECETAS));
  const m = MEJORAS[i % MEJORAS.length], v = valorDe(m, i), estrella = ps[ps.length - 1];
  return {
    id: `rr_${i}`, nombre: `${NOMBRE[m]} de ${PLANTAS[estrella].nombre.toLowerCase()}`, mejora: m, valor: v,
    plantas: Object.fromEntries(ps.map((p) => [p, muestrasDe(p)])), extra: [EXTRA[i % EXTRA.length], 1 + Math.floor(i / 8)], oro: 40 + i * 45,
    desc: textoMejora(m, v),
  };
});
export const RECETA: Record<string, RecetaReino> = Object.fromEntries(RECETAS_REINO.map((r) => [r.id, r]));

/** Lo que falta para prepararla: plantas (del registro), el ingrediente y el oro. */
export function falta(r: RecetaReino, muestras: Record<string, number>, mochila: Partial<Record<IdItem, number>>, oro: number) {
  return {
    plantas: Object.entries(r.plantas).filter(([p, n]) => (muestras[p] ?? 0) < n),
    extra: (mochila[r.extra[0]] ?? 0) < r.extra[1],
    oro: oro < r.oro,
  };
}
export const completa = (f: ReturnType<typeof falta>) => !f.plantas.length && !f.extra && !f.oro;
/** Suma de una mejora con las recetas ya hechas. */
export const bono = (hechas: readonly string[] | undefined, m: Mejora) => (hechas ?? []).reduce((s, id) => s + (RECETA[id]?.mejora === m ? RECETA[id].valor : 0), 0);
/** Recetas que piden esta planta (para avisar al recogerla). */
export const recetasQuePiden = (planta: string) => RECETAS_REINO.filter((r) => planta in r.plantas);
