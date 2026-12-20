/** v1.4: minería. Yacimientos repartidos de forma procedimental por el mapa; se descubren, se explotan con minas de extracción y se agotan. */
import { azar, BASE, ALTO } from '../mundo/mundo';
import { valorEra } from './mejorasEra';
import type { Recurso } from './economia';

import * as MI from './minerales';
export type KindMina = string;
export const KINDS: KindMina[] = MI.IDS_MINERALES.filter((i) => MI.MINERALES[i].tier <= 6);
export interface InfoKind { nombre: string; icono: string; color: string; peso: number; base: number; terreno: number[]; tier: number }
/** Información de cada mineral que puede aparecer en superficie (niveles 0-6; del 7 al 9 solo en cuevas). */
export const INFO: Record<string, InfoKind> = Object.fromEntries(MI.IDS_MINERALES.map((id) => { const m = MI.MINERALES[id]; return [id, { nombre: (m.tier <= 1 ? 'Filón de ' : 'Veta de ') + m.nombre.toLowerCase(), icono: m.icono, color: m.color, peso: m.peso, base: Math.max(3, 18 - m.tier * 1.7), terreno: MI.terrenoDe(m), tier: m.tier }]; }));
export const recursoDe = (k: KindMina): Recurso => MI.MINERALES[k].rec;
export const multDe = (k: KindMina) => MI.MINERALES[k].mult;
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
  const tierMax = Math.min(6, Math.floor(Math.hypot(x - BASE / 2, y - BASE / 2) / 1100));
  const zona = MI.zonaMin(x, y); // v0.99.345: los exclusivos solo salen en su zona
  const c = KINDS.filter((k) => INFO[k].terreno.includes(t) && INFO[k].tier <= tierMax && MI.deZona(MI.MINERALES[k], zona));
  if (!c.length) return null;
  const total = c.reduce((a2, k) => a2 + INFO[k].peso, 0);
  let u = azar(ci, cj, 7105) * total, kind = c[c.length - 1];
  for (const k of c) { u -= INFO[k].peso; if (u <= 0) { kind = k; break; } }
  const r = azar(ci, cj, 7104);
  const riq = INFO[kind].tier >= 5 ? (r < 0.7 ? 1 : 2) : r < 0.55 ? 1 : r < 0.87 ? 2 : 3;
  return { clave: claveYac(ci, cj), x, y, kind, riq, reserva: reservaDe(riq) };
}
export function yacimientosEn(x0: number, y0: number, x1: number, y1: number, tipoEn: (x: number, y: number) => number): Yacimiento[] {
  y1 = Math.min(y1, ALTO - 1); if (y0 > y1) return []; // v0.99.306: el desierto nevado (Z5) no hereda esto del mundo de arriba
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
import * as CU from './cuevas';
/** Alerta: lo que ha salido de una cueva junto a una mina. `t` = segundos que quedan antes de que los mineros caigan. */
export interface AlertaMina { prof: number; amenaza: CU.Amenaza[]; t: number }
export interface EstadoMinas { extraido: Record<string, number>; cerradas: Record<number, number>; derrumbes: number; alertas: Record<number, AlertaMina>; choques: number }
export const nuevasMinas = (): EstadoMinas => ({ extraido: {}, cerradas: {}, derrumbes: 0, alertas: {}, choques: 0 });
export function normalizar(m: Partial<EstadoMinas> | undefined): EstadoMinas { return { ...nuevasMinas(), ...(m ?? {}), extraido: m?.extraido ?? {}, cerradas: m?.cerradas ?? {}, alertas: m?.alertas ?? {} }; }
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

/** Profundidad de la cueva con la que puede chocar una mina (según el mineral que se extrae). */
export const profChoque = (kind: KindMina) => Math.max(1, Math.min(5, 1 + Math.floor(INFO[kind].tier / 1.5)));
/** Tira los dados de choque con cuevas para cada mina activa. Devuelve los ids de minas que han chocado (sin alerta previa). */
export function tirarChoques(m: EstadoMinas, eds: EdMina[], paso: number, seguridad: number, rnd: () => number = Math.random): number[] {
  const out: number[] = [];
  for (const b of eds) {
    if (!b.yac || b.obra > 0 || m.alertas[b.id] || (m.cerradas[b.id] ?? 0) > 0 || quedan(m, b.yac) <= 0) continue;
    if (rnd() < CU.probChoque(b.nivel, profChoque(b.yac.kind), seguridad) * paso / 60) out.push(b.id);
  }
  return out;
}
/** Hace pasar el tiempo de las alertas. Devuelve las minas cuyos mineros han caído por falta de defensa. */
export function tickAlertas(m: EstadoMinas, paso: number): number[] {
  const caidas: number[] = [];
  for (const k of Object.keys(m.alertas)) { const a = m.alertas[+k]; a.t -= paso; if (a.t <= 0) { caidas.push(+k); delete m.alertas[+k]; } }
  return caidas;
}

/** Qué parte de los mineros de una mina tiene pico de nivel suficiente (1 si no se controla). */
export const fraccionPicos = (picos: Record<number, number> | undefined, id: number, asig: number | undefined) => !picos || asig === undefined ? 1 : asig <= 0 ? 0 : Math.min(1, (picos[id] ?? 0) / asig);
/** Reparte los picos de mineros (stock por nivel) entre las minas: a cada mina, los más baratos que sirvan. */
export function repartirPicos(reserva: Record<number, number>, minas: { id: number; tier: number; asig: number }[]): Record<number, number> {
  const quedan = { ...reserva }, out: Record<number, number> = {};
  for (const m of [...minas].sort((a, b) => b.tier - a.tier)) {
    let falta = m.asig, got = 0;
    for (let n = m.tier; n <= 9 && falta > 0; n++) { const t = Math.min(falta, quedan[n] ?? 0); if (t > 0) { quedan[n] -= t; falta -= t; got += t; } }
    out[m.id] = got;
  }
  return out;
}
/** Colonias: núcleo + territorio propio. Radio por era (mejorasEra) y asentada con ≥3 casas dentro. */
export interface EdPos { tipo: string; x: number; y: number; obra: number }
export const MIN_CASAS_COLONIA = 3;
export const colonias = (eds: EdPos[]) => eds.filter((b) => b.tipo === 'colonia');
export function coloniaAsentada(eds: EdPos[], c: EdPos, radio: number) { return c.obra <= 0 && eds.filter((b) => b.tipo === 'casa' && b.obra <= 0 && Math.hypot(b.x - c.x, b.y - c.y) <= radio).length >= MIN_CASAS_COLONIA; }
