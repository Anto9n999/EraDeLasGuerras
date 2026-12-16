/** v0.99.109: ESCOMBROS (lógica pura). Un edificio reducido a cenizas deja escombros de su tamaño. Estorban (ánimo y plagas)
 *  pero se RECICLAN: una parte de la piedra, la madera y el hierro del edificio se recupera. Construir encima los limpia solos. */
export interface Escombro { id: number; x: number; y: number; w: number; h: number; tipo: string; rec: Record<string, number> }
export interface Rect { x: number; y: number; w: number; h: number }
/** Fracción del coste (piedra, madera, hierro) que se recupera al reciclar. */
export const RECICLA = 0.4;
export const RECICLABLES = ['piedra', 'madera', 'hierro'] as const;
export const nuevosEscombros = (): Escombro[] => [];
export function crear(lista: Escombro[], tipo: string, r: Rect, coste: Partial<Record<string, number>>): Escombro {
  const rec: Record<string, number> = {};
  for (const k of RECICLABLES) { const v = Math.floor((coste[k] ?? 0) * RECICLA); if (v > 0) rec[k] = v; }
  const e: Escombro = { id: (lista.reduce((a, q) => Math.max(a, q.id), 0)) + 1, x: r.x, y: r.y, w: r.w, h: r.h, tipo, rec };
  lista.push(e); return e;
}
const solapan = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
/** Quita (y devuelve lo recuperado de) los escombros que pisa `r`. */
export function despejar(lista: Escombro[], r: Rect): Record<string, number> {
  const tot: Record<string, number> = {};
  for (let i = lista.length - 1; i >= 0; i--) if (solapan(lista[i], r)) { for (const [k, v] of Object.entries(lista[i].rec)) tot[k] = (tot[k] ?? 0) + v; lista.splice(i, 1); }
  return tot;
}
export function reciclarTodo(lista: Escombro[]): Record<string, number> { return despejar(lista, { x: -1e9, y: -1e9, w: 2e9, h: 2e9 }); }
export const animo = (n: number) => (n > 0 ? -Math.min(6, n) : 0);
export const resumen = (lista: Escombro[]) => { const t: Record<string, number> = {}; for (const e of lista) for (const [k, v] of Object.entries(e.rec)) t[k] = (t[k] ?? 0) + v; return t; };
