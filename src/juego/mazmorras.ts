/** v0.99.24: mazmorras. Ruinas con escalera repartidas por el mapa; dentro, salas unidas por pasillos,
 *  una llave escondida, la puerta del jefe, cofres, pinchos y antorchas. Se recorren con la escena de cueva.
 *  Cada vez que se vence al jefe, la mazmorra se rearma más difícil (nivel +1) y con mejor botín, que tarda un día del juego en rehacerse. Solo lógica. */
import { fuera } from '../mundo/despejado';
import { azar, T, esAgua, ALTO } from '../mundo/mundo';
import * as CU from './cuevas';
import * as BZ from './bestiarioMazmorras';

// ---------------- casillas propias (se suman a las de cueva) ----------------
export const Cofre = 10, Llave = 11, Puerta = 12, Pinchos = 13, Antorcha = 14, CofreAbierto = 15, Decor = 16;

// ---------------- temas ----------------
export type Tema = 'cripta' | 'templo' | 'forja' | 'nido' | 'cubil' | BZ.TemaZona;
export interface DefTema { decor?: BZ.Decor; zona?: BZ.Zona; nombre: string; suelo: [string, string]; pared: [string, string]; junta: string; bichos: string[]; jefe: string; desc: string }
export const TEMAS = {
  cripta: { nombre: 'Cripta olvidada', suelo: ['#3e3a40', '#36323a'], pared: ['#5a5560', '#4c4852'], junta: '#2a262e', bichos: ['esqueleto_minero', 'zombi_derrumbe', 'espiritu_minero', 'banshee_de_la_mina', 'devorador_de_luz', 'gas_viviente'], jefe: 'rey_esqueleto', desc: 'Muertos que no descansan y un rey sin corona.' },
  templo: { nombre: 'Templo de la Sierpe', suelo: ['#4a4a30', '#42422a'], pared: ['#7a6a3a', '#6a5c32'], junta: '#3a3220', bichos: ['serpiente_ciega', 'ciempies_gigante', 'anguila_electrica', 'ojo_de_oscuridad', 'basilisco', 'slime_acido'], jefe: 'gran_sierpe', desc: 'Un culto de reptiles adora a una sierpe gigantesca.' },
  forja: { nombre: 'Forja enana en ruinas', suelo: ['#463a32', '#3e332c'], pared: ['#6a5040', '#5a4436'], junta: '#2e241e', bichos: ['golem_de_barro', 'escarabajo_acero', 'gargola_pedrera', 'elemental_de_fuego', 'guardian_runico', 'kobold_tunelero'], jefe: 'coloso_de_vapor', desc: 'Calderas apagadas y autómatas de latón que aún vigilan.' },
  nido: { nombre: 'Nido de la Madre', suelo: ['#38362a', '#302e24'], pared: ['#545038', '#48442e'], junta: '#26241a', bichos: ['arana_palida', 'tarantula_cripta', 'murcielago_vampiro', 'rata_gigante', 'ciempies_gigante', 'grillo_cavernicola'], jefe: 'madre_del_nido', desc: 'Telarañas, huevos y algo enorme que teje en la oscuridad.' },
  cubil: { nombre: 'Cubil del Dragón', suelo: ['#4a2e28', '#422822'], pared: ['#6a3a30', '#5a3028'], junta: '#2a1612', bichos: ['kobold_tunelero', 'gnomo_del_abismo', 'elemental_de_fuego', 'salamandra_gris', 'gargola_pedrera', 'quimera_subterranea'], jefe: 'dragon_antiguo', desc: 'Oro fundido, huesos y un dragón dormido sobre su tesoro.' },
} as unknown as Record<Tema, DefTema>;
for (const t of BZ.ORDEN_TEMAS_ZONA) (TEMAS as Record<string, DefTema>)[t] = BZ.TEMAS_ZONA[t]; // v0.99.271: los 10 tipos de las mazmorras errantes
export const ORDEN_TEMAS = (Object.keys(TEMAS) as Tema[]).filter((t) => !BZ.TEMAS_ZONA[t as BZ.TemaZona]);

// jefes: se registran como criaturas para que la escena de cueva los dibuje y los mueva (no salen en las cuevas)
const JEFES: CU.Criatura[] = [
  { id: 'rey_esqueleto', nombre: 'Rey esqueleto', clase: 'monstruo', forma: 'humanoide', conducta: 'acecha', vida: 520, dano: 30, vel: 2.2, minProf: 9, color: '#e8e0c8', peso: 0, desc: 'Jefe de la Cripta olvidada. Su espada aún corta.' },
  { id: 'gran_sierpe', nombre: 'Gran Sierpe', clase: 'fantasia', forma: 'serpiente', conducta: 'escupe', vida: 480, dano: 28, vel: 2.6, minProf: 9, color: '#4a9a3a', peso: 0, desc: 'Jefa del Templo de la Sierpe. Escupe veneno.' },
  { id: 'coloso_de_vapor', nombre: 'Coloso de vapor', clase: 'monstruo', forma: 'golem', conducta: 'acecha', vida: 700, dano: 34, vel: 1.6, minProf: 9, color: '#c8963a', peso: 0, desc: 'Jefe de la Forja en ruinas: un autómata de latón con caldera.' },
  { id: 'madre_del_nido', nombre: 'Madre del nido', clase: 'fantasia', forma: 'arana', conducta: 'acecha', vida: 560, dano: 30, vel: 2.8, minProf: 9, color: '#3a2a4a', peso: 0, desc: 'Jefa del Nido. Rápida y venenosa.' },
  { id: 'dragon_antiguo', nombre: 'Dragón antiguo', clase: 'fantasia', forma: 'dragon', conducta: 'escupe', vida: 820, dano: 40, vel: 2, minProf: 9, color: '#a8281e', peso: 0, desc: 'Jefe del Cubil: duerme sobre una montaña de oro.' },
];
for (const j of JEFES) CU.CRIATURAS[j.id] = j;
export const IDS_JEFES = JEFES.map((j) => j.id);

// ---------------- entradas en el mapa ----------------
export const CELDA_MAZ = 150;
export interface Mazmorra { clave: string; x: number; y: number; tema: Tema; nivel: number; semilla: number;
  /** v0.99.271: mazmorra errante (aparece un rato y se va): zona y hasta cuándo (segundos de reloj real) */ errante?: { zona: BZ.Zona; hasta: number };
  /** v0.99.271: tamaño de la cuadrícula de salas (ancho x alto): de 2x2 (4 salas) a 7x5 (35 salas) */ tam?: [number, number] }
const TERRENO_MAZ: number[] = [T.PRADERA, T.BOSQUE, T.SELVA, T.COLINA, T.DESIERTO, T.SABANA, T.TUNDRA, T.CIENAGA, T.TAIGA, T.ESTEPA, T.TIERRAS_ROJAS, T.CENIZA, T.BOSQUE_ARCANO, T.PRADO_MARINO, T.CANON, T.ESTEPA_MAMUT, T.CRISTALES, T.CHATARRAL, T.MONTANA, T.VOLCAN];
function temaDe(t: number, u: number): Tema {
  if (u < 0.35) return ORDEN_TEMAS[Math.floor(u / 0.35 * 5) % 5];
  if (t === T.CHATARRAL || t === T.TIERRAS_ROJAS || t === T.MONTANA || t === T.ALTA_MONTANA) return 'forja';
  if (t === T.SELVA || t === T.CIENAGA || t === T.DESIERTO || t === T.SABANA) return 'templo';
  if (t === T.BOSQUE || t === T.TAIGA || t === T.BOSQUE_ARCANO) return 'nido';
  if (t === T.CENIZA || t === T.VOLCAN || t === T.CRISTALES) return 'cubil';
  return 'cripta';
}
export const claveMaz = (ci: number, cj: number) => `z:${ci}:${cj}`;
/** Nivel base 1-5 según la distancia al centro; `veces` (jefes vencidos) lo sube. */
export function mazmorraDe(ci: number, cj: number, tipoEn: (x: number, y: number) => number, centro = 8192): Mazmorra | null {
  if (azar(ci, cj, 9101) > 0.38) return null;
  const x = ci * CELDA_MAZ + 6 + Math.floor(azar(ci, cj, 9102) * (CELDA_MAZ - 12)), y = cj * CELDA_MAZ + 6 + Math.floor(azar(ci, cj, 9103) * (CELDA_MAZ - 12));
  const t = tipoEn(x, y);
  if (!TERRENO_MAZ.includes(t)) return null;
  const d = Math.hypot(x - centro, y - centro);
  if (d < 60) return null; // nunca pegada a la capital
  const nivel = Math.max(1, Math.min(5, 1 + Math.floor(d / 1700 + azar(ci, cj, 9104) * 1.4)));
  return { clave: claveMaz(ci, cj), x, y, tema: temaDe(t, azar(ci, cj, 9105)), nivel, semilla: Math.floor(azar(ci, cj, 9106) * 1e9) };
}
export const mazmorrasEn = (...a: Parameters<typeof mazmorrasEn0>) => fuera(mazmorrasEn0(...a));
function mazmorrasEn0(x0: number, y0: number, x1: number, y1: number, tipoEn: (x: number, y: number) => number, centro = 8192): Mazmorra[] {
  y1 = Math.min(y1, ALTO - 1); if (y0 > y1) return []; // v0.99.306: el desierto nevado (Z5) no hereda esto del mundo de arriba
  const out: Mazmorra[] = [];
  for (let cj = Math.floor(y0 / CELDA_MAZ); cj <= Math.floor(y1 / CELDA_MAZ); cj++)
    for (let ci = Math.floor(x0 / CELDA_MAZ); ci <= Math.floor(x1 / CELDA_MAZ); ci++) {
      const m = mazmorraDe(ci, cj, tipoEn, centro);
      if (m && m.x >= x0 && m.x <= x1 && m.y >= y0 && m.y <= y1) out.push(m);
    }
  return out;
}
export const mazmorraPorClave = (clave: string, tipoEn: (x: number, y: number) => number, centro = 8192) => { const [k, a, b, c] = clave.split(':'); return k === 'e' ? errante(+a, +b, +c, tipoEn) : mazmorraDe(+a, +b, tipoEn, centro); };

// ---------------- v0.99.271: MAZMORRAS ERRANTES ----------------
/** Van apareciendo en sitios vacíos de las 4 zonas: cada hora salen nuevas y cada una dura 3 horas. Iguales para todos. */
export const CELDA_ERR = 260, HORA_ERR = 3600, VIDA_ERR = 3, PROB_ERR = 0.16;
const NO_ERR: number[] = [T.ACANTILADO, T.ESCALERA, T.CASCADA, T.ABISMO, T.CUMBRE, T.CALZADA, T.GLACIAR];
export const pisableErr = (t: number) => !esAgua(t) && !NO_ERR.includes(t);
const NIVEL_ZONA: Record<BZ.Zona, [number, number]> = { 1: [2, 6], 2: [4, 9], 3: [7, 12], 4: [9, 15] };
/** La errante de la celda (ci, cj) nacida en la hora `hora`, o null. */
export function errante(ci: number, cj: number, hora: number, tipoEn: (x: number, y: number) => number): Mazmorra | null {
  const s = 7000 + (hora % 100000);
  if (azar(ci, cj, s) > PROB_ERR) return null;
  const x = ci * CELDA_ERR + 8 + Math.floor(azar(ci, cj, s + 1) * (CELDA_ERR - 16)), y = cj * CELDA_ERR + 8 + Math.floor(azar(ci, cj, s + 2) * (CELDA_ERR - 16));
  if (!pisableErr(tipoEn(x, y))) return null;
  const zona = BZ.zonaDe(x, y), temas = BZ.temasDeZona(zona), [n0, n1] = NIVEL_ZONA[zona];
  const tema = temas[Math.floor(azar(ci, cj, s + 3) * temas.length) % temas.length];
  const nivel = n0 + Math.floor(azar(ci, cj, s + 4) * (n1 - n0 + 1));
  const tam: [number, number] = [2 + Math.floor(azar(ci, cj, s + 5) * 6), 2 + Math.floor(azar(ci, cj, s + 6) * 4)];
  return { clave: `e:${ci}:${cj}:${hora}`, x, y, tema, nivel, semilla: Math.floor(azar(ci, cj, s + 7) * 1e9), errante: { zona, hasta: (hora + VIDA_ERR) * HORA_ERR }, tam };
}
/** Errantes vivas ahora (segundos de reloj real) en el rectángulo; `libre` descarta sitios con ciudades, ruinas u otras estructuras. */
export function errantesEn(x0: number, y0: number, x1: number, y1: number, ahora: number, tipoEn: (x: number, y: number) => number, libre: (x: number, y: number) => boolean = () => true): Mazmorra[] {
  y1 = Math.min(y1, ALTO - 1); if (y0 > y1) return []; // v0.99.306: el desierto nevado (Z5) no hereda esto del mundo de arriba
  const out: Mazmorra[] = [], h = Math.floor(ahora / HORA_ERR);
  for (let cj = Math.floor(y0 / CELDA_ERR); cj <= Math.floor(y1 / CELDA_ERR); cj++)
    for (let ci = Math.floor(x0 / CELDA_ERR); ci <= Math.floor(x1 / CELDA_ERR); ci++)
      for (let hora = h - VIDA_ERR + 1; hora <= h; hora++) {
        const m = errante(ci, cj, hora, tipoEn);
        if (m && m.x >= x0 && m.x <= x1 && m.y >= y0 && m.y <= y1 && libre(m.x, m.y)) { out.push(m); break; }
      }
  return out;
}
export const minutosRestantes = (m: Mazmorra, ahora: number) => (m.errante ? Math.max(0, Math.ceil((m.errante.hasta - ahora) / 60)) : Infinity);

// ---------------- progreso guardado ----------------
export interface EstadoMazmorras { vencidas: Record<string, number>; jefes: number; cofres: number; /** v0.99.496 (H508): premios de jefes aún por elegir */ premios?: Premio[]; /** v0.99.530 (H107): cuándo vuelve a haber tesoro (segundos de reloj), en los cofres y en el jefe */ llena?: Record<string, { c?: number; j?: number; /** v0.99.531 (H110): sus criaturas */ x?: number; /** v0.99.531: la experiencia de su jefe (vencido, aunque luego caigas y no cobres su tesoro) */ b?: number }> }
export const nuevo = (): EstadoMazmorras => ({ vencidas: {}, jefes: 0, cofres: 0 });
export const normalizar = (e?: Partial<EstadoMazmorras>): EstadoMazmorras => {
  const premios = (Array.isArray(e?.premios) ? e.premios : []).filter((p) => p && Array.isArray(p.piezas) && p.piezas.length > 0 && Number.isFinite(p.oro) && p.tema in TEMAS);
  return { vencidas: e?.vencidas ?? {}, jefes: e?.jefes ?? 0, cofres: e?.cofres ?? 0, ...(premios.length ? { premios } : {}), ...(e?.llena && typeof e.llena === 'object' ? { llena: e.llena } : {}) };
};
// v0.99.530 (H107): la misma mazmorra diez veces seguidas daba más oro que la ciudad entera. El tesoro tarda un día del juego en rehacerse; entre medias se puede bajar igual
// y dar sus saberes (la Máscara de éter pide varios jefes de cripta), pero casi sin oro y sin pieza para elegir.
export const TESORO_S = 24 * 60, ORO_VACIA = 0.15;
/** Segundos que faltan para que vuelva a haber tesoro en los cofres ('c') o en el jefe ('j'); 0 = ya lo hay. */
export const faltaTesoro = (e: EstadoMazmorras, clave: string, que: 'c' | 'j' | 'x' | 'b', ahora: number) => Math.min(TESORO_S, Math.max(0, (e.llena?.[clave]?.[que] ?? 0) - ahora));
/** Si el reloj del equipo se ha echado atrás, la espera no pasa de un día: se vuelve a contar desde ahora. */
export function ajustarReloj(e: EstadoMazmorras, ahora: number) { for (const q of Object.values(e.llena ?? {})) for (const k of ['c', 'j', 'x', 'b'] as const) if ((q[k] ?? 0) > ahora + TESORO_S) q[k] = ahora + TESORO_S; }
/** Lo que vale el oro ahora: entero, o casi nada si se vació hace poco. */
/** v0.99.531 (H110): repetirla sin tesoro daba toda la experiencia (776 en minuto y medio; el resto del juego, unos 72 por minuto). La del jefe baja mientras no rehace su tesoro; la de sus criaturas, además, si ya se peleó con ellas hace poco ('x'). */
export const parteXp = (e: EstadoMazmorras, clave: string, ahora: number) => { const jefe = Math.min(parteOro(e, clave, 'j', ahora), parteOro(e, clave, 'b', ahora)); return { jefe, bichos: Math.min(jefe, parteOro(e, clave, 'x', ahora)) }; };
export const parteOro = (e: EstadoMazmorras, clave: string, que: 'c' | 'j' | 'x' | 'b', ahora: number) => (faltaTesoro(e, clave, que, ahora) > 0 ? ORO_VACIA : 1);
/** Se acaba de vaciar. Si aún estaba vacía, la espera no vuelve a empezar. */
export function vaciar(e: EstadoMazmorras, clave: string, que: 'c' | 'j' | 'x' | 'b', ahora: number) { if (faltaTesoro(e, clave, que, ahora) > 0) return; ((e.llena ??= {})[clave] ??= {})[que] = ahora + TESORO_S; }
/** «poco oro hasta dentro de 12 min», para la puerta y el mapa; vacío si hay tesoro. */
export function textoTesoro(e: EstadoMazmorras, clave: string, ahora: number) { const f = (q: 'c' | 'j' | 'x' | 'b') => faltaTesoro(e, clave, q, ahora), s = f('j') || f('c'), t = f('b') || f('x'); return s > 0 ? `poco oro y poca experiencia hasta dentro de ${Math.ceil(s / 60)} min` : t > 0 ? `poca experiencia hasta dentro de ${Math.ceil(t / 60)} min` : ''; }
/** Lo ganado en una mazmorra (z) o al defender una mina (mina) de la que el Rey aún no ha salido: va en el guardado y se cobra al cargar. */
export interface Dentro { z?: Mazmorra; mina?: number; oro: number; cofres: number; bajas: number; jefe: boolean; victoria: boolean }
/** Nulo si no hay nada que cobrar o no se sabe de dónde viene. */
export function normalizarDentro(d?: Partial<Dentro> | null): Dentro | null {
  if (!d || typeof d !== 'object') return null;
  const n = (v: unknown) => (typeof v === 'number' && v > 0 && Number.isFinite(v) ? Math.floor(v) : 0);
  const r: Dentro = { oro: n(d.oro), cofres: n(d.cofres), bajas: n(d.bajas), jefe: d.jefe === true, victoria: d.victoria === true };
  if (d.z && typeof d.z.clave === 'string' && d.z.tema in TEMAS && typeof d.z.nivel === 'number') return r.oro || r.cofres || r.jefe ? { ...r, z: d.z } : null;
  return typeof d.mina === 'number' && r.victoria ? { ...r, mina: d.mina } : null;
}
export const veces = (e: EstadoMazmorras, clave: string) => e.vencidas[clave] ?? 0;
/** Nivel real: el base más una vez por cada jefe ya vencido en ella (máx. 15). */
export const nivelDe = (e: EstadoMazmorras, m: Mazmorra) => Math.min(15, m.nivel + veces(e, m.clave));
/** Fuerza de criaturas y trampas según el nivel. */
/** v0.99.488: las tres primeras son más suaves: al principio el Rey va casi sin equipo y sin heredero (regla del usuario). */
const SUAVE = [0.6, 0.8, 0.92];
export const multNivel = (nivel: number) => (1 + (nivel - 1) * 0.22) * (SUAVE[nivel - 1] ?? 1);

// ---------------- botín ----------------
export const oroCofre = (nivel: number, u: number) => Math.round((30 + nivel * 25) * (0.7 + u * 0.6));
export const oroJefe = (nivel: number) => 200 + nivel * 150;
/** Pieza del arsenal que guarda el jefe: la primera que aún no tengas, por orden de la lista; null si ya las tienes todas. */
export function piezaJefe(todas: string[], forjadas: string[], semilla: number): string | null {
  const faltan = todas.filter((p) => !forjadas.includes(p));
  if (!faltan.length) return null;
  return faltan[Math.abs(semilla) % faltan.length];
}
/** v0.99.496 (H508): el guardián guardaba varias cosas y solo te llevas una: una de dos piezas del arsenal, o más oro. */
export const MIN_PREMIO = 4;
export interface Premio { piezas: string[]; oro: number; tema: Tema }
/** De las piezas que faltan, las que apetecen: de tu era y la siguiente; si no llegan a dos, se van añadiendo las más cercanas. */
export function apetecen(todas: string[], forjadas: string[], eraDe: (p: string) => number, era: number): string[] {
  const lejos = (p: string) => Math.max(era - eraDe(p), eraDe(p) - era - 1, 0), faltan = todas.filter((p) => !forjadas.includes(p));
  for (let d = 0; d < 6; d++) { const l = faltan.filter((p) => lejos(p) <= d); if (l.length >= 2) return l; }
  return faltan;
}
/** `oroMin`: tus impuestos por minuto (con el reino crecido, el oro tiene que seguir tentando). `vale`: lo que cuesta forjar una pieza; el oro es al menos un tercio (se puede repetir la mazmorra: más, y sería una mina). Null si ya tienes todas las piezas (entonces no hay nada que elegir). Lo que espera en otro premio no se repite. */
export function premioDe(e: EstadoMazmorras, todas: string[], forjadas: string[], semilla: number, nivel: number, tema: Tema, oroMin = 0, vale: (p: string) => number = () => 0): Premio | null {
  const fuera = [...forjadas, ...(e.premios ?? []).flatMap((p) => p.piezas)], piezas: string[] = [];
  for (let i = 0; i < 2; i++) { const p = piezaJefe(todas, [...fuera, ...piezas], semilla + i * 101); if (p) piezas.push(p); }
  return piezas.length ? { piezas, oro: Math.round(Math.max(oroJefe(nivel) * 2, oroMin * MIN_PREMIO, ...piezas.map((p) => vale(p) / 3)) / 10) * 10, tema } : null;
}
/** Cobra el primer premio pendiente: `i` es la pieza (0 o 1) o 2 para el oro. Se cobra una sola vez. */
export function elegirPremio(e: EstadoMazmorras, i: number, forjadas: string[]): { pieza?: string; oro: number } | null {
  const p = e.premios?.[0]; if (!p || (i !== 2 && !p.piezas[i])) return null;
  e.premios!.shift(); if (i === 2) return { oro: p.oro };
  if (!forjadas.includes(p.piezas[i])) forjadas.push(p.piezas[i]); return { pieza: p.piezas[i], oro: 0 };
}
/** v0.99.496 (H037): saberes por tierra. La Máscara de éter pide saber arcano y antiguo: estas dos mazmorras dan saber cada vez que cae su jefe, sin necesidad de barco. */
/** cuánto: las primeras, 1; desde el nivel 3, 2; desde el 6, 3 (con el Velo, la Máscara pide 8 de arcano: unos 5 jefes, no 8) */
export const cuantoSaber = (nivel: number) => Math.min(3, 1 + Math.floor(nivel / 3));
export const saberDe = (tema: Tema): 'arcano' | 'antiguo' | null => (tema === 'cripta' ? 'arcano' : tema === 'templo' ? 'antiguo' : null);
export function vencerJefe(e: EstadoMazmorras, clave: string) { e.vencidas[clave] = veces(e, clave) + 1; e.jefes++; }

// ---------------- generación del interior ----------------
function rng(sem: number) { let a = sem >>> 0 || 1; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export interface Sala { x: number; y: number; w: number; h: number; gx: number; gy: number }
export interface Interior extends CU.MapaCueva { salas: Sala[]; jefeSala: number; llaveSala: number; jefeId: number; tema: Tema; nivel: number; mult: number }
const CELDA = 13;
/** Genera el interior: siempre igual para la misma mazmorra y nivel. */
export function generar(m: Mazmorra, nivel: number): Interior {
  const r = rng(m.semilla + nivel * 7919), gw = m.tam ? m.tam[0] : Math.min(6, 3 + Math.floor(nivel / 2)), gh = m.tam ? m.tam[1] : nivel >= 4 ? 4 : 3;
  const w = gw * CELDA + 2, h = gh * CELDA + 2, n = w * h, t = new Uint8Array(n).fill(CU.Pared);
  const set = (x: number, y: number, v: number) => { if (x > 0 && y > 0 && x < w - 1 && y < h - 1) t[y * w + x] = v; };
  // salas: una por celda de la cuadrícula
  const salas: Sala[] = [];
  for (let gy = 0; gy < gh; gy++) for (let gx = 0; gx < gw; gx++) {
    const sw = 6 + Math.floor(r() * 4), sh = 5 + Math.floor(r() * 4);
    const x = 1 + gx * CELDA + 1 + Math.floor(r() * (CELDA - sw - 1)), y = 1 + gy * CELDA + 1 + Math.floor(r() * (CELDA - sh - 1));
    salas.push({ x, y, w: sw, h: sh, gx, gy });
    for (let yy = y; yy < y + sh; yy++) for (let xx = x; xx < x + sw; xx++) set(xx, yy, CU.Suelo);
  }
  const idx = (gx: number, gy: number) => gy * gw + gx, ent = idx(0, Math.floor(gh / 2));
  // árbol de pasillos (recorrido aleatorio) y algún bucle extra
  const unidas = new Set<string>(), vis = new Set<number>([ent]), pila = [ent], vec = new Map<number, number[]>();
  const une = (a: number, b: number) => { const k = a < b ? `${a}-${b}` : `${b}-${a}`; if (unidas.has(k)) return; unidas.add(k); (vec.get(a) ?? vec.set(a, []).get(a)!).push(b); (vec.get(b) ?? vec.set(b, []).get(b)!).push(a); };
  const vecinos = (i: number) => { const gx = i % gw, gy = Math.floor(i / gw), o: number[] = []; if (gx > 0) o.push(i - 1); if (gx < gw - 1) o.push(i + 1); if (gy > 0) o.push(i - gw); if (gy < gh - 1) o.push(i + gw); return o; };
  while (pila.length) {
    const a = pila[pila.length - 1], libres = vecinos(a).filter((b) => !vis.has(b));
    if (!libres.length) { pila.pop(); continue; }
    const b = libres[Math.floor(r() * libres.length)]; une(a, b); vis.add(b); pila.push(b);
  }
  for (let k = 0; k < Math.floor(gw * gh / 4); k++) { const a = Math.floor(r() * gw * gh), vs = vecinos(a); une(a, vs[Math.floor(r() * vs.length)]); }
  const centro = (s: Sala) => ({ x: Math.floor(s.x + s.w / 2), y: Math.floor(s.y + s.h / 2) });
  for (const k of unidas) {
    const [a, b] = k.split('-').map(Number), ca = centro(salas[a]), cb = centro(salas[b]);
    const hor = r() < 0.5;
    const tramo = (x0: number, y0: number, x1: number, y1: number) => { for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) { if (t[y * w + x] === CU.Pared) set(x, y, CU.Suelo); if (y0 === y1 && t[(y + 1) * w + x] === CU.Pared) set(x, y + 1, CU.Suelo); if (x0 === x1 && t[y * w + x + 1] === CU.Pared) set(x + 1, y, CU.Suelo); } };
    if (hor) { tramo(ca.x, ca.y, cb.x, ca.y); tramo(cb.x, ca.y, cb.x, cb.y); } else { tramo(ca.x, ca.y, ca.x, cb.y); tramo(ca.x, cb.y, cb.x, cb.y); }
  }
  // distancias por la red de salas: el jefe en la más lejana; la llave en otra lejana
  const dist = new Array(gw * gh).fill(-1); dist[ent] = 0; const cola = [ent];
  while (cola.length) { const a = cola.shift()!; for (const b of vec.get(a) ?? []) if (dist[b] < 0) { dist[b] = dist[a] + 1; cola.push(b); } }
  const orden = salas.map((_, i) => i).filter((i) => i !== ent).sort((a, b) => dist[b] - dist[a] || a - b);
  const jefeSala = orden[0], llaveSala = orden.find((i) => i !== jefeSala && !(vec.get(jefeSala) ?? []).includes(i)) ?? orden[1];
  // puertas: los huecos del anillo que rodea la sala del jefe
  const sj = salas[jefeSala];
  for (let y = sj.y - 1; y <= sj.y + sj.h; y++) for (let x = sj.x - 1; x <= sj.x + sj.w; x++) {
    const borde = x === sj.x - 1 || x === sj.x + sj.w || y === sj.y - 1 || y === sj.y + sj.h;
    if (borde && t[y * w + x] === CU.Suelo) t[y * w + x] = Puerta;
  }
  // antorchas en las paredes que dan a suelo (por encima)
  for (const s of salas) for (let x = s.x + 1; x < s.x + s.w - 1; x += 3) if (t[(s.y - 1) * w + x] === CU.Pared && r() < 0.7) t[(s.y - 1) * w + x] = Antorcha;
  // entrada: escalera de salida en la pared izquierda de la sala de entrada
  const se = salas[ent], ini = { x: se.x + 1, y: Math.floor(se.y + se.h / 2) };
  t[ini.y * w + se.x - 1] = CU.Salida;
  // llave, cofres, pinchos
  const sl = salas[llaveSala]; t[(sl.y + Math.floor(sl.h / 2)) * w + sl.x + Math.floor(sl.w / 2)] = Llave;
  const esquinas = (s: Sala) => [[s.x, s.y], [s.x + s.w - 1, s.y], [s.x, s.y + s.h - 1], [s.x + s.w - 1, s.y + s.h - 1]];
  const tesoros: number[] = [];
  salas.forEach((s, i) => {
    if (i === ent) return;
    const nc = i === jefeSala ? 2 : r() < 0.45 ? 1 : 0;
    const es = esquinas(s); for (let k = 0; k < nc; k++) { const [x, y] = es[Math.floor(r() * 4)]; if (t[y * w + x] === CU.Suelo) { t[y * w + x] = Cofre; tesoros.push(y * w + x); } }
    if (i !== jefeSala && r() < 0.4 + nivel * 0.04) { const y = s.y + 1 + Math.floor(r() * Math.max(1, s.h - 2)); for (let x = s.x + 1; x < s.x + s.w - 1; x++) if (t[y * w + x] === CU.Suelo && r() < 0.75) t[y * w + x] = Pinchos; }
  });
  // v0.99.271: decoración propia del tipo (no estorba al paso)
  if (TEMAS[m.tema].decor) salas.forEach((s, i) => { if (i === ent) return; const nd = 1 + Math.floor(r() * 3); for (let k = 0; k < nd; k++) { const x = s.x + 1 + Math.floor(r() * Math.max(1, s.w - 2)), y = s.y + 1 + Math.floor(r() * Math.max(1, s.h - 2)); if (t[y * w + x] === CU.Suelo) t[y * w + x] = Decor; } });
  // criaturas: 2-4 por sala según el nivel, y el jefe dormido en su sala
  const tema = TEMAS[m.tema], mult = multNivel(nivel), bichos: CU.Bicho[] = [];
  const pool = tema.bichos.map((id) => CU.CRIATURAS[id]).filter(Boolean);
  const fuertes = (c: CU.Criatura) => c.minProf <= Math.max(1, Math.min(5, m.errante ? Math.ceil(nivel / 3) : nivel)) + 1;
  const vale = pool.filter(fuertes).length ? pool.filter(fuertes) : pool;
  let id = 0;
  salas.forEach((s, i) => {
    if (i === ent || i === jefeSala) return;
    const cnt = 2 + Math.floor(r() * (1 + Math.min(3, nivel / 2)));
    for (let k = 0; k < cnt; k++) {
      const c = CU.elige(r, vale, vale.map((q) => Math.max(0.5, q.peso))), x = s.x + 0.5 + Math.floor(r() * s.w), y = s.y + 0.5 + Math.floor(r() * s.h);
      if (t[Math.floor(y) * w + Math.floor(x)] !== CU.Suelo) continue;
      bichos.push({ id: id++, tipo: c.id, x, y, vida: c.vida * mult, recarga: 0, estado: c.conducta === 'embosca' || c.conducta === 'guardian' ? 'dormido' : 'activo', max: c.vida * mult });
    }
  });
  const jc = CU.CRIATURAS[tema.jefe], jefeId = 900;
  bichos.push({ id: jefeId, tipo: tema.jefe, x: sj.x + sj.w / 2, y: sj.y + sj.h / 2, vida: jc.vida * mult, recarga: 0, estado: 'dormido', max: jc.vida * mult });
  return { clave: m.clave, prof: Math.max(1, Math.min(5, nivel)), w, h, t, mena: {}, ini: { x: ini.x + 0.5, y: ini.y + 0.5 }, bichos, tesoros, salas, jefeSala, llaveSala, jefeId, tema: m.tema, nivel, mult };
}
/** Abre todas las puertas del jefe (al llegar con la llave). Devuelve cuántas. */
export function abrirPuertas(i: Interior): number { let n = 0; for (let k = 0; k < i.t.length; k++) if (i.t[k] === Puerta) { i.t[k] = CU.Suelo; n++; } return n; }
/** Los pinchos asoman a ratos: cada casilla tiene su fase. */
export const pinchosFuera = (x: number, y: number, tiempo: number) => ((tiempo * 0.7 + (x + y) * 0.13) % 2) < 0.7;
