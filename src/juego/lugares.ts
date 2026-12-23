// v0.99.361 — LUGARES DEL MUNDO (ideas 1, 2 y 8): estructuras grandes repartidas por el mapa que se ven aunque la zona
// siga con niebla (torres en ruinas, estatuas, árboles colosales, faros, arcos, obeliscos, hogueras), ATALAYAS (el Rey sube
// y descubre mucho mapa) y el MAPA DEL PRIMER REY: en cada una de las 5 zonas hay una estatua del Primer Rey que guarda un
// trozo del mapa; con los 5 se ve dónde está su trono, y allí espera el jefe más difícil del juego. Funciones puras.
import { fuera } from '../mundo/despejado';
import { azar, X_MIN, Y_MIN, ANCHO, Y_SUP } from '../mundo/mundo';

export const CELDA_LUG = 512;
export const PROB_LUGAR = 0.55;
export type TipoLugar = 'torre' | 'estatua' | 'arbol' | 'faro' | 'arco' | 'obelisco' | 'hoguera' | 'atalaya' | 'estatua_rey' | 'trono' | 'guarida';
export const NOMBRE_LUGAR: Record<TipoLugar, string> = {
  torre: 'Torre en ruinas', estatua: 'Estatua gigante', arbol: 'Árbol colosal', faro: 'Faro viejo', arco: 'Arco de piedra',
  obelisco: 'Obelisco', hoguera: 'Hoguera de viajeros', atalaya: 'Atalaya', estatua_rey: 'Estatua del Primer Rey', trono: 'Trono del Primer Rey', guarida: 'Guarida',
};
const COMUNES: TipoLugar[] = ['torre', 'estatua', 'arbol', 'faro', 'arco', 'obelisco', 'hoguera'];
export interface Lugar { clave: string; tipo: TipoLugar; x: number; y: number; zona: number }

export const NOMBRE_ZONA: Record<number, string> = { 1: 'el Continente', 2: 'el Mar del Poniente', 3: 'las Tierras Reinadas', 4: 'el Norte helado', 5: 'el Sur nevado' };
export const zonaDe = (x: number, y: number) => (y < 0 ? 4 : y >= 32768 ? 5 : x < 0 ? 2 : x >= 32768 ? 3 : 1);
const enMundo = (x: number, y: number) => x >= X_MIN + 64 && x < ANCHO - 64 && y >= Y_MIN + 64 && y < Y_SUP - 64;

/** El lugar de la celda (ci, cj) o null. `vale` dice si se puede pisar esa casilla (tierra firme). */
/** v0.99.362: `guarida` dice si en esa casilla vive un jefe de bioma (si no, la guarida sale como un lugar normal). */
export function lugarBase(ci: number, cj: number, vale: (x: number, y: number) => boolean, guarida?: (x: number, y: number) => boolean): Lugar | null {
  if (azar(ci, cj, 7301) > PROB_LUGAR) return null;
  for (let k = 0; k < 5; k++) {
    const x = Math.floor(ci * CELDA_LUG + 60 + azar(ci, cj, 7302 + k) * (CELDA_LUG - 120)) + 0.5;
    const y = Math.floor(cj * CELDA_LUG + 60 + azar(ci, cj, 7310 + k) * (CELDA_LUG - 120)) + 0.5;
    if (!enMundo(x, y) || !vale(x, y)) continue;
    const r = azar(ci, cj, 7320), comun = COMUNES[Math.floor(azar(ci, cj, 7321) * COMUNES.length)];
    const tipo: TipoLugar = r < 0.2 ? 'atalaya' : r < 0.3 ? (guarida?.(x, y) ? 'guarida' : comun) : comun;
    return { clave: `l:${ci}:${cj}`, tipo, x, y, zona: zonaDe(x, y) };
  }
  return null;
}

/** Dónde busca cada zona su estatua del Primer Rey, y el trono (casillas aproximadas: se usa la celda con lugar más cercana). */
export const ANCLA_ESTATUA: Record<number, [number, number]> = { 1: [25000, 24000], 2: [-8000, 20000], 3: [52000, 12000], 4: [14000, -6000], 5: [12000, 39000] };
export const ANCLA_TRONO: [number, number] = [29000, 30000];

/** La celda con lugar más cercana al ancla, dentro de la misma zona (que no sea atalaya ni otra especial). */
export function cercanoA(ax: number, ay: number, vale: (x: number, y: number) => boolean, evitar: Set<string> = new Set()): Lugar | null {
  const ci0 = Math.floor(ax / CELDA_LUG), cj0 = Math.floor(ay / CELDA_LUG), z = zonaDe(ax, ay);
  for (let r = 0; r < 24; r++) {
    let mejor: Lugar | null = null, dm = Infinity;
    for (let cj = cj0 - r; cj <= cj0 + r; cj++) for (let ci = ci0 - r; ci <= ci0 + r; ci++) {
      if (Math.max(Math.abs(ci - ci0), Math.abs(cj - cj0)) !== r) continue;
      const l = lugarBase(ci, cj, vale); if (!l || l.tipo === 'atalaya' || l.zona !== z || evitar.has(l.clave)) continue;
      const d = Math.hypot(l.x - ax, l.y - ay); if (d < dm) { dm = d; mejor = l; }
    }
    if (mejor) return mejor;
  }
  return null;
}

/** Las especiales (estatuas del Primer Rey y el trono): se calculan una vez. */
export interface Especiales { estatuas: Record<number, Lugar | null>; trono: Lugar | null; porClave: Map<string, TipoLugar> }
export function especiales(vale: (x: number, y: number) => boolean): Especiales {
  const estatuas: Record<number, Lugar | null> = {}, porClave = new Map<string, TipoLugar>();
  for (const z of [1, 2, 3, 4, 5]) { const [x, y] = ANCLA_ESTATUA[z]; const l = cercanoA(x, y, vale); estatuas[z] = l; if (l) porClave.set(l.clave, 'estatua_rey'); }
  const trono = cercanoA(ANCLA_TRONO[0], ANCLA_TRONO[1], vale, new Set(porClave.keys())); if (trono) porClave.set(trono.clave, 'trono');
  return { estatuas, trono, porClave };
}
/** Lugar final de la celda (con las especiales ya puestas). */
export function lugarDe(ci: number, cj: number, vale: (x: number, y: number) => boolean, esp?: Especiales, guarida?: (x: number, y: number) => boolean): Lugar | null {
  const l = lugarBase(ci, cj, vale, guarida); if (!l) return null;
  const t = esp?.porClave.get(l.clave); return t ? { ...l, tipo: t } : l;
}
/** Lugares de un rectángulo (en casillas). */
export const lugaresEn = (...a: Parameters<typeof lugaresEn0>) => fuera(lugaresEn0(...a));
function lugaresEn0(x0: number, y0: number, x1: number, y1: number, vale: (x: number, y: number) => boolean, esp?: Especiales, guarida?: (x: number, y: number) => boolean): Lugar[] {
  const out: Lugar[] = [];
  for (let cj = Math.floor(y0 / CELDA_LUG); cj <= Math.floor(y1 / CELDA_LUG); cj++)
    for (let ci = Math.floor(x0 / CELDA_LUG); ci <= Math.floor(x1 / CELDA_LUG); ci++) {
      const l = lugarDe(ci, cj, vale, esp, guarida); if (l && l.x >= x0 - 40 && l.x <= x1 + 40 && l.y >= y0 - 60 && l.y <= y1 + 20) out.push(l);
    }
  return out;
}

// ---------- estado guardado ----------
export interface EstadoLugares { vistos: Record<string, 1>; trozos: number[]; trono: 0 | 1; /** v0.99.362: jefes de bioma vencidos */ jefes: Record<string, 1> }
export const nuevo = (): EstadoLugares => ({ vistos: {}, trozos: [], trono: 0, jefes: {} });
export const normalizar = (e?: Partial<EstadoLugares>): EstadoLugares => ({ vistos: { ...(e?.vistos ?? {}) }, trozos: [...new Set((e?.trozos ?? []).filter((z) => z >= 1 && z <= 5))].sort(), trono: e?.trono === 1 ? 1 : 0, jefes: { ...(e?.jefes ?? {}) } });
/** Premio de la primera visita a un lugar normal. */
export const premioVisita = (zona: number) => ({ oro: 15 + 10 * zona, xp: 10 * zona, fama: 1 });
export const RADIO_ATALAYA = 260;
export const TROZOS = 5;
/** Marca el trozo de la zona. Devuelve true si es nuevo. */
export function ganarTrozo(e: EstadoLugares, zona: number): boolean {
  if (zona < 1 || zona > 5 || e.trozos.includes(zona)) return false;
  e.trozos.push(zona); e.trozos.sort(); return true;
}
export const mapaCompleto = (e: EstadoLugares) => e.trozos.length >= TROZOS;
/** El jefe del trono. */
export const PRIMER_REY = { tipo: 'rey_noche' as const, nombre: 'El Primer Rey, el que no quiso morir', mult: 9 };
export const premioTrono = { oro: 20000, xp: 3000, fama: 40 };
