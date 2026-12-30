import { teFaltan } from './faltaGente';
/** v0.99.93: MANO DURA (lógica pura): esclavizar, amenazar o sobornar a los vecinos. Da producción a cambio de descontento,
 *  rabia y rebeliones; la policía y la vigilancia las contienen. Funciona sobre un grupo de vecinos y sobre vecinos famosos concretos. */
export interface Coaccion { esclavos: number; amenazaFin: number; amenazados: number; sobornoFin: number; rebeliones: number; liberados: number }
export const nuevaCoaccion = (): Coaccion => ({ esclavos: 0, amenazaFin: 0, amenazados: 0, sobornoFin: 0, rebeliones: 0, liberados: 0 });
export const normalizarCoa = (x?: Partial<Coaccion>): Coaccion => ({ ...nuevaCoaccion(), ...(x ?? {}) });
export type Trato = 'esclavo' | 'amenazado' | 'sobornado';
export interface Ent { poblacion: number; policia: number; era: number; oro: number; famososEsclavos: number; famososAmenazados: number }
const GRUPO = 5, MIN = 60_000;
export const maxEsclavos = (c: Ent) => Math.floor(c.poblacion * 0.4);
export const totalEsclavos = (k: Coaccion, c: Ent) => k.esclavos + 5 * c.famososEsclavos;
export function esclavizar(k: Coaccion, c: Ent): { ok: boolean; aviso: string } {
  if (k.esclavos + GRUPO > maxEsclavos(c)) return { ok: false, aviso: `No hay tantos vecinos que esclavizar: como mucho, el 40 % de la población (${teFaltan((k.esclavos + GRUPO) / 0.4, c.poblacion) || 'te falta 1'}).` };
  k.esclavos += GRUPO;
  return { ok: true, aviso: `⛓ Esclavizas a ${GRUPO} vecinos: producen más, pero la ciudad lo recordará. Habrá descontento y, si no hay policía, rebeliones.` };
}
export function liberar(k: Coaccion): { ok: boolean; aviso: string } {
  if (k.esclavos <= 0) return { ok: false, aviso: 'No hay esclavos que liberar.' };
  const q = Math.min(GRUPO, k.esclavos); k.esclavos -= q; k.liberados += q;
  return { ok: true, aviso: `🕊 Liberas a ${q} esclavos: el pueblo lo agradece.` };
}
export function amenazar(k: Coaccion, c: Ent, ahora: number): { ok: boolean; aviso: string } {
  if (k.amenazaFin > ahora) return { ok: false, aviso: 'La plantilla ya está amenazada.' };
  k.amenazaFin = ahora + 5 * MIN; k.amenazados = Math.floor(c.poblacion * 0.5);
  return { ok: true, aviso: '🗡 Amenazas a la plantilla: durante 5 minutos trabajan más por miedo. Si abusas, el descontento sube.' };
}
export const costeSoborno = (c: Ent) => 100 * c.era;
export function sobornar(k: Coaccion, c: Ent, ahora: number): { ok: boolean; coste: number; aviso: string } {
  const coste = costeSoborno(c);
  if (k.sobornoFin > ahora) return { ok: false, coste: 0, aviso: 'Ya has repartido dádivas hace poco.' };
  if (c.oro < coste) return { ok: false, coste: 0, aviso: `Repartir dádivas cuesta ${coste} de oro.` };
  k.sobornoFin = ahora + 4 * MIN;
  return { ok: true, coste, aviso: '💰 Repartes dádivas entre los descontentos: se calman durante 4 minutos.' };
}
/** Efectos continuos. `descontento` se suma al medidor de esperanza.ts. */
export function efectos(k: Coaccion, c: Ent, ahora: number, apunta?: (causa: string, v: number, ir?: string) => void) {
  const es = totalEsclavos(k, c), am = (k.amenazaFin > ahora ? k.amenazados : 0) + 3 * c.famososAmenazados, sob = k.sobornoFin > ahora;
  const prod = 1 + Math.min(0.3, 0.012 * es) + Math.min(0.1, 0.004 * am);
  const oro = Math.min(0.15, 0.006 * es);
  const descontento = (Math.min(10, 0.5 * es) + Math.min(3, 0.06 * am) - (sob ? 6 : 0)) ; // puntos por minuto
  let animo = 0; const s = (causa: string, v: number, ir?: string) => { animo += v; if (v) apunta?.(causa, v, ir); };
  s('Hay esclavos', -Math.min(18, Math.round(0.4 * es)), 'ap:trono'); s('Vecinos amenazados', am > 0 ? -2 : 0, 'ap:trono'); s('Has repartido dádivas', sob ? 4 : 0);
  return { prod, oro, descontento, animo };
}
export interface Res { avisos: string[]; crimen: number; pob: number }
/** Rebeliones: los esclavos se levantan si no hay policía que los contenga. */
export function tick(k: Coaccion, c: Ent, dt: number, ahora: number, azar: () => number = Math.random): Res {
  const r: Res = { avisos: [], crimen: 0, pob: 0 };
  if (k.amenazaFin && k.amenazaFin <= ahora) { k.amenazaFin = 0; k.amenazados = 0; r.avisos.push('🗡 Termina la amenaza: la plantilla respira.'); }
  const es = k.esclavos;
  if (es >= 3) {
    const contener = Math.min(0.85, c.policia / 3);
    if (azar() < 0.05 * (es / 5) * (dt / 60) * (1 - contener)) {
      const caen = Math.ceil(es / 2); k.esclavos -= caen; k.rebeliones++; r.crimen += 12; r.pob -= 1;
      r.avisos.push(`🔥 ¡Rebelión de esclavos! ${caen} se alzan, queman un almacén y huyen. Más policía y menos esclavos evitan esto.`);
    }
  }
  if (k.esclavos > maxEsclavos(c)) k.esclavos = maxEsclavos(c);
  return r;
}
