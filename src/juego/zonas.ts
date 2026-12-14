// v0.87: ZONAS EN DISPUTA. El mundo se divide en comarcas de ZONA×ZONA celdas de paso (960×960 casillas). Quien tiene
// más pasos en una comarca (al menos 2, y más que nadie) la CONTROLA: sus pasos de allí rinden ×1.5 de oro. Si dos bandos
// empatan arriba, la comarca está EN DISPUTA. Un bando = una alianza (o un jugador sin alianza).
import { nombreProcedural } from '../mundo/mundo';
import { CELDA_PASO } from './pasos';

export const ZONA = 4;
export const MIN_CONTROL = 2;
export const MULT_RENTA = 1.5;
/** Lado de una comarca, en casillas. */
export const LADO = ZONA * CELDA_PASO;

/** Celda de paso (i, j) de una clave «paso:i,j» o «paso:i,j,isla». */
export function celdaDe(clave: string): [number, number] {
  const [i, j] = clave.slice(5).split(',').map(Number);
  return [i, j];
}
export const zonaDeCelda = (i: number, j: number) => `${Math.floor(i / ZONA)},${Math.floor(j / ZONA)}`;
export const zonaDe = (clave: string) => zonaDeCelda(...celdaDe(clave));
export function nombreZona(zona: string) {
  const [a, b] = zona.split(',').map(Number);
  return 'Comarca de ' + nombreProcedural(a, b, 91);
}

export interface EstadoZona { zona: string; bando: string | null; n: number; total: number; disputa: boolean; cuentas: Map<string, number> }

/** Recorre los pasos con dueño y dice quién controla cada comarca. `bando(uid)` agrupa a los aliados. */
export function control(pasos: Iterable<{ clave: string; dueno: string | null }>, bando: (uid: string) => string) {
  const zonas = new Map<string, EstadoZona>();
  for (const p of pasos) {
    if (!p.dueno) continue;
    const z = zonaDe(p.clave);
    let e = zonas.get(z);
    if (!e) zonas.set(z, (e = { zona: z, bando: null, n: 0, total: 0, disputa: false, cuentas: new Map() }));
    const b = bando(p.dueno);
    e.cuentas.set(b, (e.cuentas.get(b) ?? 0) + 1);
    e.total++;
  }
  for (const e of zonas.values()) {
    const orden = [...e.cuentas.entries()].sort((a, b) => b[1] - a[1]);
    const [primero, segundo] = orden;
    if (segundo && segundo[1] === primero[1]) { e.disputa = primero[1] >= 1; e.n = primero[1]; continue; }
    if (primero[1] >= MIN_CONTROL) { e.bando = primero[0]; e.n = primero[1]; }
    else e.n = primero[1];
  }
  return zonas;
}

/** Multiplicador de renta de un paso: ×1.5 si su comarca la controla el bando de su dueño. */
export function multRenta(clave: string, dueno: string, zonas: Map<string, EstadoZona>, bando: (uid: string) => string) {
  const e = zonas.get(zonaDe(clave));
  return e && e.bando === bando(dueno) ? MULT_RENTA : 1;
}
