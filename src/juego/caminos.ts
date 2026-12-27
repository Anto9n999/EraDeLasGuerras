// Caminos de la ciudad (reglas puras, sin DOM): conexión con el castillo, tráfico y atascos.
// - Un edificio conectado por camino al castillo produce más; uno aislado, menos.
// - v0.99.520: el tráfico es la gente QUE HAY (no los puestos vacíos): cada trabajador va de su casa a su trabajo, como se le
//   ve andar (habitantes.ts), y los géneros van del taller al castillo. Cada casilla de camino aguanta un tráfico. Si se pasa, se ATASCA y los edificios que dependen de ella rinden menos.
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
export const capacidadCamino = (era: number) => (era >= 2 ? 40 : 20);
/** v0.99.520: en una ciudad pequeña las calles van holgadas: caben hasta cuatro veces más; con GENTE_HOLGADA trabajando, lo normal. */
export const GENTE_HOLGADA = 120;
export const holgura = (gente: number) => 1 + 3 * Math.max(0, 1 - gente / GENTE_HOLGADA);
/** parte de los trabajadores de un taller que además lleva los géneros al castillo */
export const PARTE_GENEROS = 1 / 3;
export const COSTE_CAMINO = { piedra: 2 } as const;
/** v0.73 (Cities Skylines): calzada principal = camino ancho: aguanta mucho más tráfico y se recorre más deprisa,
 *  así que las rutas la prefieren. Se pone encima de un camino. */
export const COSTE_CALZADA = { piedra: 8, madera: 2 } as const;
/** Era en que llega cada cosa que se traza con la barra de caminos (la usan main.ts y la Guía del Jugador). */
export const ERA_TRAZO = { camino: 1, rampa: 1, calzada: 2, muelle: 2, parada: 2, puente: 4, tunel: 4 } as const;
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
  /** v0.99.520: personas que caben ahora en una casilla de camino (la calzada, CAP_CALZADA veces más) */
  capacidad?: number;
  /** casillas atascadas (carga > capacidad). */
  atascos: Set<number>;
  /** v0.99.501 (H076): id del edificio → la casilla que lo frena (la peor de su ruta, si está atascada) */
  peor?: Map<number, number>;
  /** la casilla que frena a más edificios, si hay atasco, y si está a la puerta del castillo */
  tapon?: { clave: number; puerta: boolean; frena: number };
}
/** v0.99.501 (H076): lo más que quita un atasco. Con 54 vecinos y todas las calles unidas al castillo por un lado, la ciudad entera rendía la mitad (Era 2)
 *  sin que nada lo explicara: al principio un atasco te quita la ventaja de tener calle, pero no la producción; de la Era 3 en adelante, cada vez pesa más. */
export const SUELO_ATASCO = [0.8, 0.72, 0.64, 0.55, 0.45] as const;
export const sueloAtasco = (era: number) => SUELO_ATASCO[Math.max(0, Math.min(4, era - 1))];
/** qué hacer con un atasco, en una frase */
export function remedio(puerta: boolean, calzada: boolean, era: number): string {
  const otra = puerta ? 'abre otra entrada al castillo por otro lado' : 'abre otra calle que lo rodee';
  return `${puerta ? 'Todos entran al castillo por el mismo sitio' : 'Demasiada gente por el mismo tramo'}: ${!calzada && era >= ERA_TRAZO.calzada ? `pon calzada ahí o ${otra}` : otra}.`;
}
/** ¿El atasco es de toda la ciudad? (la mitad o más de los edificios con calle, y al menos seis) */
export function ciudadAtascada(a: Analisis, edificios: readonly Edificio[]): boolean {
  const con = edificios.filter((b) => b.obra <= 0 && b.tipo !== 'casa' && a.rutas.has(b.id) && viajeros(b) > 0), n = con.filter((b) => a.peor?.has(b.id) && (b.vial ?? 1) < 1.05).length;
  return n >= 6 && n * 2 >= con.length;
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

/** Personas que van y vienen a un edificio: los que trabajan en él de verdad (en las partidas sin reparto, los que pide). Las casas no
 *  suman (sus vecinos ya cuentan en su trabajo) ni las colonias (trabajan a pie de mina, lejos de estas calles). */
export function viajeros(b: Edificio) {
  const d = DEF[b.tipo];
  if (d.vivienda || b.colonia !== undefined) return 0;
  return b.asig ?? Math.round(d.trabajadores * (1 + 0.5 * (b.nivel - 1)));
}
/** los que llevan los géneros al castillo */
const generos = (b: Edificio, v: number) => (DEF[b.tipo].produce || b.yac ? v * PARTE_GENEROS : 0);

/** v0.99.379: grafo de calles en listas de números (sin Map ni Set por casilla): en una ciudad de 600 edificios el análisis
 *  pasa de casi 400 ms a unas decenas, y además se puede repartir en varios fotogramas (analizarPoco). Mismo resultado de siempre. */
class Grafo {
  readonly claves: number[]; readonly idx = new Map<number, number>(); readonly vec: Int32Array; readonly base: Float64Array; readonly cap: Float64Array;
  readonly extra: Float64Array; readonly carga: Float64Array; private dist: Float64Array; private padre: Int32Array; private sello: Int32Array; private meta: Int32Array; private vuelta = 0;
  private hd: number[] = []; private hk: number[] = [];
  constructor(caminos: ReadonlySet<number>, cap0: number, calzadas: ReadonlySet<number>) {
    this.claves = [...caminos]; const n = this.claves.length;
    for (let i = 0; i < n; i++) this.idx.set(this.claves[i], i);
    this.vec = new Int32Array(n * 4).fill(-1); this.base = new Float64Array(n); this.cap = new Float64Array(n); this.extra = new Float64Array(n); this.carga = new Float64Array(n);
    this.dist = new Float64Array(n); this.padre = new Int32Array(n); this.sello = new Int32Array(n); this.meta = new Int32Array(n);
    for (let i = 0; i < n; i++) {
      const k = this.claves[i], ca = calzadas.has(k);
      this.base[i] = ca ? PASO_CALZADA : 1; this.cap[i] = cap0 * (ca ? CAP_CALZADA : 1);
      this.vec[i * 4] = this.idx.get(k + 1) ?? -1; this.vec[i * 4 + 1] = this.idx.get(k - 1) ?? -1; this.vec[i * 4 + 2] = this.idx.get(k + ANCHO_MUNDO) ?? -1; this.vec[i * 4 + 3] = this.idx.get(k - ANCHO_MUNDO) ?? -1;
    }
  }
  sumar(i: number, n: number) { this.carga[i] += n; this.extra[i] = 3 * Math.max(0, this.carga[i] / this.cap[i] - 0.5); }
  private push(d: number, k: number) { const D = this.hd, K2 = this.hk; let i = D.length; D.push(d); K2.push(k); while (i > 0) { const p = (i - 1) >> 1; if (D[p] <= d) break; D[i] = D[p]; K2[i] = K2[p]; i = p; } D[i] = d; K2[i] = k; }
  private pop() { const D = this.hd, K2 = this.hk, d = D.pop()!, k = K2.pop()!, n = D.length; if (!n) return; let i = 0; for (;;) { let a = 2 * i + 1; if (a >= n) break; if (a + 1 < n && D[a + 1] < D[a]) a++; if (D[a] >= d) break; D[i] = D[a]; K2[i] = K2[a]; i = a; } D[i] = d; K2[i] = k; }
  /** Ruta más barata: cada casilla cuesta 1 (0,6 si es calzada) más lo cargada que vaya ya. */
  ruta(fuentes: number[], metas: number[]): number[] | null {
    const v = ++this.vuelta, { dist, padre, sello, meta, vec, base, extra } = this;
    for (const m of metas) meta[m] = v;
    this.hd.length = 0; this.hk.length = 0;
    for (const f of fuentes) { sello[f] = v; dist[f] = 1; padre[f] = -1; this.push(1, f); }
    while (this.hd.length) {
      const d = this.hd[0], k = this.hk[0]; this.pop();
      if (d > dist[k]) continue;
      if (meta[k] === v) { const r: number[] = []; for (let p = k; p >= 0; p = padre[p]) r.push(p); return r.reverse(); }
      for (let q = k * 4, fin = q + 4; q < fin; q++) {
        const n = vec[q]; if (n < 0) continue;
        const nd = d + base[n] + extra[n];
        if (sello[n] !== v || nd < dist[n]) { sello[n] = v; dist[n] = nd; padre[n] = k; this.push(nd, n); }
      }
    }
    return null;
  }
}
type ArgsAnalisis = [caminos: ReadonlySet<number>, castillo: Rect, edificios: readonly Edificio[], era: number, calzadas?: ReadonlySet<number>, sinCoche?: ReadonlyMap<number, number>];
/** El análisis por pasos: devuelve el control después de cada edificio, para repartirlo entre fotogramas sin parones. */
export function* analizarPoco(...[caminos, castillo, edificios, era, calzadas = new Set(), sinCoche = new Map()]: ArgsAnalisis): Generator<void, Analisis> {
  // primero los que más gente mueven: se quedan las rutas buenas
  const orden = edificios.filter((b) => b.obra <= 0).map((b) => ({ b, v: viajeros(b) })).sort((a, b) => b.v - a.v);
  const capacidad = capacidadCamino(era) * holgura(orden.reduce((n, q) => n + q.v, 0));
  const g = new Grafo(caminos, capacidad, calzadas), vial = new Map<number, number>(), rutas = new Map<number, number[]>(), porIdx = new Map<number, number[]>(), carga = new Map<number, number>(), atascos = new Set<number>();
  const deRect = (r: Rect) => { const o: number[] = []; for (const k of contorno(r)) { const i = g.idx.get(k); if (i !== undefined) o.push(i); } return o; };
  const fuentes = deRect(castillo);
  // cada uno vive en la casa más cercana a su trabajo (igual que en habitantes.ts)
  const casas = edificios.filter((b) => b.obra <= 0 && b.tipo === 'casa' && b.colonia === undefined).map((b) => ({ x: b.x + 1, y: b.y + 1, r: HU.rectDe(b) }));
  /** id → tramos por los que pasa su gente o sus géneros: solo esos lo pueden frenar */
  const usa = new Map<number, number[]>(), pasan = (id: number, ruta: number[], n: number) => { if (n <= 0) return; for (const i of ruta) { g.sumar(i, n); carga.set(g.claves[i], g.carga[i]); } const u = usa.get(id); if (u) u.push(...ruta); else usa.set(id, [...ruta]); };
  yield;
  for (const { b, v } of orden) {
    const r: Rect = HU.rectDe(b);
    const gente = Math.max(0, v - (sinCoche.get(b.id) ?? 0)); // v0.74: los que van en transporte público no llenan el camino
    const metas = deRect(r), junto = toca(r, castillo);
    let casa: (typeof casas)[number] | null = null, mc = Infinity;
    if (gente > 0) for (const c of casas) { const d = Math.hypot(c.x - r.x - r.w / 2, c.y - r.y - r.h / 2); if (d < mc) { mc = d; casa = c; } }
    if (casa && metas.length && !toca(casa.r, r)) { const q = g.ruta(deRect(casa.r), metas); if (q) pasan(b.id, q, gente); }
    if (junto) { vial.set(b.id, BONO_CONECTADO); rutas.set(b.id, []); continue; }
    const ruta = metas.length && fuentes.length ? g.ruta(fuentes, metas) : null;
    if (!ruta) { vial.set(b.id, CASTIGO_AISLADO); continue; }
    pasan(b.id, ruta, generos(b, v) + (casa ? 0 : gente)); // sin casas todavía, viven en el castillo
    porIdx.set(b.id, ruta); rutas.set(b.id, ruta.map((i) => g.claves[i]));
    yield;
  }
  for (let i = 0; i < g.claves.length; i++) if (g.carga[i] > g.cap[i]) atascos.add(g.claves[i]);
  // con todas las cargas puestas, el multiplicador de cada edificio conectado según el peor tramo de su ruta
  const peores = new Map<number, number>(), veces = new Map<number, number>(), suelo = sueloAtasco(era);
  for (const [id, ruta] of porIdx) {
    let peor = 1, pasos = 0, cual = -1;
    for (const i of ruta) pasos += g.base[i];
    for (const i of usa.get(id) ?? []) { const q = g.carga[i] / g.cap[i]; if (q > peor) { peor = q; cual = i; } }
    if (cual >= 0) { peores.set(id, g.claves[cual]); veces.set(cual, (veces.get(cual) ?? 0) + 1); }
    vial.set(id, BONO_CONECTADO * (peor <= 1 ? 1 : Math.max(suelo, 1 / peor)) * factorDistancia(pasos));
  }
  let tapon: Analisis['tapon']; const puertas = new Set(fuentes);
  for (const [i, n] of veces) if (!tapon || n > tapon.frena) tapon = { clave: g.claves[i], puerta: puertas.has(i), frena: n };
  return { vial, rutas, carga, capacidad, atascos, peor: peores, tapon };
}
export function analizar(...a: ArgsAnalisis): Analisis { const g = analizarPoco(...a); for (;;) { const r = g.next(); if (r.done) return r.value; } }
/** v0.73: resumen del tráfico para el jugador: tramos atascados, edificios aislados o frenados y rendimiento medio. */
export function resumen(a: Analisis, edificios: readonly Edificio[]) {
  const con = edificios.filter((b) => b.obra <= 0 && b.tipo !== 'casa' && a.vial.has(b.id));
  const aislados = con.filter((b) => !a.rutas.has(b.id)).length;
  const frenados = con.filter((b) => a.peor?.has(b.id)).length; // los que están lejos no están atascados
  const media = con.length ? con.reduce((s, b) => s + a.vial.get(b.id)!, 0) / con.length : 1;
  return { atascos: a.atascos.size, aislados, frenados, media };
}
