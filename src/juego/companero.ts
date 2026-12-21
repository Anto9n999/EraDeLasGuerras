// v0.99.360 — COMPAÑERO DEL REY (idea 13): una cría distinta por bioma que aparece al explorar, sigue al Rey hasta la
// Casa de fieras, se adopta allí y crece con él (sube de nivel con la experiencia del Rey). Funciones puras.
import { T } from '../mundo/mundo';

export type Efecto = 'dano' | 'vista' | 'xp' | 'vel' | 'pesca' | 'oro';
export interface DefComp { nombre: string; desc: string; biomas: number[]; efecto: Efecto; base: number }
export const COMPANEROS = {
  lobo: { nombre: 'Lobezno gris', desc: 'muerde a los enemigos del Rey', biomas: [T.BOSQUE, T.TAIGA, T.SECUOYAS, T.SELVA], efecto: 'dano', base: 0.06 },
  zorro: { nombre: 'Zorro de las nieves', desc: 'conoce los atajos en la nieve', biomas: [T.TUNDRA, T.GLACIAR, T.BOSQUE_ESCARCHA, T.ESTEPA_MAMUT, T.AGUJAS_HIELO, T.DESIERTO_NEVADO, T.TURBERA_HELADA], efecto: 'vel', base: 0.04 },
  halcon: { nombre: 'Halcón de roca', desc: 'vuela delante y ve más lejos', biomas: [T.COLINA, T.MONTANA, T.CUMBRE, T.ALTA_MONTANA, T.CANON], efecto: 'vista', base: 0.1 },
  lagarto: { nombre: 'Lagarto de arena', desc: 'escarba y encuentra oro', biomas: [T.DESIERTO, T.ARENA, T.SABANA, T.TIERRAS_ROJAS, T.ESTEPA], efecto: 'oro', base: 0.08 },
  nutria: { nombre: 'Nutria de río', desc: 'espanta a los peces hacia el anzuelo', biomas: [T.CIENAGA, T.MANGLAR, T.PRADERA], efecto: 'pesca', base: 0.15 },
  salamandra: { nombre: 'Salamandra de fuego', desc: 'aprende rápido y enseña al Rey', biomas: [T.VOLCAN, T.CENIZA, T.ISLA_VOLCANICA], efecto: 'xp', base: 0.05 },
  dragon: { nombre: 'Cría de dragón', desc: 'escupe fuego a los enemigos', biomas: [T.GRIETA_DRAGONES, T.BOSQUE_ARCANO, T.CRISTALES], efecto: 'dano', base: 0.1 },
  automata: { nombre: 'Autómata de latón', desc: 'rebusca piezas valiosas', biomas: [T.CHATARRAL, T.BREA], efecto: 'oro', base: 0.12 },
} satisfies Record<string, DefComp>;
export type IdComp = keyof typeof COMPANEROS;
export const IDS_COMP = Object.keys(COMPANEROS) as IdComp[];
export const def = (id: IdComp): DefComp => COMPANEROS[id] as DefComp;
export const NOMBRE_EFECTO: Record<Efecto, string> = { dano: 'daño del Rey', vista: 'vista del Rey', xp: 'experiencia del Rey', vel: 'velocidad del Rey', pesca: 'rapidez al pescar', oro: 'oro de los hallazgos' };

export const NIVEL_MAX = 10;
export interface Comp { nivel: number; xp: number }
export interface Companeros { tengo: Partial<Record<IdComp, Comp>>; activo: IdComp | null }
export const nuevo = (): Companeros => ({ tengo: {}, activo: null });
export function normalizar(c?: Partial<Companeros>): Companeros {
  const tengo: Companeros['tengo'] = {};
  for (const [id, v] of Object.entries(c?.tengo ?? {})) if (id in COMPANEROS && v) tengo[id as IdComp] = { nivel: Math.min(NIVEL_MAX, Math.max(1, v.nivel | 0)), xp: Math.max(0, v.xp ?? 0) };
  const activo = c?.activo && tengo[c.activo] ? c.activo : null;
  return { tengo, activo };
}
/** Qué cría vive en este terreno (null si ninguna). */
export const deBioma = (t: number): IdComp | null => IDS_COMP.find((id) => (COMPANEROS[id].biomas as readonly number[]).includes(t)) ?? null;
export const xpNivel = (nivel: number) => 40 * nivel;
/** Suma experiencia (la del Rey × multiplicador de la Casa de fieras). Devuelve los niveles subidos. */
export function crecer(c: Comp, xp: number): number {
  let sube = 0; if (c.nivel >= NIVEL_MAX) return 0;
  c.xp += Math.max(0, xp);
  while (c.nivel < NIVEL_MAX && c.xp >= xpNivel(c.nivel)) { c.xp -= xpNivel(c.nivel); c.nivel++; sube++; }
  if (c.nivel >= NIVEL_MAX) c.xp = 0;
  return sube;
}
/** Bono del compañero a ese nivel (fracción: 0.06 = +6 %). */
export const bono = (id: IdComp, nivel: number) => COMPANEROS[id].base * (1 + 0.2 * (nivel - 1));
/** Bono activo para un efecto (0 si el compañero que va con el Rey no da ese). */
export function bonoDe(s: Companeros, e: Efecto): number {
  const id = s.activo, c = id ? s.tengo[id] : null;
  return id && c && COMPANEROS[id].efecto === e ? bono(id, c.nivel) : 0;
}
export function adoptar(s: Companeros, id: IdComp): boolean {
  if (s.tengo[id]) return false;
  s.tengo[id] = { nivel: 1, xp: 0 }; if (!s.activo) s.activo = id; return true;
}
/** Probabilidad de que aparezca una cría en cada aviso (cada 10 s en su bioma). */
export const PROB_APARECE = 0.05;
export const textoBono = (id: IdComp, nivel: number) => `+${Math.round(bono(id, nivel) * 100)} % de ${NOMBRE_EFECTO[COMPANEROS[id].efecto]}`;
