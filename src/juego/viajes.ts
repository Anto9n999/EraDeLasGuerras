/** v0.99.499 (viajes largos): VIAJAR CON GUÍA. Los reinos están a 12.000-52.000 casillas: de 1 a 4 horas a pie y media hora o más en el barco o el dragón
 *  más rápido, sin nada que hacer. Un guía lleva al Rey (y a la tropa que tiene al lado) cerca de donde pide la historia, o a un sitio en el que ya ha estado.
 *  Como el tren, pero desde cualquier parte. Para que no se abuse: ni peleando, ni con una horda anunciada o atacando (salvo para volver a casa), con un rato entre viajes y pagando la ida;
 *  y por el norte, las cuevas y el Poniente solo guía a quien ya ha llegado allí por su pie. Sin DOM. */
export interface Lugar { clave: string; nombre: string; x: number; y: number; /** más cerca que esto se va andando (si no, LEJOS) */ min?: number }
export type Zona = 'reinos' | 'norte' | 'cuevas' | 'poniente';
export interface Viajes { /** donde ya ha estado, lo último primero */ sitios: Lugar[]; zonas: Partial<Record<Zona, 1>>; /** segundos hasta poder volver a viajar */ espera: number }
export const nuevo = (): Viajes => ({ sitios: [], zonas: { reinos: 1 }, espera: 0 });
/** más cerca que esto se va andando · segundos entre viajes · sitios que se recuerdan */
export const LEJOS = 600, DESCANSO = 180, MAX_SITIOS = 24, CERCA = 80;
/** v0.99.525: las ciudades de otros reyes están desde a 480 casillas: también se viaja a las de al lado */
export const LEJOS_REY = 150;
export const lejos = (l: Lugar) => l.min ?? LEJOS;
export function normalizar(v?: Partial<Viajes>): Viajes {
  const n = (q: unknown): q is number => typeof q === 'number' && Number.isFinite(q);
  return { sitios: (Array.isArray(v?.sitios) ? v!.sitios : []).filter((s) => s && typeof s.clave === 'string' && typeof s.nombre === 'string' && n(s.x) && n(s.y)).slice(0, MAX_SITIOS), zonas: { reinos: 1, ...v?.zonas }, espera: n(v?.espera) ? Math.max(0, Math.min(DESCANSO, v!.espera!)) : 0 };
}
/** `ySup`: donde empiezan las cuevas */
export const zona = (x: number, y: number, ySup: number): Zona => (y >= ySup ? 'cuevas' : y < 0 ? 'norte' : x < 0 ? 'poniente' : 'reinos');
export function anotar(v: Viajes, l: Lugar) { v.sitios = [l, ...v.sitios.filter((s) => s.clave !== l.clave)].slice(0, MAX_SITIOS); }
export const conocido = (v: Viajes, clave: string) => v.sitios.some((s) => s.clave === clave);
export const SIN_GUIA = 'Ningún guía conoce esas tierras: la primera vez tienes que llegar tú.';
const redondo = (n: number) => Math.max(5, Math.round(n / 5) * 5);
/** oro del guía: volver a casa es gratis y a donde ya has estado (o a tus colonias), la mitad */
export const coste = (d: number, sabido: boolean, casa: boolean) => (casa ? 0 : redondo((d / 50) * (sabido ? 0.5 : 1)));
export interface CtxViaje { x: number; y: number; ySup: number; oro: number; muerto: boolean; navegando: boolean; /** H087: quién no deja salir (`textoAmenaza`), o null */ pelea: string | null; /** hay una horda o un asedio encima */ atacan: boolean; /** la horda ya está anunciada */ anunciada: boolean; /** dentro de un interior, una mazmorra o disfrazado en una plaza */ dentro: boolean }
export function motivoNo(v: Viajes, l: Lugar, precio: number, c: CtxViaje): string | null {
  if (c.muerto) return 'El Rey se está recuperando.';
  if (c.dentro) return 'Sal primero de aquí.';
  if (c.pelea) return c.pelea;
  const casa = l.clave === 'casa'; // v0.99.526: si cae el castillo se acaba la partida (v0.99.522): a casa se vuelve también a defenderla, aunque la horda ya esté encima
  if (c.atacan && !casa) return 'No se puede viajar con tu ciudad bajo ataque.';
  if (c.anunciada && !casa) return 'Viene una horda: ningún guía sale ahora.';
  if (c.navegando) return 'Desembarca primero.';
  if (Math.hypot(l.x - c.x, l.y - c.y) < lejos(l)) return 'Está cerca: ve por tu pie.';
  if (!v.zonas[zona(l.x, l.y, c.ySup)]) return SIN_GUIA;
  if (v.espera > 0 && !casa) /* v0.99.501 (H072): a casa se vuelve siempre */ return `Acabas de viajar: espera ${v.espera > 90 ? `${Math.ceil(v.espera / 60)} min` : `${Math.ceil(v.espera)} s`}.`;
  if (c.oro < precio) return `El guía pide ${precio} de oro.`;
  return null;
}
// ---------------- v0.99.504 (H087): quién no deja salir, y dónde deja el guía ----------------
export interface Cercano { nombre: string; x: number; y: number; /** va a por el Rey o a por la tropa que tiene al lado */ tras: boolean; /** un animal salvaje, o el guardia de un campamento que no ha visto al Rey: tranquilo, no cuenta */ salvaje: boolean; vuela: boolean }
/** a menos de esto, un enemigo despierto que pueda llegar al Rey no deja salir */
export const AMENAZA = 25;
/** v0.99.526: la guardia de un campamento (y la fauna del Confín) no sale de su sitio: ve a 7-11 casillas; más lejos que esto, no cuenta */
export const GUARDIA = 12;
/** Los que de verdad no dejan viajar, el más cercano primero. `llega`: hay camino desde ahí hasta el Rey (lo caro se mira lo último). */
export function amenazas<T extends Cercano>(l: readonly T[], r: { x: number; y: number }, llega: (q: T) => boolean): T[] {
  const d = (q: T) => Math.hypot(q.x - r.x, q.y - r.y);
  return l.filter((q) => d(q) < AMENAZA && (q.tras || (!q.salvaje && (q.vuela || llega(q))))).sort((a, b) => d(a) - d(b));
}
const RUMBO = ['al este', 'al sureste', 'al sur', 'al suroeste', 'al oeste', 'al noroeste', 'al norte', 'al noreste'];
export function textoAmenaza(l: readonly Cercano[], r: { x: number; y: number }): string | null {
  const q = l[0]; if (!q) return null; const dx = q.x - r.x, dy = q.y - r.y, d = Math.max(1, Math.round(Math.hypot(dx, dy)));
  return `El guía no sale con enemigos cerca: ${q.nombre.toLowerCase()}, a ${d} ${d === 1 ? 'casilla' : 'casillas'} ${RUMBO[((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8]}${l.length > 1 ? ` (y ${l.length - 1} más)` : ''}. Acaba con él o aléjate.`;
}
export interface CtxLlegada { /** se puede estar de pie ahí */ seco: (x: number, y: number) => boolean; /** ahí no te tira nadie */ libre: (x: number, y: number) => boolean }
type P = { x: number; y: number };
/** Un sitio pisable alrededor de `l` desde el que se llega andando a él. Se busca A TROZOS: cada `yield` es un buen momento para dejarlo hasta el fotograma siguiente, porque
 *  generar por primera vez un terreno a 24.000 casillas tarda; antes había un tope de 1,5 s y en cuanto el equipo iba lento decía que no había camino. Solo da null si no lo hay.
 *  Primero, anillos hacia fuera; después, hacia dentro (en una isla pequeña). Se inunda UNA vez desde el destino, no una por cada candidato. */
export function* buscarLlegada(l: P & { r: number }, base: number, c: CtxLlegada): Generator<undefined, P | null, void> {
  const cerca = Math.max(8, l.r * 0.6), clave = (x: number, y: number) => (Math.floor(x) + 65536) * 262144 + Math.floor(y) + 65536, vis = new Set<number>(), secos = new Map<number, boolean>(); let n = 0;
  const seco = (x: number, y: number) => { const k = clave(x, y); let s = secos.get(k); if (s === undefined) secos.set(k, (s = c.seco(x, y))); return s; };
  let cola: [number, number][] = [], fuera: [number, number][] = []; const cx = Math.floor(l.x) + 0.5, cy = Math.floor(l.y) + 0.5, R = Math.ceil(cerca);
  for (let j = -R; j <= R; j++) { for (let i = -R; i <= R; i++) { const x = cx + i, y = cy + j; if (Math.hypot(x - l.x, y - l.y) < cerca && seco(x, y)) { vis.add(clave(x, y)); cola.push([x, y]); } } yield; }
  const inunda = function* (lim: number) {
    cola = fuera.concat(cola); fuera = [];
    while (cola.length) {
      const [x, y] = cola.pop()!; if (Math.hypot(x - l.x, y - l.y) > lim) { fuera.push([x, y]); continue; }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = clave(x + dx, y + dy); if (vis.has(k) || !seco(x + dx, y + dy)) continue; vis.add(k); cola.push([x + dx, y + dy]); }
      if (++n % 64 === 0) yield;
    }
  };
  let regular: P | null = null;
  for (let k = 0; k < 432; k++) {
    const dentro = k >= 224, rr = l.r + 6 + (dentro ? 13 - Math.floor(k / 16) : Math.floor(k / 16)) * 6; if (dentro && (regular || rr < 6)) break;
    if (k % 16 === 0) yield* inunda(rr + 20);
    const a = base + (k % 16) * 0.3927 * (k % 2 ? 1 : -1), x = Math.floor(l.x + Math.cos(a) * rr) + 0.5, y = Math.floor(l.y + Math.sin(a) * rr) + 0.5; yield;
    if (!seco(x, y) || !c.libre(x, y)) continue;
    if (vis.has(clave(x, y))) return { x, y };
    if (!regular && rr <= l.r + 48) { // no se llega al centro, pero hay sitio de sobra alrededor
      const v = new Set([clave(x, y)]), q: [number, number][] = [[x, y]];
      for (let i = 0; i < q.length && q.length <= 300; i++) { for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = q[i][0] + dx, ny = q[i][1] + dy, w = clave(nx, ny); if (Math.hypot(nx - l.x, ny - l.y) > rr + 20 || v.has(w) || !seco(nx, ny)) continue; v.add(w); q.push([nx, ny]); } if (i % 64 === 63) yield; }
      if (q.length > 300) regular = { x, y };
    }
  }
  return regular;
}
