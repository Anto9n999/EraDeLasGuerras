// v0.26b: LEYENDAS DEL MUNDO. Guaridas de jefes (dragón ancestral en volcanes y cumbres; kraken y leviatán en alta
// mar), ruinas antiguas con guardianes que guardan reliquias y planos de inventos, y las reliquias en sí.
// Todo es determinista por la semilla (igual para todos); lo conseguido se guarda en la economía.
import { fuera } from '../mundo/despejado';
import { azar, T, VELOCIDAD } from '../mundo/mundo';
import type { Recurso } from './economia';
import { quedaTiempo, registrar, centroCelda } from './presupuestoCelda';

export type Jefe = 'dragon_ancestral' | 'kraken' | 'leviatan';
export const NOMBRE_JEFE: Record<Jefe, string> = { dragon_ancestral: 'Dragón ancestral', kraken: 'Kraken', leviatan: 'Leviatán' };
/** Nivel de «campamento» de cada jefe (índice de GUARDIAS en combate.ts). */
export const NIVEL_JEFE: Record<Jefe, number> = { dragon_ancestral: 5, kraken: 6, leviatan: 7 };
export const jefeMarino = (j: Jefe) => j !== 'dragon_ancestral';
export const REPONER_JEFE = 2 * 60 * 60 * 1000;
export const REPONER_RUINA = 3 * 60 * 60 * 1000;

export interface Guarida { clave: string; x: number; y: number; nivel: number; jefe: Jefe; nombre: string }
export interface Ruina { clave: string; x: number; y: number; nivel: number; nombre: string }

const CELDA_JEFE = 700, CELDA_RUINA = 260;
const BUSCA_J = registrar({ id: 'guarida', celda: CELDA_JEFE, borde: 100, s: 881, prob: 0.5, radio: 104, margen: 100 }); // v0.99.371
const BUSCA_R = registrar({ id: 'ruina', celda: CELDA_RUINA, borde: 30, s: 991, prob: 0.45, radio: 46, margen: 45 });
const cacheJ = new Map<string, Guarida | null>(), cacheR = new Map<string, Ruina | null>();
const NOMBRES_RUINA = ['Templo hundido', 'Ciudad de los Primeros', 'Observatorio caído', 'Cripta de escamas', 'Forja olvidada', 'Archivo de cobre'];

function guaridaDe(i: number, j: number, tipoEn: (x: number, y: number) => number): Guarida | null {
  const c = centroCelda(BUSCA_J, i, j); if (!c) return null;
  const [cx, cy] = c;
  for (let r = 0; r <= 90; r += 5)
    for (let a = 0; a < Math.max(1, r); a++) {
      const ang = (a / Math.max(1, r)) * Math.PI * 2;
      const x = Math.round(cx + Math.cos(ang) * r), y = Math.round(cy + Math.sin(ang) * r);
      const t = tipoEn(x, y);
      if ((t === T.VOLCAN || t === T.CUMBRE) && VELOCIDAD[t] > 0) return { clave: `jefe:${i},${j}`, x: x + 0.5, y: y + 0.5, nivel: NIVEL_JEFE.dragon_ancestral, jefe: 'dragon_ancestral', nombre: 'Guarida del Dragón ancestral' };
      if (t === T.PROFUNDO) {
        let hondo = true;
        for (let q = 0; q < 8 && hondo; q++) hondo = tipoEn(x + Math.cos(q) * 14, y + Math.sin(q) * 14) === T.PROFUNDO;
        if (!hondo) continue;
        const jefe: Jefe = azar(i, j, 884) < 0.35 ? 'leviatan' : 'kraken';
        return { clave: `jefe:${i},${j}`, x: x + 0.5, y: y + 0.5, nivel: NIVEL_JEFE[jefe], jefe, nombre: `Abismo del ${NOMBRE_JEFE[jefe]}` };
      }
    }
  return null;
}
function ruinaDe(i: number, j: number, tipoEn: (x: number, y: number) => number): Ruina | null {
  const c = centroCelda(BUSCA_R, i, j); if (!c) return null;
  const [cx, cy] = c;
  for (let r = 0; r <= 40; r += 3)
    for (let a = 0; a < Math.max(1, r); a++) {
      const ang = (a / Math.max(1, r)) * Math.PI * 2;
      const x = Math.round(cx + Math.cos(ang) * r), y = Math.round(cy + Math.sin(ang) * r);
      let ok = true;
      for (let dy = -2; dy <= 2 && ok; dy++) for (let dx = -2; dx <= 2 && ok; dx++) { const t = tipoEn(x + dx, y + dy); ok = VELOCIDAD[t] > 0 && t !== T.RIO && t !== T.ESCALERA; }
      if (!ok) continue;
      return { clave: `ruina:${i},${j}`, x: x + 0.5, y: y + 0.5, nivel: 3, nombre: NOMBRES_RUINA[Math.floor(azar(i, j, 994) * NOMBRES_RUINA.length)] };
    }
  return null;
}
function enRect<V extends { x: number; y: number }>(celda: number, margen: number, cache: Map<string, V | null>, de: (i: number, j: number) => V | null, x0: number, y0: number, x1: number, y1: number) {
  const out: V[] = [];
  for (let j = Math.floor((y0 - margen) / celda); j <= Math.floor((y1 + margen) / celda); j++)
    for (let i = Math.floor((x0 - margen) / celda); i <= Math.floor((x1 + margen) / celda); i++) {
      const k = i + ',' + j;
      if (!cache.has(k)) { if (!quedaTiempo()) continue; cache.set(k, de(i, j)); }
      const v = cache.get(k);
      if (v && v.x >= x0 && v.x <= x1 && v.y >= y0 && v.y <= y1) out.push(v);
    }
  return out;
}
export const guaridasEn = (...a: Parameters<typeof guaridasEn0>) => fuera(guaridasEn0(...a));
const guaridasEn0 = (x0: number, y0: number, x1: number, y1: number, tipoEn: (x: number, y: number) => number) =>
  enRect(CELDA_JEFE, 100, cacheJ, (i, j) => guaridaDe(i, j, tipoEn), x0, y0, x1, y1);
export const ruinasEn = (...a: Parameters<typeof ruinasEn0>) => fuera(ruinasEn0(...a));
const ruinasEn0 = (x0: number, y0: number, x1: number, y1: number, tipoEn: (x: number, y: number) => number) =>
  enRect(CELDA_RUINA, 45, cacheR, (i, j) => ruinaDe(i, j, tipoEn), x0, y0, x1, y1);

// ---------------- reliquias ----------------
export type IdReliquia = 'corona_saurio' | 'cuerno_abundancia' | 'tablilla_oro' | 'engranaje_eterno' | 'huevo_ambar' | 'brujula_antigua'
  | 'escama_dragon' | 'perla_kraken' | 'corazon_leviatan';
export const RELIQUIA: Record<IdReliquia, { nombre: string; desc: string; jefe?: Jefe }> = {
  corona_saurio: { nombre: 'Corona del primer saurio', desc: '+10 % de ataque' },
  cuerno_abundancia: { nombre: 'Cuerno de la abundancia', desc: '+15 % de comida' },
  tablilla_oro: { nombre: 'Tablilla de oro', desc: '+10 % de oro de los impuestos' },
  engranaje_eterno: { nombre: 'Engranaje eterno', desc: '+10 % de toda la producción' },
  huevo_ambar: { nombre: 'Huevo de ámbar', desc: '+3 plazas para bestias' },
  brujula_antigua: { nombre: 'Brújula antigua', desc: 'tu Rey camina un 10 % más rápido' },
  escama_dragon: { nombre: 'Escama del Dragón ancestral', desc: '+100 de defensa', jefe: 'dragon_ancestral' },
  perla_kraken: { nombre: 'Perla del Kraken', desc: '+20 de oro por minuto', jefe: 'kraken' },
  corazon_leviatan: { nombre: 'Corazón del Leviatán', desc: '+20 % de toda la producción', jefe: 'leviatan' },
};
export const RELIQUIAS_RUINA: IdReliquia[] = ['corona_saurio', 'cuerno_abundancia', 'tablilla_oro', 'engranaje_eterno', 'huevo_ambar', 'brujula_antigua'];
export const reliquiaDeJefe = (j: Jefe): IdReliquia => (j === 'dragon_ancestral' ? 'escama_dragon' : j === 'kraken' ? 'perla_kraken' : 'corazon_leviatan');
/** Qué da una ruina: la primera reliquia que no tengas (en orden pseudoaleatorio por la ruina) o, si las tienes todas, un plano. */
export function premioRuina(clave: string, tengo: readonly string[]): { reliquia: IdReliquia } | { plano: true } {
  const h = [...clave].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const orden = RELIQUIAS_RUINA.map((r, i) => ({ r, k: (h * (i + 3)) % 97 })).sort((a, b) => a.k - b.k).map((o) => o.r);
  const libre = orden.find((r) => !tengo.includes(r));
  return libre && (h % 3 !== 0 || tengo.length === 0) ? { reliquia: libre } : { plano: true };
}
/** Botín en recursos de un jefe vencido. */
export const BOTIN_JEFE: Record<Jefe, Partial<Record<Recurso, number>>> = {
  dragon_ancestral: { oro: 3000, hierro: 800, laton: 300 },
  kraken: { oro: 2500, madera: 1500, eter: 100 },
  leviatan: { oro: 5000, laton: 600, eter: 250 },
};

// ---------------- v0.40: jefes de mundo compartidos ----------------
// Si hay varios reyes conectados, la vida del jefe es la MISMA para todos: cada uno lleva su copia, pero el daño de
// cualquiera baja la de todos (se avisa por la red de lo que le queda) y, si cae, cae para todos. Solo también se puede.
interface UnidadJefe { tipo: string; campamento?: string; vida: number }
export const esJefe = (tipo: string): tipo is Jefe => tipo in NOMBRE_JEFE;
/** El jefe (no sus escoltas) de esa guarida, si está peleando aquí. */
export const jefeEn = <U extends UnidadJefe>(unidades: readonly U[], clave: string) => unidades.find((u) => u.campamento === clave && esJefe(u.tipo) && u.vida > 0);
/** Llega por la red lo que le queda al jefe a otro rey (fracción 0–1): la mía baja hasta ahí (nunca sube). */
export function aplicarVidaJefe<U extends UnidadJefe>(unidades: U[], clave: string, frac: number, vidaMax: (u: U) => number): boolean {
  const j = jefeEn(unidades, clave);
  if (!j || !(frac >= 0)) return false;
  const v = Math.max(0, Math.min(1, frac)) * vidaMax(j);
  if (v >= j.vida - 0.01) return false;
  j.vida = v;
  return true;
}
/** Otro rey lo ha vencido: si yo también estaba peleando, caen él y sus escoltas aquí (y me llevo el botín). */
export function jefeVencidoFuera<U extends UnidadJefe>(unidades: U[], clave: string): boolean {
  const aqui = unidades.filter((u) => u.campamento === clave && u.vida > 0);
  for (const u of aqui) u.vida = 0;
  return aqui.length > 0;
}
/** ¿Toca avisar a los demás? Solo si ha bajado al menos un 1 % desde el último aviso (o ha caído). */
export const avisarVidaJefe = (anterior: number | undefined, frac: number) => anterior === undefined ? frac < 0.999 : frac <= anterior - 0.01 || (frac <= 0 && anterior > 0);
