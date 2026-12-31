// v0.99.532: ¿QUÉ BARRIO NO TIENE GUARDIA CERCA? Los guardias y los soldados apostados acuden a lo que tiran a menos de BARRIO casillas (ia.ts). En la partida medida,
// los dos Cuerpos de guardia estaban en la otra punta de la ciudad y nadie paraba a la horda del sur. Aquí se busca el grupo de edificios sin cubrir y dónde poner otro. Lógica pura.
import { BARRIO } from './ia';
import * as HU from './huella';
import * as E from './economia';
import type { Edificio, TipoEd } from './economia';

type Punto = { x: number; y: number };
/** edificios sin cubrir y juntos para que merezca un Cuerpo de guardia */
export const MIN_GRUPO = 10;
/** hasta donde se cuenta al buscar sitio: algo menos de lo que acuden, que el enemigo pega por el lado de fuera */
export const CUBRE = BARRIO - 2;
const NO_CUENTA = new Set<TipoEd>(['foso', 'trampa', 'muralla', 'farola', 'colonia', 'parque', 'fuente', 'estatua']);
/** donde forman los guardias de un Cuerpo de guardia (cicloNoche, en main.ts) */
export const puestoDe = (b: Punto): Punto => ({ x: b.x + 1, y: b.y + 3 });
/** Los edificios a los que no llega nadie. */
export function sinCubrir(eds: readonly Edificio[], apostados: readonly Punto[]): Punto[] {
  const ps = [...eds.filter((b) => b.tipo === 'cuerpo_guardia').map(puestoDe), ...apostados];
  return eds.filter((b) => b.colonia === undefined && !NO_CUENTA.has(b.tipo)).map((b) => HU.centro(b)).filter((q) => !ps.some((p) => Math.hypot(p.x - q.x, p.y - q.y) < BARRIO));
}
const cuantos = (l: readonly Punto[], p: Punto) => { let n = 0; for (const q of l) if (Math.hypot(p.x - q.x, p.y - q.y) < CUBRE) n++; return n; };
/** El grupo mayor que cubriría un solo Cuerpo de guardia, o null si no llega a MIN_GRUPO. */
export function grupo(l: readonly Punto[]): (Punto & { n: number }) | null {
  let m: (Punto & { n: number }) | null = null; for (const p of l) { const n = cuantos(l, p); if (!m || n > m.n) m = { x: p.x, y: p.y, n }; }
  return m && m.n >= MIN_GRUPO ? m : null;
}
/** Lo que vale cada sitio para mejorSitio.ts: 1 = cubre todo el grupo. */
export const factor = (l: readonly Punto[], g: { n: number }) => (x: number, y: number) => Math.min(1, cuantos(l, puestoDe({ x, y })) / g.n);
/** ¿Se dice? Desde la Era del Hierro y la quinta horda (las primeras son flojas a propósito); si lo ha dejado, no vuelve hasta que el barrio crezca la mitad o la horda tire algo allí (`caen`). */
export const toca = (era: number, oleada: number, g: { n: number } | null, calla: number | undefined) => !!g && era >= 2 && oleada >= 5 && (calla === undefined || g.n >= calla * 1.5);
/** Tras un ataque que tira algo allí se vuelve a decir, pero no si ya lo ha dejado estas veces. */
export const BASTA = 2;
export const vuelve = (caen: number, veces: number | undefined) => caen > 0 && (veces ?? 0) < BASTA;
export const consejo = (n: number, caen: number) => caen ? `La horda ha tirado ${caen === 1 ? 'un edificio' : `${caen} edificios`} en un barrio sin guardia cerca. Un Cuerpo de guardia allí saldrá a pararlos.` : `Hay ${n} edificios lejos de todos tus guardias. Un Cuerpo de guardia allí sale a parar a quien los ataque.`;
export const textoPoner = (hay: boolean) => `${E.DEF.cuerpo_guardia.nombre}: ${hay ? 'el marco verde es el mejor sitio para el barrio sin guardia. Si no hay calle, llévala hasta allí.' : 'sus guardias acuden si atacan a menos de 20 casillas.'}`;
