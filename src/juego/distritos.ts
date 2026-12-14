// v0.77 — DISTRITOS CON NORMAS PROPIAS (idea del usuario: Cities Skylines). Con la herramienta de caminos se pintan
// barrios; cada uno tiene nombre, color y hasta 2 normas que cambian lo que pasa dentro (producción, desgaste,
// comodidad de las casas, impuestos, tráfico). Lógica pura.
import type { Economia, Edificio } from './economia';
import { clave } from './caminos';

export type Norma = 'artesanos' | 'tranquilo' | 'impuesto' | 'peatonal' | 'brigada';
export const NORMAS: Record<Norma, { nombre: string; desc: string }> = {
  artesanos: { nombre: 'Gremio de artesanos', desc: 'producción +15 %, pero las máquinas se gastan un 30 % más' },
  tranquilo: { nombre: 'Barrio tranquilo', desc: 'las casas suben una categoría más (y +2 de ánimo), pero se produce un 10 % menos' },
  impuesto: { nombre: 'Impuesto de barrio', desc: 'sus casas pagan +15 % de impuestos, pero −3 de ánimo' },
  peatonal: { nombre: 'Calles peatonales', desc: 'la mitad de su gente va a pie por atajos: menos tráfico en los caminos; producción −5 %' },
  brigada: { nombre: 'Brigada de mantenimiento', desc: 'los edificios se gastan un 40 % menos; producción −5 % (los operarios paran a revisar)' },
};
export const IDS_NORMAS = Object.keys(NORMAS) as Norma[];
export const MAX_NORMAS = 2, MAX_DISTRITOS = 6;
export const COLORES_DISTRITO = ['#e0a030', '#50b0d0', '#c060a0', '#70c050', '#d06040', '#a080e0'];
export const NOMBRES_DISTRITO = ['Barrio Alto', 'Barrio del Río', 'Barrio de la Forja', 'Barrio Viejo', 'Barrio del Mercado', 'Barrio de las Escamas'];

export interface Distrito { nombre: string; normas: Norma[]; casillas: number[] }

const cache = new WeakMap<Distrito[], { firma: string; m: Map<number, number> }>();
/** Casilla → índice del distrito. */
function mapa(e: Economia) {
  const ds = e.distritos ?? [], firma = ds.map((d) => d.casillas.length).join(',');
  let c = cache.get(ds);
  if (!c || c.firma !== firma) { const m = new Map<number, number>(); ds.forEach((d, i) => d.casillas.forEach((k) => m.set(k, i))); c = { firma, m }; cache.set(ds, c); }
  return c.m;
}
/** Índice del distrito de una casilla (o -1). */
export const distritoEn = (e: Economia, x: number, y: number) => (e.distritos?.length ? mapa(e).get(clave(Math.floor(x), Math.floor(y))) ?? -1 : -1);
/** El distrito de un edificio: el de su casilla central. */
export const distritoDe = (e: Economia, b: Edificio) => distritoEn(e, b.x + 1, b.y + 1);
const tiene = (e: Economia, b: Edificio, n: Norma) => { const i = distritoDe(e, b); return i >= 0 && e.distritos![i].normas.includes(n); };

export function nuevo(e: Economia) {
  const ds = (e.distritos ??= []);
  if (ds.length >= MAX_DISTRITOS) return -1;
  ds.push({ nombre: NOMBRES_DISTRITO[ds.length % NOMBRES_DISTRITO.length], normas: [], casillas: [] });
  return ds.length - 1;
}
/** Pinta una casilla para el distrito `i` (la quita de cualquier otro). */
export function pintar(e: Economia, i: number, x: number, y: number) {
  const ds = e.distritos ?? [], k = clave(Math.floor(x), Math.floor(y)), ya = distritoEn(e, x, y);
  if (!ds[i] || ya === i) return false;
  if (ya >= 0) ds[ya].casillas.splice(ds[ya].casillas.indexOf(k), 1);
  ds[i].casillas.push(k);
  return true;
}
export function borrar(e: Economia, x: number, y: number) {
  const ya = distritoEn(e, x, y);
  if (ya < 0) return false;
  const c = e.distritos![ya].casillas;
  c.splice(c.indexOf(clave(Math.floor(x), Math.floor(y))), 1);
  return true;
}
/** Pone o quita una norma (como mucho MAX_NORMAS). Devuelve un motivo si no se puede. */
export function alternarNorma(e: Economia, i: number, n: Norma): string | null {
  const d = e.distritos?.[i];
  if (!d) return 'No existe ese distrito.';
  if (d.normas.includes(n)) { d.normas.splice(d.normas.indexOf(n), 1); return null; }
  if (d.normas.length >= MAX_NORMAS) return `Cada distrito puede tener como mucho ${MAX_NORMAS} normas.`;
  d.normas.push(n);
  return null;
}

/** Multiplicador de producción por las normas de su distrito. */
export function multProd(e: Economia, b: Edificio) {
  const i = distritoDe(e, b);
  if (i < 0) return 1;
  const ns = e.distritos![i].normas;
  return 1 + (ns.includes('artesanos') ? 0.15 : 0) - (ns.includes('tranquilo') ? 0.1 : 0) - (ns.includes('peatonal') ? 0.05 : 0) - (ns.includes('brigada') ? 0.05 : 0);
}
/** Multiplicador del desgaste. */
export const multDesgaste = (e: Economia, b: Edificio) => (tiene(e, b, 'artesanos') ? 1.3 : 1) * (tiene(e, b, 'brigada') ? 0.6 : 1);
/** Categorías de más que puede alcanzar una casa. */
export const extraConfort = (e: Economia, b: Edificio) => (tiene(e, b, 'tranquilo') ? 1 : 0);
/** Impuestos de más (fracción) de una casa. */
export const extraImpuesto = (e: Economia, b: Edificio) => (tiene(e, b, 'impuesto') ? 0.15 : 0);
/** Viajeros de cada edificio que no usan los caminos (calles peatonales). */
export const aPie = (e: Economia, b: Edificio, viajeros: number) => (tiene(e, b, 'peatonal') ? Math.floor(viajeros / 2) : 0);
/** Ánimo por las normas: +2 por barrio tranquilo, −3 por impuesto de barrio (solo distritos con casas). */
export function animo(e: Economia): { texto: string; valor: number }[] {
  const out: { texto: string; valor: number }[] = [];
  (e.distritos ?? []).forEach((d, i) => {
    if (!e.edificios.some((b) => b.tipo === 'casa' && distritoDe(e, b) === i)) return;
    if (d.normas.includes('tranquilo')) out.push({ texto: `${d.nombre}: barrio tranquilo`, valor: 2 });
    if (d.normas.includes('impuesto')) out.push({ texto: `${d.nombre}: impuesto de barrio`, valor: -3 });
  });
  return out;
}
