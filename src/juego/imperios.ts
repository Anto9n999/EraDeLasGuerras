// v1.2 — IMPERIOS NPC: continentes nuevos habitados por imperios controlados por el juego (militares y comerciales; hostiles,
// neutrales y amistosos). Con ellos hay diplomacia (regalos, paz, comercio, alianza, tributo) y UNO de ellos (el Imperio
// Draconiano) es el responsable de las oleadas que atacan tu ciudad: debilitarlo rechazando sus hordas, o apaciguarlo.
// Funciones puras (sin DOM): la ubicación sale del mundo procedural (misma para todos) y el estado se guarda en la partida.
import * as EJS from './ejercitos';
import type { TipoU } from './combate';
import * as M from '../mundo/mundo';
import { T } from '../mundo/mundo';

export type Vocacion = 'militar' | 'comercial';
export type Actitud = 'hostil' | 'neutral' | 'amistoso';
export type Pacto = 'ninguno' | 'paz' | 'comercio' | 'alianza';

export interface ImperioDef {
  id: string; nombre: string; gentilicio: string; vocacion: Vocacion; actitud: Actitud; color: string; lema: string;
  /** Celda de 8192×8192 del mundo (columna, fila) donde se busca su continente. Las celdas (0-1, 0-1) son el mundo original. */
  celda: [number, number];
  capital: string; aldeas: string[];
  /** El responsable de las oleadas que atacan tu ciudad. */
  oleadas?: boolean;
}

export const IMPERIOS: ImperioDef[] = [
  { id: 'draconis', nombre: 'Imperio Draconiano', gentilicio: 'draconiano', vocacion: 'militar', actitud: 'hostil', color: '#b8322e', lema: 'Escamas y fuego sobre todos los reinos.', celda: [2, 1], capital: 'Draconia Magna', aldeas: ['Forja Roja', 'Puesto del Colmillo', 'Atalaya Ígnea', 'Nido de Acero'], oleadas: true },
  { id: 'ceniza', nombre: 'Clanes de la Ceniza', gentilicio: 'cenizo', vocacion: 'militar', actitud: 'hostil', color: '#6a625c', lema: 'Lo que no es nuestro, se quema.', celda: [3, 0], capital: 'Fortaleza de Ceniza', aldeas: ['Campo Negro', 'Hoguera Alta', 'Paso del Humo', 'Cráter Gris'] },
  { id: 'tormenta', nombre: 'Pacto de la Tormenta', gentilicio: 'tormentoso', vocacion: 'militar', actitud: 'hostil', color: '#4b6cc8', lema: 'El rayo no pide permiso.', celda: [0, 2], capital: 'Ciudadela del Trueno', aldeas: ['Faro Eléctrico', 'Muelle Gris', 'Colina del Rayo', 'Arrecife Bravo'] },
  { id: 'marfil', nombre: 'Reino de Marfil', gentilicio: 'marfileño', vocacion: 'militar', actitud: 'neutral', color: '#e8dfc8', lema: 'Defendemos lo nuestro; no molestes.', celda: [3, 2], capital: 'Marfilia', aldeas: ['Torre Blanca', 'Muralla Vieja', 'Paso del Elefante', 'Campamento Real'] },
  { id: 'escudo', nombre: 'Orden del Escudo', gentilicio: 'escudero', vocacion: 'militar', actitud: 'neutral', color: '#3a7ab8', lema: 'Protegemos a quien nos respeta.', celda: [2, 2], capital: 'Baluarte Azul', aldeas: ['Puesto del Escudo', 'Cuartel Norte', 'Torre del Juramento', 'Vado Seguro'] },
  { id: 'ambar', nombre: 'Liga Mercante del Ámbar', gentilicio: 'ambarino', vocacion: 'comercial', actitud: 'neutral', color: '#d99a2b', lema: 'Todo tiene un precio, incluso la paz.', celda: [2, 0], capital: 'Puerto Ámbar', aldeas: ['Mercado Dorado', 'Almacén del Sol', 'Posada del Camino', 'Lonja Alta'] },
  { id: 'vapor', nombre: 'República del Vapor', gentilicio: 'vaporista', vocacion: 'comercial', actitud: 'amistoso', color: '#8a9aa8', lema: 'Progreso para quien comercia.', celda: [1, 3], capital: 'Nueva Caldera', aldeas: ['Estación Norte', 'Fábrica de Cobre', 'Muelle de Bronce', 'Depósito Siete'] },
  { id: 'sal', nombre: 'Gremio de la Sal', gentilicio: 'salino', vocacion: 'comercial', actitud: 'neutral', color: '#a8d4e0', lema: 'La sal mueve el mundo.', celda: [2, 3], capital: 'Salinas Grandes', aldeas: ['Faro de Cristal', 'Caravana Blanca', 'Pozo Salobre', 'Dique Azul'] },
  { id: 'jade', nombre: 'Ciudades de Jade', gentilicio: 'jadeíta', vocacion: 'comercial', actitud: 'amistoso', color: '#3aa07a', lema: 'Amigos del viajero.', celda: [3, 3], capital: 'Jadeópolis', aldeas: ['Jardín de Seda', 'Puente Verde', 'Casa de Té', 'Cascada Fina'] },
];
/** «el Imperio Draconiano», «los Clanes de la Ceniza»: para meter el nombre de un reino en una frase. */
export const conArticulo = (n: string) => `${/^(Clanes|Pueblos)\b/.test(n) ? 'los' : /^Ciudades\b/.test(n) ? 'las' : /^(Orden|Liga|República|Hegemonía|Legión|Corona|Teocracia|Horda)(?=\s)/.test(n) ? 'la' : 'el'} ${n}`;
/** I061: «del Señorío…», «de la Legión…», «de los Clanes…» */
export const deArticulo = (n: string) => `de ${conArticulo(n)}`.replace(/^de el /, 'del ');
/** «Los Clanes de la Ceniza atacan», «El Pacto de la Tormenta ataca»: para empezar una frase. */
export const reinoAtaca = (n: string) => { const f = conArticulo(n); return `${f[0].toUpperCase()}${f.slice(1)} ${/^l[oa]s /.test(f) ? 'atacan' : 'ataca'}`; };
export const imperio = (id: string) => IMPERIOS.find((i) => i.id === id)!;
export const RESPONSABLE = IMPERIOS.find((i) => i.oleadas)!;

// ---------------- Ubicación en el mundo ----------------
export interface Poblado { nombre: string; x: number; y: number; capital: boolean }
const FUNDABLE = new Set<number>([T.PRADERA, T.SABANA, T.BOSQUE, T.COLINA, T.DESIERTO, T.TUNDRA, T.SELVA, T.ARENA, T.TAIGA, T.ESTEPA, T.TIERRAS_ROJAS, T.SECUOYAS]);
const sitioBueno = (x: number, y: number, r: number) => {
  if (M.enReinadas(x) || M.enPoniente(x)) return false; // v0.99.13: las Tierras Reinadas tienen sus propios reinos
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (!FUNDABLE.has(M.tipoEn(x + i, y + j))) return false;
  return true;
};
const cacheUb = new Map<string, Poblado[]>();
/** Capital + aldeas de un imperio: se buscan en espiral desde el centro de su celda (tierra firme, llana y bien comunicada). */
export function buscarPoblados(def: ImperioDef): Poblado[] {
  const x0 = def.celda[0] * 8192, y0 = def.celda[1] * 8192, cx = x0 + 4096, cy = y0 + 4096, PASO = 48;
  let cap: [number, number] | null = null;
  for (let r = 0; r < 85 && !cap; r++)
    for (let a = 0; a < Math.max(1, r * 6) && !cap; a++) {
      const ang = (a / Math.max(1, r * 6)) * Math.PI * 2;
      const x = Math.floor(cx + Math.cos(ang) * r * PASO), y = Math.floor(cy + Math.sin(ang) * r * PASO);
      if (x < x0 + 300 || y < y0 + 300 || x > x0 + 7892 || y > y0 + 7892) continue;
      if (!sitioBueno(x, y, 4) || M.nivelEn(x, y) > 3 || M.alcanzables(x, y, 220, 30000) < 25000) continue;
      cap = [x, y];
    }
  if (!cap) cap = [cx, cy]; // no debería pasar: el mundo tiene tierra en todas las celdas asignadas
  const out: Poblado[] = [{ nombre: def.capital, x: cap[0] + 0.5, y: cap[1] + 0.5, capital: true }];
  def.aldeas.forEach((nombre, k) => {
    for (let intento = 0; intento < 150; intento++) {
      const ang = (k / def.aldeas.length) * Math.PI * 2 + intento * 0.55, rad = 110 + k * 40 + (intento % 12) * 30;
      const x = Math.floor(cap![0] + Math.cos(ang) * rad), y = Math.floor(cap![1] + Math.sin(ang) * rad * 0.8);
      if (!sitioBueno(x, y, 0) || out.some((o) => Math.hypot(o.x - x, o.y - y) < 60)) continue;
      out.push({ nombre, x: x + 0.5, y: y + 0.5, capital: false });
      return;
    }
  });
  return out;
}
/** Posiciones ya calculadas (la búsqueda tarda segundos): las valida un test contra el mundo. Casilla de cada poblado; el primero es la capital. */
const POSICIONES: Record<string, number[][]> = {
  draconis: [[20480,12288],[20590,12288],[20480,12408],[20366,12109],[20615,12110]],
  ceniza: [[28672,4096],[28782,4096],[28672,4216],[28482,4096],[28672,3912]],
  tormenta: [[4588,20022],[4698,20022],[4640,19761],[4902,19918],[4723,19844]],
  marfil: [[28755,20528],[28865,20528],[28755,20648],[28777,20304],[28890,20350]],
  escudo: [[20563,20528],[20673,20528],[20563,20648],[20373,20528],[20698,20350]],
  ambar: [[20480,4096],[20590,4096],[20480,4216],[20290,4096],[20480,3912]],
  vapor: [[12312,28713],[12422,28713],[12312,28833],[12122,28713],[12447,28535]],
  sal: [[20369,28764],[20261,28497],[20421,28503],[20330,28566],[20239,28328]],
  jade: [[28672,28672],[28791,28730],[28672,28792],[28854,28471],[28672,28488]],
};
export function poblados(def: ImperioDef): Poblado[] {
  let c = cacheUb.get(def.id);
  if (c) return c;
  const fijo = M.SEMILLA === M.SEMILLA_ORIGINAL ? POSICIONES[def.id] : undefined; // v0.99.293: en un mapa procedural se buscan
  if (!fijo) c = deCache(def);
  if (c) { cacheUb.set(def.id, c); return c; }
  c = fijo ? fijo.map((q, i) => ({ nombre: i === 0 ? def.capital : def.aldeas[i - 1] ?? def.aldeas[0], x: q[0] + 0.5, y: q[1] + 0.5, capital: i === 0 })) : buscarPoblados(def);
  cacheUb.set(def.id, c);
  if (!fijo) aCache(def, c);
  return c;
}
/** v0.99.293: en un mapa procedural la búsqueda tarda: se recuerda en este navegador (por semilla). */
const claveUb = (def: ImperioDef) => `era.poblados.${M.SEMILLA}.${def.id}`;
function deCache(def: ImperioDef): Poblado[] | undefined {
  try { const v = JSON.parse(globalThis.localStorage?.getItem(claveUb(def)) ?? 'null'); return Array.isArray(v) && v.length ? (v as Poblado[]) : undefined; } catch { return undefined; }
}
function aCache(def: ImperioDef, c: Poblado[]) { try { globalThis.localStorage?.setItem(claveUb(def), JSON.stringify(c)); } catch { /* nada */ } }
export const capital = (def: ImperioDef) => poblados(def)[0];
/** Radio (casillas) del territorio de un imperio, para dibujarlo. */
export const RADIO_TERRITORIO = 420;

// ---------------- Estado y relación ----------------
export interface RelImperio {
  rel: number; // -100 (odio) … +100 (amistad)
  pacto: Pacto;
  treguaHasta: number; // ms: no atacará hasta entonces (tributo o derrota)
  poder: number; // 100 = normal; baja al rechazar sus hordas y sube con sus éxitos
  ult: Record<string, number>; // última vez de cada acción (ms)
  enviadas: number; // oleadas enviadas contra ti
  /** rechazadas seguidas */ rechaz?: number;
}
export type EstadoImperios = Record<string, RelImperio>;
export const relInicial = (d: ImperioDef) => (d.actitud === 'hostil' ? -60 : d.actitud === 'amistoso' ? 35 : 0);
export function nuevosImperios(): EstadoImperios {
  const e: EstadoImperios = {};
  for (const d of IMPERIOS) e[d.id] = { rel: relInicial(d), pacto: 'ninguno', treguaHasta: 0, poder: 100, ult: {}, enviadas: 0 };
  return e;
}
/** Completa lo que falte (partidas guardadas antes de los imperios). */
export function normalizar(e: EstadoImperios | undefined): EstadoImperios {
  const n = nuevosImperios();
  for (const id of Object.keys(n)) if (e?.[id]) n[id] = { ...n[id], ...e[id], ult: { ...(e[id].ult ?? {}) } };
  return n;
}
/** Actitud actual: los imperios HOSTILES lo son siempre; los demás cambian con la relación (enemigo si ≤ -40, amistoso si ≥ 40). */
export const actitud = (d: ImperioDef, r: RelImperio): Actitud => (d.actitud === 'hostil' || r.rel <= -40 ? 'hostil' : r.rel >= 40 && d.vocacion === 'comercial' ? 'amistoso' : 'neutral');
export const NOMBRE_PACTO: Record<Pacto, string> = { ninguno: 'Sin tratado', paz: 'Tratado de paz', comercio: 'Ruta comercial', alianza: 'Alianza' };

// ---------------- Diplomacia ----------------
export type AccionImp = 'regalo' | 'paz' | 'comercio' | 'alianza' | 'tributo' | 'romper' | 'guerra';
export const ESPERA: Record<AccionImp, number> = { regalo: 90_000, paz: 300_000, comercio: 120_000, alianza: 300_000, tributo: 60_000, romper: 0, guerra: 0 };
export const TREGUA_TRIBUTO = 20 * 60_000;
/** v0.84: DIPLOMACIA EN PERSONA. Con el Rey a menos de estas casillas de la capital de un imperio, los tratos salen
 *  más baratos (−40 %), se repiten antes (mitad de espera), piden menos confianza y los regalos cuentan el doble. */
export const DIST_PERSONA = 12;
export const REBAJA_PERSONA = 0.6;
/** Una visita de Estado mejora la relación (una vez cada VISITA_ESPERA). */
export const VISITA_ESPERA = 30 * 60_000;
export function visita(d: ImperioDef, r: RelImperio, ahora: number): string | null {
  if (d.actitud === 'hostil') return null;
  if (r.ult.visita !== undefined && ahora - r.ult.visita < VISITA_ESPERA) return null;
  r.ult.visita = ahora;
  const g = d.vocacion === 'comercial' ? 8 : 6;
  r.rel = Math.min(100, r.rel + g);
  return `👑 Visita de Estado a ${d.capital}: ${d.nombre} te recibe en persona (relación +${g}). Aquí los tratos te salen más baratos.`;
}
export function costeAccion(a: AccionImp, d: ImperioDef, nivel: number, r: RelImperio, persona = false): number {
  return Math.round(costeBase(a, d, nivel, r) * (persona ? REBAJA_PERSONA : 1));
}
/** v0.99.529: el tributo sube con las hordas que te han mandado, pero solo hasta estas (crecía para siempre: con 100, 4.000 de oro más). */
export const TRIBUTO_HORDAS = 15;
function costeBase(a: AccionImp, d: ImperioDef, nivel: number, r: RelImperio): number {
  switch (a) {
    case 'regalo': return 100 + 60 * nivel;
    case 'paz': return 150 + 50 * nivel;
    case 'comercio': return 300 + 100 * nivel;
    case 'alianza': return 800 + 250 * nivel;
    case 'tributo': return Math.round((250 + 120 * nivel + 40 * Math.min(TRIBUTO_HORDAS, r.enviadas)) * (d.vocacion === 'militar' ? 1 : 0.7));
    default: return 0;
  }
}
const sirve = (r: RelImperio) => r.pacto === 'comercio' || r.pacto === 'alianza';
/** Por qué no se puede hacer una acción (null = se puede). */
export function motivoNo(a: AccionImp, d: ImperioDef, r: RelImperio, ahora: number, persona = false): string | null {
  const falta = r.ult[a] === undefined ? 0 : r.ult[a] + ESPERA[a] * (persona ? 0.5 : 1) - ahora, rebaja = persona ? 15 : 0;
  if (falta > 0 && a !== 'romper') return `Espera ${Math.ceil(falta / 1000)} s para repetirlo.`;
  const siempreHostil = d.actitud === 'hostil' && a !== 'tributo' && a !== 'guerra';
  if (siempreHostil) return `${d.nombre} es hostil por naturaleza: no acepta regalos ni tratados. Solo tributo (o vencerlo).`;
  switch (a) {
    case 'guerra': return actitud(d, r) === 'hostil' ? 'Ya estáis en guerra.' : null;
    case 'regalo': return r.rel >= 100 ? 'Ya os queréis todo lo que se puede.' : null;
    case 'paz':
      if (r.pacto !== 'ninguno') return 'Ya tenéis un tratado.';
      return r.rel >= -20 - rebaja ? null : `Aún os desprecian (relación ${Math.round(r.rel)}): necesitas llegar a ${-20 - rebaja}. Prueba con regalos${persona ? '' : ' o ve en persona con el Rey'}.`;
    case 'comercio':
      if (sirve(r)) return 'Ya comerciáis.';
      if (r.pacto === 'ninguno') return 'Primero firmad la paz.';
      return r.rel >= 25 - rebaja ? null : `Necesitáis más confianza (relación ${25 - rebaja}).`;
    case 'alianza':
      if (r.pacto === 'alianza') return 'Ya sois aliados.';
      if (!sirve(r)) return 'Primero abrid una ruta comercial.';
      return r.rel >= 70 - rebaja ? null : `Necesitáis más confianza (relación ${70 - rebaja}).`;
    case 'tributo':
      return actitud(d, r) === 'hostil' ? null : 'No te amenazan: no hace falta pagar tributo.';
    case 'romper': return r.pacto === 'ninguno' ? 'No hay ningún tratado.' : null;
  }
}
/** Aplica una acción (ya pagada). Devuelve el texto del resultado. */
export function hacer(a: AccionImp, d: ImperioDef, r: RelImperio, ahora: number, persona = false): string {
  r.ult[a] = ahora;
  const n = d.nombre;
  switch (a) {
    case 'regalo': { const g = (d.vocacion === 'comercial' ? 12 : 9) * (persona ? 2 : 1); r.rel = Math.min(100, r.rel + g); return `${n} acepta tu regalo (relación +${g}).`; }
    case 'paz': r.pacto = 'paz'; r.rel = Math.min(100, r.rel + 5); return `Tratado de paz con ${n}: sus hordas no te atacarán mientras dure.`;
    case 'comercio': r.pacto = 'comercio'; return `Ruta comercial abierta con ${n}: ganarás oro cada minuto.`;
    case 'alianza': r.pacto = 'alianza'; return `¡Alianza con ${n}! Refuerzan tu defensa y el comercio rinde más.`;
    case 'tributo': r.treguaHasta = ahora + TREGUA_TRIBUTO; r.rel = Math.min(100, r.rel + 3); return `${n} acepta el tributo: ${Math.round(TREGUA_TRIBUTO / 60000)} minutos sin ataques.`;
    case 'romper': r.pacto = 'ninguno'; r.rel = Math.max(-100, r.rel - 30); return `Has roto el tratado con ${n}. Su relación empeora.`;
    case 'guerra': r.pacto = 'ninguno'; r.rel = -100; r.treguaHasta = 0; return `Has declarado la guerra a ${n}: ahora es tu enemigo (sus poblados se defienden y puede atacarte).`;
  }
}
/** Oro por minuto de las rutas comerciales abiertas. */
export function ingresoComercio(e: EstadoImperios, nivelCiudad: number): number {
  let o = 0;
  for (const d of IMPERIOS) o += ingresoDe(d, e[d.id], nivelCiudad);
  return o;
}
/** v0.45: oro por minuto que te paga UN imperio por el tratado (viaja en caravana desde su capital). */
export function ingresoDe(d: ImperioDef, r: RelImperio | undefined, nivelCiudad: number): number {
  if (!r || !sirve(r)) return 0;
  return (d.vocacion === 'comercial' ? 10 : 4) * (1 + 0.15 * (nivelCiudad - 1)) * (r.pacto === 'alianza' ? 1.5 : 1);
}
/** Defensa extra que aportan los aliados (los militares, mucho más). */
export function defensaAliados(e: EstadoImperios, nivelCiudad: number): number {
  let o = 0;
  for (const d of IMPERIOS) if (e[d.id]?.pacto === 'alianza') o += (d.vocacion === 'militar' ? 120 : 40) * (1 + 0.2 * (nivelCiudad - 1));
  return Math.round(o);
}
/** Con el tiempo la opinión vuelve despacio hacia su carácter de origen (no te quedas amigo/enemigo para siempre sin hacer nada). */
export function deriva(e: EstadoImperios, dtSeg: number) {
  for (const d of IMPERIOS) {
    const r = e[d.id];
    if (!r) continue;
    const base = relInicial(d), paso = (dtSeg / 60) * 0.25;
    if (r.pacto === 'alianza' || r.pacto === 'comercio') continue; // con tratado serio no se enfría
    r.rel += Math.max(-paso, Math.min(paso, base - r.rel));
  }
}

// ---------------- Oleadas: quién ataca y con qué fuerza ----------------
export interface PlanOleada { pospone?: number; mult: number; origen: { x: number; y: number }; imperio: string; texto: string }
const apaciguado = (r: RelImperio, ahora: number) => r.pacto !== 'ninguno' || r.treguaHasta > ahora;
/** v0.99.494: ¿sigue pudiendo atacar quien ya había mandado la horda? (con paz, tregua o su capital en tu mano, no) */
export const sigueHostil = (e: EstadoImperios, id: string, ahora: number, influencia: Influencia = {}) => !!e[id] && !apaciguado(e[id], ahora) && !sometido(influencia, id);
/** v0.99.495 (H007): todo avisa de saurios: las primeras hordas lo son siempre (si no estás en paz con ellos) */
export const HORDAS_SAURIAS = 3;
/** Decide qué imperio envía la siguiente oleada (o la pospone si todos los hostiles están apaciguados). */
export function planOleada(e: EstadoImperios, ciudad: { x: number; y: number }, ahora: number, oleada: number, azar = Math.random(), influencia: Influencia = {}): PlanOleada {
  const hostiles = IMPERIOS.filter((d) => {
    const r = e[d.id];
    return r && (d.oleadas || actitud(d, r) === 'hostil') && !apaciguado(r, ahora) && !sometido(influencia, d.id);
  });
  if (!hostiles.length) return { pospone: 180, mult: 1, origen: ciudad, imperio: RESPONSABLE.id, texto: '' };
  // el responsable manda casi siempre; los otros hostiles se suman de vez en cuando
  const resp = hostiles.find((d) => d.oleadas);
  const otros = hostiles.filter((d) => !d.oleadas);
  const d = resp && (!otros.length || oleada <= HORDAS_SAURIAS || azar < 0.75) ? resp : otros[Math.floor(azar * 997) % otros.length] ?? resp!;
  const r = e[d.id];
  r.enviadas++;
  r.poder = Math.min(140, r.poder + 1);
  const mult = (r.poder / 100) * (d.vocacion === 'militar' ? 1.1 : 0.85) * (d.oleadas ? 1 : 0.7);
  const cap = capital(d);
  return { mult, origen: { x: cap.x, y: cap.y }, imperio: d.id, texto: `${conArticulo(d.nombre)} (${d.capital})` };
}
/** hordas rechazadas seguidas que agotan a un imperio */
export const RECHAZOS_TREGUA = 6;
/** Una oleada se ha rechazado: la siguiente viene más fuerte (v0.99.458, D011: antes al que ganaba le mandaban menos), pero tras seis seguidas pide una tregua larga. Devuelve aviso (o null). */
export function oleadaRepelida(e: EstadoImperios, id: string, ahora: number): string | null {
  const r = e[id], d = imperio(id);
  if (!r) return null;
  r.poder = Math.min(140, r.poder + 2); r.rechaz = (r.rechaz ?? 0) + 1;
  r.rel = Math.min(100, r.rel + 1);
  if (r.rechaz >= RECHAZOS_TREGUA) {
    r.rechaz = 0; r.poder = Math.min(100, r.poder);
    r.treguaHasta = ahora + 30 * 60_000;
    return `¡${d.nombre} está agotado y pide una tregua de 30 minutos!`;
  }
  return `${d.nombre} se retira y volverá con más tropas. ${RECHAZOS_TREGUA - r.rechaz === 1 ? 'Otra derrota más' : `Con ${RECHAZOS_TREGUA - r.rechaz} derrotas más`} y pedirá una tregua.`;
}
/** Una oleada ha saqueado la ciudad: se van contentos y la próxima viene más floja (D011: antes al que perdía le mandaban más). */
export function oleadaTriunfa(e: EstadoImperios, id: string) {
  const r = e[id];
  if (r) { r.poder = Math.max(Math.min(56, r.poder), r.poder - 10); r.rechaz = 0; }
}

// ---------------- Conquista: ÁREA DE INFLUENCIA (los poblados NO pasan a ser tuyos) ----------------
// Vences a la guarnición de un poblado de un imperio en guerra contigo y entra en tu área de influencia: te paga tributo
// cada minuto y su imperio se debilita; pero sigue siendo suyo (no se puede construir ahí ni es una ciudad tuya).
// Si tomas su capital, ese imperio deja de enviarte oleadas mientras dure tu influencia.
export interface Dominada { imperio: string; t: number }
export type Influencia = Record<string, Dominada>;
export const claveP = (d: ImperioDef, i: number) => `plaza:${d.id}:${i}`;
export function plazaDe(clave: string): { d: ImperioDef; p: Poblado; i: number } | null {
  const [, id, n] = clave.split(':');
  const d = IMPERIOS.find((x) => x.id === id);
  const i = Number(n);
  const p = d && poblados(d)[i];
  return d && p ? { d, p, i } : null;
}
export const RADIO_INFLUENCIA = { capital: 160, aldea: 60 };
export const sometido = (inf: Influencia, id: string) => !!inf[`plaza:${id}:0`];
/** Poblados de imperios EN GUERRA contigo cuya guarnición debes vencer, cerca de un punto (se pasan al combate como campamentos). */
export function plazasHostiles(e: EstadoImperios, inf: Influencia, cerca: { x: number; y: number }, radio: number): { clave: string; x: number; y: number; nivel: number; guardia: TipoU[] }[] {
  const out: { clave: string; x: number; y: number; nivel: number; guardia: TipoU[] }[] = [];
  for (const d of IMPERIOS) {
    const r = e[d.id];
    if (!r || actitud(d, r) !== 'hostil') continue;
    poblados(d).forEach((p, i) => {
      const clave = claveP(d, i);
      if (inf[clave] || Math.hypot(p.x - cerca.x, p.y - cerca.y) > radio) return;
      const nivel = p.capital ? 4 : d.vocacion === 'militar' ? 3 : 2; out.push({ clave, x: p.x, y: p.y, nivel, guardia: EJS.guarnicion(d.id, nivel) }); // v0.99.123: sus propios soldados
    });
  }
  return out;
}
/** El Rey ha vencido a la guarnición: el poblado entra en tu influencia. Devuelve el aviso. */
export function tomarPlaza(e: EstadoImperios, inf: Influencia, clave: string, ahora: number): string | null {
  const q = plazaDe(clave);
  if (!q || inf[clave]) return null;
  inf[clave] = { imperio: q.d.id, t: ahora };
  const r = e[q.d.id];
  if (r) { r.poder = Math.max(20, r.poder - (q.p.capital ? 30 : 8)); r.rel = Math.max(-100, r.rel - 10); }
  const t = tributoPlaza(q.d, q.p.capital);
  const tx = `Tributo: ${Object.entries(t).map(([k, v]) => `+${v} ${k}/min`).join(', ')}.`;
  return q.p.capital
    ? `¡${q.p.nombre}, capital de ${q.d.nombre}, entra en tu área de influencia! Ya no podrán enviarte oleadas mientras la mantengas. ${tx}`
    : `¡${q.p.nombre} (${q.d.nombre}) entra en tu área de influencia! ${tx}`;
}
/** Recursos por minuto que da un poblado bajo tu influencia. */
export function tributoPlaza(d: ImperioDef, capital: boolean): { oro: number; hierro?: number; comida?: number } {
  const k = capital ? 4 : 1;
  return d.vocacion === 'comercial' ? { oro: 8 * k, comida: 2 * k } : { oro: 4 * k, hierro: 2 * k };
}
export function tributoTotal(inf: Influencia): { oro: number; hierro: number; comida: number } {
  const t = { oro: 0, hierro: 0, comida: 0 };
  for (const [clave] of Object.entries(inf)) {
    const q = plazaDe(clave);
    if (!q) continue;
    const x = tributoPlaza(q.d, q.p.capital);
    t.oro += x.oro; t.hierro += x.hierro ?? 0; t.comida += x.comida ?? 0;
  }
  return t;
}
export const poblados_en_influencia = (inf: Influencia, id: string) => Object.keys(inf).filter((k) => k.startsWith(`plaza:${id}:`)).length;
