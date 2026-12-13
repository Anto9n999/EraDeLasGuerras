/** v1.4: ánimo de los vecinos, horarios, revueltas y religiones (lógica pura). */
import * as E from './economia';
import { valorEra } from './mejorasEra';
import { horasTrabajo, type Horario, HORARIO_INI } from './vida';

export type Dogma = 'vegetariana' | 'protectora' | 'pacifista' | 'devota' | 'austera';
export const DOGMAS: Record<Dogma, { nombre: string; desc: string }> = {
  vegetariana: { nombre: 'No comer carne', desc: 'Sus fieles no comen carne: tus granjas de animales rinden menos y se enfadan si cazas o cocinas carne.' },
  protectora: { nombre: 'Proteger a los animales', desc: 'Se enfadan cuando cazas, sobre todo animales raros.' },
  pacifista: { nombre: 'Paz', desc: 'Se revuelven si declaras guerras o tomas poblados.' },
  devota: { nombre: 'Muy devota', desc: 'Los templos alegran más a sus fieles y la fe crece más rápido.' },
  austera: { nombre: 'Austeridad', desc: 'Les molestan las tabernas y los bancos (lujos).' },
};
export interface Religion { id: string; nombre: string; dogmas: Dogma[]; imperio?: string; propia?: boolean }
/** Cada imperio tiene su religión. */
export const RELIGIONES_IMP: Religion[] = [
  { id: 'r_draconis', nombre: 'Culto de la Llama Madre', dogmas: ['devota'], imperio: 'draconis' },
  { id: 'r_ceniza', nombre: 'Hijos de la Ceniza', dogmas: ['austera'], imperio: 'ceniza' },
  { id: 'r_tormenta', nombre: 'Señores del Trueno', dogmas: ['devota'], imperio: 'tormenta' },
  { id: 'r_marfil', nombre: 'Camino del Colmillo', dogmas: ['protectora', 'vegetariana'], imperio: 'marfil' },
  { id: 'r_escudo', nombre: 'Orden del Escudo Sagrado', dogmas: ['pacifista'], imperio: 'escudo' },
  { id: 'r_ambar', nombre: 'Fe del Ámbar Eterno', dogmas: ['austera', 'protectora'], imperio: 'ambar' },
  { id: 'r_sal', nombre: 'Mareas de la Sal', dogmas: ['pacifista', 'devota'], imperio: 'sal' },
  { id: 'r_vapor', nombre: 'Engranaje Divino', dogmas: ['austera'], imperio: 'vapor' },
  { id: 'r_jade', nombre: 'Jardín de Jade', dogmas: ['vegetariana', 'pacifista'], imperio: 'jade' },
];
export interface Sociedad {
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
export function normalizar(s: Partial<Sociedad> | undefined): Sociedad { return { ...nuevaSociedad(), ...(s ?? {}), horario: { ...HORARIO_INI, ...(s?.horario ?? {}) } }; }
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
  if (dogmas.length < 1 || dogmas.length > 2) return 'Elige uno o dos dogmas.';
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
    const dev = s.propia.dogmas.includes('devota') ? 1.6 : 1;
    convertir(s, 'r_propia', (templos(e) * 0.004 * dev * dt) / 60);
  }
  if (s.disturbios > 0) s.disturbios = Math.max(0, s.disturbios - dt);
}
/** Cosas que haces y que pueden enfadar a algún credo. Devuelve un aviso si alguien se enfada. */
export type Hecho = { t: 'cazar'; peso: number } | { t: 'comer'; carne: boolean } | { t: 'guerra'; imperio: string };
export function hecho(s: Sociedad, h: Hecho): string | null {
  const quien: string[] = [];
  for (const r of religiones(s)) {
    const share = fe(s, r.id);
    if (share < 0.05) continue;
    let ira = 0;
    if (h.t === 'cazar') { if (r.dogmas.includes('vegetariana')) ira += 6; if (r.dogmas.includes('protectora')) ira += h.peso < 3 ? 14 : 4; }
    if (h.t === 'comer' && h.carne && r.dogmas.includes('vegetariana')) ira += 8;
    if (h.t === 'guerra') { if (r.dogmas.includes('pacifista')) ira += 22; if (r.imperio === h.imperio) ira += 30; }
    if (ira > 0) { s.ira[r.id] = Math.min(100, (s.ira[r.id] ?? 0) + ira); if (ira * share >= 1.5) quien.push(r.nombre); }
  }
  return quien.length ? `😠 Los fieles de ${quien.join(', ')} están molestos por lo que has hecho.` : null;
}
/** Factor de comida de tus animales de granja si hay vegetarianos (1 = sin cambio). */
export function factorCarne(s: Sociedad) {
  let v = 0;
  for (const r of religiones(s)) if (r.dogmas.includes('vegetariana')) v += fe(s, r.id);
  return 1 - 0.5 * Math.min(1, v);
}
export const factorTrabajo = (s: Sociedad) => Math.min(1.25, horasTrabajo(s.horario) / 13);

export interface Causa { texto: string; valor: number }
/** Ajuste de ánimo que no viene de edificios (horario, hambre, agua, comida a mano, religión) y su lista de causas. */
export function causas(s: Sociedad, e: E.Economia): Causa[] {
  const c: Causa[] = [];
  const h = s.horario, pob = Math.floor(e.poblacion);
  if (h.sueno < 7) c.push({ texto: `Duermen poco (${h.sueno} h)`, valor: -(7 - h.sueno) * 7 });
  if (h.ocio < 2) c.push({ texto: `Casi sin tiempo libre (${h.ocio} h)`, valor: -(2 - h.ocio) * 7 });
  if (horasTrabajo(h) > 14) c.push({ texto: `Trabajan demasiado (${horasTrabajo(h)} h)`, valor: -(horasTrabajo(h) - 14) * 3 });
  if (h.ocio >= 4) c.push({ texto: 'Mucho tiempo libre', valor: 4 });
  if ((e.rec.comida ?? 0) <= 0 && pob > 0) c.push({ texto: '¡Pasan hambre!', valor: -30 });
  const agua = capacidadAgua(e);
  if (pob > agua) c.push({ texto: `Falta agua (${agua}/${pob}): construye fuentes`, valor: -Math.min(20, Math.round(((pob - agua) / pob) * 25)) });
  else if (pob > 0) c.push({ texto: 'Tienen agua cerca', valor: 3 });
  if (pob > 15 && !e.edificios.some((b) => (b.tipo === 'despensa' || b.tipo === 'mercado') && E.activo(b))) c.push({ texto: 'No hay dónde comprar comida (despensa)', valor: -8 });
  const lujo = e.edificios.some((b) => (b.tipo === 'taberna' || b.tipo === 'banco') && E.activo(b));
  for (const r of religiones(s)) {
    const share = fe(s, r.id);
    if (share < 0.02) continue;
    if ((s.ira[r.id] ?? 0) > 1) c.push({ texto: `Enfado de ${r.nombre}`, valor: -Math.round(share * s.ira[r.id] * 0.5) });
    if (templos(e) > 0) c.push({ texto: `Fe en ${r.nombre}`, valor: Math.round(share * (r.dogmas.includes('devota') ? 12 : 8)) });
    if (r.dogmas.includes('austera') && lujo) c.push({ texto: `${r.nombre}: lujos mal vistos`, valor: -Math.round(share * 10) });
  }
  return c.filter((x) => x.valor !== 0);
}
/** Vecinos a los que alcanza el agua (fuentes y plaza). */
export const capacidadAgua = (e: E.Economia) => e.edificios.reduce((a, b) => a + (E.activo(b) ? (b.tipo === 'fuente' ? Math.round(25 * valorEra('fuente', E.eraDe(e))) * b.nivel : b.tipo === 'plaza' ? 15 : 0) : 0), 4);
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
