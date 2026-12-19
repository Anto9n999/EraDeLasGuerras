/** v0.99.294: EL VIRREY (lógica pura). Gobierna una colonia en nombre del Rey y hace solo sus tareas: pide a la capital
 *  los colonos justos para los puestos de trabajo y los soldados que hacen falta para la escolta y contra los bandidos.
 *  Solo puede serlo un HIJO o una HIJA del Rey (ya mayor y sin otro destino) o un OFICIAL VETERANO (teniente o más).
 *  Según quién sea, la colonia gana cosas distintas:
 *   - Hijo: buen administrador: más producción.
 *   - Hija: buena gestora: más carga en cada convoy y la colonia aguanta más el hambre.
 *   - Oficial: soldado: más defensa, repara la fortaleza más deprisa y con un solo soldado de escolta el convoy no se asalta. */
import type { Colonia } from './colonias';
import type { Hijo } from './hijos';
import type { Compania, IdRango } from './mando';

export type TipoVirrey = 'hijo' | 'hija' | 'oficial';
export interface Virrey {
  tipo: TipoVirrey;
  nombre: string;
  /** id del hijo (hijos.ts) o de la compañía de la que salió el oficial */
  ref: number;
  /** hijo: nivel de su madre (1-3); oficial: rango (1 = teniente … 6 = mariscal) */
  nivel: number;
  /** tareas automáticas encendidas */
  auto: { colonos: boolean; guarnicion: boolean };
  /** segundos hasta la siguiente revisión */
  t?: number;
}
export interface Bonos {
  /** +% de producción de la colonia */ prod: number;
  /** +% de carga del convoy */ carga: number;
  /** defensa extra contra bandidos */ defensa: number;
  /** multiplica la reparación de la fortaleza */ repara: number;
  /** multiplica el tiempo que aguantan el hambre */ hambre: number;
  /** con al menos un soldado de guarnición, el convoy no se asalta */ escolta: boolean;
}
export const SIN_BONOS: Bonos = { prod: 0, carga: 0, defensa: 0, repara: 1, hambre: 1, escolta: false };
/** Rangos de oficial que sirven (el sargento aún no es un veterano). */
const RANGO_NIVEL: Partial<Record<IdRango, number>> = { teniente: 1, capitan: 2, comandante: 3, coronel: 4, general: 5, mariscal: 6, almirante: 6 };
export const NOMBRE_TIPO: Record<TipoVirrey, string> = { hijo: 'Hijo del Rey', hija: 'Hija del Rey', oficial: 'Oficial veterano' };
/** Cada cuánto revisa la colonia (segundos) y cuántos soldados pide como mucho de una vez. */
export const REVISA_T = 20, MAX_TROPAS_VEZ = 3;

export function bonos(v?: Virrey | null): Bonos {
  if (!v) return { ...SIN_BONOS };
  const n = Math.max(1, v.nivel);
  if (v.tipo === 'hijo') return { ...SIN_BONOS, prod: 0.08 + 0.04 * n, carga: 0.1, defensa: 1 };
  if (v.tipo === 'hija') return { ...SIN_BONOS, prod: 0.05 + 0.03 * n, carga: 0.2 + 0.05 * n, hambre: 1.5 + 0.25 * n };
  return { ...SIN_BONOS, prod: 0.03, defensa: 2 + Math.round(1.5 * n), repara: 1.5 + 0.25 * n, escolta: true };
}
export function textoBonos(v: Virrey): string {
  const b = bonos(v), pc = (x: number) => `+${Math.round(x * 100)} %`, t: string[] = [];
  if (b.prod) t.push(`${pc(b.prod)} de producción`);
  if (b.carga) t.push(`${pc(b.carga)} de carga del convoy`);
  if (b.defensa) t.push(`+${b.defensa} de defensa`);
  if (b.repara > 1) t.push(`fortaleza reparada ${pc(b.repara - 1)} más rápido`);
  if (b.hambre > 1) t.push(`aguantan el hambre ${pc(b.hambre - 1)} más`);
  if (b.escolta) t.push('con un soldado basta para escoltar el convoy');
  return t.join(' · ');
}

/** Hijos que ya gobiernan alguna colonia (ids). */
export const ocupados = (cols: Record<number, Colonia> | undefined, tipo: 'hijo' | 'oficial') =>
  new Set(Object.values(cols ?? {}).filter((c) => c.vir && (tipo === 'oficial' ? c.vir.tipo === 'oficial' : c.vir.tipo !== 'oficial')).map((c) => c.vir!.ref));
export function motivoNoHijo(h: Hijo, usados: Set<number>): string | null {
  if ((h.bebe ?? 0) > 0) return 'Aún es un bebé.';
  if (usados.has(h.id)) return 'Ya gobierna otra colonia.';
  if (h.destino) return 'Ya tiene otro destino.';
  return null;
}
export function motivoNoOficial(c: Compania): string | null {
  if (!RANGO_NIVEL[c.rango]) return 'Hace falta un oficial veterano: teniente o más (asciende al sargento).';
  if (c.escolta) return 'Está escoltando al Rey.';
  return null;
}
export const deHijo = (h: Hijo): Virrey => ({ tipo: h.mujer ? 'hija' : 'hijo', nombre: h.nombre, ref: h.id, nivel: Math.max(1, Math.min(3, h.nivel)), auto: { colonos: true, guarnicion: true } });
export const deOficial = (c: Compania): Virrey => ({ tipo: 'oficial', nombre: c.oficial, ref: c.id, nivel: RANGO_NIVEL[c.rango] ?? 1, auto: { colonos: true, guarnicion: true } });

/** Lo que el virrey pide en esta revisión: colonos (hasta cubrir los puestos) y soldados (escolta y defensa). */
export function encargos(v: Virrey, col: Colonia, x: { puestos: number; plazas: number; poblacion: number; libres: number; fuerza: number; defensa: number; escolta: number }): { colonos: number; tropas: number } {
  let colonos = 0, tropas = 0;
  if (v.auto.colonos) colonos = Math.max(0, Math.min(Math.min(x.plazas, x.puestos) - col.colonos, Math.floor(x.poblacion) - 1));
  if (v.auto.guarnicion) {
    const escolta = bonos(v).escolta ? 1 : x.escolta;
    const falta = Math.max(escolta - col.tropas, x.fuerza - x.defensa, 0);
    tropas = Math.max(0, Math.min(falta, x.libres, MAX_TROPAS_VEZ));
  }
  return { colonos, tropas };
}
/** Avanza el reloj; true = toca revisar. */
export function toca(v: Virrey, dt: number): boolean {
  v.t = (v.t ?? 0) - dt;
  if (v.t > 0) return false;
  v.t = REVISA_T;
  return true;
}
