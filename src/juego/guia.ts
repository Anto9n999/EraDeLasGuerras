// Guía de primeros pasos: objetivos en orden, cada uno con una pequeña recompensa. Sin DOM.
import type { Coste, Economia, Ciudad, TipoEd } from './economia';
import { activo } from './economia';

export interface Contexto { ciudad: Ciudad | null; eco: Economia; soldados: number; hordasSuperadas: number; campamentos: number; capturas?: number; crias?: number; nivelRey?: number; navegado?: boolean; reliquias?: number }
export interface Paso { id: string; titulo: string; texto: string; recompensa: Coste; hecho: (c: Contexto) => boolean }
export interface EstadoGuia { paso: number; oculta: boolean }

const tiene = (c: Contexto, t: TipoEd, terminado = true) => c.eco.edificios.some((b) => b.tipo === t && (!terminado || activo(b)));

export const PASOS: Paso[] = [
  { id: 'fundar', titulo: 'Funda tu ciudad', texto: 'Aún no hay Rey: pulsa «Elegir sitio» (X) y coloca tu castillo en un terreno llano (pradera, sabana o bosque). El Rey aparecerá al confirmar.', recompensa: { madera: 100 }, hecho: (c) => !!c.ciudad },
  { id: 'casa', titulo: 'Construye una casa', texto: 'Pulsa B, elige la Casa y colócala dentro del círculo dorado. Más casas = más ciudadanos e impuestos.', recompensa: { oro: 40, comida: 40 }, hecho: (c) => tiene(c, 'casa') },
  { id: 'granja', titulo: 'Construye una granja', texto: 'Tu gente necesita comer. Ponla en pradera o sabana: el porcentaje verde indica el rendimiento.', recompensa: { madera: 60 }, hecho: (c) => tiene(c, 'granja') },
  { id: 'aserradero', titulo: 'Construye un aserradero', texto: 'La madera se acaba pronto. Colócalo junto al bosque.', recompensa: { piedra: 50 }, hecho: (c) => tiene(c, 'aserradero') },
  { id: 'cuartel', titulo: 'Levanta un cuartel', texto: 'Los saurios atacarán tu ciudad. El cuartel entrena soldados.', recompensa: { comida: 60, oro: 40 }, hecho: (c) => tiene(c, 'cuartel') },
  { id: 'soldados', titulo: 'Entrena 3 soldados', texto: 'Haz clic en el cuartel y entrena lanceros u honderos. Cada soldado sale de tu población.', recompensa: { piedra: 70, madera: 40 }, hecho: (c) => c.soldados >= 3 },
  { id: 'horda', titulo: 'Sobrevive a la primera horda', texto: 'Mira el contador «Próxima horda». Pulsa G para que el ejército defienda la ciudad; una torre de vigía ayuda mucho.', recompensa: { oro: 150, madera: 100, piedra: 100 }, hecho: (c) => c.hordasSuperadas >= 1 },
  { id: 'campamento', titulo: 'Arrasa un campamento saurio', texto: 'Sal a explorar con tu ejército (G: seguir al Rey). Los campamentos dan botín.', recompensa: { oro: 120, hierro: 30 }, hecho: (c) => c.campamentos >= 1 },
  { id: 'bestia', titulo: 'Captura una bestia salvaje', texto: 'Busca un nido (raptores en pradera, basiliscos en desierto…). Debilita a una bestia hasta que quede agotada y pulsa E junto a ella. Luego pulsa M para montarla.', recompensa: { comida: 120, oro: 80 }, hecho: (c) => (c.capturas ?? 0) >= 1 },
  { id: 'cria', titulo: 'Incuba un huevo', texto: 'Coge un huevo de un nido (E), construye una Incubadora de vapor y empóllalo. Las crías pueden salir raras o legendarias.', recompensa: { hierro: 40, oro: 150 }, hecho: (c) => (c.crias ?? 0) >= 1 },
  // v1.0: el tutorial sigue con lo de las fases avanzadas
  { id: 'investigar', titulo: 'Investiga un avance', texto: 'Construye la Biblioteca (pide mercado y castillo de nivel 2), ábrela y elige un avance del árbol tecnológico. Se investiga solo mientras juegas.', recompensa: { oro: 200, piedra: 100 }, hecho: (c) => (c.eco.tec?.hechas.length ?? 0) >= 1 },
  { id: 'rey3', titulo: 'Sube a tu Rey a nivel 3', texto: 'Tu Rey gana experiencia con cada enemigo abatido. Pulsa Y para verle: equipo, héroes, aspecto y linaje. A nivel 3 aprende el grito de guerra (T o el botón 📣).', recompensa: { oro: 200 }, hecho: (c) => (c.nivelRey ?? 1) >= 3 },
  { id: 'era2', titulo: 'Entra en la Era del Hierro', texto: 'En la Biblioteca, «Avanzar a la Era del Hierro»: herrerías, espadachines, murallas, el Puerto…', recompensa: { hierro: 100, oro: 200 }, hecho: (c) => (c.eco.era ?? 1) >= 2 },
  { id: 'navegar', titulo: 'Hazte a la mar', texto: 'Investiga «Astilleros», construye un Puerto tocando el agua y camina con tu Rey hacia el mar: zarpa con las tropas que le siguen. En las islas hay tesoros.', recompensa: { madera: 300, oro: 200 }, hecho: (c) => !!c.navegado },
  { id: 'reliquia', titulo: 'Encuentra una reliquia', texto: 'Busca ruinas antiguas por el mapa (columnas rotas), vence a sus guardianes y llévate su reliquia. Los jefes de mundo guardan las mejores.', recompensa: { oro: 500 }, hecho: (c) => (c.reliquias ?? 0) >= 1 },
];

export const nuevaGuia = (): EstadoGuia => ({ paso: 0, oculta: false });
export const terminada = (g: EstadoGuia) => g.paso >= PASOS.length;

/** Avanza todos los pasos ya cumplidos. Devuelve los completados ahora (para dar la recompensa y avisar). */
export function comprobar(g: EstadoGuia, c: Contexto): Paso[] {
  const hechos: Paso[] = [];
  while (!terminada(g) && PASOS[g.paso].hecho(c)) hechos.push(PASOS[g.paso++]);
  return hechos;
}

export function cobrar(eco: Economia, r: Coste) {
  for (const k of Object.keys(r) as (keyof Coste)[]) eco.rec[k] += r[k] ?? 0;
}
