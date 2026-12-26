/** v0.99.149: Z4, EL CONTINENTE HELADO DEL NORTE (lógica pura).
 *  · Al norte del mundo hay un océano helado (banquisa) que sólo cruza un ROMPEHIELOS; nada que vuele lo pasa (turbulencias)
 *    hasta que se venza a los reinos del hielo.
 *  · El rompehielos y la ARMADURA CLIMATIZADA son tecnologías perdidas: se recuperan con ARQUEOLOGÍA en los yacimientos de
 *    los Antiguos de las Tierras Reinadas (Z3). Cada excavación da un fragmento de plano; con FRAG_NEC se tiene el plano.
 *  · En la Z4 hace un frío que mata: sin armadura climatizada, el Rey y sus tropas pierden vida poco a poco. */
import { ANCHO, ANCHO_VIEJO, ALTO, Y_SUP, VELOCIDAD, T, azar, X_MIN, NORTE, BANQUISA } from '../mundo/mundo';
import { normalizarTrenPolar } from './trenPolar';
import { mirarCelda } from './presupuestoCelda';

export type Saber = 'rompehielos' | 'climatizada';
export const SABERES: Saber[] = ['rompehielos', 'climatizada'];
export const NOMBRE_SABER: Record<Saber, string> = { rompehielos: 'Rompehielos', climatizada: 'Armadura climatizada' };
export const DESC_SABER: Record<Saber, string> = {
  rompehielos: 'Un casco de acero con proa de ariete y calderas de éter: abre camino por la banquisa del norte.',
  climatizada: 'Trajes con serpentines de vapor caliente bajo la armadura: sin ellos, el frío de la Z4 mata a tus tropas.',
};
/** Fragmentos de plano que hacen falta por saber. */
export const FRAG_NEC = 3;
/** Coste de la excavación y lo que tarda (segundos con el Rey cerca). */
export const COSTE_EXCAVAR = { oro: 300, comida: 100 } as const;
export const DURA_EXCAVAR = 120, CERCA_EXCAVAR = 30, PULSA_EXCAVAR = 4;
/** Construirlo una vez se tiene el plano. */
export const COSTE_CONSTRUIR: Record<Saber, Partial<Record<'oro' | 'hierro' | 'madera' | 'piedra' | 'acero' | 'carbon', number>>> = {
  rompehielos: { oro: 2000, hierro: 500, madera: 400, carbon: 200 },
  climatizada: { oro: 1500, hierro: 300, carbon: 300 },
};
/** Frío: fracción de la vida máxima que se pierde por segundo en la Z4 sin armadura climatizada. */
export const FRIO_POR_SEG = 0.007; // C020: unos 2,4 min para cualquier Rey (mientras pasa frío no se cura solo)
/** El frío aprieta más en tierra que a bordo (en el barco hay estufa): fracción del daño navegando. */
export const FRIO_BARCO = 0.5;
/** Los rompehielos van muy deprisa por la banquisa (está hecha para ellos): multiplicador de velocidad. */
export const VEL_HIELO = 4;
/** Segundos que tarda en volver a helarse el canal que abre un rompehielos (siempre hace falta uno para cruzar). */
export const REHIELO = 60;
/** ¿Puede este barco estar en esta casilla del norte? Por la banquisa (pasado el hielo roto de la orilla) sólo pasan
 *  los rompehielos, aunque encuentre agua abierta o un canal recién abierto por otro. */
export function barcoPuedeEstar(y: number, rompehielos: boolean, deshielo: number) { return rompehielos || y > -deshielo; }

export interface EstadoZ4 {
  /** excavaciones: clave → segundos hechos (>= DURA_EXCAVAR = terminada) */
  exc: Record<string, number>;
  frag: Record<Saber, number>;
  /** ya construido (el plano completo es frag >= FRAG_NEC) */
  hecho: Partial<Record<Saber, boolean>>;
  /** vencidos los reinos del hielo: tecnología de VUELO POLAR (acondicionar voladores y entrenar tropas polares) */
  vuelo?: boolean;
  /** v0.99.150: descubierta la Forja del Ascenso (ruinas de la Z4): ya se puede construir */
  forja?: boolean;
  /** v0.99.151: armadura de escarcha (la ventisca ya no frena) y puestos avanzados con hoguera en el norte */
  escarcha?: boolean;
  puestos?: { x: number; y: number; fin?: number }[];
  /** v0.99.152: trompapalas ya domadas (sus claves: no vuelven a salir salvajes) */
  domadas?: string[];
  /** v0.99.155: el tren polar (trenPolar.ts) */
  trenPolar?: import('./trenPolar').EstadoTrenPolar;
  /** ya se avisó de algo (para no repetir) */
  avisos?: string[];
}
export const nuevoZ4 = (): EstadoZ4 => ({ exc: {}, frag: { rompehielos: 0, climatizada: 0 }, hecho: {} });
export function normalizarZ4(x?: Partial<EstadoZ4> | null): EstadoZ4 {
  const b = nuevoZ4();
  if (!x || typeof x !== 'object') return b;
  const exc: Record<string, number> = {};
  for (const [k, v] of Object.entries(x.exc ?? {})) if (typeof v === 'number' && v >= 0) exc[k] = v;
  const frag = { rompehielos: Math.max(0, +(x.frag?.rompehielos ?? 0) || 0), climatizada: Math.max(0, +(x.frag?.climatizada ?? 0) || 0) };
  return { exc, frag, hecho: { rompehielos: !!x.hecho?.rompehielos, climatizada: !!x.hecho?.climatizada }, vuelo: !!x.vuelo, forja: !!x.forja, escarcha: !!x.escarcha, puestos: Array.isArray(x.puestos) ? x.puestos.filter((p) => p && Number.isFinite(p.x) && Number.isFinite(p.y) && p.y < 0).slice(0, 3).map((p) => ({ x: p.x, y: p.y, ...(Number.isFinite(p.fin) ? { fin: p.fin } : {}) })) : [], domadas: Array.isArray(x.domadas) ? x.domadas.filter((d) => typeof d === 'string') : [], trenPolar: normalizarTrenPolar(x.trenPolar), avisos: Array.isArray(x.avisos) ? x.avisos.filter((a) => typeof a === 'string') : [] };
}
export const tienePlano = (z: EstadoZ4, s: Saber) => z.frag[s] >= FRAG_NEC;
export const puedeRomperHielo = (z: EstadoZ4) => !!z.hecho.rompehielos;
export const protegidoFrio = (z: EstadoZ4) => !!z.hecho.climatizada;
export const vueloPermitido = (z: EstadoZ4) => !!z.vuelo;
/** ¿Hace el frío de la Z4 aquí? (todo el norte, también la banquisa). */
/** v0.99.496 (H038): segundos que aguanta alguien con esa vida antes de morir de frío. */
export const aguantaFrio = (vida: number, vidaMax: number, k = 1) => Math.max(0, vida / Math.max(1e-6, vidaMax * FRIO_POR_SEG * k));
export const hielaAqui = (y: number) => y < 0 || (y >= ALTO && y < Y_SUP); // la capa subterránea no tiene ese frío // v0.99.306: y el desierto nevado del sur (Z5)

// ---------------- yacimientos de los Antiguos (Z3) ----------------
export type Hallazgo = Saber | 'forja';
export interface Yacimiento { clave: string; x: number; y: number; nombre: string; saber: Hallazgo }
/** v0.99.150: ruinas de la Z4 (continente helado): esconden los planos de la Forja del Ascenso. */
const NOMBRES_FORJA = ['Forja de los Gigantes', 'Yunque helado de los Antiguos', 'Fragua bajo el glaciar', 'Taller del Ascenso'];
export const CELDA_YAC = 1800;
const NOMBRES = ['Bóveda de los Antiguos', 'Puerto enterrado', 'Taller de la Escarcha', 'Archivo sumergido', 'Astillero fósil', 'Forja de vapor perdida', 'Cámara de los serpentines', 'Faro de los Primeros'];
const cache = new Map<string, Yacimiento | null>();
function yacDe(i: number, j: number, tipoEn: (x: number, y: number) => number): Yacimiento | null {
  const x0 = i * CELDA_YAC, y0 = j * CELDA_YAC, norte = y0 < 0;
  if (norte) { if (x0 < X_MIN + 2500 || x0 + CELDA_YAC > ANCHO - 1200 || y0 < -NORTE + 600 || y0 + CELDA_YAC > -(BANQUISA + 900) || azar(i, j, 4411) > 0.3) return null; }
  else if (x0 < ANCHO_VIEJO + 1200 || x0 + CELDA_YAC > ANCHO - 1200 || y0 < 1200 || y0 + CELDA_YAC > ALTO - 1200) return null;
  if (!norte && azar(i, j, 4401) > 0.55) return null;
  const cx = x0 + 200 + Math.floor(azar(i, j, 4402) * (CELDA_YAC - 400)), cy = y0 + 200 + Math.floor(azar(i, j, 4403) * (CELDA_YAC - 400));
  for (let r = 0; r <= 90; r += 3)
    for (let a = 0; a < Math.max(1, r); a++) {
      const ang = (a / Math.max(1, r)) * Math.PI * 2, x = Math.round(cx + Math.cos(ang) * r), y = Math.round(cy + Math.sin(ang) * r);
      let ok = true;
      for (let dy = -2; dy <= 2 && ok; dy++) for (let dx = -2; dx <= 2 && ok; dx++) { const t = tipoEn(x + dx, y + dy); ok = VELOCIDAD[t] > 0 && t !== T.RIO && t !== T.ESCALERA && t !== T.CALZADA; }
      if (!ok) continue;
      if (norte) return { clave: `yac:${i},${j}`, x: x + 0.5, y: y + 0.5, nombre: NOMBRES_FORJA[Math.floor(azar(i, j, 4404) * NOMBRES_FORJA.length)], saber: 'forja' };
      return { clave: `yac:${i},${j}`, x: x + 0.5, y: y + 0.5, nombre: NOMBRES[Math.floor(azar(i, j, 4404) * NOMBRES.length)], saber: azar(i, j, 4405) < 0.5 ? 'rompehielos' : 'climatizada' };
    }
  return null;
}
export function yacimientosEn(x0: number, y0: number, x1: number, y1: number, tipoEn: (x: number, y: number) => number): Yacimiento[] {
  const out: Yacimiento[] = [];
  if (x1 < ANCHO_VIEJO && y0 >= 0) return out;
  for (let j = Math.floor(y0 / CELDA_YAC); j <= Math.floor(y1 / CELDA_YAC); j++)
    for (let i = Math.floor(x0 / CELDA_YAC); i <= Math.floor(x1 / CELDA_YAC); i++) {
      const k = i + ',' + j;
      if (!cache.has(k) && !mirarCelda(cache, k, () => yacDe(i, j, tipoEn))) continue;
      const v = cache.get(k);
      if (v && v.x >= x0 && v.x <= x1 && v.y >= y0 && v.y <= y1) out.push(v);
    }
  return out;
}
export const estadoYac = (z: EstadoZ4, y: Yacimiento): 'virgen' | 'excavando' | 'hecho' => z.exc[y.clave] === undefined ? 'virgen' : z.exc[y.clave] >= DURA_EXCAVAR ? 'hecho' : 'excavando';
/** Empieza una excavación (el coste lo cobra quien llama). */
export function empezar(z: EstadoZ4, y: Yacimiento): string | null {
  if (z.exc[y.clave] !== undefined) return z.exc[y.clave] >= DURA_EXCAVAR ? 'Este yacimiento ya está excavado.' : 'Ya lo están excavando.';
  if (Object.entries(z.exc).some(([, v]) => v < DURA_EXCAVAR)) return 'Tus arqueólogos ya excavan en otro yacimiento: espera a que acaben.';
  z.exc[y.clave] = 0; return null;
}
/** Avanza la excavación en marcha si el Rey está cerca (los arqueólogos no trabajan sin escolta).
 *  Devuelve el saber del fragmento encontrado al terminar (si el de ese yacimiento ya está completo, va al otro). */
export function avanzar(z: EstadoZ4, y: Yacimiento | null, reyCerca: boolean, dt: number): { termina: boolean; saber?: Hallazgo } {
  if (!y || z.exc[y.clave] === undefined || z.exc[y.clave] >= DURA_EXCAVAR || !reyCerca) return { termina: false };
  z.exc[y.clave] += dt;
  if (z.exc[y.clave] < DURA_EXCAVAR) return { termina: false };
  z.exc[y.clave] = DURA_EXCAVAR;
  if (y.saber === 'forja') { z.forja = true; return { termina: true, saber: 'forja' }; }
  const s: Saber = tienePlano(z, y.saber) ? SABERES.find((o) => !tienePlano(z, o)) ?? y.saber : y.saber;
  z.frag[s] = Math.min(FRAG_NEC, z.frag[s] + 1);
  return { termina: true, saber: s };
}
/** Clave de la excavación en marcha (o null). */
export const enMarcha = (z: EstadoZ4) => Object.entries(z.exc).find(([, v]) => v < DURA_EXCAVAR)?.[0] ?? null;
/** Construir el rompehielos o las armaduras: devuelve un motivo si no se puede (el coste lo cobra quien llama). */
export function motivoConstruir(z: EstadoZ4, s: Saber, puerto: boolean): string | null {
  if (z.hecho[s]) return 'Ya lo tienes.';
  if (!tienePlano(z, s)) return `Te faltan fragmentos del plano (${z.frag[s]}/${FRAG_NEC}): excava yacimientos de los Antiguos en las Tierras Reinadas.`;
  if (s === 'rompehielos' && !puerto) return 'Hace falta un Puerto terminado para botar el rompehielos.';
  return null;
}
