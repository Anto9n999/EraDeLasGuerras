// v0.71 — CASAS QUE MEJORAN SOLAS (idea del usuario: Kingdoms Reborn). Cada casa mira qué tiene cerca: comida
// (despensa o mercado), agua (fuente o baños), fe (templo) y ocio (taberna, plaza, teatro o parque). Con más
// necesidades cubiertas sube de categoría poco a poco (Choza → Mansión): caben más vecinos y pagan más impuestos.
// Si pierde servicios, baja. Lógica pura (sin DOM).
import type { Economia, Edificio, TipoEd } from './economia';
import { extraConfort, extraImpuesto } from './distritos';
import { valorEra } from './mejorasEra';

export type Necesidad = 'comida' | 'agua' | 'fe' | 'ocio' | 'educacion';
/** `desde`: la era en que los vecinos empiezan a pedirlo (v0.99.388: en la Tribal beben del río y aún no hay escuelas) */
export const NECESIDADES: { id: Necesidad; nombre: string; tipos: TipoEd[]; radio: number; desde?: number }[] = [
  { id: 'comida', nombre: 'Comida (despensa o mercado)', tipos: ['despensa', 'mercado'], radio: 12 },
  { id: 'agua', nombre: 'Agua (fuente o baños)', tipos: ['fuente', 'banos', 'lavadero'], radio: 10, desde: 2 },
  { id: 'fe', nombre: 'Fe (oratorio o templo)', tipos: ['oratorio', 'templo'], radio: 16 },
  { id: 'ocio', nombre: 'Ocio (taberna, plaza, teatro o parque)', tipos: ['taberna', 'plaza', 'teatro', 'parque', 'posada'], radio: 14 },
  // v0.99.55: la escuela (o la biblioteca y la universidad) da una necesidad más: con 4 de las 5 ya es Mansión
  { id: 'educacion', nombre: 'Educación (escuela, biblioteca o universidad)', tipos: ['escuela', 'biblioteca', 'universidad'], radio: 12, desde: 2 },
];
/** Radio de una necesidad (la escuela llega más lejos en cada era). */
export const radioDe = (n: (typeof NECESIDADES)[number], era = 1) => (n.id === 'educacion' ? valorEra('escuela', era) : n.radio);
/** Lo que piden los vecinos en esta era. */
export const pedidas = (era = 1) => NECESIDADES.filter((n) => (n.desde ?? 1) <= era);
/** Categoría según las necesidades cubiertas (0-4). */
export const CATEGORIAS = ['Choza', 'Casa humilde', 'Casa', 'Casa acomodada', 'Mansión'];
/** Vecinos de más por nivel de casa en cada categoría. */
export const EXTRA_VECINOS = [0, 0, 1, 2, 4];
/** Impuestos de más que pagan sus vecinos (fracción). */
export const EXTRA_IMPUESTOS = [0, 0, 0.05, 0.12, 0.25];
/** s que tarda en subir (o bajar) una categoría. */
export const T_CAMBIO = 30;

const listo = (b: Edificio) => b.obra <= 0;
/** Qué necesidades tiene cubiertas una casa (por los servicios terminados a su alcance). */
/** v0.99.48: los servicios terminados de cada necesidad (se calculan una vez y no por cada casa). */
export const servicios = (e: Economia): Edificio[][] => NECESIDADES.map((n) => e.edificios.filter((s) => listo(s) && n.tipos.includes(s.tipo)));
export function cubiertas(e: Economia, b: Edificio, serv = servicios(e)): Record<Necesidad, boolean> {
  const r = {} as Record<Necesidad, boolean>;
  const rad = NECESIDADES.map((n) => radioDe(n, e.era ?? 1));
  NECESIDADES.forEach((n, i) => { r[n.id] = serv[i].some((s) => Math.hypot(s.x - b.x, s.y - b.y) <= rad[i]); });
  return r;
}
export const objetivo = (e: Economia, b: Edificio, serv?: Edificio[][]) => Math.max(0, Math.min(4, Object.values(cubiertas(e, b, serv)).filter(Boolean).length + (e.distritos?.length ? extraConfort(e, b) : 0) + (e.sitio?.[b.id] ?? 0))); // v0.99.343: + el sitio // v0.77: barrio tranquilo
/** Categoría actual (entera) de una casa. Las casas antiguas sin dato empiezan como Casa humilde. */
export const categoria = (b: Edificio) => Math.max(0, Math.min(4, Math.floor(b.confort ?? 1)));

/** v0.99.55: casas que acaban de subir de categoría (main.ts las celebra con un rótulo y las vacía). */
export const subidas: { x: number; y: number; cat: number }[] = [];
/** Cada casa se acerca a su categoría objetivo poco a poco. Devuelve avisos cuando una casa sube a acomodada o mansión. */
// v0.99.341 (rendimiento): el confort cambia muy despacio (30 s por categoría): se recalcula cada medio segundo con el tiempo
// acumulado, no en cada fotograma.
const acum = new WeakMap<Economia, number>();
export function actualizar(e: Economia, dt: number): string[] {
  const a = (acum.get(e) ?? 0) + dt;
  if (a < 0.5) { acum.set(e, a); return []; }
  acum.set(e, 0); dt = a;
  const avisos: string[] = [], serv = servicios(e);
  for (const b of e.edificios) {
    if (b.tipo !== 'casa' || !listo(b)) continue;
    const antes = categoria(b), obj = objetivo(e, b, serv), c = b.confort ?? 1;
    b.confort = obj > c ? Math.min(obj, c + dt / T_CAMBIO) : obj < Math.floor(c) ? Math.max(obj, c - dt / T_CAMBIO) : c;
    const ahora = categoria(b);
    if (ahora > antes && subidas.length < 40) subidas.push({ x: b.x + 1, y: b.y, cat: ahora });
    if (ahora > antes && ahora >= 3) avisos.push(`🏡 Una casa ha mejorado a ${CATEGORIAS[ahora]}: tiene ${ahora === 4 ? 'de todo' : 'casi de todo'} cerca.`);
  }
  return avisos;
}
/** Vecinos de más por las categorías de las casas. */
export const viviendaExtra = (e: Economia) => e.edificios.reduce((a, b) => a + (b.tipo === 'casa' && listo(b) ? EXTRA_VECINOS[categoria(b)] * b.nivel : 0), 0);
/** Impuestos de más (fracción), media ponderada por nivel de las casas. */
export function impuestosExtra(e: Economia) {
  let n = 0, s = 0;
  for (const b of e.edificios) if (b.tipo === 'casa' && listo(b)) { n += b.nivel; s += (EXTRA_IMPUESTOS[categoria(b)] + (e.distritos?.length ? extraImpuesto(e, b) : 0)) * b.nivel; }
  return n ? s / n : 0;
}
