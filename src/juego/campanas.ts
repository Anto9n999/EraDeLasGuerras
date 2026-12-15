/** v0.99.29: campañas. Cadenas de misiones por región, cada una con un jefe final. Las misiones se comprueban
 *  con contadores que ya lleva la partida (enemigos abatidos, hordas, campamentos, jefes de mazmorra, lunas rojas,
 *  fortalezas…): al empezar un paso se apunta el valor de partida y se cuenta desde ahí. */
import type { TipoU } from './combate';

export type Contador = 'abatidos' | 'hordas' | 'campamentos' | 'mazmorras' | 'lunas' | 'fortalezas';
export type Paso =
  | { t: 'contar'; c: Contador; n: number; texto: string }
  | { t: 'ir'; texto: string }
  | { t: 'jefe'; texto: string; jefe: string; guardia: TipoU[]; mult: number };
export interface DefCampana { id: string; nombre: string; region: string; era: number; desc: string; angulo: number; dist: number; pasos: Paso[]; premio: { oro: number; esquirlas: number } }
const C = (c: Contador, n: number, texto: string): Paso => ({ t: 'contar', c, n, texto });
export const CAMPANAS: DefCampana[] = [
  { id: 'barro', nombre: 'La sombra del Barro', region: 'las praderas', era: 1, angulo: 0.3, dist: 110, desc: 'Un saurio gigante reúne a los clanes de las praderas. Hay que pararlo antes de que marche sobre tu ciudad.', premio: { oro: 500, esquirlas: 1 },
    pasos: [C('abatidos', 25, 'Abate 25 enemigos'), C('campamentos', 2, 'Arrasa 2 campamentos saurios'), C('hordas', 2, 'Rechaza 2 hordas'), { t: 'ir', texto: 'Encuentra su guarida' }, { t: 'jefe', texto: 'Vence al Gran Saurio del Barro', jefe: 'Gran Saurio del Barro', guardia: ['jefe', 'raptor', 'raptor', 'raptor', 'raptor', 'bruto'] as TipoU[], mult: 3 }] },
  { id: 'tuneles', nombre: 'Los túneles olvidados', region: 'las colinas', era: 1, angulo: 2.1, dist: 160, desc: 'Algo sale de noche de las ruinas bajo las colinas. Los vecinos hablan de un basilisco.', premio: { oro: 900, esquirlas: 1 },
    pasos: [C('mazmorras', 1, 'Vence al jefe de una mazmorra'), C('campamentos', 3, 'Arrasa 3 campamentos'), { t: 'ir', texto: 'Sigue el rastro hasta el nido' }, { t: 'jefe', texto: 'Vence al Basilisco Rey', jefe: 'Basilisco Rey', guardia: ['basilisco', 'basilisco', 'basilisco', 'iguana', 'iguana', 'triceratops'] as TipoU[], mult: 4 }] },
  { id: 'cumbres', nombre: 'Fuego en las cumbres', region: 'las montañas', era: 2, angulo: 4.0, dist: 220, desc: 'Una wyvern salvaje quema las aldeas de montaña y sus crías anidan cerca.', premio: { oro: 1600, esquirlas: 2 },
    pasos: [C('hordas', 4, 'Rechaza 4 hordas'), C('abatidos', 150, 'Abate 150 enemigos'), { t: 'ir', texto: 'Sube a las cumbres' }, { t: 'jefe', texto: 'Vence a la Wyvern de Brasa', jefe: 'Wyvern de Brasa', guardia: ['wyvern', 'pterodactilo', 'pterodactilo', 'pterodactilo', 'bruto', 'bruto'] as TipoU[], mult: 2.5 }] },
  { id: 'noche', nombre: 'La noche sin fin', region: 'los pantanos', era: 3, angulo: 5.3, dist: 260, desc: 'Cada luna roja es más larga. Un dragón antiguo despierta en los pantanos.', premio: { oro: 2600, esquirlas: 3 },
    pasos: [C('lunas', 1, 'Sobrevive a una noche de luna roja'), C('abatidos', 300, 'Abate 300 enemigos'), C('mazmorras', 2, 'Vence a 2 jefes de mazmorra'), { t: 'ir', texto: 'Busca su cubil' }, { t: 'jefe', texto: 'Vence al Dragón de la Noche', jefe: 'Dragón de la Noche', guardia: ['dragon_ancestral', 'wyvern', 'basilisco', 'basilisco'] as TipoU[], mult: 1.8 }] },
  { id: 'caudillo', nombre: 'El último caudillo', region: 'las tierras rojas', era: 4, angulo: 1.2, dist: 320, desc: 'Los clanes supervivientes se unen bajo un solo caudillo. Es la guerra final contra la horda.', premio: { oro: 4000, esquirlas: 5 },
    pasos: [C('fortalezas', 1, 'Arrasa la fortaleza de un clan'), C('hordas', 6, 'Rechaza 6 hordas'), C('mazmorras', 3, 'Vence a 3 jefes de mazmorra'), { t: 'ir', texto: 'Marcha a su campamento de guerra' }, { t: 'jefe', texto: 'Vence al Caudillo de los Caudillos', jefe: 'Caudillo de los Caudillos', guardia: ['jefe', 'bruto', 'bruto', 'bruto', 'bruto', 'chaman', 'chaman', 'raptor', 'raptor', 'raptor'] as TipoU[], mult: 6 }] },
];
export const porId = (id: string) => CAMPANAS.find((c) => c.id === id);
export const oroPaso = (c: DefCampana) => Math.round(c.premio.oro / 5);

export interface Activa { id: string; paso: number; base: number; lugar: { x: number; y: number } }
export interface EstadoCampanas { activa: Activa | null; hechas: string[] }
export const nuevo = (): EstadoCampanas => ({ activa: null, hechas: [] });
export const normalizar = (e?: Partial<EstadoCampanas>): EstadoCampanas => ({ activa: e?.activa && porId(e.activa.id) ? e.activa : null, hechas: e?.hechas ?? [] });
/** Las campañas se abren en orden y según la era. */
export function disponible(e: EstadoCampanas, id: string, era: number): string | null {
  const i = CAMPANAS.findIndex((c) => c.id === id), c = CAMPANAS[i];
  if (!c) return 'No existe';
  if (e.hechas.includes(id)) return 'Completada';
  if (e.activa) return e.activa.id === id ? 'En curso' : 'Ya tienes otra campaña en curso';
  if (i > 0 && !e.hechas.includes(CAMPANAS[i - 1].id)) return `Antes: ${CAMPANAS[i - 1].nombre}`;
  if (era < c.era) return `Desde la era ${c.era}`;
  return null;
}
/** Dónde está el lugar de la campaña: a su distancia y ángulo desde la ciudad, en tierra firme. */
export function lugarDe(c: DefCampana, desde: { x: number; y: number }, pisable: (x: number, y: number) => boolean): { x: number; y: number } {
  for (let k = 0; k < 300; k++) {
    const a = c.angulo + (k % 12) * 0.09 * (k % 2 ? 1 : -1), d = c.dist + Math.floor(k / 12) * 6;
    const x = Math.round(desde.x + Math.cos(a) * d), y = Math.round(desde.y + Math.sin(a) * d);
    if (pisable(x, y) && pisable(x + 2, y) && pisable(x - 2, y) && pisable(x, y + 2)) return { x, y };
  }
  return { x: Math.round(desde.x + Math.cos(c.angulo) * c.dist), y: Math.round(desde.y + Math.sin(c.angulo) * c.dist) };
}
export function empezar(e: EstadoCampanas, id: string, lugar: { x: number; y: number }, valor: (c: Contador) => number) {
  e.activa = { id, paso: 0, base: 0, lugar };
  rebase(e, valor);
}
function rebase(e: EstadoCampanas, valor: (c: Contador) => number) {
  const a = e.activa!, p = porId(a.id)!.pasos[a.paso];
  a.base = p && p.t === 'contar' ? valor(p.c) : 0;
}
export const pasoActual = (e: EstadoCampanas): Paso | null => (e.activa ? porId(e.activa.id)!.pasos[e.activa.paso] ?? null : null);
/** Progreso del paso actual (hecho / total). */
export function progreso(e: EstadoCampanas, valor: (c: Contador) => number, cerca: boolean): [number, number] {
  const p = pasoActual(e);
  if (!p) return [0, 1];
  if (p.t === 'contar') return [Math.min(p.n, Math.max(0, valor(p.c) - e.activa!.base)), p.n];
  if (p.t === 'ir') return [cerca ? 1 : 0, 1];
  return [0, 1];
}
export type Avance = { tipo: 'paso'; texto: string } | { tipo: 'fin'; campana: DefCampana } | null;
/** Avanza si el paso está cumplido. `jefeVencido` = el jefe del paso final ha caído. */
export function comprobar(e: EstadoCampanas, valor: (c: Contador) => number, cerca: boolean, jefeVencido = false): Avance {
  const p = pasoActual(e);
  if (!p) return null;
  const [h, t] = progreso(e, valor, cerca);
  if (!(h >= t || (p.t === 'jefe' && jefeVencido))) return null;
  const c = porId(e.activa!.id)!;
  e.activa!.paso++;
  if (e.activa!.paso >= c.pasos.length) { e.hechas.push(c.id); e.activa = null; return { tipo: 'fin', campana: c }; }
  rebase(e, valor);
  return { tipo: 'paso', texto: p.texto };
}
export const claveJefe = (id: string) => `campana:${id}`;
