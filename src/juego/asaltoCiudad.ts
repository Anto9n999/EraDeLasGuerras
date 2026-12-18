// v0.99.194 — ASALTO A CIUDADES NPC. Cuando tu ejército llega a una ciudad enemiga, sus murallas, puertas, torres,
// castillo y edificios pasan a tener vida: las murallas y puertas CIERRAN EL PASO a tus tropas (hay que abrir brecha),
// las torres y el castillo DISPARAN, y todo se puede derribar. Cuando el Rey se va y no queda nadie tuyo cerca, la
// ciudad se reconstruye sola. El botín de vencer una ciudad solo se da UNA vez (botinDado). Lógica pura.
import type { Pieza, TipoPieza } from './ciudadesNpc';

/** Vida base de cada pieza (se multiplica por la dureza de la ciudad). Las que no están no se pueden romper. */
export const VIDA_PIEZA: Partial<Record<TipoPieza, number>> = {
  muralla: 240, puerta: 420, torre: 360, torreon: 650, castillo: 1500, casa: 100, taberna: 170, mercado: 190, templo: 240,
  firma: 550, molino: 140, almiar: 30, pozo: 50, puerto: 300,
};
/** Piezas que cierran el paso (una casilla cada una). */
export const BLOQUEA: ReadonlySet<TipoPieza> = new Set<TipoPieza>(['muralla', 'puerta', 'torre']);
/** Piezas que disparan a tus tropas y al Rey. */
export const DISPARA: Partial<Record<TipoPieza, { alcance: number; dano: number; cd: number }>> = {
  torre: { alcance: 9, dano: 11, cd: 1.7 }, torreon: { alcance: 11, dano: 18, cd: 2.1 }, castillo: { alcance: 12, dano: 26, cd: 2.6 },
};
/** Premio de moral al derribar las piezas clave (lo usa main: la guarnición pierde vida). */
export const GOLPE_MORAL: Partial<Record<TipoPieza, number>> = { castillo: 0.35, torreon: 0.15, firma: 0.15 };
/** Segundos sin nadie tuyo cerca para que la ciudad se reconstruya. */
export const RECONSTRUYE_S = 90;

export interface Asalto {
  clave: string; fx: number; fy: number; R: number; dureza: number;
  /** índice de pieza de la ciudad → índice aquí (-1 si no se rompe) */
  dePieza: number[];
  tipos: TipoPieza[]; px: number[]; py: number[];
  vida: number[]; max: number[];
  /** recarga de cada pieza que dispara */
  cd: number[];
  /** casilla (clave) → índice de la pieza que la cierra */
  cierra: Map<number, number>;
  /** última vez (ms) que hubo alguien tuyo cerca */
  visto: number;
  rotas: number;
  /** último aviso de «has derribado el N %» (cuartos) */
  aviso: number;
}
const claveCas = (x: number, y: number) => (y + 20000) * 100000 + (x + 20000);
/** Casilla que ocupa una pieza de muralla, puerta o torre (su dibujo tiene el pie en x+0,5, y+1). */
export const casillaPieza = (fx: number, fy: number, p: Pieza): [number, number] => [fx + Math.floor(p.x), fy + Math.round(p.y) - 1];

export function nuevoAsalto(clave: string, fx: number, fy: number, R: number, piezas: Pieza[], dureza: number, ahora: number): Asalto {
  const a: Asalto = { clave, fx, fy, R, dureza, dePieza: [], tipos: [], px: [], py: [], vida: [], max: [], cd: [], cierra: new Map(), visto: ahora, rotas: 0, aviso: 0 };
  for (const p of piezas) {
    const v = VIDA_PIEZA[p.t];
    if (!v) { a.dePieza.push(-1); continue; }
    a.dePieza.push(a.tipos.length);
    const i = a.tipos.length;
    a.tipos.push(p.t); a.px.push(fx + p.x); a.py.push(fy + p.y - 0.5);
    a.vida.push(v * dureza); a.max.push(v * dureza); a.cd.push(Math.random() * 2);
    if (BLOQUEA.has(p.t)) { const [x, y] = casillaPieza(fx, fy, p); a.cierra.set(claveCas(x, y), i); }
  }
  return a;
}
export const viva = (a: Asalto, i: number) => a.vida[i] > 0;
/** ¿Esta casilla la cierra una pieza en pie? */
export function cerrada(a: Asalto, x: number, y: number) {
  const i = a.cierra.get(claveCas(Math.floor(x), Math.floor(y)));
  return i !== undefined && viva(a, i);
}
/** La pieza en pie más cercana a (x, y) a menos de `r` casillas (o -1). Si `soloMuro`, solo murallas, puertas y torres. */
export function piezaCerca(a: Asalto, x: number, y: number, r: number, soloMuro = false) {
  let mejor = -1, dm = r;
  for (let i = 0; i < a.tipos.length; i++) {
    if (!viva(a, i) || (soloMuro && !BLOQUEA.has(a.tipos[i]))) continue;
    const d = Math.hypot(a.px[i] - x, a.py[i] - y);
    if (d < dm) { dm = d; mejor = i; }
  }
  return mejor;
}
/** Daña una pieza. Devuelve true si con este golpe se ha derrumbado. */
export function golpear(a: Asalto, i: number, d: number) {
  if (i < 0 || !viva(a, i)) return false;
  a.vida[i] -= d;
  if (a.vida[i] > 0) return false;
  a.vida[i] = 0; a.rotas++;
  return true;
}
/** Proporción de la ciudad derribada (0-1). */
export const derribado = (a: Asalto) => a.tipos.length ? a.rotas / a.tipos.length : 0;
/** Torres en pie que están listas para disparar este fotograma (y las recarga). */
export function disparos(a: Asalto, dt: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < a.tipos.length; i++) {
    const def = DISPARA[a.tipos[i]];
    if (!def || !viva(a, i)) continue;
    a.cd[i] -= dt;
    if (a.cd[i] <= 0) { out.push(i); a.cd[i] = def.cd; }
  }
  return out;
}
/** ¿Toca reconstruirla? (nadie tuyo cerca desde hace RECONSTRUYE_S) */
export const reconstruir = (a: Asalto, ahora: number) => ahora - a.visto > RECONSTRUYE_S * 1000;
/** Texto del derrumbe de una pieza. */
export function textoDerrumbe(t: TipoPieza): string | null {
  switch (t) {
    case 'puerta': return '💥 ¡La puerta ha cedido!';
    case 'muralla': return '🧱 ¡Brecha en la muralla!';
    case 'torre': return '🗼 ¡Torre derribada!';
    case 'torreon': return '🏰 ¡El torreón se derrumba! La guarnición pierde el ánimo.';
    case 'castillo': return '🏰 ¡EL CASTILLO HA CAÍDO! La guarnición se desmorona.';
    case 'firma': return '🔥 ¡Su emblema arde! La guarnición pierde el ánimo.';
    default: return null;
  }
}

// ---------------- botín único ----------------
/** ¿Esta victoria todavía da botín? (cada ciudad lo da una sola vez; después, nada) */
export const daBotin = (dados: readonly string[], clave: string) => !dados.includes(clave);
export function marcarBotin(dados: string[], clave: string) { if (!dados.includes(clave)) dados.push(clave); }
