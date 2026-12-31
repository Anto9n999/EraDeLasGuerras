/** v0.92: OFRENDAS DEL CASTILLO. Cada mejora del castillo (del nivel 2 al 15) pide, además del coste de siempre,
 *  una ofrenda de minerales concretos que se gastan al mejorar. Entre todas las mejoras se piden los 100 minerales:
 *  para llegar al castillo máximo hay que haberlos encontrado todos. Los comunes primero; los de las cuevas, al final.
 *  (Los animales y las plantas se piden en la armería y el recetario: armeria.ts y recetario.ts.) */
import * as MI from './minerales';
import { RODEO } from './primerosPasos';

export const PRIMER_NIVEL = 2, ULTIMO_NIVEL = 15;
const NIVELES = Array.from({ length: ULTIMO_NIVEL - PRIMER_NIVEL + 1 }, (_, i) => PRIMER_NIVEL + i);

export interface Ofrenda { minerales: [string, number][] }

/** Cuántas unidades de cada mineral, según su dureza (los comunes se piden más). */
export const CANTIDAD_TIER = [5, 5, 4, 4, 3, 3, 2, 2, 1, 1];

const minOrden = MI.IDS_MINERALES.filter((i) => !MI.MINERALES[i].zona).sort((a, b) => MI.MINERALES[a].tier - MI.MINERALES[b].tier);
/** v0.99.462 (P011): cuántos TIPOS pide cada nivel, del 2 al 15 (pesos): pocos al principio y muchos al final; antes eran siete en todos y el castillo 3 era un muro */
const PESO_NIVEL = [4, 4, 4, 5, 6, 7, 7, 8, 8, 9, 9, 9, 9, 9], TOTAL_PESO = PESO_NIVEL.reduce((a, b) => a + b, 0);
const corte = (k: number) => Math.round((minOrden.length * PESO_NIVEL.slice(0, k).reduce((a, b) => a + b, 0)) / TOTAL_PESO);
export const OFRENDAS: Record<number, Ofrenda> = Object.fromEntries(NIVELES.map((n, k) => [n, { minerales: minOrden.slice(corte(k), corte(k + 1)).map((id) => [id, CANTIDAD_TIER[MI.MINERALES[id].tier]] as [string, number]) }]));
/** v0.99.462 (P011): comprarle a los mercaderes lo que falta. Caro a propósito: ir a buscarlo sale gratis. Lo de nivel 7 o más no se vende. */
export const TIER_VENTA = 6;
export const precio = (id: string) => 25 * (MI.MINERALES[id].tier + 1) ** 2;
/** v0.99.525 (pedido del usuario): no se vende todo, solo ALGUNOS: lo que no tiene ninguna veta cerca de la ciudad (`cerca`), y como mucho la mitad de los que pide
 *  ese castillo; si hay más, los más raros, que son los que peor se encuentran. Lo demás hay que ir a por ello. */
export function vendibles(nivel: number, cerca: ReadonlySet<string>): string[] {
  const l = (OFRENDAS[nivel]?.minerales ?? []).map(([id]) => id);
  return l.filter((id) => MI.MINERALES[id].tier <= TIER_VENTA && !cerca.has(id)).sort((a, b) => MI.MINERALES[b].tier - MI.MINERALES[a].tier).slice(0, Math.floor(l.length / 2));
}
export function compra(f: Falta, vende: readonly string[]): { oro: number; ids: [string, number][] } {
  const ids = f.minerales.filter(([id]) => vende.includes(id)).map(([id, t, q]) => [id, q - t] as [string, number]);
  return { ids, oro: ids.reduce((a, [id, n]) => a + n * precio(id), 0) };
}

export interface Falta { minerales: [string, number, number][] }
/** Lo que falta de la ofrenda para subir el castillo al nivel `nivel` (vacío = completa). */
export function falta(nivel: number, eq: MI.Equipo): Falta {
  return { minerales: (OFRENDAS[nivel]?.minerales ?? []).filter(([id, n]) => MI.tiene(eq, id) < n).map(([id, n]) => [id, MI.tiene(eq, id), n]) };
}
/** v0.99.438: dónde buscar lo que falta (antes no se decía que las cuevas de al lado tienen lo que en la superficie está a miles de casillas) */
export function dondeBuscar(f: Falta): string {
  if (!f.minerales.length) return '';
  const tiers = f.minerales.map(([id]) => MI.MINERALES[id].tier), alto = Math.max(...tiers), bajo = Math.min(...tiers);
  if (alto === 0) return 'Son comunes: hay vetas cerca de tu ciudad, sobre todo entre rocas y colinas.';
  const raros = tiers.filter((x) => x > 0), prof = profDe(alto), cueva = `en las cuevas${prof > 1 ? ` de profundidad ${prof} o más` : Math.min(...raros) <= 2 ? ' poco profundas' : ''}`; // una cueva de profundidad p da minerales de nivel p-1 a p+4
  return `${bajo === 0 ? 'Los comunes están cerca. ' : ''}${bajo === 0 ? 'Los demás salen' : 'Salen'} ${cueva}${alto <= 6 ? ' y en vetas lejos de casa: cuanto más te alejas del centro del mapa, más raras' : ''}.`;
}
/** v0.99.501 (H067): el siguiente pico que hay que hacerse para poder picar lo que pide la ofrenda, o null si el de ahora vale (o si ya lo tienes todo). */
export function picoQueFalta(nivel: number, eq: MI.Equipo): MI.Pico | null {
  const pide = Math.max(-1, ...falta(nivel, eq).minerales.map(([id]) => MI.MINERALES[id].tier)), m = MI.mejorPico(eq), hay = (eq.picos[m.nivel] ?? 0) > 0 ? m.nivel : -1;
  return pide > hay ? MI.PICOS[hay + 1] : null;
}
/** Lo que la ofrenda de `nivel` se va a llevar y hacía falta para el pico que pide la SIGUIENTE. null si no estorba. */
export function guardaPico(nivel: number, eq: MI.Equipo): MI.Pico | null {
  if (!OFRENDAS[nivel + 1]) return null;
  const gasta = new Map(OFRENDAS[nivel]?.minerales ?? []), luego: MI.Equipo = { ...eq, minerales: Object.fromEntries(Object.entries(eq.minerales).map(([id, n]) => [id, Math.max(0, n - (gasta.get(id) ?? 0))])) };
  const p = picoQueFalta(nivel + 1, luego); if (!p) return null;
  return p.receta.some((r) => gasta.has(r.mineral!) && MI.tiene(luego, r.mineral!) < r.n) ? p : null;
}
/** v0.99.533 (H112): el pico que toca hacerse para este castillo, o para el siguiente si esta ofrenda se lleva lo que cuesta. */
export const picoQueToca = (nivel: number, eq: MI.Equipo): MI.Pico | null => picoQueFalta(nivel, eq) ?? guardaPico(nivel, eq);
/** v0.99.533 (H112): lo que falta de la receta de ese pico. Si la ofrenda pide el mismo mineral, cuentan los dos: 3 fragmentos del pico y 1 del castillo son 4. */
export function faltaPico(nivel: number, eq: MI.Equipo): Falta {
  const p = picoQueToca(nivel, eq), pide = new Map(OFRENDAS[nivel]?.minerales ?? []); if (!p) return { minerales: [] };
  return { minerales: p.receta.map((r) => [r.mineral!, MI.tiene(eq, r.mineral!), r.n + (pide.get(r.mineral!) ?? 0)] as [string, number, number]).filter(([, t, q]) => t < q) };
}
/** Lo que una cueva tiene que traer seguro: lo que falta para el castillo y para el pico con que se pica. Cerca de casa, lo de nivel 8 y 9 solo sale así. */
export const paraCueva = (nivel: number, eq: MI.Equipo): string[] => [...new Set([...faltaPico(nivel, eq).minerales, ...falta(nivel, eq).minerales].map(([id]) => id))];
/** Profundidad de cueva desde la que sale seguro un mineral de ese nivel (la misma cuenta que `asegurar`). */
export const profDe = (tier: number) => Math.max(1, tier - 4);
export const completa = (f: Falta) => !f.minerales.length;
export const cuentaFalta = (f: Falta) => f.minerales.length;
/** Entrega la ofrenda: gasta los minerales. */
export function entregar(nivel: number, eq: MI.Equipo) {
  for (const [id, n] of OFRENDAS[nivel]?.minerales ?? []) eq.minerales[id] = Math.max(0, MI.tiene(eq, id) - n);
}
/** Nivel de castillo (pendiente) cuya ofrenda pide este mineral, para marcarlo en la mochila. */
export function nivelQuePideMineral(id: string, nivelActual: number): number | null {
  for (let n = Math.max(PRIMER_NIVEL, nivelActual + 1); n <= ULTIMO_NIVEL; n++) if (OFRENDAS[n].minerales.some(([m]) => m === id)) return n;
  return null;
}

/** v0.99.500: el sitio más cercano a `c` de cada mineral que falta (la tarjeta decía «cerca» a 130 casillas). Primero los ya vistos en el mapa. */
export interface SitioVeta { id: string; x: number; y: number; d: number; visto: boolean; /** v0.99.536 (H117): hay una bestia grande al lado */ peligro?: boolean }
export function vetasQueFaltan(f: Falta, vetas: readonly { kind: string; x: number; y: number }[], c: { x: number; y: number }, visto: (x: number, y: number) => boolean, peligro?: (x: number, y: number) => boolean): SitioVeta[] {
  const caro = (v: SitioVeta) => v.d + (v.peligro ? RODEO : 0);
  return f.minerales.flatMap(([id]) => vetas.filter((v) => v.kind === id).map((v) => ({ id, x: v.x, y: v.y, d: Math.hypot(v.x - c.x, v.y - c.y), visto: visto(v.x, v.y) }))
    .sort((a, b) => +b.visto - +a.visto || a.d - b.d).slice(0, peligro ? 6 : 1).map((v) => (peligro ? { ...v, peligro: peligro(v.x, v.y) } : v)).sort((a, b) => +b.visto - +a.visto || caro(a) - caro(b)).slice(0, 1)).sort((a, b) => a.d - b.d);
}
