// Caminos de la ciudad (reglas puras, sin DOM): conexión con el castillo, tráfico y atascos.
// - Un edificio conectado por camino al castillo produce más; uno aislado, menos.
// - Los trabajadores de cada edificio van y vienen por el camino más barato; cada casilla de camino
//   aguanta un tráfico. Si se pasa, se ATASCA y los edificios que dependen de ella rinden menos.
// - Al buscar ruta, las casillas cargadas cuestan más: con caminos alternativos el tráfico se reparte.
import * as HU from './huella';
import { DEF, type Edificio } from './economia';

export const ANCHO_MUNDO = 65536; // v0.99.13: el mundo llega hasta x = 65535 (Tierras Reinadas)
/** v0.99.13: clave guardada con el ancho de antes (32768) → clave nueva. */
export const claveVieja = (k: number) => { const x = ((k % 32768) + 32768) % 32768; return clave(x, Math.round((k - x) / 32768)); };
export const clave = (x: number, y: number) => y * ANCHO_MUNDO + x;
export const deClave = (k: number): [number, number] => { const x = ((k % ANCHO_MUNDO) + ANCHO_MUNDO) % ANCHO_MUNDO; return [x, Math.round((k - x) / ANCHO_MUNDO)]; };

export const BONO_CONECTADO = 1.25;
export const CASTIGO_AISLADO = 0.5; // v0.99.7: sin calle al castillo rinde la mitad (antes 0,85)
/** Personas por casilla de camino antes de atascarse (tierra / piedra desde la Era del Hierro). */
export const capacidadCamino = (era: number) => (era >= 2 ? 24 : 12);
export const COSTE_CAMINO = { piedra: 2 } as const;
/** v0.73 (Cities Skylines): calzada principal = camino ancho: aguanta mucho más tráfico y se recorre más deprisa,
 *  así que las rutas la prefieren. Se pone encima de un camino. */
export const COSTE_CALZADA = { piedra: 8, madera: 2 } as const;
export const CAP_CALZADA = 2.5, PASO_CALZADA = 0.6;
/** v0.73: los viajes largos cansan: hasta DIST_LIBRE pasos de ruta no pasa nada; después rinde menos (mínimo MIN_DIST). */
export const DIST_LIBRE = 15, MIN_DIST = 0.75;
export const factorDistancia = (pasos: number) => Math.max(MIN_DIST, 1 - Math.max(0, pasos - DIST_LIBRE) / 150);

export interface Analisis {
  /** id del edificio → multiplicador de producción por los caminos (aislado, conectado, atascado). */
  vial: Map<number, number>;
  /** id del edificio → casillas de su ruta desde el castillo (para dibujar a los ciudadanos). */
  rutas: Map<number, number[]>;
  /** casilla de camino → personas que pasan por ella. */
  carga: Map<number, number>;
  /** casillas atascadas (carga > capacidad). */
  atascos: Set<number>;
}

interface Rect { x: number; y: number; w: number; h: number }
/** Casillas que tocan el borde de un rectángulo (sus 4 lados y las esquinas: un camino que llega en diagonal también vale). */
function contorno(r: Rect): number[] {
  const out: number[] = [];
  for (let i = -1; i <= r.w; i++) { out.push(clave(r.x + i, r.y - 1), clave(r.x + i, r.y + r.h)); }
  for (let j = 0; j < r.h; j++) { out.push(clave(r.x - 1, r.y + j), clave(r.x + r.w, r.y + j)); }
  return out;
}
const toca = (a: Rect, b: Rect) => a.x <= b.x + b.w && b.x <= a.x + a.w && a.y <= b.y + b.h && b.y <= a.y + a.h;

/** Personas que van y vienen a un edificio (sus trabajadores; las casas, sus vecinos al mercado). */
export function viajeros(b: Edificio) {
  const d = DEF[b.tipo];
  if (d.vivienda) return Math.ceil((d.vivienda * b.nivel) / 4);
  return Math.round(d.trabajadores * (1 + 0.5 * (b.nivel - 1)));
}

export function analizar(caminos: ReadonlySet<number>, castillo: Rect, edificios: readonly Edificio[], era: number, calzadas: ReadonlySet<number> = new Set(), sinCoche: ReadonlyMap<number, number> = new Map()): Analisis {
  const cap0 = capacidadCamino(era), capDe = (k: number) => cap0 * (calzadas.has(k) ? CAP_CALZADA : 1);
  const vial = new Map<number, number>(), rutas = new Map<number, number[]>(), carga = new Map<number, number>(), atascos = new Set<number>();
  const fuentes = contorno(castillo).filter((k) => caminos.has(k));
  // primero los que más gente mueven: se quedan las rutas buenas
  const orden = [...edificios].filter((b) => b.obra <= 0).sort((a, b) => viajeros(b) - viajeros(a));
  for (const b of orden) {
    const r: Rect = HU.rectDe(b);
    if (toca(r, castillo)) { vial.set(b.id, BONO_CONECTADO); rutas.set(b.id, []); continue; }
    const metas = new Set(contorno(r).filter((k) => caminos.has(k)));
    const ruta = metas.size && fuentes.length ? dijkstra(caminos, fuentes, metas, carga, capDe, calzadas) : null;
    if (!ruta) { vial.set(b.id, CASTIGO_AISLADO); continue; }
    const n = Math.max(0, viajeros(b) - (sinCoche.get(b.id) ?? 0)); // v0.74: los que van en transporte público no llenan el camino
    for (const k of ruta) carga.set(k, (carga.get(k) ?? 0) + n);
    rutas.set(b.id, ruta);
  }
  for (const [k, v] of carga) if (v > capDe(k)) atascos.add(k);
  // con todas las cargas puestas, el multiplicador de cada edificio conectado según el peor tramo de su ruta
  for (const [id, ruta] of rutas) {
    if (vial.has(id)) continue;
    let peor = 1, pasos = 0;
    for (const k of ruta) { peor = Math.max(peor, (carga.get(k) ?? 0) / capDe(k)); pasos += calzadas.has(k) ? PASO_CALZADA : 1; }
    const fluidez = peor <= 1 ? 1 : Math.max(0.45, 1 / peor);
    vial.set(id, BONO_CONECTADO * fluidez * factorDistancia(pasos));
  }
  return { vial, rutas, carga, atascos };
}

/** Ruta más barata por los caminos: cada casilla cuesta 1 más lo cargada que vaya ya. */
function dijkstra(caminos: ReadonlySet<number>, fuentes: number[], metas: Set<number>, carga: Map<number, number>, capDe: (k: number) => number, calzadas: ReadonlySet<number>): number[] | null {
  const dist = new Map<number, number>(), padre = new Map<number, number>();
  const cola: [number, number][] = [];
  const push = (d: number, k: number) => { cola.push([d, k]); let i = cola.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (cola[p][0] <= cola[i][0]) break; [cola[p], cola[i]] = [cola[i], cola[p]]; i = p; } };
  const pop = () => { const t = cola[0], l = cola.pop()!; if (cola.length) { cola[0] = l; let i = 0; for (;;) { const a = 2 * i + 1, b = a + 1; let m = i; if (a < cola.length && cola[a][0] < cola[m][0]) m = a; if (b < cola.length && cola[b][0] < cola[m][0]) m = b; if (m === i) break; [cola[m], cola[i]] = [cola[i], cola[m]]; i = m; } } return t; };
  for (const f of fuentes) { dist.set(f, 1); push(1, f); }
  while (cola.length) {
    const [d, k] = pop();
    if (d > (dist.get(k) ?? Infinity)) continue;
    if (metas.has(k)) {
      const ruta = [k];
      for (let p = padre.get(k); p !== undefined; p = padre.get(p)) ruta.push(p);
      return ruta.reverse();
    }
    const [x, y] = deClave(k);
    for (const n of [clave(x + 1, y), clave(x - 1, y), clave(x, y + 1), clave(x, y - 1)]) {
      if (!caminos.has(n)) continue;
      const nd = d + (calzadas.has(n) ? PASO_CALZADA : 1) + 3 * Math.max(0, (carga.get(n) ?? 0) / capDe(n) - 0.5);
      if (nd < (dist.get(n) ?? Infinity)) { dist.set(n, nd); padre.set(n, k); push(nd, n); }
    }
  }
  return null;
}
/** v0.73: resumen del tráfico para el jugador: tramos atascados, edificios aislados o frenados y rendimiento medio. */
export function resumen(a: Analisis, edificios: readonly Edificio[]) {
  const con = edificios.filter((b) => b.obra <= 0 && b.tipo !== 'casa' && a.vial.has(b.id));
  const aislados = con.filter((b) => !a.rutas.has(b.id)).length;
  const frenados = con.filter((b) => a.rutas.has(b.id) && a.vial.get(b.id)! < BONO_CONECTADO - 0.001).length;
  const media = con.length ? con.reduce((s, b) => s + a.vial.get(b.id)!, 0) / con.length : 1;
  return { atascos: a.atascos.size, aislados, frenados, media };
}
