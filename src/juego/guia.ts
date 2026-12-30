// Guía de primeros pasos: objetivos en orden. Sin DOM.
// v0.45 (regla del usuario: «nada sale de la nada»): la guía YA NO DA RECOMPENSAS; solo enseña.
import { ef, LLEVA_MIASMA } from './arboles';
import type { Economia, Ciudad, TipoEd } from './economia';
import { activo, CASTILLO, ERAS } from './economia';

export interface Contexto { ciudad: Ciudad | null; eco: Economia; soldados: number; hordasSuperadas: number; campamentos: number; capturas?: number; crias?: number; nivelRey?: number; navegado?: boolean; reliquias?: number; /** false = no hay ningún campamento al que ir andando */ hayCampamento?: boolean;
  /** v0.99.494: tiene esposa o hijos */ respaldo?: boolean; /** jefes de mazmorra vencidos */ jefes?: number; clanes?: number; maravillas?: number; coronado?: boolean; victoria?: boolean;
  /** v0.99.501 (H070): vecinos que faltan para que se abra un edificio (0: abierto; Infinity: es de otra era) */ faltan?: (t: TipoEd) => number }
export interface Paso { id: string; titulo: string; texto: string; hecho: (c: Contexto) => boolean }
export interface EstadoGuia { paso: number; oculta: boolean; /** H070: los de más adelante ya cumplidos o dejados, y el que se enseña si el que toca aún no se puede hacer */ fuera?: string[]; ve?: string; /** versión de la lista de pasos (el paso se guarda por su número) */ v?: number }

const tiene = (c: Contexto, t: TipoEd, terminado = true) => c.eco.edificios.some((b) => b.tipo === t && (!terminado || activo(b)));

export const PASOS: Paso[] = [
  { id: 'fundar', titulo: 'Funda tu ciudad', texto: 'Aún no hay Rey: pulsa «Elegir sitio» (X) y coloca tu castillo en un terreno llano (pradera, sabana o bosque). El Rey aparecerá al confirmar.', hecho: (c) => !!c.ciudad },
  { id: 'casa', titulo: 'Construye una casa', texto: 'Pulsa B, elige la Casa y colócala dentro del círculo dorado. En cada una vive una familia de 2 adultos y 2 niños. Más casas = más ciudadanos e impuestos.', hecho: (c) => tiene(c, 'casa') },
  { id: 'granja', titulo: 'Construye una granja', texto: 'Tu gente necesita comer. Ponla en pradera o sabana: el porcentaje verde indica el rendimiento.', hecho: (c) => tiene(c, 'granja') },
  { id: 'aserradero', titulo: 'Construye un aserradero', texto: 'La madera se acaba pronto. Colócalo junto al bosque y elige sus parcelas: los árboles que ya hay cuentan, y en las vacías puedes plantar.', hecho: (c) => tiene(c, 'aserradero') },
  { id: 'cuartel', titulo: 'Levanta un cuartel', texto: 'Los saurios atacarán tu ciudad. El cuartel entrena soldados.', hecho: (c) => tiene(c, 'cuartel') },
  { id: 'soldados', titulo: 'Entrena 3 soldados', texto: 'Haz clic en el cuartel y entrena lanceros. Cada soldado sale de tu población.', hecho: (c) => c.soldados >= 3 },
  // mientras llega la primera horda (minuto 30), el castillo: así no se espera mirando
  { id: 'ofrenda', titulo: 'Mejora el castillo a nivel 2', texto: 'Además de recursos, cada mejora del castillo pide una ofrenda de minerales. Pica con el Rey (E junto a las vetas de las rocas) y mira la lista en el panel del castillo: ✔ lo que ya tienes, ✘ lo que falta.', hecho: (c) => (c.ciudad?.nivel ?? 1) >= 2 },
  { id: 'horda', titulo: 'Sobrevive a la primera horda', texto: 'Mira la cuenta atrás «Horda», arriba. Pulsa G para que el ejército defienda la ciudad; una torre de vigía ayuda mucho.', hecho: (c) => c.hordasSuperadas >= 1 },
  { id: 'campamento', titulo: 'Arrasa un campamento saurio', texto: 'Sal a explorar con tu ejército (G: seguir al Rey). Los campamentos dan botín.', hecho: (c) => c.campamentos >= 1 || c.hayCampamento === false },
  { id: 'bestia', titulo: 'Captura una bestia salvaje', texto: 'Construye un Criadero de reptiles y busca un nido de raptores en la pradera: son los únicos que puede domar un Rey de nivel 2. Las demás bestias piden más nivel y su propia casa, y las grandes te matan en unos pocos golpes. Debilita a una bestia hasta que quede agotada y pulsa E junto a ella. Luego pulsa M para montarla.', hecho: (c) => (c.capturas ?? 0) >= 1 },
  // v1.0: el tutorial sigue con lo de las fases avanzadas
  { id: 'rey3', titulo: 'Sube a tu Rey a nivel 3', texto: 'Tu Rey gana experiencia con cada enemigo abatido. Pulsa Y para verle: equipo, héroes, aspecto y linaje. A nivel 3 aprende el grito de guerra (T o el botón 📣).', hecho: (c) => (c.nivelRey ?? 1) >= 3 },
  { id: 'era2', titulo: 'Entra en la Era del Hierro', texto: 'Construye la Plaza, sube el castillo a nivel 3 y pulsa en ella «Avanzar a la Era del Hierro»: llegan herrerías, espadachines, murallas, el Puerto y la primera mina de hierro.', hecho: (c) => (c.eco.era ?? 1) >= 2 },
  { id: 'investigar', titulo: 'Investiga un avance', texto: 'Construye la Biblioteca (pide mercado y castillo de nivel 2), ábrela y elige un avance del árbol tecnológico. Se investiga solo mientras juegas.', hecho: (c) => (c.eco.tec?.hechas.length ?? 0) >= 1 },
  { id: 'reliquia', titulo: 'Encuentra una reliquia', texto: 'Busca ruinas antiguas por el mapa (columnas rotas), vence a sus guardianes y llévate su reliquia. Los jefes de mundo guardan las mejores.', hecho: (c) => (c.reliquias ?? 0) >= 1 },
  // v0.99.494 (H502): en el orden en que se puede hacer de verdad, y con meta hasta el final de la partida
  { id: 'boda', titulo: 'Asegura la dinastía', texto: 'Si el Rey muere sin esposa ni hijos, se acaba la partida. Con 25 vecinos ya puede cortejar a una dama: cásale y ten hijos.', hecho: (c) => c.respaldo === true },
  { id: 'castillo5', titulo: 'Sube el castillo a nivel 5', texto: 'Más territorio, más vivienda y más sitio para guardar. Abre el castillo y mira qué pide la siguiente mejora.', hecho: (c) => (c.ciudad?.nivel ?? 1) >= 5 },
  { id: 'cria', titulo: 'Incuba un huevo', texto: 'Construye un Criadero de reptiles: sin él no se puede coger un huevo. Luego coge uno de un nido de raptores (E) y empóllalo en una Incubadora de vapor. Las crías pueden salir raras o legendarias.', hecho: (c) => (c.crias ?? 0) >= 1 },
  { id: 'navegar', titulo: 'Hazte a la mar', texto: 'Investiga «Astilleros», construye un Puerto tocando el agua y camina con tu Rey hacia el mar: zarpa con las tropas que le siguen. En las islas hay tesoros.', hecho: (c) => !!c.navegado },
  { id: 'era3', titulo: 'Entra en la Era del Vapor', texto: 'Sube el castillo a nivel 6, levanta una herrería y avanza desde la Biblioteca: llegan los mosquetes, los autómatas y las forjas de vapor.', hecho: (c) => (c.eco.era ?? 1) >= 3 },
  { id: 'mazmorra', titulo: 'Vence al jefe de una mazmorra', texto: 'Entra en una mazmorra con tu Rey, busca la llave y abre la sala del guardián. Lleva curas: dentro no hay quien te ayude.', hecho: (c) => (c.jefes ?? 0) >= 1 },
  { id: 'clan1', titulo: 'Arrasa la fortaleza de un clan', texto: 'Cada clan que te ataca tiene su fortaleza. Ve con un buen ejército y máquinas de asedio: si cae, ese clan no vuelve a mandar hordas.', hecho: (c) => (c.clanes ?? 0) >= 1 },
  { id: 'era4', titulo: 'Entra en la Era Industrial', texto: 'Sube el castillo a nivel 9, ten una forja de vapor y avanza desde la Biblioteca: llegan los fusiles, las fábricas y los tanques.', hecho: (c) => (c.eco.era ?? 1) >= 4 },
  // v0.99.495 (E054): obligatoria: sin ella la Llama no se captura. Quien ya tiene la Llama o ha pasado de era se lo salta
  { id: 'mascara', titulo: 'Hazte la Máscara de éter', texto: 'Hace falta para capturar la Llama de llamas, que pide la Era del Éter. Con «Casco de vapor» tu barco llega a las islas del oeste: limpia criptas (saber arcano) y santuarios (saber antiguo). Sin barco también se puede: los jefes de la Cripta olvidada y del Templo de la Sierpe dan saber cada vez, y más en las más peligrosas. Si tu ciudad está lejos del agua, haz el puerto en una colonia. Luego apréndela en el Árbol del Saber, rama del Mar.', hecho: (c) => !!ef(c.eco, 'mascara') || c.eco.llamaLlamas === true || (c.eco.era ?? 1) >= 5 },
  { id: 'llama', titulo: 'Captura una Llama de llamas', texto: 'La pide la Era del Éter. Solo vive en el Claro de las Llamas Rosas, en las Tierras Reinadas, muy lejos al este. Pide un Rey de nivel 19, un Nido de dragones y la Casa del domador: tenlo todo antes de ir. ' + LLEVA_MIASMA + ' Si se suelta, la próxima vez es más fácil.', hecho: (c) => c.eco.llamaLlamas === true || (c.eco.era ?? 1) >= 5 },
  { id: 'maravilla', titulo: 'Construye una maravilla', texto: 'El Fósil Sagrado, el Coloso de Latón, el Gran Reloj o el Faro de Éter. Hace falta una para coronarte Emperador.', hecho: (c) => (c.maravillas ?? 0) >= 1 },
  { id: 'era5', titulo: 'Entra en la Era del Éter', texto: 'Es la última era. Sube el castillo a nivel 12, ten una fábrica y una Llama de llamas, y avanza desde la Biblioteca.', hecho: (c) => (c.eco.era ?? 1) >= 5 },
  { id: 'corona', titulo: 'Corónate Emperador', texto: 'Pide el castillo a nivel 15, una maravilla y tres clanes arrasados. Abre el panel del Rey (Y) y entra en «El final».', hecho: (c) => !!c.coronado },
  { id: 'rey_saurio', titulo: 'Vence al Rey Saurio', texto: 'Es la batalla final: tres fases contra todas sus tribus. Repara murallas, llena el cuartel y desafíale desde «El final», en el panel del Rey (Y).', hecho: (c) => !!c.victoria },
];

/** v0.99.501 (H070): lo que abre la población o la era y cada objetivo necesita. Los que no están se pueden hacer siempre. `castillo`: el nivel al que hay que llegar, con lo que piden sus mejoras. */
const PIDE: Record<string, { era?: number; ed?: TipoEd[]; castillo?: number; vecinos?: number }> = {
  era2: { ed: ['plaza'], castillo: ERAS[1].castillo }, investigar: { ed: ['mercado', 'biblioteca'] }, boda: { vecinos: 25 }, castillo5: { era: 2, castillo: 5 }, cria: { ed: ['criadero', 'incubadora'] }, navegar: { ed: ['puerto'] },
  era3: { era: 2, ed: ['biblioteca', ERAS[2].requiere!], castillo: ERAS[2].castillo }, mazmorra: { era: 3 }, clan1: { era: 3 }, era4: { era: 3, ed: ['biblioteca', ERAS[3].requiere!], castillo: ERAS[3].castillo },
  mascara: { era: 4 }, llama: { era: 4 }, maravilla: { ed: ['fosil'] }, era5: { era: 4, ed: ['biblioteca', ERAS[4].requiere!], castillo: ERAS[4].castillo }, corona: { era: 5 }, rey_saurio: { era: 5 },
};
/** Los edificios que un objetivo necesita y aún no se han abierto, con los vecinos que faltan (el que más tarda, primero). */
export function cerrados(id: string, c: Contexto): { ed: TipoEd; n: number }[] {
  const p = PIDE[id]; if (!p || !c.faltan) return [];
  const l = new Set(p.ed); for (let n = c.ciudad?.nivel ?? 1; n < (p.castillo ?? 0); n++) for (const t of CASTILLO[n].req?.ed ?? []) l.add(t);
  return [...l].filter((t) => !tiene(c, t, false)).map((ed) => ({ ed, n: c.faltan!(ed) })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n);
}
/** 0: se puede ir haciendo; si no, los vecinos que faltan (Infinity: hace falta otra era). */
export function espera(id: string, c: Contexto): number {
  const p = PIDE[id]; if (!p) return 0; if (p.era && (c.eco.era ?? 1) < p.era) return Infinity;
  return Math.max(0, p.vecinos ? p.vecinos - c.eco.poblacion : 0, ...cerrados(id, c).map((x) => x.n));
}
const I_LIBRE = PASOS.findIndex((p) => p.id === 'campamento');
/** El objetivo que se enseña: el que toca o, si aún no se puede, el primero que sí (y si ninguno, el que antes se abre). Al abrirse, se vuelve a él. Los de fundar la ciudad van siempre en orden. */
function elegir(g: EstadoGuia, c: Contexto): string | undefined {
  if (terminada(g) || g.paso < I_LIBRE || !espera(PASOS[g.paso].id, c)) return undefined;
  let mejor = g.paso, menos = espera(PASOS[g.paso].id, c);
  for (let i = g.paso + 1; i < PASOS.length && menos > 0; i++) { const p = PASOS[i]; if (g.fuera?.includes(p.id) || p.hecho(c)) continue; const n = espera(p.id, c); if (n < menos) { mejor = i; menos = n; } }
  return mejor === g.paso ? undefined : PASOS[mejor].id;
}
/** El número del objetivo que se enseña ahora. */
export const actual = (g: EstadoGuia): number => { const i = g.ve ? PASOS.findIndex((p) => p.id === g.ve) : -1; return i > g.paso ? i : g.paso; };
/** «Dejarlo»: el que se enseña, no el que espera. */
export function dejar(g: EstadoGuia) { const i = actual(g); if (i === g.paso) g.paso++; else (g.fuera ??= []).push(PASOS[i].id); g.ve = undefined; }

export const nuevaGuia = (): EstadoGuia => ({ paso: 0, oculta: false, v: VERSION_GUIA });
/** Al cambiar el orden de PASOS, subir en uno. 2: metas hasta el final. 3: la Máscara antes de la Llama. */
export const VERSION_GUIA = 3;
/** La guía guardada. Las de antes tenían incubar, navegar y reliquia en los pasos 13 a 15: siguen desde el 13 y lo ya hecho se pasa solo. */
export const cargarGuia = (d: Partial<EstadoGuia>): EstadoGuia => ({ paso: d.v === VERSION_GUIA ? d.paso ?? 0 : d.v === 2 ? (d.paso ?? 0) + ((d.paso ?? 0) > PASOS.findIndex((p) => p.id === 'mascara') ? 1 : 0) : Math.min(d.paso ?? 0, 13), oculta: !!d.oculta, ...(d.fuera?.length ? { fuera: d.fuera } : {}), ...(d.ve ? { ve: d.ve } : {}), v: VERSION_GUIA });
export const terminada = (g: EstadoGuia) => g.paso >= PASOS.length;

/** Los que se pueden dejar: a partir de aquí son salidas y aventuras, no lo básico de la ciudad. */
export const sePuedeDejar = (g: EstadoGuia) => g.paso >= PASOS.findIndex((p) => p.id === 'campamento') && !terminada(g) && PASOS[actual(g)].id !== 'mascara'; // E054: la Máscara es obligatoria
/** Avanza todos los pasos ya cumplidos. Devuelve los completados ahora (para avisar). */
export function comprobar(g: EstadoGuia, c: Contexto): Paso[] {
  const hechos: Paso[] = [];
  const v = actual(g); if (v > g.paso && PASOS[v].hecho(c)) { hechos.push(PASOS[v]); (g.fuera ??= []).push(PASOS[v].id); } // H070: cumplió el que se enseñaba mientras espera el otro
  while (!terminada(g)) { const p = PASOS[g.paso]; if (g.fuera?.includes(p.id)) g.fuera = g.fuera.filter((x) => x !== p.id); else if (p.hecho(c)) hechos.push(p); else break; g.paso++; }
  g.ve = elegir(g, c);
  return hechos;
}

