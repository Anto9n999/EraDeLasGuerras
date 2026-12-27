/** v1.4: ánimo de los vecinos, horarios, revueltas y religiones (lógica pura). */
import { animo as animoDistritos } from './distritos';
import * as E from './economia';
import { valorEra } from './mejorasEra';
import { horasTrabajo, type Horario, HORARIO_INI, cuenta, bloques } from './vida';

import { DOGMAS, IDS_DOGMAS, MAX_DOGMAS, clavesHecho, type Dogma, type Efectos } from './dogmas';
export { DOGMAS, IDS_DOGMAS, MAX_DOGMAS, type Dogma };
export interface Religion { id: string; nombre: string; dogmas: Dogma[]; imperio?: string; propia?: boolean }
/** Cada imperio tiene su religión. */
export const RELIGIONES_IMP: Religion[] = [
  { id: 'r_draconis', nombre: 'Culto de la Llama Madre', dogmas: ['devota', 'color_rojo', 'reptil_sagrado'], imperio: 'draconis' },
  { id: 'r_ceniza', nombre: 'Hijos de la Ceniza', dogmas: ['austera', 'color_negro', 'martir'], imperio: 'ceniza' },
  { id: 'r_tormenta', nombre: 'Señores del Trueno', dogmas: ['militarista', 'tatuajes', 'cazadora'], imperio: 'tormenta' },
  { id: 'r_marfil', nombre: 'Camino del Colmillo', dogmas: ['protectora', 'vegetariana', 'color_blanco'], imperio: 'marfil' },
  { id: 'r_escudo', nombre: 'Orden del Escudo Sagrado', dogmas: ['pacifista', 'amuletos', 'jerarquica'], imperio: 'escudo' },
  { id: 'r_ambar', nombre: 'Fe del Ámbar Eterno', dogmas: ['sin_joyas', 'ave_sagrada', 'tradicionalista'], imperio: 'ambar' },
  { id: 'r_sal', nombre: 'Mareas de la Sal', dogmas: ['universalista', 'color_azul', 'gran_banquete'], imperio: 'sal' },
  { id: 'r_vapor', nombre: 'Engranaje Divino', dogmas: ['progresista', 'artesana', 'sin_alcohol'], imperio: 'vapor' },
  { id: 'r_jade', nombre: 'Jardín de Jade', dogmas: ['ecologista', 'vegetariana', 'color_verde'], imperio: 'jade' },
];
export interface Sociedad {
  /** v0.99.186: trabajo infantil permitido */
  infantil?: boolean;
  horario: Horario;
  /** fracción de los vecinos que sigue cada religión (el resto no tiene religión) */
  fieles: Record<string, number>;
  /** enfado acumulado de cada religión (0-100) */
  ira: Record<string, number>;
  propia?: Religion;
  /** segundos que quedan de disturbios (producción a la mitad) */
  disturbios: number;
  revueltas: number;
}
export const nuevaSociedad = (): Sociedad => ({ horario: { ...HORARIO_INI }, fieles: {}, ira: {}, disturbios: 0, revueltas: 0 });
export function normalizar(s: Partial<Sociedad> | undefined): Sociedad { return { ...nuevaSociedad(), ...(s ?? {}), horario: { ...HORARIO_INI, ...(s?.horario ?? {}), ...(s?.horario?.horas ? { horas: [...s.horario.horas] } : {}) } }; }
export const religiones = (s: Sociedad): Religion[] => (s.propia ? [s.propia, ...RELIGIONES_IMP] : RELIGIONES_IMP);
export const religion = (s: Sociedad, id: string) => religiones(s).find((r) => r.id === id);
export const religionDe = (imperio: string) => RELIGIONES_IMP.find((r) => r.imperio === imperio)!;
export const sinReligion = (s: Sociedad) => Math.max(0, 1 - Object.values(s.fieles).reduce((a, b) => a + b, 0));
export const fe = (s: Sociedad, id: string) => s.fieles[id] ?? 0;

/** Funda tu religión (1 o 2 dogmas). Devuelve texto de error o null. */
export function fundar(s: Sociedad, nombre: string, dogmas: Dogma[], e: E.Economia): string | null {
  if (s.propia) return 'Ya has fundado una religión.';
  if (!e.edificios.some((b) => b.tipo === 'templo' && E.activo(b))) return 'Necesitas un Templo para fundar tu religión.';
  const n = nombre.trim();
  if (n.length < 3) return 'Ponle un nombre (mínimo 3 letras).';
  if (dogmas.length > MAX_DOGMAS) return `Elige como mucho ${MAX_DOGMAS} dogmas (o ninguno: el Cientifismo).`; // v0.99.137: 0 dogmas = Áxion
  s.propia = { id: 'r_propia', nombre: n.slice(0, 28), dogmas: [...dogmas], propia: true };
  convertir(s, 'r_propia', 0.15);
  return null;
}
/** Mueve una fracción de los vecinos hacia una religión (primero los sin religión, luego los de otras). */
export function convertir(s: Sociedad, id: string, cant: number) {
  let q = Math.max(0, Math.min(cant, 1 - fe(s, id)));
  const libres = Math.min(q, sinReligion(s));
  s.fieles[id] = fe(s, id) + libres; q -= libres;
  if (q > 0) {
    const otras = Object.keys(s.fieles).filter((k) => k !== id && s.fieles[k] > 0);
    const tot = otras.reduce((a, k) => a + s.fieles[k], 0);
    if (tot > 0) { const t = Math.min(q, tot); for (const k of otras) s.fieles[k] -= (t * s.fieles[k]) / tot; s.fieles[id] += t; }
  }
}
/** Tratar con un imperio acerca a tus vecinos a su religión. */
export function tratar(s: Sociedad, imperio: string, fuerza: number) { convertir(s, religionDe(imperio).id, fuerza); }

const templos = (e: E.Economia) => e.edificios.filter((b) => b.tipo === 'templo' && E.activo(b)).reduce((a, b) => a + b.nivel, 0);
/** Cada segundo: la fe propia crece con los templos y el enfado baja solo. */
export function evolucionar(s: Sociedad, e: E.Economia, dt: number) {
  for (const k of Object.keys(s.ira)) { s.ira[k] = Math.max(0, s.ira[k] - 0.05 * dt); if (!s.ira[k]) delete s.ira[k]; }
  if (s.propia && templos(e) > 0) {
    const dev = 1 + s.propia.dogmas.reduce((a, d) => a + ((DOGMAS[d] as Efectos).fe ?? 0), 0);
    convertir(s, 'r_propia', (templos(e) * 0.004 * dev * dt) / 60);
  }
  if (s.disturbios > 0) s.disturbios = Math.max(0, s.disturbios - dt);
}
/** Cosas que haces y que pueden enfadar a algún credo. Devuelve un aviso si alguien se enfada. */
export type Hecho =
  | { t: 'cazar'; peso: number; cat?: string; id?: string } | { t: 'comer'; carne: boolean; dulce?: boolean; cerdo?: boolean } | { t: 'guerra'; imperio: string }
  | { t: 'talar' } | { t: 'comerciar' } | { t: 'paz' } | { t: 'matar' } | { t: 'construir'; tipo: string };
export function hecho(s: Sociedad, h: Hecho): string | null {
  const quien: string[] = [], claves = clavesHecho(h as never);
  for (const r of religiones(s)) {
    const share = fe(s, r.id);
    if (share < 0.05) continue;
    let ira = 0;
    for (const d of r.dogmas) for (const k of claves) ira += (DOGMAS[d] as Efectos).ira?.[k] ?? 0;
    if (h.t === 'guerra' && r.imperio === h.imperio) ira += 30;
    if (ira > 0) { s.ira[r.id] = Math.min(100, (s.ira[r.id] ?? 0) + ira); if (ira * share >= 1.5) quien.push(r.nombre); }
  }
  return quien.length ? `😠 Los fieles de ${quien.join(', ')} están molestos por lo que has hecho.` : null;
}
/** Suma de un efecto pasivo de todas las religiones, ponderado por sus fieles. */
export function suma(s: Sociedad, k: 'animo' | 'oro' | 'prod' | 'comida' | 'consumo' | 'defensa' | 'ataque' | 'fiesta'): number {
  let v = 0;
  for (const r of religiones(s)) { const share = fe(s, r.id); if (share > 0) for (const d of r.dogmas) v += ((DOGMAS[d] as Efectos)[k] ?? 0) * share; }
  return v;
}
/** Color de ropa y adorno de la religión mayoritaria (o null si menos del 15 % la sigue). */
export function aspecto(s: Sociedad): { ropa?: string; adorno?: string; cuota: number } | null {
  let mejor: Religion | null = null, m = 0.15;
  for (const r of religiones(s)) if (fe(s, r.id) >= m) { m = fe(s, r.id); mejor = r; }
  if (!mejor) return null;
  const ropa = mejor.dogmas.map((d) => (DOGMAS[d] as Efectos).ropa).find((x) => x), adorno = mejor.dogmas.map((d) => (DOGMAS[d] as Efectos).adorno).find((x) => x);
  return ropa || adorno ? { ropa, adorno, cuota: m } : null;
}
/** Factor de comida de tus animales de granja si hay vegetarianos (1 = sin cambio). */
export function factorCarne(s: Sociedad) {
  let v = 0;
  for (const r of religiones(s)) if (r.dogmas.includes('vegetariana')) v += fe(s, r.id);
  return 1 - 0.5 * Math.min(1, v);
}
export const factorTrabajo = (s: Sociedad) => Math.min(1.25, horasTrabajo(s.horario) / 13);

export interface Causa { texto: string; valor: number; /** dónde se arregla (economia.ts, `ApuntaAnimo`) */ ir?: string }
/** Ajuste de ánimo que no viene de edificios (horario, hambre, agua, comida a mano, religión) y su lista de causas. */
export function causas(s: Sociedad, e: E.Economia): Causa[] {
  const c: Causa[] = [];
  const h = s.horario, pob = Math.floor(e.poblacion);
  if (h.sueno < 7) c.push({ texto: `Duermen poco (${h.sueno} h)`, valor: -(7 - h.sueno) * 7, ir: 'ap:horario' });
  if (h.ocio < 2) c.push({ texto: `Casi sin tiempo libre (${h.ocio} h)`, valor: -(2 - h.ocio) * 7, ir: 'ap:horario' });
  if (horasTrabajo(h) > 14) c.push({ texto: `Trabajan demasiado (${horasTrabajo(h)} h)`, valor: -(horasTrabajo(h) - 14) * 3, ir: 'ap:horario' });
  if (h.ocio >= 4) c.push({ texto: 'Mucho tiempo libre', valor: 4 });
  if (h.horas) { // v0.67: horario por horas
    const com = cuenta(h, 'comida');
    if (com === 0) c.push({ texto: 'Comen a deshoras (sin hora de comida)', valor: -6, ir: 'ap:horario' });
    else c.push({ texto: `Comen a su hora (${com} h)`, valor: com >= 2 ? 5 : 3 });
    const tz = bloques(h, 'sueno');
    if (tz > 1) c.push({ texto: `Duermen a trozos (${tz} veces)`, valor: -(tz - 1) * 5, ir: 'ap:horario' });
  }
  if ((e.rec.comida ?? 0) <= 0 && pob > 0) c.push({ texto: '¡Pasan hambre!', valor: -30, ir: 'haz:granja' });
  if (e.distritos?.length) c.push(...animoDistritos(e)); // v0.77
  const agua = capacidadAgua(e);
  if (E.eraDe(e) < 2 && agua < pob) { /* v0.99.388: la aldea tribal bebe del río; las fuentes llegan en la Era del Hierro */ }
  else if (pob > agua) c.push({ texto: `Falta agua (${agua}/${pob}): construye fuentes`, valor: -Math.min(20, Math.round(((pob - agua) / pob) * 25)), ir: 'haz:fuente' });
  else if (pob > 0) c.push({ texto: 'Tienen agua cerca', valor: 3 });
  if (pob > 15 && (E.sabe(e, 'ed:mercado') || E.sabe(e, 'ed:despensa')) && !e.edificios.some((b) => (b.tipo === 'despensa' || b.tipo === 'mercado') && E.activo(b))) c.push({ texto: 'No hay dónde comprar comida (despensa)', valor: -8, ir: 'haz:despensa' });
  const tiene = (t: string) => e.edificios.filter((b) => b.tipo === t && E.activo(b)).length;
  for (const r of religiones(s)) {
    const share = fe(s, r.id);
    if (share < 0.02) continue;
    if ((s.ira[r.id] ?? 0) > 1) c.push({ texto: `Enfado de ${r.nombre}`, valor: -Math.round(share * s.ira[r.id] * 0.5), ir: 'ap:religion' });
    if (templos(e) > 0) c.push({ texto: `Fe en ${r.nombre}`, valor: Math.round(share * 8) });
    for (const d of r.dogmas) {
      const f = DOGMAS[d] as Efectos;
      if (f.animo) c.push({ texto: `${r.nombre}: ${DOGMAS[d].nombre}`, valor: Math.round(share * f.animo) });
      for (const [t, v] of Object.entries(f.molesta ?? {})) if (tiene(t)) c.push({ texto: `${r.nombre}: les molesta ${E.DEF[t as E.TipoEd].nombre.toLowerCase()}`, valor: -Math.round(share * (v as number)), ir: 'ver:' + t });
      for (const [t, v] of Object.entries(f.gusta ?? {})) if (tiene(t)) { const texto = `${r.nombre}: les gusta ${E.DEF[t as E.TipoEd].nombre.toLowerCase()}`, valor = Math.round(share * (v as number)), ya = c.find((q) => q.texto === texto); if (ya) ya.valor += valor; else c.push({ texto, valor }); }
    }
  }
  return c.filter((x) => x.valor !== 0);
}
/** Vecinos a los que alcanza el agua (fuentes y plaza). */
export const capacidadAgua = (e: E.Economia) => e.edificios.reduce((a, b) => a + (E.activo(b) ? (b.tipo === 'fuente' ? Math.round(25 * valorEra('fuente', E.eraDe(e))) * b.nivel : b.tipo === 'lavadero' ? Math.round(20 * valorEra('lavadero', E.eraDe(e))) * b.nivel : b.tipo === 'plaza' ? 15 : 0) : 0), 4);
/** ¿Llega el agua a todos? (en la Tribal, siempre: beben del río) */
export const hayAgua = (e: E.Economia) => E.eraDe(e) < 2 || capacidadAgua(e) >= Math.floor(e.poblacion);
/** Ánimo 0-100 = felicidad de los edificios + causas. */
export const animoTotal = (s: Sociedad, e: E.Economia) => Math.max(0, Math.min(100, Math.round(E.felicidad({ ...e, ajusteAnimo: 0 }) + causas(s, e).reduce((a, x) => a + x.valor, 0))));
/** Probabilidad de revuelta por minuto según el ánimo (0 si están contentos). */
export function probRevuelta(animo: number, defensa: number) {
  if (animo >= 45) return 0;
  return Math.min(0.6, Math.pow((45 - animo) / 45, 1.4) * 0.5) * Math.max(0.3, 1 - defensa * 0.1);
}
/** Cada segundo: ¿estalla una revuelta? Devuelve texto si ocurre. */
export function tickRevuelta(s: Sociedad, e: E.Economia, animo: number, dt: number, azar: number): string | null {
  if (s.disturbios > 0) return null;
  const defensa = e.edificios.filter((b) => (b.tipo === 'cuartel' || b.tipo === 'torre') && E.activo(b)).length;
  if (azar >= (probRevuelta(animo, defensa) * dt) / 60) return null;
  s.disturbios = 90; s.revueltas++;
  const oro = Math.floor((e.rec.oro ?? 0) * 0.2), com = Math.floor((e.rec.comida ?? 0) * 0.1);
  e.rec.oro -= oro; e.rec.comida -= com;
  e.poblacion = Math.max(1, e.poblacion - Math.max(1, Math.round(e.poblacion * 0.05)));
  return `🔥 ¡REVUELTA! Los vecinos descontentos saquean (−${oro} oro, −${com} comida) y la producción cae a la mitad 90 s. Sube su ánimo.`;
}

/** Si una religión mayoritaria (50 %+) prohíbe este edificio, devuelve el motivo. */
export function prohibido(s: Sociedad, tipo: string): string | null {
  for (const r of religiones(s)) if (fe(s, r.id) >= 0.5) for (const d of r.dogmas) if ((DOGMAS[d] as Efectos).prohibe?.includes(tipo as never)) return `🚫 ${r.nombre} (${DOGMAS[d].nombre}) no permite construir eso.`;
  return null;
}
/** Misioneros: los imperios con comercio o alianza predican entre tus vecinos de vez en cuando. Devuelve aviso si hay conversión. */
export function tickMisioneros(s: Sociedad, imperios: Record<string, { pacto: string; rel: number }>, dt: number, azar: () => number): string | null {
  for (const r of RELIGIONES_IMP) {
    const q = imperios[r.imperio!];
    if (!q || (q.pacto !== 'comercio' && q.pacto !== 'alianza')) continue;
    if (azar() >= (0.25 * dt) / 60) continue;
    const cant = 0.015 + 0.02 * Math.max(0, q.rel) / 100;
    convertir(s, r.id, cant);
    return `🕊 Un misionero de ${r.nombre} predica en tu ciudad: ${Math.round(cant * 100)} % más de fieles.`;
  }
  return null;
}
