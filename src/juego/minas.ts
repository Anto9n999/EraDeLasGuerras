/** v1.4: minería. Yacimientos repartidos de forma procedimental por el mapa; se descubren, se explotan con minas de extracción y se agotan. */
import { azar, T } from '../mundo/mundo';
import { valorEra } from './mejorasEra';
import type { Recurso } from './economia';

export type KindMina = 'hierro' | 'carbon' | 'cobre' | 'piedra' | 'oro' | 'eter';
export const KINDS: KindMina[] = ['hierro', 'carbon', 'cobre', 'piedra', 'oro', 'eter'];
export interface InfoKind { nombre: string; icono: string; color: string; peso: number; base: number; terreno: number[] }
export const INFO: Record<KindMina, InfoKind> = {
  hierro: { nombre: 'Veta de hierro', icono: '⛏', color: '#b86a4a', peso: 10, base: 16, terreno: [T.COLINA, T.MONTANA, T.TIERRAS_ROJAS, T.TAIGA] },
  carbon: { nombre: 'Filón de carbón', icono: '⚫', color: '#2a2a30', peso: 8, base: 14, terreno: [T.COLINA, T.MONTANA, T.CIENAGA, T.VOLCAN, T.TAIGA, T.MANGLAR] },
  cobre: { nombre: 'Veta de cobre', icono: '🟠', color: '#d8803a', peso: 7, base: 12, terreno: [T.DESIERTO, T.MONTANA, T.TIERRAS_ROJAS, T.SABANA, T.COLINA] },
  piedra: { nombre: 'Cantera de piedra', icono: '🪨', color: '#b3a796', peso: 8, base: 18, terreno: [T.COLINA, T.MONTANA, T.CUMBRE, T.ESTEPA, T.PRADERA] },
  oro: { nombre: 'Filón de oro', icono: '🟡', color: '#f2c230', peso: 3, base: 5, terreno: [T.MONTANA, T.DESIERTO, T.TIERRAS_ROJAS, T.CUMBRE] },
  eter: { nombre: 'Cristales de éter', icono: '🔷', color: '#7fe0ff', peso: 1.4, base: 3, terreno: [T.VOLCAN, T.CUMBRE, T.MONTANA] },
};
export const RECURSO_DE: Record<KindMina, Recurso> = { hierro: 'hierro', carbon: 'carbon', cobre: 'cobre', piedra: 'piedra', oro: 'oro', eter: 'eter' };
export interface Yacimiento { clave: string; x: number; y: number; kind: KindMina; riq: number; reserva: number }
export const RIQUEZA = ['', 'Pobre', 'Rico', 'Riquísimo'];
export const CELDA = 40;
const DENSIDAD = 0.6;
export const claveYac = (ci: number, cj: number) => `y:${ci}:${cj}`;
export const reservaDe = (riq: number) => 1500 * riq;

/** Yacimiento de una celda de 40×40 casillas (o null). Siempre el mismo para la misma semilla. */
export function yacimientoDe(ci: number, cj: number, tipoEn: (x: number, y: number) => number): Yacimiento | null {
  if (azar(ci, cj, 7101) > DENSIDAD) return null;
  const x = ci * CELDA + Math.floor(azar(ci, cj, 7102) * (CELDA - 4)) + 2, y = cj * CELDA + Math.floor(azar(ci, cj, 7103) * (CELDA - 4)) + 2;
  const t = tipoEn(x, y);
  const c = KINDS.filter((k) => INFO[k].terreno.includes(t));
  if (!c.length) return null;
  const total = c.reduce((a, k) => a + INFO[k].peso, 0);
  let u = azar(ci, cj, 7105) * total, kind = c[c.length - 1];
  for (const k of c) { u -= INFO[k].peso; if (u <= 0) { kind = k; break; } }
  const r = azar(ci, cj, 7104);
  const riq = kind === 'eter' ? (r < 0.7 ? 1 : 2) : r < 0.55 ? 1 : r < 0.87 ? 2 : 3;
  return { clave: claveYac(ci, cj), x, y, kind, riq, reserva: reservaDe(riq) };
}
export function yacimientosEn(x0: number, y0: number, x1: number, y1: number, tipoEn: (x: number, y: number) => number): Yacimiento[] {
  const out: Yacimiento[] = [];
  for (let cj = Math.floor(y0 / CELDA); cj <= Math.floor(y1 / CELDA); cj++)
    for (let ci = Math.floor(x0 / CELDA); ci <= Math.floor(x1 / CELDA); ci++) {
      const y = yacimientoDe(ci, cj, tipoEn);
      if (y && y.x >= x0 && y.x <= x1 && y.y >= y0 && y.y <= y1) out.push(y);
    }
  return out;
}
export const yacimientoPorClave = (clave: string, tipoEn: (x: number, y: number) => number) => { const [, a, b] = clave.split(':'); return yacimientoDe(+a, +b, tipoEn); };

/** Información de una mina guardada en el edificio. */
export interface VetaMina { clave: string; kind: KindMina; riq: number; x: number; y: number }
export interface EstadoMinas { extraido: Record<string, number>; cerradas: Record<number, number>; derrumbes: number }
export const nuevasMinas = (): EstadoMinas => ({ extraido: {}, cerradas: {}, derrumbes: 0 });
export function normalizar(m: Partial<EstadoMinas> | undefined): EstadoMinas { return { ...nuevasMinas(), ...(m ?? {}), extraido: m?.extraido ?? {}, cerradas: m?.cerradas ?? {} }; }
export const quedan = (m: EstadoMinas, y: { clave: string; riq: number }) => Math.max(0, reservaDe(y.riq) - (m.extraido[y.clave] ?? 0));
/** Producción por minuto de una mina (sin trabajadores ni logística). */
export function produccionMina(nivel: number, v: VetaMina, era: number) {
  return INFO[v.kind].base * v.riq * (1 + 0.5 * (nivel - 1)) * valorEra('mina_yac', era);
}
/** Madera por minuto en puntales (si falta, rinde la mitad). */
export const puntales = (nivel: number) => 0.6 * nivel;
export const PROFUNDIDAD = (nivel: number) => 10 * nivel;

export interface EdMina { id: number; nivel: number; obra: number; yac?: VetaMina }
/** Segundos que se tarda en reabrir una galería tras un derrumbe. */
export const CIERRE = 90;
/** Avanza dt segundos: extrae de las reservas lo producido (`prodSeg(b)` = unidades/s reales), controla agotamiento y derrumbes. */
export function tick(m: EstadoMinas, minas: EdMina[], madera: number, dt: number, prodSeg: (b: EdMina) => number, azarF: () => number): string[] {
  const av: string[] = [];
  for (const k of Object.keys(m.cerradas)) { m.cerradas[+k] -= dt; if (m.cerradas[+k] <= 0) { delete m.cerradas[+k]; av.push('⛏ Se reabre una galería tras el derrumbe.'); } }
  for (const b of minas) {
    if (!b.yac || b.obra > 0 || m.cerradas[b.id]) continue;
    const rest = quedan(m, b.yac);
    if (rest <= 0) continue;
    m.extraido[b.yac.clave] = (m.extraido[b.yac.clave] ?? 0) + Math.min(rest, prodSeg(b) * dt);
    if (quedan(m, b.yac) <= 0) av.push(`⛏ ¡El yacimiento de ${INFO[b.yac.kind].nombre.toLowerCase()} se ha agotado!`);
    else if (azarF() < (0.004 * b.nivel * (madera > 30 ? 0.4 : 1) * dt) / 60) { m.cerradas[b.id] = CIERRE; m.derrumbes++; av.push(`💥 ¡Derrumbe en una mina! La galería queda cerrada ${CIERRE} s${madera > 30 ? '' : ' (faltaban puntales de madera)'}.`); }
  }
  return av;
}
/** Ids de minas que no producen (agotadas o cerradas). */
export const inactivas = (m: EstadoMinas, minas: EdMina[]) => minas.filter((b) => b.yac && (m.cerradas[b.id] || quedan(m, b.yac) <= 0)).map((b) => b.id);
