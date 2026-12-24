// v0.99.8 «Asedio». Las hordas ya no solo andan: traen especialistas que saltan las defensas de otra manera.
// - Escaladores: cargan escalas. Trepan acantilados (despacio) y, si una muralla les cierra el paso, apoyan la
//   escala y la saltan en vez de romperla… pero trepar tarda, y un foso al lado lo hace mucho más lento.
// - Globos y aeronaves: transportes voladores que cruzan murallas y fosos y SUELTAN tropas dentro de la ciudad.
//   Si los derribas antes de que aterricen, los que van dentro caen con ellos. Contra ellos: torres y tiradores.
// - Voladores: bestias aladas que pasan por encima de todo.
// Sin murallas ni fosos todo llega directo al castillo, y cada saqueador que entra se lleva también a un vecino:
// sin defensas, la ciudad se vacía. Lógica pura (sin DOM).
import type { TipoU } from './combate';

/** Segundos que tarda un escalador en apoyar la escala y saltar un tramo de muralla. */
export const TREPA_MURO = 4;
/** Multiplica el tiempo de trepar si hay un foso a menos de 3 casillas (el agua y las estacas lo complican todo). */
export const TREPA_FOSO = 2.5;
/** Velocidad de un escalador subiendo por un acantilado (fracción de la normal). */
export const VEL_ACANTILADO = 0.3;
/** Un globo aterriza al llegar a esta distancia del castillo. */
export const ATERRIZA = 2.5;

export interface Transporte { tipo: TipoU; carga: number }
/** Un ariete golpea las murallas tantas veces más fuerte que un enemigo normal. */
export const GOLPE_ARIETE = 8;
/** Escaladores que suelta una torre de asedio al otro lado de la muralla. */
export const CARGA_TORRE = 3;
export interface PlanAsedio { arietes: number; torres: number; escaladores: number; transportes: Transporte[]; voladores: { tipo: TipoU; n: number }[] }

/** Transporte volador de la era: globo de piel en las primeras, aeronave de vapor después. */
export const transporteDe = (era: number): TipoU => (era >= 3 ? 'aeronave_saurio' : 'globo_saurio');
/** Volador de la era (de la horda). */
export const voladorDe = (era: number): TipoU => (era >= 4 ? 'wyvern' : 'pterodactilo');

/**
 * Especialistas de asedio que acompañan a una horda de `n` enemigos en la oleada `oleada`.
 * Escaladores desde la 2.ª, voladores desde la 3.ª, transportes desde la 4.ª (y más cuantos más días pasan).
 */
export function planAsedio(oleada: number, era: number, n: number): PlanAsedio {
  const escaladores = oleada >= 2 ? Math.max(1, Math.floor(n * 0.22)) : 0;
  const transportes: Transporte[] = [];
  if (oleada >= 4) {
    const tipo = transporteDe(era), carga = tipo === 'aeronave_saurio' ? 6 : 3 + Math.min(2, Math.floor(oleada / 8));
    const k = Math.max(1, Math.floor(n / 9));
    for (let i = 0; i < k; i++) transportes.push({ tipo, carga });
  }
  const voladores = oleada >= 3 ? [{ tipo: voladorDe(era), n: Math.max(1, Math.floor(n * 0.12)) }] : [];
  const arietes = oleada >= 5 ? Math.max(1, Math.floor(n / 12)) : 0, torres = oleada >= 7 ? Math.max(1, Math.floor(n / 20)) : 0;
  return { arietes, torres, escaladores, transportes, voladores };
}

/** cuántos enemigos añade el plan, contando a los que van dentro de los transportes */
export const deMas = (p: PlanAsedio) => p.arietes + p.torres + p.escaladores + p.transportes.reduce((a, t) => a + 1 + t.carga, 0) + p.voladores.reduce((a, v) => a + v.n, 0);
/** Tiempo de trepar una muralla (más con un foso cerca, menos con la tecnología de escalas de la era). */
export const tiempoTrepa = (fosoCerca: boolean, era: number) => TREPA_MURO * (fosoCerca ? TREPA_FOSO : 1) * (1 - 0.06 * Math.max(0, era - 1));

/**
 * Dónde cae el escalador al otro lado del tramo de muro (mx, my): un paso más allá en la dirección en la que iba.
 * `libre` dice si se puede pisar. null si al otro lado no hay sitio (otro muro, agua…): entonces lo golpea.
 */
export function otroLado(ux: number, uy: number, mx: number, my: number, libre: (x: number, y: number) => boolean): [number, number] | null {
  const cx = mx + 0.5, cy = my + 0.5, dx = cx - ux, dy = cy - uy, d = Math.hypot(dx, dy) || 1;
  for (const k of [1.1, 1.6, 2.1]) {
    const x = cx + (dx / d) * k, y = cy + (dy / d) * k;
    if (libre(x, y)) return [x, y];
  }
  return null;
}

/** Puntos donde bajan los que trae un transporte (en corro alrededor de donde aterriza). */
export function bajada(x: number, y: number, n: number, libre: (x: number, y: number) => boolean): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    let p: [number, number] = [x, y];
    for (let k = 0; k < 10; k++) {
      const a = (i + k * 0.37) * 2.39, r = 0.8 + (k % 3) * 0.7;
      const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      if (libre(px, py)) { p = [px, py]; break; }
    }
    out.push(p);
  }
  return out;
}

/** Cómo de defendida está la ciudad, para avisar al jugador (0 nada … 3 muy bien). */
export function nivelDefensa(cerrada: boolean, fosos: number, torres: number) {
  return (cerrada ? 1 : 0) + (fosos >= 2 ? 1 : 0) + (torres >= 3 ? 1 : 0);
}
export const CORTO_DEFENSA = ['¡sin defensas!', 'defensa débil', 'defensa buena', 'fortificada'];
export const TEXTO_DEFENSA = ['Sin defensas: las hordas entrarán sin freno', 'Defensa débil', 'Defensa buena', 'Ciudad fortificada'];
