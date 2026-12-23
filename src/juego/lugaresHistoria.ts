// Dónde pasa cada capítulo de los modos historia: la capital o la «aldea» de su imperio o reino, y sus edificios (taberna, puerto, templo…).
import * as CN from './ciudadesNpc';
import * as IM from './imperios';
import * as RN from './reinos';
import type { Donde } from './historias';
export interface CiudadHis { x: number; y: number; nombre: string; rango: CN.Rango }
/** la «aldea» de un reino del Confín es una de sus ciudades, nunca un puesto: los puestos son una torre y dos casas, sin taberna ni mercado, y ahí la historia se atascaba */
export function ciudadDe(imp: string, donde: Donde): CiudadHis {
  if (!imp.startsWith('reino:')) { const ps = IM.poblados(IM.imperio(imp)), p = donde === 'capital' ? ps[0] : ps[1] ?? ps[0]; return { x: p.x, y: p.y, nombre: p.nombre, rango: p.capital ? 'capital' : 'aldea' }; }
  const id = imp.slice(6) as RN.IdReino, sem = RN.DEF_REINO[id].semilla, cap: CiudadHis = RN.capitalReino(id) ?? { x: sem[0], y: sem[1], nombre: RN.DEF_REINO[id].nombre, rango: 'capital' };
  if (donde === 'capital') return cap; const R = RN.CELDA_REINO * 4;
  return RN.ciudadesEn(cap.x - R, cap.y - R, cap.x + R, cap.y + R).filter((c) => c.reino === id && c.rango === 'ciudad').sort((a, b) => a.x - b.x)[0] ?? cap;
}
/** la primera pieza de la lista que tenga esa ciudad. terreno: qué hay en una casilla del mundo */
export function piezaDe(imp: string, donde: Donde, tipos: CN.TipoPieza[], terreno: (x: number, y: number) => ReturnType<CN.Terreno>): { x: number; y: number; t: CN.TipoPieza } | null {
  const p = ciudadDe(imp, donde), px = Math.floor(p.x), py = Math.floor(p.y), c = CN.ciudad(p.rango, CN.semillaDe(p.x, p.y), imp, (dx, dy) => terreno(px + dx + 0.5, py + dy + 0.5));
  for (const t of tipos) { const q = c.piezas.find((z) => z.t === t); if (q) return { x: px + q.x, y: py + q.y + 0.5, t }; } return null;
}
