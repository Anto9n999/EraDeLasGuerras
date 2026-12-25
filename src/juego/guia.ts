// Guía de primeros pasos: objetivos en orden. Sin DOM.
// v0.45 (regla del usuario: «nada sale de la nada»): la guía YA NO DA RECOMPENSAS; solo enseña.
import type { Economia, Ciudad, TipoEd } from './economia';
import { activo } from './economia';

export interface Contexto { ciudad: Ciudad | null; eco: Economia; soldados: number; hordasSuperadas: number; campamentos: number; capturas?: number; crias?: number; nivelRey?: number; navegado?: boolean; reliquias?: number; /** false = no hay ningún campamento al que ir andando */ hayCampamento?: boolean }
export interface Paso { id: string; titulo: string; texto: string; hecho: (c: Contexto) => boolean }
export interface EstadoGuia { paso: number; oculta: boolean }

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
  { id: 'bestia', titulo: 'Captura una bestia salvaje', texto: 'Busca un nido (raptores en pradera, basiliscos en desierto…). Debilita a una bestia hasta que quede agotada y pulsa E junto a ella. Luego pulsa M para montarla.', hecho: (c) => (c.capturas ?? 0) >= 1 },
  // v1.0: el tutorial sigue con lo de las fases avanzadas
  { id: 'rey3', titulo: 'Sube a tu Rey a nivel 3', texto: 'Tu Rey gana experiencia con cada enemigo abatido. Pulsa Y para verle: equipo, héroes, aspecto y linaje. A nivel 3 aprende el grito de guerra (T o el botón 📣).', hecho: (c) => (c.nivelRey ?? 1) >= 3 },
  { id: 'era2', titulo: 'Entra en la Era del Hierro', texto: 'Construye la Plaza, sube el castillo a nivel 3 y pulsa en ella «Avanzar a la Era del Hierro»: llegan herrerías, espadachines, murallas, el Puerto y la primera mina de hierro.', hecho: (c) => (c.eco.era ?? 1) >= 2 },
  { id: 'investigar', titulo: 'Investiga un avance', texto: 'Construye la Biblioteca (pide mercado y castillo de nivel 2), ábrela y elige un avance del árbol tecnológico. Se investiga solo mientras juegas.', hecho: (c) => (c.eco.tec?.hechas.length ?? 0) >= 1 },
  { id: 'cria', titulo: 'Incuba un huevo', texto: 'Coge un huevo de un nido (E), construye una Incubadora de vapor y empóllalo. Las crías pueden salir raras o legendarias.', hecho: (c) => (c.crias ?? 0) >= 1 },
  { id: 'navegar', titulo: 'Hazte a la mar', texto: 'Investiga «Astilleros», construye un Puerto tocando el agua y camina con tu Rey hacia el mar: zarpa con las tropas que le siguen. En las islas hay tesoros.', hecho: (c) => !!c.navegado },
  { id: 'reliquia', titulo: 'Encuentra una reliquia', texto: 'Busca ruinas antiguas por el mapa (columnas rotas), vence a sus guardianes y llévate su reliquia. Los jefes de mundo guardan las mejores.', hecho: (c) => (c.reliquias ?? 0) >= 1 },
];

export const nuevaGuia = (): EstadoGuia => ({ paso: 0, oculta: false });
export const terminada = (g: EstadoGuia) => g.paso >= PASOS.length;

/** Los que se pueden dejar: a partir de aquí son salidas y aventuras, no lo básico de la ciudad. */
export const sePuedeDejar = (g: EstadoGuia) => g.paso >= PASOS.findIndex((p) => p.id === 'campamento') && !terminada(g);
/** Avanza todos los pasos ya cumplidos. Devuelve los completados ahora (para avisar). */
export function comprobar(g: EstadoGuia, c: Contexto): Paso[] {
  const hechos: Paso[] = [];
  while (!terminada(g) && PASOS[g.paso].hecho(c)) hechos.push(PASOS[g.paso++]);
  return hechos;
}

