// v0.21: ÁRBOL TECNOLÓGICO. Se investiga en la Biblioteca, un avance cada vez, pagando recursos y esperando.
// 5 ramas × 3 avances. Cada avance pide el anterior de su rama y una era mínima.
// Los efectos los leen economia.ts (producción, obras, impuestos, ataque, defensa) y main.ts (bestias, Rey, tropas).
import type { Coste, Economia, Recurso } from './economia';
import * as GR from './gremios';
import * as MV from './maravillas';
import * as RR from './recetario';
import * as HB from './habilidades';
import * as IG from './confin';
import * as AZ from './alcazar';
import * as AR from './arboles';

export type Rama = 'militar' | 'economia' | 'ingenieria' | 'bestias' | 'navegacion' | 'mineria' | 'arcano' | 'aviacion' | 'sociedad';
export type IdTec =
  | 'formacion' | 'oficiales' | 'asedio'
  | 'rotacion' | 'contabilidad' | 'gremios'
  | 'albanileria' | 'fundicion' | 'murallas'
  | 'doma' | 'cria' | 'bardas'
  | 'cartografia' | 'astilleros' | 'brujula' | 'dirigibles' | 'casco_vapor' | 'helice'
  | 'apuntalado' | 'sondeo' | 'ventilacion' | 'guardia_minera' | 'taladros'
  | 'runas' | 'alquimia' | 'eter_arcano'
  | 'globos' | 'aerodromos' | 'escuadrillas'
  | 'torsion' | 'antiaereo' | 'polvora' | 'fusiles' | 'fosos_hondos' | 'electricidad' | 'mecanica' | 'banca' | 'dramaturgia' | 'ley' | 'medicina'
  // v0.99.289: Era del Éter y Era Polar
  | 'motores_eter' | 'telegrafo_eter' | 'acorazado_eter' | 'bolsa_eter' | 'invernaderos_eter' | 'sueros_eter'
  | 'calderas_polares' | 'brujula_aurora' | 'forja_hielo' | 'rutas_banquisa' | 'pesca_polar' | 'saber_antiguos';

export interface DefTec { rama: Rama; nombre: string; desc: string; coste: Coste; tiempo: number; era: number; requiere?: IdTec;
  /** v0.99.289: mejoras sueltas (se suman con las de los grandes árboles) y avance del continente helado (Era Polar) */ ef?: Partial<Record<AR.Efecto, number>>; polar?: boolean }

export const RAMAS: { id: Rama; nombre: string; icono: string }[] = [
  { id: 'militar', nombre: 'Militar', icono: '⚔' },
  { id: 'economia', nombre: 'Economía', icono: '💰' },
  { id: 'ingenieria', nombre: 'Ingeniería', icono: '⚙' },
  { id: 'bestias', nombre: 'Bestias', icono: '🦖' },
  { id: 'navegacion', nombre: 'Navegación', icono: '⛵' },
  { id: 'mineria', nombre: 'Minería', icono: '⛏' },
  { id: 'arcano', nombre: 'Arcano', icono: '🔮' },
  { id: 'aviacion', nombre: 'Aviación', icono: '🎈' },
  { id: 'sociedad', nombre: 'Sociedad', icono: '🎭' },
];

const T1: Coste = { madera: 120, piedra: 60, oro: 80 };
export const TEC: Record<IdTec, DefTec> = {
  formacion: { rama: 'militar', nombre: 'Formación cerrada', desc: '+10 % de ataque para tus tropas y torres.', coste: T1, tiempo: 45, era: 1 },
  oficiales: { rama: 'militar', nombre: 'Escuela de oficiales', desc: 'Desbloquea la Academia de oficiales (+8 % de ataque por nivel).', coste: { madera: 250, piedra: 200, hierro: 60, oro: 200 }, tiempo: 90, era: 2, requiere: 'formacion' },
  asedio: { rama: 'militar', nombre: 'Máquinas de asedio', desc: 'Desbloquea el Ariete: cuenta el triple al asaltar ciudades.', coste: { madera: 400, piedra: 150, hierro: 120, oro: 250 }, tiempo: 120, era: 2, requiere: 'oficiales' },
  rotacion: { rama: 'economia', nombre: 'Rotación de cultivos', desc: '+20 % de comida.', coste: T1, tiempo: 45, era: 1 },
  contabilidad: { rama: 'economia', nombre: 'Contabilidad', desc: '+20 % de oro de los impuestos.', coste: { madera: 200, piedra: 150, oro: 250 }, tiempo: 90, era: 2, requiere: 'rotacion' },
  gremios: { rama: 'economia', nombre: 'Gremios', desc: '+10 % de toda la producción y el mercado paga mejor al vender (65 % en vez de 50 %).', coste: { madera: 300, piedra: 300, hierro: 80, oro: 400 }, tiempo: 120, era: 2, requiere: 'contabilidad' },
  albanileria: { rama: 'ingenieria', nombre: 'Albañilería', desc: 'Las obras y mejoras van un 25 % más rápido.', coste: T1, tiempo: 45, era: 1 },
  fundicion: { rama: 'ingenieria', nombre: 'Altos hornos', desc: 'Desbloquea la Fundición (+25 % de hierro por nivel).', coste: { madera: 250, piedra: 250, hierro: 40, oro: 150 }, tiempo: 90, era: 2, requiere: 'albanileria' },
  murallas: { rama: 'ingenieria', nombre: 'Murallas', desc: 'Desbloquea la Muralla con puertas alrededor de tu territorio (+defensa, el castillo recibe la mitad de golpes).', coste: { madera: 300, piedra: 500, hierro: 100, oro: 250 }, tiempo: 120, era: 2, requiere: 'fundicion' },
  doma: { rama: 'bestias', nombre: 'Doma', desc: '+2 plazas en cada Criadero y capturas más fáciles.', coste: { madera: 100, comida: 150, oro: 80 }, tiempo: 45, era: 1 },
  cria: { rama: 'bestias', nombre: 'Cría selectiva', desc: 'Los huevos eclosionan un 30 % antes.', coste: { comida: 300, madera: 150, oro: 200 }, tiempo: 90, era: 2, requiere: 'doma' },
  bardas: { rama: 'bestias', nombre: 'Bardas de hierro', desc: 'Las bestias de tu ejército tienen +25 % de vida y de ataque.', coste: { comida: 200, hierro: 150, oro: 250 }, tiempo: 120, era: 2, requiere: 'cria' },
  cartografia: { rama: 'navegacion', nombre: 'Cartografía', desc: 'Tu Rey camina un 15 % más rápido.', coste: { madera: 100, piedra: 50, oro: 120 }, tiempo: 45, era: 1 },
  astilleros: { rama: 'navegacion', nombre: 'Astilleros', desc: 'Desbloquea el Puerto: navegar, comercio marítimo e islas. +10 % de madera.', coste: { madera: 400, piedra: 100, oro: 200 }, tiempo: 90, era: 2, requiere: 'cartografia' },
  brujula: { rama: 'navegacion', nombre: 'Brújula', desc: 'Tu barco navega un 25 % más rápido y ves en el minimapa las fortalezas de paso y los tesoros de isla.', coste: { madera: 300, hierro: 100, oro: 300 }, tiempo: 120, era: 2, requiere: 'astilleros' },
  casco_vapor: { rama: 'navegacion', nombre: 'Casco de vapor', desc: 'Barcos de hierro con caldera y ruedas de paletas: cruzan el MAR BRAVO del Poniente (las velas se hunden) y navegan un 40 % más rápido.', coste: { madera: 600, hierro: 400, carbon: 150, oro: 900 }, tiempo: 180, era: 3, requiere: 'brujula' },
  helice: { rama: 'navegacion', nombre: 'Hélice de engranajes', desc: 'Una hélice de bronce con caja de engranajes: el barco navega un 35 % más rápido todavía.', coste: { hierro: 600, acero: 120, carbon: 200, oro: 1500 }, tiempo: 240, era: 4, requiere: 'casco_vapor' },
  dirigibles: { rama: 'navegacion', nombre: 'Dirigibles de carga', desc: 'Las caravanas y los convoyes de tus colonias vuelan en dirigibles de vapor: en línea recta, el doble de rápido, con un 50 % más de carga y sin que los bandidos los alcancen. Cada viaje de convoy quema 2 de carbón (sin carbón, vuelve el convoy por tierra).', coste: { madera: 400, hierro: 250, carbon: 150, oro: 500 }, tiempo: 150, era: 4, requiere: 'brujula' },
  apuntalado: { rama: 'mineria', nombre: 'Apuntalado reforzado', desc: 'Menos derrumbes en las minas y los choques con cuevas son un 28 % menos frecuentes.', coste: { madera: 150, piedra: 80, oro: 100 }, tiempo: 45, era: 1 },
  sondeo: { rama: 'mineria', nombre: 'Sondeo del subsuelo', desc: 'Detectas las cuevas antes de picar: otro 28 % menos de choques con cuevas.', coste: { madera: 200, hierro: 60, oro: 180 }, tiempo: 90, era: 2, requiere: 'apuntalado' },
  ventilacion: { rama: 'mineria', nombre: 'Ventilación', desc: 'Las amenazas que salen de una cueva son menos numerosas y otro 28 % menos de choques.', coste: { madera: 250, hierro: 100, oro: 250 }, tiempo: 120, era: 2, requiere: 'sondeo' },
  guardia_minera: { rama: 'mineria', nombre: 'Guardia minera', desc: 'Los soldados cerca de una mina luchan mejor contra lo que sale de las cuevas (+50 %).', coste: { hierro: 120, oro: 250, comida: 100 }, tiempo: 90, era: 2, requiere: 'apuntalado' },
  taladros: { rama: 'mineria', nombre: 'Taladros de vapor', desc: '+25 % de extracción en todas las minas.', coste: { madera: 300, hierro: 200, oro: 350 }, tiempo: 120, era: 3, requiere: 'ventilacion' },
  // v0.81: rama Arcano (la magia de los reptiles y el éter, con aparatos steampunk)
  runas: { rama: 'arcano', nombre: 'Runas de escamas', desc: 'Runas grabadas en tus murallas: los tramos dañados empiezan a repararse a los 4 s (en vez de 8) y el triple de rápido.', coste: { piedra: 300, oro: 250, comida: 100 }, tiempo: 75, era: 2 },
  alquimia: { rama: 'arcano', nombre: 'Alquimia', desc: 'Alambiques y crisoles: +15 % de cobre, latón y acero.', coste: { madera: 300, cobre: 100, oro: 400 }, tiempo: 110, era: 3, requiere: 'runas' },
  eter_arcano: { rama: 'arcano', nombre: 'Sabiduría del éter', desc: 'Lentes de éter en las bibliotecas: la investigación avanza un 30 % más rápido.', coste: { laton: 200, carbon: 200, oro: 700 }, tiempo: 150, era: 4, requiere: 'alquimia' },
  // v0.82: rama Aviación (globos, ornitópteros y dirigibles: steampunk, nunca futurista)
  globos: { rama: 'aviacion', nombre: 'Globos de observación', desc: 'Observadores en globo guían a tus voladores: ornitópteros, jinetes de wyvern, dirigibles y dragones pegan un 25 % más.', coste: { madera: 300, hierro: 120, oro: 300 }, tiempo: 90, era: 3 },
  aerodromos: { rama: 'aviacion', nombre: 'Aeródromos', desc: 'Pistas y mástiles de amarre: tus unidades voladoras se entrenan un 50 % más rápido.', coste: { madera: 400, hierro: 250, carbon: 150, oro: 500 }, tiempo: 120, era: 4, requiere: 'globos' },
  escuadrillas: { rama: 'aviacion', nombre: 'Escuadrillas de latón', desc: 'Blindaje de latón y formación en escuadrilla: tus unidades voladoras reciben un 30 % menos de daño.', coste: { laton: 300, acero: 150, oro: 800 }, tiempo: 160, era: 5, requiere: 'aerodromos' },
  // v0.99.10: avances que DESBLOQUEAN edificios y tropas (antes salían solos)
  torsion: { rama: 'militar', nombre: 'Torsión', desc: 'Cuerdas de tendón trenzadas: desbloquea la Ballesta pesada y el Ballestero.', coste: { madera: 200, hierro: 40, oro: 120 }, tiempo: 60, era: 2, requiere: 'formacion' },
  antiaereo: { rama: 'militar', nombre: 'Defensa antiaérea', desc: 'Garfios, redes y vigías: tus torres y ballestas hacen un 50 % más de daño a lo que vuela (pterodáctilos, wyverns, globos y aeronaves).', coste: { madera: 300, hierro: 100, oro: 250 }, tiempo: 90, era: 2, requiere: 'torsion' },
  polvora: { rama: 'militar', nombre: 'Pólvora negra', desc: 'Desbloquea el Cañón de vapor, el Granadero y el Mosquetero.', coste: { hierro: 200, carbon: 100, oro: 350 }, tiempo: 120, era: 3, requiere: 'torsion' },
  fusiles: { rama: 'militar', nombre: 'Fusiles estriados', desc: 'Desbloquea el Fusilero y la Artillería.', coste: { hierro: 300, acero: 100, oro: 500 }, tiempo: 150, era: 4, requiere: 'polvora' },
  fosos_hondos: { rama: 'ingenieria', nombre: 'Fosos hondos', desc: 'Fosos más profundos y murallas lisas: los escaladores tardan un 60 % más en trepar.', coste: { madera: 200, piedra: 300, oro: 150 }, tiempo: 75, era: 2, requiere: 'albanileria' },
  electricidad: { rama: 'ingenieria', nombre: 'Electricidad', desc: 'Bobinas y pilas de latón: desbloquea la Torre tesla y el Autómata.', coste: { cobre: 200, laton: 120, oro: 400 }, tiempo: 130, era: 3, requiere: 'fundicion' },
  mecanica: { rama: 'ingenieria', nombre: 'Mecánica de precisión', desc: 'Engranajes de acero: desbloquea el Mecha de vapor.', coste: { acero: 200, laton: 200, oro: 600 }, tiempo: 160, era: 4, requiere: 'electricidad' },
  banca: { rama: 'economia', nombre: 'Banca', desc: 'Letras de cambio y cajas fuertes: desbloquea el Banco.', coste: { piedra: 300, oro: 700 }, tiempo: 140, era: 4, requiere: 'gremios' },
  dramaturgia: { rama: 'sociedad', nombre: 'Dramaturgia', desc: 'Obras y comedias: desbloquea el Teatro.', coste: { madera: 100, oro: 100 }, tiempo: 40, era: 1 },
  ley: { rama: 'sociedad', nombre: 'Código de leyes', desc: 'Leyes escritas y alguaciles: desbloquea la Comisaría.', coste: { madera: 120, piedra: 80, oro: 120 }, tiempo: 50, era: 1, requiere: 'dramaturgia' },
  medicina: { rama: 'sociedad', nombre: 'Medicina', desc: 'Remedios de hierbas y cirujanos: desbloquea el Hospital.', coste: { madera: 150, comida: 150, oro: 200 }, tiempo: 70, era: 2, requiere: 'ley' },
  // v0.99.289: ERA DEL ÉTER (mejoras de verdad, se suman a las de los grandes árboles)
  motores_eter: { rama: 'ingenieria', nombre: 'Motores de éter', desc: 'Grúas y montacargas movidos por éter: las obras van un 20 % más rápido.', coste: { acero: 250, laton: 200, eter: 60, oro: 700 }, tiempo: 160, era: 5, requiere: 'mecanica', ef: { obras: 0.2 } },
  telegrafo_eter: { rama: 'arcano', nombre: 'Telégrafo de éter', desc: 'Los sabios del reino se hablan al instante: la investigación va un 20 % más rápido y el reino gana +4 de felicidad.', coste: { cobre: 300, laton: 200, eter: 80, oro: 800 }, tiempo: 170, era: 5, requiere: 'eter_arcano', ef: { investigacion: 0.2, felicidad: 4 } },
  acorazado_eter: { rama: 'militar', nombre: 'Blindaje de éter', desc: 'Placas cargadas de éter para los soldados: +12 % de ataque de tus tropas y +60 de vida del Rey.', coste: { acero: 350, eter: 100, oro: 900 }, tiempo: 180, era: 5, requiere: 'fusiles', ef: { tropas_ataque: 0.12, rey_vida: 60 } },
  bolsa_eter: { rama: 'economia', nombre: 'Bolsa del éter', desc: 'Cotizaciones por tubo neumático: +12 % de impuestos y +5 % en las ventas.', coste: { laton: 250, eter: 60, oro: 1000 }, tiempo: 160, era: 5, requiere: 'banca', ef: { impuestos: 0.12, venta: 0.05 } },
  invernaderos_eter: { rama: 'economia', nombre: 'Invernaderos de éter', desc: 'Lámparas de éter sobre los cultivos: +15 % de comida y +5 % de todos los recursos.', coste: { madera: 400, laton: 150, eter: 60, oro: 700 }, tiempo: 150, era: 5, requiere: 'bolsa_eter', ef: { comida: 0.15, recurso: 0.05 } },
  sueros_eter: { rama: 'bestias', nombre: 'Sueros de éter', desc: 'Tónicos para las bestias de guerra: +20 % de vida de tus bestias y +8 % de captura.', coste: { comida: 400, eter: 80, oro: 700 }, tiempo: 150, era: 5, requiere: 'bardas', ef: { vida_bestias: 0.2, captura: 0.08 } },
  // v0.99.289: ERA POLAR (se aprenden al llegar al continente helado)
  calderas_polares: { rama: 'ingenieria', nombre: 'Calderas polares', desc: 'Calderas que no se hielan: las obras van otro 20 % más rápido y se recoge un 8 % más de todo.', coste: { acero: 400, laton: 300, eter: 120, oro: 1200 }, tiempo: 200, era: 5, requiere: 'motores_eter', polar: true, ef: { obras: 0.2, recurso: 0.08 } },
  brujula_aurora: { rama: 'navegacion', nombre: 'Brújula de la aurora', desc: 'Guía por las luces del cielo: tu Rey va un 12 % más rápido y tu barco un 20 %.', coste: { laton: 300, eter: 100, oro: 1000 }, tiempo: 180, era: 5, requiere: 'helice', polar: true, ef: { rey_vel: 0.12, barco: 0.2 } },
  forja_hielo: { rama: 'militar', nombre: 'Forja del hielo eterno', desc: 'Armas templadas en hielo que nunca se funde: +15 % de ataque de tus tropas y +6 de ataque del Rey.', coste: { acero: 500, eter: 150, oro: 1400 }, tiempo: 220, era: 5, requiere: 'acorazado_eter', polar: true, ef: { tropas_ataque: 0.15, rey_ataque: 6 } },
  rutas_banquisa: { rama: 'economia', nombre: 'Rutas de la banquisa', desc: 'Caravanas en trineo entre los pueblos del norte: +15 % de impuestos y +8 % en las ventas.', coste: { madera: 500, laton: 200, eter: 80, oro: 1200 }, tiempo: 200, era: 5, requiere: 'invernaderos_eter', polar: true, ef: { impuestos: 0.15, venta: 0.08 } },
  pesca_polar: { rama: 'bestias', nombre: 'Domadores del polo', desc: 'Lo que se aprende de mamuts y osos blancos: +25 % de vida de tus bestias, +10 % de captura y +10 % de comida.', coste: { comida: 600, eter: 100, oro: 1000 }, tiempo: 200, era: 5, requiere: 'sueros_eter', polar: true, ef: { vida_bestias: 0.25, captura: 0.1, comida: 0.1 } },
  saber_antiguos: { rama: 'arcano', nombre: 'Saber de los Antiguos', desc: 'Lo que guardan las ruinas del continente helado: la investigación va un 25 % más rápido, +6 de felicidad y +80 de vida del Rey.', coste: { laton: 300, eter: 200, oro: 1500 }, tiempo: 240, era: 5, requiere: 'telegrafo_eter', polar: true, ef: { investigacion: 0.25, felicidad: 6, rey_vida: 80 } },
};
export const ORDEN_TEC: IdTec[] = Object.keys(TEC) as IdTec[];
for (const id of ORDEN_TEC) if (TEC[id].ef) AR.EF_TEC[id] = TEC[id].ef!; // v0.99.289: los grandes árboles suman estos efectos

/** Estado de investigación guardado dentro de la economía. */
export interface Investigacion { hechas: IdTec[]; actual: { id: IdTec; t: number } | null; /** v0.99.495 (H505): lo que se investigará después; se cobra al empezar, no al apuntarlo */ cola?: IdTec[] }
export const COLA_MAX = 3;
export function inv(e: Economia): Investigacion {
  e.tec ??= { hechas: [], actual: null };
  return e.tec as Investigacion;
}
export const tiene = (e: Economia, id: IdTec) => !!e.tec?.hechas.includes(id);

/** Motivo por el que no se puede investigar (o null). No mira si alcanza el dinero. */
export function motivoNoInvestigar(e: Economia, id: IdTec, eraActual: number, hayBiblioteca: boolean): string | null {
  const d = TEC[id], s = inv(e);
  if (!hayBiblioteca) return 'Necesitas una Biblioteca terminada.';
  if (s.hechas.includes(id)) return 'Ya lo has investigado.';
  if (s.actual) return `Ya estás investigando ${TEC[s.actual.id].nombre}.`;
  if (d.requiere && !s.hechas.includes(d.requiere)) return `Antes: ${TEC[d.requiere].nombre}.`;
  if (d.era > eraActual) return `Llega en la era ${d.era}.`;
  if (d.polar && !e.saber?.polar) return 'Llega en la Era Polar (en el continente helado).';
  return null;
}
/** Empieza a investigar (cobra). Devuelve false si no se puede o no alcanza. */
export function empezar(e: Economia, id: IdTec, eraActual: number, hayBiblioteca: boolean, pagar: (c: Coste) => boolean) {
  if (motivoNoInvestigar(e, id, eraActual, hayBiblioteca)) return false;
  if (!pagar(TEC[id].coste)) return false;
  const s = inv(e); s.actual = { id, t: TEC[id].tiempo }; if (s.cola?.includes(id)) s.cola = s.cola.filter((x) => x !== id);
  return true;
}
/** Por qué no se puede apuntar para después. Vale uno que pida otro que esté en marcha o antes en la cola. */
export function motivoNoApuntar(e: Economia, id: IdTec, eraActual: number, hayBiblioteca: boolean): string | null {
  const s = inv(e), cola = s.cola ?? [], q = TEC[id].requiere;
  if (cola.includes(id) || s.actual?.id === id) return 'Ya está apuntado.';
  if (cola.length >= COLA_MAX) return `La cola está llena (${COLA_MAX}). Toca uno apuntado para quitarlo.`;
  const no = motivoNoInvestigar({ ...e, tec: { hechas: q && (s.actual?.id === q || cola.includes(q)) ? [...s.hechas, q] : s.hechas, actual: null } }, id, eraActual, hayBiblioteca);
  return no;
}
/** Apunta un avance para después o, si ya lo estaba, lo quita (con los que lo pedían). */
export function alternarCola(e: Economia, id: IdTec, eraActual: number, hayBiblioteca: boolean): 'apuntado' | 'quitado' | null {
  const s = inv(e), cola = s.cola ?? [];
  if (cola.includes(id)) { s.cola = limpiar(s, cola.filter((x) => x !== id)); return 'quitado'; }
  if (motivoNoApuntar(e, id, eraActual, hayBiblioteca)) return null;
  s.cola = [...cola, id]; return 'apuntado';
}
/** deja solo lo que aún tiene sentido: sin hechos, sin repetidos y con lo que piden antes que ellos */
function limpiar(s: Investigacion, cola: IdTec[]): IdTec[] {
  const l: IdTec[] = [];
  for (const id of cola) { const q = TEC[id]?.requiere; if (TEC[id] && !l.includes(id) && !s.hechas.includes(id) && s.actual?.id !== id && (!q || s.hechas.includes(q) || s.actual?.id === q || l.includes(q))) l.push(id); }
  return l.slice(0, COLA_MAX);
}
/** Si no hay nada en marcha, empieza el primero de la cola que se pueda pagar. Devuelve cuál. */
export function seguirCola(e: Economia, eraActual: number, hayBiblioteca: boolean, pagar: (c: Coste) => boolean): IdTec | null {
  const s = e.tec as Investigacion | undefined; if (!s?.cola?.length || s.actual) return null;
  s.cola = limpiar(s, s.cola);
  for (const id of s.cola) if (empezar(e, id, eraActual, hayBiblioteca, pagar)) { s.cola = s.cola.filter((x) => x !== id); return id; }
  return null;
}
/** Avanza la investigación; devuelve el avance terminado, si lo hay. Con más niveles de Biblioteca va más rápido. */
export function avanzar(e: Economia, dt: number, nivelBiblioteca: number): IdTec | null {
  const s = e.tec as Investigacion | undefined;
  if (!s?.actual || nivelBiblioteca <= 0) return null;
  s.actual.t -= dt * (1 + 0.25 * (nivelBiblioteca - 1));
  if (s.actual.t > 0) return null;
  const id = s.actual.id;
  s.hechas.push(id);
  s.actual = null;
  return id;
}

// ---------------- efectos ----------------
/** Multiplicador extra de producción de un recurso. */
export function bonoRecurso(e: Economia, r: Recurso) {
  let m = tiene(e, 'gremios') ? 0.1 : 0;
  if (r === 'comida' && tiene(e, 'rotacion')) m += 0.2;
  if (r === 'madera' && tiene(e, 'astilleros')) m += 0.1;
  if (r === 'comida') m += GR.comidaExtra(e) + MV.comidaExtra(e); // v0.86: gremio de granjeros; v0.88: jardines
  if ((r === 'cobre' || r === 'laton' || r === 'acero') && tiene(e, 'alquimia')) m += 0.15; // v0.81
  if (r === 'comida' || r === 'madera' || r === 'piedra') m += RR.bono(e.recetario, r); // v0.93: recetario del reino
  return m + HB.recurso(e, r) + IG.recurso(e, r) + AR.ef(e, 'recurso') + (r === 'comida' ? AR.ef(e, 'comida') : 0); // v0.99.10: habilidad del Rey; v0.99.15: ingenios del Confín
}
/** v0.82: rama Aviación: multiplicadores para tus unidades voladoras (combate.ts) */
export const aire = (e: Economia) => ({ ataque: tiene(e, 'globos') ? 1.25 : 1, entreno: tiene(e, 'aerodromos') ? 1.5 : 1, armadura: tiene(e, 'escuadrillas') ? 0.7 : 1 });
/** v0.81: rama Arcano */
export const ritmoInvestigacion = (e: Economia) => (tiene(e, 'eter_arcano') ? 1.3 : 1) * MV.investigacionExtra(e) * HB.investigacion(e) * IG.investigacion(e) * (1 + AR.ef(e, 'investigacion') + AZ.ef(e, 'saber'));
export const reparaRunas = (e: Economia) => (tiene(e, 'runas') ? { calma: 4, mult: 3 } : { calma: 8, mult: 1 });
export const bonoImpuestos = (e: Economia) => (tiene(e, 'contabilidad') ? 0.2 : 0) + HB.impuestos(e) + IG.impuestos(e) + AR.ef(e, 'impuestos') + AZ.ef(e, 'impuestos');
export const ritmoObras = (e: Economia) => (tiene(e, 'albanileria') ? 1.25 : 1) * GR.ritmoObras(e) * (1 + RR.bono(e.recetario, 'obras')) * HB.obras(e) * IG.obras(e) * (1 + AR.ef(e, 'obras'));
export const bonoAtaqueTec = (e: Economia) => (tiene(e, 'formacion') ? 0.1 : 0) + GR.ataqueExtra(e) + MV.ataqueExtra(e) + HB.ataqueTropas(e) + IG.ataqueTropas(e) + AR.ef(e, 'tropas_ataque');
export const ventaMercado = (e: Economia) => (tiene(e, 'gremios') ? 0.65 : 0.5) + GR.ventaExtra(e) + MV.ventaExtra(e) + HB.venta(e) + AR.ef(e, 'venta');
export const plazasExtraCriadero = (e: Economia) => (tiene(e, 'doma') ? 2 : 0);
export const ritmoHuevos = (e: Economia) => (tiene(e, 'cria') ? 1 / 0.7 : 1);
export const vidaBestias = (e: Economia) => (tiene(e, 'bardas') ? 1.25 : 1) * HB.vidaBestias(e) * (1 + AR.ef(e, 'vida_bestias'));
export const velocidadRey = (e: Economia) => (tiene(e, 'cartografia') ? 1.15 : 1) * GR.velocidadRey(e) * HB.velocidad(e) * IG.velocidad(e) * (1 + AR.ef(e, 'rey_vel'));

/** Mejoras de seguridad minera hechas (0-3): reducen los choques con cuevas. */
export const seguridadMinera = (e: Economia) => (['apuntalado', 'sondeo', 'ventilacion'] as IdTec[]).filter((t) => tiene(e, t)).length;

/** v0.99.10: Defensa antiaérea y Fosos hondos (combate.ts) */
export const antiaereo = (e: Economia) => (tiene(e, 'antiaereo') ? 1.5 : 1);
export const trepaExtra = (e: Economia) => (tiene(e, 'fosos_hondos') ? 1.6 : 1);

/** v0.99.10: avances nuevos que cierran cosas que antes salían solas. Para no bloquear partidas guardadas,
 *  se regalan si ya tienes lo que desbloquean o si tu era ya pasó la del avance. */
export const ABRE: Partial<Record<IdTec, string[]>> = {
  torsion: ['ballesta', 'ballestero'], polvora: ['canon', 'granadero', 'mosquetero'], fusiles: ['fusilero', 'artilleria'],
  electricidad: ['tesla', 'automata'], mecanica: ['mecha'], banca: ['banco'], dramaturgia: ['teatro'], ley: ['comisaria'], medicina: ['hospital'],
};
export function migrar(e: Economia, era: number, tieneAlgo: (tipo: string) => boolean): IdTec[] {
  const s = inv(e), dados: IdTec[] = [];
  const dar = (id: IdTec) => { if (s.hechas.includes(id)) return; const r = TEC[id].requiere; if (r) dar(r); s.hechas.push(id); dados.push(id); };
  for (const id of Object.keys(ABRE) as IdTec[]) if (era > TEC[id].era || ABRE[id]!.some(tieneAlgo)) dar(id);
  return dados;
}
