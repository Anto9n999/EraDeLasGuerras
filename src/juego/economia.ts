// Economía de la ciudad-estado: recursos, edificios, población. Funciones puras (sin DOM) para poder probarlas
// y, más adelante, ejecutarlas en el host de la partida online.
import { conFalta, cuantos, hitos } from './faltaGente';
import { volcanCerca, RADIO_FERTIL, BONO_FERTIL } from './volcanes';
import { pesoCueva } from './cuevaProd';
import { vivienda as PHV } from './puentesHab';
import * as ANX from './anexos';
import { FE_IDS, FE, eraMin, esUnico, coste as costeFe, type IdFe } from './fe50';
import * as PA from './parcelas';
import * as GN from './ganado'; import { COME, comeTropa, conComa } from './racion'; import { COSECHA, cosecha, textoTemporada } from './cosechas';
import * as BA from './bosqueAserradero';
import * as HOG from './hogares';
import { deClave } from './caminos';
import { T, despejar, esDelta, esCanon, BONO_CANON } from '../mundo/mundo';
import * as TC from './tecnologia';
import * as HB from './habilidades';
import * as IG from './confin';
import * as AR from './arboles';
import * as LU from './luces';
import { multProduccion, multAlmacen, bonoVentaMercado, valorEra, bonoTeatro } from './mejorasEra';
import * as MN from './minas';
import * as CF from './confort';
import * as DI from './distritos';
import * as CO from './colonias';
import * as VR from './virrey';
import * as IND from './industria';
import * as TN from './turnos';
import type { Investigacion, IdTec } from './tecnologia';
import * as AZ from './alcazar';

export type Recurso = 'comida' | 'madera' | 'piedra' | 'hierro' | 'carbon' | 'cobre' | 'laton' | 'acero' | 'eter' | 'oro';
export const RECURSOS: Recurso[] = ['comida', 'madera', 'piedra', 'hierro', 'carbon', 'cobre', 'laton', 'acero', 'eter', 'oro'];
/** v0.25: el éter se ve desde la era 5 o si tienes algo. */
export const RECURSOS_ETER: Recurso[] = ['eter'];
/** v0.59: acero, de la Era Industrial (se ve desde la era 4). */
export const RECURSOS_INDUSTRIA: Recurso[] = ['acero'];
/** Los recursos de siempre: los únicos que viajan en caravanas, tributos y saqueos (el servidor solo conoce estos). */
export const RECURSOS_BASE: Recurso[] = ['comida', 'madera', 'piedra', 'hierro', 'oro'];
/** v0.23: recursos del vapor (se enseñan desde la era 3 o si tienes algo). */
/** v0.99.388: el hierro es de la Era del Hierro: en la Tribal todo se hace con madera, piedra y hueso. */
export const RECURSOS_HIERRO: Recurso[] = ['hierro'];
export const RECURSOS_VAPOR: Recurso[] = ['carbon', 'cobre', 'laton'];
export const NOMBRE_RECURSO: Record<Recurso, string> = { comida: 'Comida', madera: 'Madera', piedra: 'Piedra', hierro: 'Hierro', carbon: 'Carbón', cobre: 'Cobre', laton: 'Latón', acero: 'Acero', eter: 'Éter', oro: 'Oro' };
export type Coste = Partial<Record<Recurso, number>>;

export type TipoEd = 'bloque_pisos' | 'mansion' | 'pozo_mina' | 'taller_amuletos' | 'fabrica_bombas' | 'sastreria' | 'taller_real' | 'conserveria_imperial' | 'fabrica_locomotoras' | 'tablonera' | 'ebanisteria' | 'molino_vapor' | 'conservera' | 'laminadora' | 'fabrica_maquinaria' | 'terminal_carga' | 'plataforma_secuoya' | 'fuerte_ladrillo' | 'hilanderia' | 'galeria_comercial' | 'colegio_eter' | 'destileria_eter' | 'jardin_flotante' | 'bastion_nieve' | 'invernadero_termal' | 'banos_termales' | 'forja_ascenso' | 'aeropuerto' | 'santuario_norte' | 'pabellon_princesas' | 'fabrica_automatas' | 'taller_zepelines' | 'casa' | 'granja' | 'aserradero' | 'cantera' | 'mina' | 'almacen' | 'mercado' | 'cuartel' | 'torre' | 'criadero' | 'incubadora'
  | 'biblioteca' | 'herreria' | 'forja' | 'canon' | 'fabrica' | 'banco' | 'hangar' | 'reloj' | 'embajada' | 'fundicion' | 'academia' | 'muralla' | 'puerto'
  | 'mina_carbon' | 'mina_cobre' | 'latoneria' | 'aceria' | 'taller' | 'tesla' | 'estacion' | 'pozo_eter' | 'garaje' | 'trampa' | 'taberna'
  | 'plaza_armas' | 'ayuntamiento' | 'campo_tiro' | 'arsenal' | 'ballesta' | 'foso' | 'gremio' | 'gabinete' | 'laboratorio'
  | 'domador' | 'establo' | 'corral' | 'nido_dragones' | 'trono' | 'puesto' | 'farola' | 'estatua' | 'cuerpo_guardia'
  | 'coloso' | 'fosil' | 'faro' | 'templo' | 'plaza' | 'banos' | 'pesqueria' | 'almejero' | 'mejillonera' | 'ahumadero' | 'langostera' | 'ostreria' | 'algario' | 'universidad' | 'observatorio' | 'fuente' | 'parque' | 'despensa' | 'cochera' | 'teatro' | 'bomberos' | 'comisaria' | 'hospital' | 'central_bomberos' | 'jefatura' | 'hospital_general' | 'mina_yac' | 'colonia' | 'molino' | 'escuela' | 'posada' | 'lavadero' | 'ganaderia' | 'oficina_colonial' | 'astillero' | 'hospicio' | 'vertedero' | 'dique' | 'cementerio' | 'crematorio' | 'puesto_socorro' | 'hospital_militar' | 'monumento' | 'bodega' | 'telar' | 'joyeria' | 'hipodromo' | 'censo' | 'cartografo' | 'casa_fieras' | 'sala_armas' | 'camara_comercio' | 'aduana' | 'refugio' | 'puerta_ciudad' | 'caldera' | 'tuberias' | 'escuela_naval' | 'calabozo' | 'molino_coral' | 'faro_costa' | IdFe;

export interface DefEd {
  nombre: string;
  desc: string;
  coste: Coste;
  obra: number; // segundos
  trabajadores: number;
  produce?: { r: Recurso; porMin: number; terreno: number[]; radio: number; modo: 'fertil' | 'cerca' | 'fijo' };
  vivienda?: number;
  almacen?: number;
  era?: number; // era a partir de la que se puede construir (1 si no se dice)
  unico?: boolean; // solo uno por ciudad (maravillas)
}

// ---------------- Eras ----------------
export interface DefEra { nombre: string; lema: string; coste: Coste; castillo: number; requiere?: TipoEd }
/** ERAS[n - 1] = la era n. Se avanza desde la Biblioteca (de la Tribal se sale desde la Plaza: aún no hay bibliotecas). */
export const ERAS: DefEra[] = [
  { nombre: 'Era Tribal', lema: 'Lanzas, hondas y raptores.', coste: {}, castillo: 1 },
  { nombre: 'Era del Hierro', lema: 'Espadas, ballestas y herrerías.', coste: { madera: 700, piedra: 650, oro: 500 }, castillo: 3, requiere: 'plaza' },
  { nombre: 'Era del Vapor', lema: 'Mosquetes, autómatas y forjas de vapor.', coste: { madera: 800, piedra: 900, hierro: 400, oro: 2500 }, castillo: 6, requiere: 'herreria' },
  { nombre: 'Era Industrial', lema: 'Fusiles, fábricas y tanques de vapor.', coste: { madera: 1200, piedra: 1400, hierro: 900, oro: 8000 }, castillo: 9, requiere: 'forja' },
  { nombre: 'Era del Éter', lema: 'Dirigibles de guerra y dragones mecánicos.', coste: { piedra: 1500, hierro: 1200, acero: 300, oro: 20000 }, castillo: 12, requiere: 'fabrica' },
];
export const eraDe = (e: Economia) => e.era ?? 1;
/** v0.99.514 (U030): los servicios que la ciudad tiene que tener ya para pasar de era. Todos se pueden abrir en la era de la que se sale (lo mira eras.test.ts). */
export const SERVICIOS_ERA: TipoEd[][] = [[], ['almacen', 'cuartel', 'mercado', 'torre', 'despensa'], ['bomberos', 'comisaria', 'hospital', 'escuela', 'cementerio'], ['central_bomberos', 'jefatura', 'hospital_general', 'universidad', 'ayuntamiento'], ['estacion', 'banco', 'hospital_militar', 'vertedero']];
/** el servicio grande vale por el pequeño */
const MAYOR: Partial<Record<TipoEd, TipoEd>> = { bomberos: 'central_bomberos', comisaria: 'jefatura', hospital: 'hospital_general' };
export const tieneServicio = (e: Economia, t: TipoEd) => terminado(e, t) || (!!MAYOR[t] && terminado(e, MAYOR[t]!));
export const faltanServicios = (e: Economia) => (SERVICIOS_ERA[eraDe(e)] ?? []).filter((t) => !tieneServicio(e, t));
/** Motivo por el que aún no se puede pasar a la siguiente era (o null si se puede). */
export function motivoNoEra(e: Economia, ciudad: Ciudad): string | null {
  const n = eraDe(e);
  const sig = ERAS[n];
  if (!sig) return 'Ya estás en la última era.';
  // v0.99.388: en la Tribal decide el consejo de la aldea, en la Plaza (o en la Biblioteca, si la partida ya la tenía)
  const lugares: TipoEd[] = n === 1 ? ['plaza', 'biblioteca'] : ['biblioteca'];
  if (!e.edificios.some((b) => lugares.includes(b.tipo) && activo(b))) return n === 1 ? 'Necesitas una Plaza terminada.' : 'Necesitas una Biblioteca terminada.';
  if (n > 1 && sig.requiere && !e.edificios.some((b) => b.tipo === sig.requiere && activo(b))) return `Necesitas ${DEF[sig.requiere].nombre.toLowerCase()} (de la era actual).`;
  if (n === 4 && e.llamaLlamas === false) return 'Necesitas una Llama de llamas en tu establo: solo vive en un claro escondido de las Tierras Reinadas, el Claro de las Llamas Rosas, y no tiene nidos. Para capturarla hacen falta la Máscara de éter, un Rey de nivel 19, un Nido de dragones y la Casa del domador.'; // v0.99.44
  if (ciudad.nivel < sig.castillo) return `Tu castillo debe ser de nivel ${sig.castillo} (${ERAS[n - 1].nombre}: mejóralo hasta el final).`;
  { const f = faltanServicios(e); if (f.length) return `A tu ciudad le falta${f.length > 1 ? 'n' : ''}: ${f.map((t) => DEF[t].nombre.toLowerCase()).join(', ')}.`; }
  if (!puedePagar(e, sig.coste)) return 'Te faltan recursos.';
  return null;
}
export function avanzarEra(e: Economia, ciudad: Ciudad) {
  if (motivoNoEra(e, ciudad)) return false;
  pagar(e, ERAS[eraDe(e)].coste);
  e.era = eraDe(e) + 1;
  return true;
}
/** Multiplicador de producción: forjas de vapor (+10 % por nivel) y el Gran Reloj (+25 %). */
export function bonoProduccion(e: Economia) {
  let m = 1;
  const vapor = (e.rec.carbon ?? 0) > 0;
  for (const b of e.edificios) if (activo(b)) { if (b.tipo === 'forja' && vapor) m += valorEra('forja', eraDe(e)) * b.nivel; if (b.tipo === 'reloj') m += 0.25; }
  return m;
}
/** Multiplicador de ataque de tus tropas: herrerías (+12 % por nivel, sin pasar de +60 %). */
export function bonoAtaque(e: Economia) {
  let n = 0, aca = 0;
  for (const b of e.edificios) if (activo(b)) { if (b.tipo === 'herreria') n += ANX.nivelArmas(b.nivel, b.anexo); if (b.tipo === 'academia') aca += b.nivel; }
  return 1 + Math.min(5 * valorEra('herreria', eraDe(e)), valorEra('herreria', eraDe(e)) * n) + valorEra('academia', eraDe(e)) * aca + TC.bonoAtaqueTec(e) + (tiene(e, 'coloso') ? 0.2 : 0) + (reliq(e, 'corona_saurio') ? 0.1 : 0) + (e.ataqueMult ?? 0) + AZ.ef(e, 'ataque');
}
/**
 * v0.54: CLASES DE CIUDADANOS. Además de campesinos y obreros, la ciudad tiene ingenieros (talleres, fábricas,
 * garajes, laboratorio, cochera), domadores (criadero, incubadora, domador, establo, corral, nido) y nobles (trono,
 * ayuntamiento, embajada, banco). Cuantos más trabajan, más se nota: los ingenieros cuidan las máquinas (los
 * edificios se gastan menos), los domadores crían (las crías crecen antes) y los nobles administran (más impuestos).
 */
export type Clase = 'ingeniero' | 'domador' | 'noble';
export const CLASE: Partial<Record<TipoEd, Clase>> = {
  taller: 'ingeniero', fabrica: 'ingeniero', garaje: 'ingeniero', laboratorio: 'ingeniero', cochera: 'ingeniero',
  criadero: 'domador', incubadora: 'domador', domador: 'domador', establo: 'domador', corral: 'domador', nido_dragones: 'domador', casa_fieras: 'domador',
  trono: 'noble', ayuntamiento: 'noble', embajada: 'noble', banco: 'noble',
};
/** Cuántos ingenieros, domadores y nobles trabajan ahora (edificios terminados). */
export function contarClases(e: Economia): Record<Clase, number> {
  const n: Record<Clase, number> = { ingeniero: 0, domador: 0, noble: 0 };
  for (const b of e.edificios) {
    const c = CLASE[b.tipo];
    if (!c || !activo(b)) continue;
    n[c] += b.asig !== undefined ? b.asig : Math.round(DEF[b.tipo].trabajadores * (1 + 0.5 * (b.nivel - 1)));
  }
  return n;
}
/** Efectos de las clases: desgaste (multiplicador, ≥0,5), crías (+fracción, ≤0,5) y oro (+fracción, ≤0,25). */
export function efectosClases(e: Economia) {
  const n = contarClases(e);
  return { n, desgaste: 1 - Math.min(0.5, 0.05 * n.ingeniero), crias: Math.min(0.5, 0.05 * n.domador), oro: Math.min(0.25, 0.03 * n.noble) };
}
/** v0.44: impuestos extra del Ayuntamiento (fracción: 0,1 = +10 %). */
export const bonoAyuntamiento = (e: Economia) => (tiene(e, 'ayuntamiento') ? valorEra('ayuntamiento', eraDe(e)) : 0);
/** v0.44: multiplicador de daño de tus tropas a distancia (Campo de tiro). */
export const bonoDistancia = (e: Economia) => 1 + (tiene(e, 'campo_tiro') ? valorEra('campo_tiro', eraDe(e)) : 0);
/** v0.44: multiplicador del daño que reciben tus tropas (Arsenal: 0,9 = −10 %). */
export const armaduraTropas = (e: Economia) => 1 - (tiene(e, 'arsenal') ? valorEra('arsenal', eraDe(e)) : 0) - AZ.ef(e, 'abrigo');
/** v0.46: multiplicador de velocidad de tus caravanas (Gremio de mercaderes). */
export const velGremio = (e: Economia) => (tiene(e, 'gremio') ? valorEra('gremio', eraDe(e)) : 1);
/** v0.46: multiplicador de la duración de pociones y platos (Laboratorio alquímico). */
export const duracionPociones = (e: Economia) => (tiene(e, 'laboratorio') ? valorEra('laboratorio', eraDe(e)) : 1);
/** v0.48: vida extra del Rey por el Salón del Trono. */
export const vidaTrono = (e: Economia) => (tiene(e, 'trono') ? valorEra('trono', eraDe(e)) : 0) + Math.round(AZ.ef(e, 'rey'));
/** v0.26: ¿tiene esta maravilla (u otro edificio) terminada? */
export const tiene = (e: Economia, t: TipoEd) => e.edificios.some((b) => b.tipo === t && activo(b));
/** v0.26: defensa de las maravillas. */
export const defensaMaravillas = (e: Economia) => (tiene(e, 'coloso') ? 150 : 0) + (tiene(e, 'faro') ? 50 : 0) + (reliq(e, 'escama_dragon') ? 100 : 0);
/** v0.26b: ¿tiene esta reliquia? */
export const reliq = (e: Economia, id: string) => !!e.reliquias?.includes(id);
/** v0.26: clima (lo pone la partida cada fotograma; en los tests vale 1). */
let climaComida = 1;
export const ponerClima = (comida: number) => { climaComida = comida; };
export const climaDeComida = () => climaComida;
/** v1.9: invierno y eventos de temporada. `frio` = multiplicador de la leña que gastan las casas (0 = no es invierno). */
let frio = 0, evOro = 1, evAnimo = 0;
export const ponerEstacion = (leña: number, oro = 1, animo = 0) => { frio = leña; evOro = oro; evAnimo = animo; };
/** Madera por minuto que gastan las casas en invierno para calentarse. */
export const LENA_POR_CASA = 0.18; // la mitad que antes: las casas alojan a la mitad de gente
export function lenaInvierno(e: Economia): number {
  if (!frio) return 0;
  let n = 0;
  for (const b of e.edificios) if (b.tipo === 'casa' && b.obra <= 0) n += b.nivel;
  return n * LENA_POR_CASA * frio;
}
export const lenaCasa = (b: Edificio) => (frio && b.tipo === 'casa' ? b.nivel * LENA_POR_CASA * frio : 0);
export const sinLena = (e: Economia) => frio > 0 && lenaInvierno(e) > 0 && e.rec.madera < 1;
/** v0.27: el héroe inventor (producción extra y obras más rápidas); lo pone la partida. */
let heroeProd = 0, heroeObras = 1;
export const ponerInventor = (activo: boolean) => { heroeProd = activo ? 0.12 : 0; heroeObras = activo ? 1.2 : 1; };
/** v0.21: defensa extra de la muralla (+60 por nivel). */
export const defensaMuralla = (e: Economia) => e.edificios.filter((b) => b.tipo === 'muralla' && activo(b)).reduce((a, b) => a + valorEra('muralla', eraDe(e)) * b.nivel, 0);

/** v0.99.97: los 50 edificios de la fe ampliada (fe50.ts), generados desde su tabla. */
const DEF_FE = Object.fromEntries(FE_IDS.map((id) => [id, { nombre: FE[id].nombre, desc: FE[id].desc, coste: costeFe(id), obra: 12 + 4 * eraMin(id), trabajadores: 1, era: eraMin(id), unico: esUnico(id) || undefined }])) as Record<IdFe, DefEd>;
export const DEF: Record<TipoEd, DefEd> = {
  ...DEF_FE,
  casa: { nombre: 'Casa', desc: 'Una familia: 2 adultos y 2 niños. Al subirla de nivel gana una planta para otra familia. Los hijos, cuando se hacen mayores, necesitan su propia casa. Todos pagan impuestos en oro.', coste: { madera: 20 }, obra: 6, trabajadores: 0, vivienda: 4 },
  granja: {
    nombre: 'Granja', desc: 'Produce comida. Rinde más en pradera y sabana. Alrededor le pones los campos, de uno en uno: cuantos más, más cosecha.', coste: { madera: 40 }, obra: 12, trabajadores: 4,
    produce: { r: 'comida', porMin: 16, terreno: [T.PRADERA, T.SABANA, T.ESTEPA], radio: 3, modo: 'fertil' },
  },
  aserradero: {
    nombre: 'Aserradero', desc: 'Corta madera de sus parcelas de árboles. Tú se las pones al lado, casilla a casilla: los leñadores cortan un árbol, replantan y vuelve a crecer. Sin árboles no da nada.', coste: { madera: 50, piedra: 15 }, obra: 14, trabajadores: 4,
    produce: { r: 'madera', porMin: 40, terreno: [T.BOSQUE, T.SELVA], radio: 4, modo: 'cerca' },
  },
  cantera: {
    nombre: 'Cantera', desc: 'Extrae piedra. Necesita colinas o montañas cerca.', coste: { madera: 60 }, obra: 16, trabajadores: 5,
    produce: { r: 'piedra', porMin: 32, terreno: [T.COLINA, T.MONTANA, T.ALTA_MONTANA, T.CUMBRE], radio: 4, modo: 'cerca' },
  },
  mina: {
    nombre: 'Mina de hierro', desc: 'Extrae hierro. Necesita montañas o tierra volcánica cerca.', coste: { madera: 80, piedra: 40 }, obra: 22, trabajadores: 6,
    produce: { r: 'hierro', porMin: 16, terreno: [T.MONTANA, T.ALTA_MONTANA, T.CUMBRE, T.VOLCAN, T.COLINA], radio: 4, modo: 'cerca' },
  },
  almacen: { nombre: 'Almacén', desc: 'Guarda 400 más de cada recurso. El castillo guarda poco: cuando se llena, los transportistas esperan y se deja de producir.', coste: { madera: 60, piedra: 30 }, obra: 15, trabajadores: 2, almacen: 400 },
  mercado: { nombre: 'Mercado', desc: 'Compra y vende recursos a cambio de oro.', coste: { madera: 100, piedra: 60 }, obra: 18, trabajadores: 3 },
  cuartel: { nombre: 'Cuartel', desc: 'Entrena lanceros, honderos y jinetes de raptor. Cada soldado sale de tus vecinos (su casa queda libre para otro) y come ' + conComa(COME.soldado) + ' de comida/min (' + conComa(COME.guerra) + ' en guerra).', coste: { madera: 100, piedra: 60 }, obra: 25, trabajadores: 4 },
  torre: { nombre: 'Torre de vigía', desc: 'Dispara a los enemigos que entran en tu territorio.', coste: { madera: 40, piedra: 70 }, obra: 18, trabajadores: 2 },
  criadero: { nombre: 'Criadero de reptiles', desc: 'Corral para tus bestias: +4 plazas por nivel. Las parejas de la misma especie ponen huevos. Desde aquí se montan y se mandan al ejército.', coste: { madera: 120, piedra: 60, oro: 40 }, obra: 20, trabajadores: 3 },
  incubadora: { nombre: 'Incubadora de vapor', desc: 'Empolla huevos de bestia (90 s). Cada nivel añade un hueco y sube la probabilidad de crías raras y legendarias.', coste: { madera: 80, piedra: 100, hierro: 20 }, obra: 22, trabajadores: 2 },
  embajada: { nombre: 'Embajada', desc: 'Diplomáticos y espías: +2 tratados a la vez por nivel (sin ella, 2) y ves la defensa exacta de los demás reinos (sin ella, aproximada).', coste: { madera: 120, piedra: 80, oro: 80 }, obra: 18, trabajadores: 2, unico: true },
  fundicion: { nombre: 'Fundición', desc: 'Altos hornos: +25 % del hierro de toda la ciudad por nivel.', coste: { madera: 200, piedra: 300, hierro: 50 }, obra: 26, trabajadores: 3, era: 2 },
  academia: { nombre: 'Academia de oficiales', desc: 'Forma oficiales: +8 % de ataque para todo tu ejército por nivel.', coste: { madera: 250, piedra: 250, hierro: 80, oro: 150 }, obra: 28, trabajadores: 3, era: 2, unico: true },
  muralla: { nombre: 'Muralla', desc: 'La puerta fortificada: da defensa y el castillo recibe la mitad de golpes. No cierra la ciudad: para eso traza «Murallas por tramos», en Defensa.', coste: { piedra: 800, madera: 200, hierro: 100 }, obra: 40, trabajadores: 2, era: 2, unico: true },
  mina_carbon: {
    nombre: 'Mina de carbón', desc: 'Saca carbón: lo queman las máquinas de vapor (forjas, fábricas, latonerías). Mejor junto a colinas, montañas o ciénagas. Contamina.', coste: { madera: 300, piedra: 200, hierro: 80 }, obra: 26, trabajadores: 5, era: 3,
    produce: { r: 'carbon', porMin: 14, terreno: [T.COLINA, T.MONTANA, T.ALTA_MONTANA, T.CIENAGA, T.VOLCAN, T.MANGLAR], radio: 4, modo: 'cerca' },
  },
  mina_cobre: {
    nombre: 'Mina de cobre', desc: 'Saca cobre (para el latón). Mejor junto a desiertos, sabanas, colinas o montañas.', coste: { madera: 300, piedra: 200, hierro: 80 }, obra: 26, trabajadores: 5, era: 3,
    produce: { r: 'cobre', porMin: 12, terreno: [T.DESIERTO, T.SABANA, T.COLINA, T.MONTANA, T.ALTA_MONTANA, T.TIERRAS_ROJAS], radio: 4, modo: 'cerca' },
  },
  latoneria: { nombre: 'Latonería', desc: 'Funde cobre con carbón: 8 de latón por minuto y nivel (gasta 8 de cobre y 4 de carbón). Contamina.', coste: { piedra: 400, hierro: 200, cobre: 60 }, obra: 30, trabajadores: 5, era: 3 },
  aceria: { nombre: 'Acería', desc: 'Convertidor de acero: sopla aire en el hierro fundido con carbón. 6 de acero por minuto y nivel (gasta 6 de hierro y 4 de carbón). El acero hace falta para las máquinas de la Era Industrial y del Éter. Contamina.', coste: { piedra: 600, hierro: 400, laton: 80, oro: 400 }, obra: 32, trabajadores: 5, era: 4 },
  taller: { nombre: 'Taller de asedio', desc: 'Taller de las máquinas de asedio: arietes; con sus módulos, catapultas de vapor y luego artillería y obuses. Desde la era del vapor pone filtros: −20 % de contaminación por nivel.', coste: { madera: 300, piedra: 300, hierro: 150, laton: 40 }, obra: 30, trabajadores: 4, era: 2 },
  taberna: { nombre: 'Taberna del Dragón Dormido', desc: 'Cerveza, canciones y rumores: +8 de felicidad por nivel. Una por ciudad.', coste: { madera: 90, oro: 60 }, obra: 12, trabajadores: 1, unico: true },
  // v0.44: edificios del mapa mental (centro, militar y defensa); mejoran con la era (mejorasEra.ts)
  ayuntamiento: { nombre: 'Ayuntamiento', desc: 'Cobra los impuestos con orden: más oro de tus vecinos (sube con la era). Uno por ciudad.', coste: { madera: 200, piedra: 200, oro: 150 }, obra: 24, trabajadores: 2, unico: true },
  plaza_armas: { nombre: 'Plaza de armas', desc: 'Patio donde forma la tropa que defiende la ciudad, sin llenar las calles. Desde aquí se mandan también las rondas. Si se acerca el enemigo, sale a pelear. Se puede andar por encima y hacer varias.', coste: { madera: 50, piedra: 30 }, obra: 12, trabajadores: 0 }, // v0.99.525
  campo_tiro: { nombre: 'Campo de tiro', desc: 'Dianas y prácticas: tus tropas a distancia (honderos, arqueros, ballesteros, mosqueteros…) pegan más. Uno por ciudad.', coste: { madera: 120, piedra: 60, oro: 40 }, obra: 14, trabajadores: 1, unico: true },
  arsenal: { nombre: 'Arsenal', desc: 'Guarda armaduras y escudos para todo el ejército: tus tropas reciben menos daño. Uno por ciudad.', coste: { piedra: 250, hierro: 120, oro: 100 }, obra: 24, trabajadores: 2, unico: true, era: 2 },
  ballesta: { nombre: 'Ballesta pesada', desc: 'Dispara virotes enormes muy lejos: mucho daño a un solo enemigo, pero recarga despacio.', coste: { madera: 150, piedra: 80, hierro: 40 }, obra: 16, trabajadores: 1, era: 2 },
  // v0.46: más edificios del mapa mental
  foso: { nombre: 'Foso', desc: 'Zanja ancha y profunda: los enemigos que la cruzan van mucho más despacio (las torres tienen más tiempo para disparar).', coste: { madera: 30, piedra: 60 }, obra: 10, trabajadores: 0 },
  gremio: { nombre: 'Gremio de mercaderes', desc: 'Organiza las rutas: tus caravanas (mercado, comercio, tributos, regalos) viajan más rápido. Uno por ciudad.', coste: { madera: 180, piedra: 120, oro: 200 }, obra: 22, trabajadores: 2, unico: true },
  gabinete: { nombre: 'Gabinete de inventores', desc: 'Inventores con planos y engranajes: la investigación avanza más rápido. Uno por ciudad.', coste: { madera: 200, piedra: 250, hierro: 120, laton: 40 }, obra: 26, trabajadores: 3, unico: true, era: 3 },
  laboratorio: { nombre: 'Laboratorio alquímico', desc: 'Alambiques y redomas: los efectos de tus pociones y platos duran más. Uno por ciudad.', coste: { madera: 120, piedra: 160, hierro: 40, oro: 120 }, obra: 20, trabajadores: 2, unico: true, era: 2 },
  // v0.48: bestias y salón del trono (mapa mental)
  domador: { nombre: 'Casa del domador', desc: 'Domadores que enseñan a capturar y criar: las capturas salen bien más a menudo y las crías crecen antes. Una por ciudad.', coste: { madera: 140, piedra: 80, oro: 60 }, obra: 18, trabajadores: 2, unico: true },
  establo: { nombre: 'Establo de raptores', desc: 'Cuadras para lagartos: +3 plazas de bestia por nivel y tus lagartos (raptores, basiliscos, iguanas…) son más fuertes como montura y en el ejército. Uno por ciudad.', coste: { madera: 160, piedra: 60, comida: 80 }, obra: 18, trabajadores: 2, unico: true },
  corral: { nombre: 'Corral de dinosaurios', desc: 'Cercado enorme de troncos: +3 plazas de bestia por nivel y tus dinosaurios son más fuertes como montura y en el ejército. Uno por ciudad.', coste: { madera: 260, piedra: 160, comida: 120 }, obra: 24, trabajadores: 3, unico: true },
  nido_dragones: { nombre: 'Nido de dragones', desc: 'Peñasco con nidos de piedra caliente: +3 plazas de bestia por nivel y tus dragones y bestias míticas son más fuertes. Uno por ciudad.', coste: { piedra: 400, hierro: 150, oro: 250 }, obra: 32, trabajadores: 3, unico: true, era: 2 },
  trono: { nombre: 'Salón del Trono', desc: 'Donde el Rey recibe a embajadores y súbditos: el Rey tiene más vida y puedes tener 2 tratados más a la vez. Uno por ciudad.', coste: { madera: 200, piedra: 300, oro: 250 }, obra: 28, trabajadores: 2, unico: true },
  // v0.50: puesto avanzado (mapa mental: territorio)
  puesto: { nombre: 'Puesto avanzado', desc: 'Atalaya fuera de tu territorio (a más de 10 casillas del círculo del castillo): despeja la niebla a su alrededor y el Rey se cura muy deprisa a su lado. Los obreros tienen que llevar allí los materiales. Máximo 2 + tu era.', coste: { madera: 120, piedra: 80 }, obra: 14, trabajadores: 0 },
  trampa: { nombre: 'Trampa de pinchos', desc: 'Pinchos ocultos: hieren a los enemigos que pisan cerca y se rearman solos. Barata y buena contra hordas.', coste: { madera: 40, piedra: 30 }, obra: 8, trabajadores: 0 },
  tesla: { nombre: 'Torre tesla', desc: 'Lanza un rayo que salta entre 3 enemigos a la vez. Defensa de la era del Vapor.', coste: { piedra: 250, hierro: 150, laton: 120 }, obra: 26, trabajadores: 1, era: 3 },
  pozo_eter: {
    nombre: 'Pozo de éter', desc: 'Extrae éter, el fluido azul que mueve las máquinas voladoras. Solo rinde junto a volcanes, cumbres, glaciares o tundra.', coste: { piedra: 600, hierro: 300, laton: 150, oro: 300 }, obra: 34, trabajadores: 4, era: 5,
    produce: { r: 'eter', porMin: 6, terreno: [T.VOLCAN, T.CUMBRE, T.GLACIAR, T.TUNDRA], radio: 5, modo: 'cerca' },
  },
  garaje: { nombre: 'Fábrica de tanques', desc: 'Fábrica de vehículos blindados: el tanque de vapor; con su Cadena de blindados, coches blindados y tanques ligeros y pesados; y los vehículos de vapor para la nieve.', coste: { piedra: 500, hierro: 300, acero: 100, laton: 150, oro: 300 }, obra: 32, trabajadores: 4, era: 4 },
  pesqueria: {
    nombre: 'Pesquería', desc: 'Barcas y redes: comida del agua. Tiene que tocar el mar, un lago o un río; cuanta más agua cerca, más pesca.', coste: { madera: 70 }, obra: 12, trabajadores: 3,
    produce: { r: 'comida', porMin: 16, terreno: [T.COSTA, T.LAGO, T.RIO, T.PROFUNDO], radio: 3, modo: 'cerca' },
  },
  // v0.99.415: LO QUE DA EL MAR, un edificio por era (todos tocan el agua menos el ahumadero)
  almejero: { nombre: 'Playa de almejas', desc: 'Vecinos con cesto y rastrillo sacan almejas y berberechos de la orilla. Barato y pronto: la primera comida del mar.', coste: { madera: 35 }, obra: 8, trabajadores: 2, produce: { r: 'comida', porMin: 9, terreno: [T.COSTA, T.LAGO, T.RIO, T.PROFUNDO], radio: 3, modo: 'cerca' } },
  mejillonera: { nombre: 'Batea de mejillones', desc: 'Balsas de troncos de las que cuelgan cuerdas llenas de mejillones. Da mucho con poca gente.', coste: { madera: 140, hierro: 20 }, obra: 14, trabajadores: 2, era: 2, produce: { r: 'comida', porMin: 14, terreno: [T.COSTA, T.LAGO, T.RIO, T.PROFUNDO], radio: 3, modo: 'cerca' } },
  ahumadero: { nombre: 'Ahumadero de pescado', desc: 'Ahúma y sala lo que traen del agua para que no se estropee: cada nivel da un 12 % más de comida a TODOS tus edificios de mar (hasta tres ahumaderos).', coste: { madera: 120, piedra: 100 }, obra: 14, trabajadores: 2, era: 2 },
  langostera: { nombre: 'Nasas de langosta', desc: 'Jaulas que baja y sube una grúa de vapor, llenas de langostas y cangrejos.', coste: { madera: 160, hierro: 80, cobre: 40 }, obra: 18, trabajadores: 3, era: 3, produce: { r: 'comida', porMin: 22, terreno: [T.COSTA, T.LAGO, T.PROFUNDO], radio: 3, modo: 'cerca' } },
  ostreria: { nombre: 'Criadero de ostras', desc: 'Mesas de ostras en agua limpia. Las comen los ricos y a veces traen perla: da ORO, no comida.', coste: { piedra: 300, hierro: 120, laton: 60 }, obra: 22, trabajadores: 3, era: 4, produce: { r: 'oro', porMin: 12, terreno: [T.COSTA, T.LAGO, T.PROFUNDO], radio: 3, modo: 'cerca' } },
  algario: { nombre: 'Huerto de algas', desc: 'Tubos de cristal con agua de mar y luz de éter: las algas crecen día y noche y alimentan barrios enteros.', coste: { hierro: 250, laton: 120, eter: 20 }, obra: 26, trabajadores: 3, era: 5, produce: { r: 'comida', porMin: 32, terreno: [T.COSTA, T.LAGO, T.RIO, T.PROFUNDO], radio: 3, modo: 'cerca' } },
  universidad: { nombre: 'Universidad', desc: 'Sabios de todo el reino: la investigación va un 50 % más rápido por nivel.', coste: { piedra: 500, madera: 300, laton: 80, oro: 500 }, obra: 30, trabajadores: 4, era: 3, unico: true },
  observatorio: { nombre: 'Observatorio', desc: 'Telescopio de latón: investigación +25 % por nivel y en el minimapa ves tesoros de isla y santuarios de éter.', coste: { piedra: 400, hierro: 200, laton: 120, oro: 600 }, obra: 30, trabajadores: 2, era: 4, unico: true },
  cochera: { nombre: 'Cochera de transporte', desc: 'Lleva lo producido a los almacenes. Según la era usa carretas de bueyes, carros de vapor, camiones o globos de carga de éter: los edificios lejanos rinden más. Con más niveles, aún más lejos.', coste: { madera: 120, piedra: 60, oro: 60 }, obra: 16, trabajadores: 2 },
  teatro: { nombre: 'Teatro', desc: 'Escenario para las fiestas de la tarde: alegra a los vecinos y las fiestas dan más oro. Cambia con cada era.', coste: { piedra: 200, madera: 120, oro: 150 }, obra: 22, trabajadores: 2, unico: true },
  colonia: { nombre: 'Fortaleza colonial', desc: 'El castillo de una colonia: el Rey tiene que ir EN PERSONA al sitio (a menos de 8 casillas) para fundarla, lejos de tu ciudad (a más de 25 casillas del territorio). Trae sitio para 8 colonos y su tierra virgen rinde un 35 % más. Crea un territorio propio, más pequeño que el de la capital, donde puedes poner casas, almacén, granjas, minas… Sus edificios trabajan con los colonos que mandes y guardan en su propio almacén; un convoy le lleva la comida y la madera justas y trae lo demás a la capital. Carísima. Si los bandidos la derriban, SE PIERDE TODA LA COLONIA. Hace falta la Casa de Ultramar en la capital.', coste: { madera: 1500, piedra: 2000, hierro: 400, comida: 600, oro: 2500 }, obra: 90, trabajadores: 0 },
  astillero: { nombre: 'Astillero', desc: 'Gradas, grúas y carpinteros de ribera junto al agua: bota los BARCOS DE GUERRA (patrullas, corbetas, transportes, fragatas, cruceros, portazepelines, acorazados…). Cada barco necesita un amarre libre: traza MUELLES sobre el agua (⚓ en la barra de caminos), 3 casillas por barco. Con el Rey a bordo, la flota zarpa con él. Necesita el Puerto.', coste: { madera: 600, piedra: 300, hierro: 150, oro: 400 }, obra: 40, trabajadores: 4, unico: true, era: 2 },
  oficina_colonial: { nombre: 'Casa de Ultramar', desc: 'Cartógrafos, gobernadores y colonos con papeles: sin ella no se pueden fundar colonias. Su categoría marca cuántas colonias puedes tener a la vez. Una por reino.', coste: { madera: 300, piedra: 250, oro: 300 }, obra: 24, trabajadores: 2, unico: true },
  mina_yac: { nombre: 'Mina de extracción', desc: 'Se construye junto a un yacimiento descubierto (¡puede estar lejos de tu ciudad!). Extrae su mineral hasta agotarlo. Gasta madera en puntales, y puede haber derrumbes. Cuanto más lejos del almacén, más necesitas caminos y cochera.', coste: { madera: 150, piedra: 60, oro: 80 }, obra: 18, trabajadores: 5 },
  bomberos: { nombre: 'Parque de bomberos', desc: 'Apaga los incendios de los edificios a su alrededor. Sin bomberos, el fuego puede destruir tu ciudad. Cambia con cada era.', coste: { madera: 100, piedra: 80, oro: 60 }, obra: 14, trabajadores: 3 },
  comisaria: { nombre: 'Comisaría', desc: 'Policías que patrullan y detienen delincuentes: baja la delincuencia y cobran multas. Cambia con cada era.', coste: { madera: 80, piedra: 100, oro: 100 }, obra: 16, trabajadores: 3 },
  hospital: { nombre: 'Hospital', desc: 'Cura a los enfermos y frena las epidemias; sin él la peste baja la producción. Cambia con cada era.', coste: { piedra: 150, madera: 100, oro: 150 }, obra: 20, trabajadores: 4 },
  // v0.99.79: CENTRALES DE EMERGENCIAS: llegan mucho más lejos y tienen muchos más agentes que un servicio normal
  central_bomberos: { nombre: 'Central de bomberos', desc: 'El cuartel general de los bomberos: muchas más dotaciones (6 + 2 por nivel) y un radio de respuesta el doble de grande que un parque. Apaga los incendios de media ciudad. Cambia con cada era.', coste: { madera: 260, piedra: 300, hierro: 80, oro: 260 }, obra: 30, trabajadores: 8, era: 3 },
  jefatura: { nombre: 'Jefatura de policía', desc: 'El cuartel general de la policía: muchos más agentes (6 + 2 por nivel) que patrullan un radio el doble de grande que una comisaría y detienen a más delincuentes. Cambia con cada era.', coste: { madera: 220, piedra: 340, hierro: 60, oro: 320 }, obra: 30, trabajadores: 8, era: 3 },
  hospital_general: { nombre: 'Hospital general', desc: 'Un gran hospital con muchos médicos y camas (6 + 2 por nivel) que atiende un radio el doble de grande que un hospital normal: frena las epidemias en toda la ciudad. Cambia con cada era.', coste: { madera: 240, piedra: 380, hierro: 60, oro: 380 }, obra: 34, trabajadores: 10, era: 3 },
  fuente: { nombre: 'Fuente', desc: 'Agua limpia a mano: abastece a 25 vecinos por nivel (sin agua se enfadan) y alegra un poco.', coste: { piedra: 60, madera: 10 }, obra: 8, trabajadores: 0 },
  parque: { nombre: 'Parque', desc: 'Árboles, bancos y paseos: +7 de ánimo por nivel. Los vecinos pasean aquí en su tiempo libre.', coste: { madera: 60, piedra: 30 }, obra: 10, trabajadores: 1 },
  // v0.99.55: edificios nuevos de ciudad
  molino: { nombre: 'Molino', desc: 'Muele el grano: las granjas que tiene cerca (8 casillas) producen más. Cuantas más granjas alrededor, más rinde.', coste: { madera: 90, piedra: 30 }, obra: 14, trabajadores: 1 },
  // v0.99.58: más servicios
  posada: { nombre: 'Posada', desc: 'Camas y guiso para los viajeros: da Ocio a las casas cercanas y cobra oro a los que pasan (el doble y medio si hay estación de tren: llegan más viajeros).', coste: { madera: 120, piedra: 40, oro: 40 }, obra: 16, trabajadores: 2, produce: { r: 'oro', porMin: 5, terreno: [], radio: 0, modo: 'fijo' } },
  lavadero: { nombre: 'Lavadero', desc: 'Pilas de agua para lavar la ropa: da Agua a las casas cercanas, abastece a más vecinos y alegra un poco el barrio.', coste: { madera: 60, piedra: 70 }, obra: 12, trabajadores: 1 },
  // v0.99.95: edificios de ciudad pedidos por el usuario (calamidades.ts, esperanza.ts)
  hospicio: { nombre: 'Hospicio', desc: 'Pan y cama para los pobres: da de comer a los mendigos y evita que se vuelvan descontento. Sube con la era.', coste: { madera: 100, piedra: 60, oro: 30 }, obra: 16, trabajadores: 2 },
  vertedero: { nombre: 'Vertedero', desc: 'Recoge la basura de la ciudad: sin él, se acumula y enferma a la gente. Cambia con la era (de foso a reciclador de éter).', coste: { madera: 60, piedra: 40 }, obra: 12, trabajadores: 1 },
  dique: { nombre: 'Dique', desc: 'Muro y compuertas contra las crecidas: frena las inundaciones. Sube con la era.', coste: { piedra: 120, madera: 50 }, obra: 18, trabajadores: 1 },
  cementerio: { nombre: 'Cementerio', desc: 'Sus carros fúnebres recogen a los vecinos que mueren y los entierran. Las tumbas se acaban: haz otro, súbelo de nivel o vacíalo con un crematorio. Si nadie recoge a los muertos, el barrio se entristece y enferma.', coste: { piedra: 80, madera: 40 }, obra: 14, trabajadores: 1 },
  crematorio: { nombre: 'Crematorio', desc: 'Tiene sus propios carros fúnebres e incinera a los fallecidos de uno en uno: nunca se llena del todo y permite vaciar los cementerios.', coste: { piedra: 140, madera: 80, oro: 80 }, obra: 18, trabajadores: 2, era: 2 },
  puesto_socorro: { nombre: 'Puesto de socorro', desc: 'Una tienda con camillas: cura a los soldados que estén cerca. Ponlo junto a la muralla. Si hay un hospital militar, también recoge a los que caen a su alcance.', coste: { madera: 90, comida: 40, oro: 30 }, obra: 10, trabajadores: 1, era: 2 },
  hospital_militar: { nombre: 'Hospital militar', desc: 'Los heridos de la ciudad van solos a curarse aquí cuando hay calma. Tiene camas: a los soldados que caen a su alcance se los llevan y vuelven en poco más de un minuto.', coste: { piedra: 220, madera: 180, oro: 200 }, obra: 26, trabajadores: 4, era: 2 },
  monumento: { nombre: 'Monumento a los caídos', desc: 'Un lugar para recordar a los soldados que cayeron: cuantos más caídos, más ánimo da. Ayuda a sobrellevar la guerra.', coste: { piedra: 120, oro: 60 }, obra: 16, trabajadores: 0, unico: true },
  bodega: { nombre: 'Bodega', desc: 'Convierte comida en vino para la nobleza (casas acomodadas y mansiones). Sin vino, los ricos se enfadan.', coste: { madera: 120, piedra: 60, oro: 80 }, obra: 14, trabajadores: 2 },
  telar: { nombre: 'Telar de seda', desc: 'Teje seda con madera y comida para la nobleza: ánimo y más impuestos de los ricos.', coste: { madera: 140, piedra: 40, oro: 100 }, obra: 14, trabajadores: 2 },
  joyeria: { nombre: 'Joyería', desc: 'Talla joyas con piedra y oro (desde la Era 2) que piden las mansiones. Un sumidero de oro que contenta a los ricos.', coste: { piedra: 140, madera: 60, oro: 200 }, obra: 18, trabajadores: 2 },
  hipodromo: { nombre: 'Hipódromo', desc: 'Carreras de lagartos y dinosaurios: la gente apuesta y viene de lejos. Da oro y atrae turistas.', coste: { madera: 200, piedra: 100, oro: 150 }, obra: 22, trabajadores: 3, produce: { r: 'oro', porMin: 7, terreno: [], radio: 0, modo: 'fijo' } },
  casa_fieras: { nombre: 'Casa de fieras', desc: 'Aquí se adoptan las crías que siguen al Rey cuando explora (una distinta por bioma). Elige cuál le acompaña: crece con él y le da un bono. Cambia con cada era.', coste: { madera: 120, piedra: 40, oro: 60 }, obra: 14, trabajadores: 1, unico: true },
  sala_armas: { nombre: 'Sala de armas', desc: 'Aquí el Rey elige su clase (guerrero, cazador, arcanista, caudillo... y otras ocultas que dependen de su conciencia). Cada clase da bonos y un golpe especial que se carga golpeando. Cambia con cada era y sus bonos crecen.', coste: { madera: 120, piedra: 100, hierro: 30, oro: 120 }, obra: 18, trabajadores: 1, unico: true },
  camara_comercio: { nombre: 'Cámara de comercio y oficios', desc: 'Aquí el Rey declara la vocación de la ciudad (industrial, turística, comercial, agrícola, tecnológica, universitaria, financiera o portuaria) según los edificios que ya tiene. Da una ventaja que crece con esos edificios y una pequeña pega. Cambia con cada era.', coste: { madera: 140, piedra: 120, oro: 200 }, obra: 20, trabajadores: 2, unico: true },
  cartografo: { nombre: 'Casa del cartógrafo', desc: 'Compra los mapas que dibuja el Rey al explorar (oro por cada zona nueva del mapa) y vende pistas: mapas de mazmorras, de mazmorras selladas y de cofres enterrados. Cambia con cada era.', coste: { madera: 100, piedra: 60, oro: 80 }, obra: 16, trabajadores: 1, unico: true },
  censo: { nombre: 'Oficina del censo', desc: 'Cuenta a los vecinos: el panel de Vecinos da datos exactos y se recauda mejor (más oro).', coste: { madera: 80, piedra: 60, oro: 60 }, obra: 14, trabajadores: 1, unico: true },
  aduana: { nombre: 'Aduana', desc: 'Cobra los peajes y caza el contrabando: más oro con peaje y más vigilancia.', coste: { piedra: 150, madera: 80, oro: 100 }, obra: 18, trabajadores: 2, unico: true },
  refugio: { nombre: 'Refugio', desc: 'Sótano o búnker donde se acoge a refugiados y vecinos ante hordas y desgracias.', coste: { piedra: 120, madera: 60 }, obra: 16, trabajadores: 1 },
  puerta_ciudad: { nombre: 'Puerta de la ciudad', desc: 'Portón con puente levadizo: se cierra sola de noche o con horda. Más vigilancia contra espías y contrabando y menos tensión.', coste: { piedra: 200, madera: 100, hierro: 40 }, obra: 20, trabajadores: 1, unico: true },
  caldera: { nombre: 'Caldera de barrio', desc: 'Da calor en invierno a las casas cercanas (gasta carbón). Sin calderas, el invierno baja el ánimo en las eras del vapor.', coste: { hierro: 80, piedra: 60, laton: 20 }, obra: 16, trabajadores: 1, era: 3 },
  tuberias: { nombre: 'Red de tuberías de vapor', desc: 'Lleva vapor a las fábricas: sin red producen menos; con ella, más.', coste: { hierro: 100, laton: 60 }, obra: 18, trabajadores: 1, era: 3, unico: true },
  escuela_naval: { nombre: 'Escuela de Capitanes de Navío', desc: 'Forma capitanes que saben cruzar el oleaje: imprescindible (con la Carta de Mareas) para pasar el Estrecho del Confín a las Tierras Reinadas. Tus barcos navegan más rápido.', coste: { madera: 400, piedra: 300, hierro: 80, oro: 600 }, obra: 30, trabajadores: 3, era: 2, unico: true },
  calabozo: { nombre: 'Calabozo', desc: 'Encierra a los capitanes piratas que captures y sácales la verdad: fragmentos de la Carta de Mareas, mapas de los reinos de las Tierras Reinadas y el paradero de nobles secuestrados. Encarga aquí misiones de secuestro.', coste: { piedra: 350, hierro: 120, oro: 300 }, obra: 24, trabajadores: 2, era: 2, unico: true },
  faro_costa: { nombre: 'Faro de señales', desc: 'Torre de luz en la costa (máx. 4). Atrae BARCOS MERCANTES que dejan oro cada minuto, y su farero te AVISA de las tormentas que se acercan cuando navegas por el Poniente.', coste: { madera: 200, piedra: 350, hierro: 40, oro: 250 }, obra: 18, trabajadores: 1, era: 2 },
  molino_coral: { nombre: 'Molino de coral', desc: 'Muele el coral vivo del Poniente con cal y lo convierte en PASTA DE CORAL: lo único que une los materiales del Confín (Ingenios y castillo 13-15).', coste: { madera: 300, piedra: 400, hierro: 60, oro: 300 }, obra: 22, trabajadores: 3, era: 2, unico: true },
  escuela: { nombre: 'Escuela', desc: 'Los niños aprenden a leer: da Educación a las casas cercanas: una necesidad más para que suban de categoría.', coste: { madera: 70, piedra: 50, oro: 30 }, obra: 14, trabajadores: 1 },
  ganaderia: { nombre: 'Granja ganadera', desc: 'Corrales para el ganado, una especie en cada uno. Empieza vacía: compra parejas en su ficha o captura animales salvajes con el Rey y llévalos hasta aquí. Con comida, sitio y ganaderos se reproducen, y tú decides cuántos se guardan y cuántos se sacrifican. Ocupa 2 casillas más a cada lado y detrás. 3 corrales, 5 desde el nivel 2.', coste: { madera: 120, piedra: 30, oro: 30 }, obra: 16, trabajadores: 3 },
  despensa: { nombre: 'Despensa', desc: 'Tienda de comida: si te falta comida, los vecinos la compran aquí (2 oro cada una, hasta 30 por minuto y nivel).', coste: { madera: 80, piedra: 40, oro: 40 }, obra: 12, trabajadores: 2 },
  plaza: { nombre: 'Plaza mayor', desc: 'Fuente, mercadillo y bancos al sol: +6 de felicidad por nivel.', coste: { piedra: 120, madera: 40 }, obra: 14, trabajadores: 0, unico: true },
  templo: { nombre: 'Templo de la Escama', desc: 'Sacerdotes y campanas: +10 de felicidad por nivel.', coste: { piedra: 250, madera: 100, oro: 120 }, obra: 22, trabajadores: 2, era: 2, unico: true },
  banos: { nombre: 'Baños de vapor', desc: 'Aguas calientes de las calderas: +14 de felicidad por nivel (gastan 1 de carbón por minuto).', coste: { piedra: 300, hierro: 100, laton: 60 }, obra: 24, trabajadores: 2, era: 3, unico: true },
  fosil: { nombre: 'Fósil Sagrado', desc: 'MARAVILLA: el esqueleto de la primera bestia, venerado por todos. +6 plazas para bestias y los huevos eclosionan un 50 % antes.', coste: { piedra: 1500, comida: 1500, oro: 2500 }, obra: 80, trabajadores: 6, era: 2, unico: true },
  coloso: { nombre: 'Coloso de Latón', desc: 'MARAVILLA: un gigante de latón vigila tu ciudad. +150 de defensa y +20 % de ataque para todo tu ejército.', coste: { piedra: 2000, hierro: 1500, laton: 800, oro: 5000 }, obra: 100, trabajadores: 8, era: 3, unico: true },
  faro: { nombre: 'Faro de Éter', desc: 'MARAVILLA: su luz azul se ve desde todo el mundo. En el minimapa ves tesoros, pasos y santuarios; tu barco va un 25 % más rápido y +50 de defensa.', coste: { piedra: 2500, laton: 1000, eter: 400, oro: 6000 }, obra: 110, trabajadores: 6, era: 5, unico: true },
  estacion: { nombre: 'Estación de tren', desc: 'FERROCARRIL: tu tren va y viene trayendo lo que lleven sus vagones (oro, mineral, grano, viajeros que se quedan a vivir, éter). Engancha vagones y cambia de locomotora: cuanto más peso, más lento, y si te pasas no arranca. El Rey y su ejército también viajan en tren a cualquier reino del mundo (quema carbón). Mejorarla alarga el andén (más vagones) y trae más en cada viaje.', coste: { madera: 400, piedra: 500, hierro: 300, carbon: 100 }, obra: 34, trabajadores: 5, era: 3 },
  puerto: { nombre: 'Puerto', desc: 'Muelles junto al agua, en tu ciudad o en una colonia: tu Rey se embarca al caminar hacia el mar (las tropas que le siguen suben a bordo) y cada 3 min atraca un barco mercante con oro (unos 12 por minuto y nivel).', coste: { madera: 300, piedra: 150, oro: 120 }, obra: 24, trabajadores: 3, era: 2 },
  biblioteca: { nombre: 'Biblioteca', desc: 'Estudia los avances de tu pueblo: desde aquí se pasa a la siguiente era (nuevos edificios y tropas).', coste: { madera: 150, piedra: 100, oro: 60 }, obra: 20, trabajadores: 2, unico: true },
  herreria: { nombre: 'Herrería', desc: 'Forja mejores armas: tus tropas y torres pegan un 12 % más por cada nivel (máx. +60 %). Con ella se abren la forja de armas del Rey, la Sala de armas, el Arsenal y el Taller de asedio, y hace falta para pasar a la Era del Vapor.', coste: { madera: 200, piedra: 150, hierro: 60 }, obra: 24, trabajadores: 3, era: 2 },
  forja: { nombre: 'Forja de vapor', desc: 'Calderas y engranajes: toda la producción de la ciudad sube un 10 % por nivel.', coste: { piedra: 300, hierro: 200, oro: 200 }, obra: 30, trabajadores: 4, era: 3 },
  canon: { nombre: 'Cañón de vapor', desc: 'Defensa pesada: dispara balas de hierro muy lejos y muy fuerte contra las hordas y los asaltantes.', coste: { piedra: 250, hierro: 150, oro: 50 }, obra: 26, trabajadores: 2, era: 3 },
  fabrica: {
    nombre: 'Fábrica de engranajes', desc: 'Funde hierro sin necesidad de montañas: produce hierro en cualquier terreno.', coste: { madera: 400, piedra: 400, hierro: 300 }, obra: 34, trabajadores: 8, era: 4,
    produce: { r: 'hierro', porMin: 24, terreno: [], radio: 0, modo: 'fijo' },
  },
  banco: { nombre: 'Banco', desc: 'Cobra mejor los impuestos: +30 % de oro de la población por nivel.', coste: { piedra: 500, oro: 800 }, obra: 30, trabajadores: 3, era: 4 },
  farola: { nombre: 'Farola', desc: 'Ilumina las calles de alrededor: las casas a la luz tienen menos delincuencia y más ánimo, y de noche tus torres ven a los enemigos. Alumbra más con cada era. No necesita calle y se puede pisar.', coste: { madera: 25, piedra: 10 }, obra: 5, trabajadores: 0 },
  estatua: { nombre: 'Estatua del Rey', desc: 'Tu Rey en piedra (y luego en bronce, hierro y latón): los vecinos se sienten orgullosos. Más ánimo con cada era. No necesita calle y se puede pisar.', coste: { piedra: 150, oro: 100 }, obra: 18, trabajadores: 1 },
  cuerpo_guardia: { nombre: 'Cuerpo de guardia', desc: 'Guardias con farol que vigilan su barrio de noche y luchan contra los monstruos nocturnos. Aquí se prepara el Elixir de la verdad para desenmascarar a los cambiapieles. Más guardias con cada era y nivel.', coste: { madera: 120, piedra: 100, oro: 80 }, obra: 18, trabajadores: 0 },
  aeropuerto: { nombre: 'Aeropuerto boreal', desc: 'Edificio de la ERA POLAR (era 6) (lo abre el vuelo polar): hangar de bóveda de piedra azul y latón, torre de control con faro de éter y una PISTA LARGA de 14 casillas. Fabrica los cruceros boreales (de carga y artillado) y recibe el CONVOY AÉREO con lo de tus colonias del norte. Escóltalo: sin cruceros artillados, los dragones de escarcha roban parte de la carga.', coste: { hierro: 1500, acero: 800, laton: 600, carbon: 300, oro: 6000 }, obra: 60, trabajadores: 8 }, // v0.99.162: sin era (es de la Era Polar, como la forja)
  fabrica_automatas: { nombre: 'Fábrica de autómatas', desc: 'Nave de vapor con una gran CHIMENEA-RELOJ: construye autómatas de vapor; con su Forja de gigantes, mechas y lanzallamas de vapor.', coste: { piedra: 300, hierro: 250, laton: 120, carbon: 80, oro: 400 }, obra: 34, trabajadores: 5, era: 3 }, // v0.99.165
  taller_zepelines: { nombre: 'Astillero de zepelines', desc: 'Cobertizo larguísimo para los globos: globos de bombas; con su Mástil de amarre, zepelines cazadores y bombarderos.', coste: { madera: 300, hierro: 200, laton: 150, oro: 400 }, obra: 36, trabajadores: 5, era: 3 }, // v0.99.165
  santuario_norte: { nombre: 'Santuario del Norte', desc: 'Edificio de la ERA POLAR (era 6): círculo de piedras azules con un obelisco de latón y braseros de fuego azul. Honra a uno de los PANTEONES de los reinos del hielo que se te han rendido y te da su bendición mientras tenga ofrendas (un poco de los materiales de ese reino cada 10 min; si faltan, la bendición solo se pausa). Puedes tener varios, uno por panteón.', coste: { piedra: 600, hierro: 200, laton: 150, oro: 1500 }, obra: 30, trabajadores: 3 }, // v0.99.166: sin era (polar)
  pabellon_princesas: { nombre: 'Pabellón de las Princesas', desc: 'Edificio de la ERA POLAR (era 6): un JARDÍN DE INVIERNO con cúpula de cristal y costillas de latón, junto a una torre fina de piedra azul con un mirador. Aquí recibes a las embajadas de las PRINCESAS DEL NORTE, les pides la mano y les entregas sus tres encargos (el ramo, la cabeza del monstruo y el vestido de los cuatro extremos del mundo).', coste: { piedra: 900, hierro: 300, laton: 300, oro: 4000 }, obra: 50, trabajadores: 6, unico: true }, // v0.99.169
  // v0.99.292: más edificios de la ERA INDUSTRIAL
  fuerte_ladrillo: { nombre: 'Fuerte de ladrillo', desc: 'Cuartel largo de ladrillo rojo con una TORRE DEL RELOJ en medio y un patio de armas delante. Entrena la INFANTERÍA DE LAS FÁBRICAS: infantes de línea, tiradores de élite, ametralladores de vapor, coraceros de acero, pelotones de morteros y húsares de carabina.', coste: { piedra: 400, hierro: 250, carbon: 100, oro: 600 }, obra: 32, trabajadores: 5, era: 4, unico: true },
  plataforma_secuoya: { nombre: 'Plataforma de secuoya', desc: 'Una cubierta de tablones sobre las ramas bajas de una secuoya gigante (solo en el bosque de secuoyas). Encima se construyen casas, almacenes, torres de vigía y tabernas: una ciudad en las copas, a salvo de las bestias del suelo.', coste: { madera: 160, piedra: 20, oro: 30 }, obra: 16, trabajadores: 0 },
  // v0.99.303: INDUSTRIA de la ERA INDUSTRIAL (cadenas de producción automáticas, ver industria.ts)
  tablonera: { nombre: 'Tablonera', desc: 'Cobertizo abierto con pilas de troncos y una sierra de vapor: INDUSTRIA FORESTAL, etapa 1. Por minuto y nivel convierte 24 de madera en 16 de tablones, sola, cogiendo la madera del almacén. Contamina un poco.', coste: { madera: 300, piedra: 150, hierro: 120, oro: 250 }, obra: 22, trabajadores: 4, era: 4 },
  ebanisteria: { nombre: 'Ebanistería', desc: 'Taller de ventanales con muebles a medio hacer en la puerta: INDUSTRIA FORESTAL, etapa 2. Convierte 8 de tablones y 1 de hierro en 4 de muebles por minuto y nivel. Con muebles en el almacén la ciudad está más contenta; lo que sobra se vende.', coste: { madera: 350, piedra: 200, hierro: 120, oro: 350 }, obra: 24, trabajadores: 5, era: 4 },
  molino_vapor: { nombre: 'Molino de vapor', desc: 'Silo redondo con torre de molienda y chimenea: INDUSTRIA AGRÍCOLA, etapa 1. Convierte 30 de comida (y 1 de carbón) en 20 de harina por minuto y nivel.', coste: { madera: 250, piedra: 300, hierro: 150, oro: 300 }, obra: 24, trabajadores: 4, era: 4 },
  conservera: { nombre: 'Conservera', desc: 'Nave baja con tanques y cintas de latas: INDUSTRIA AGRÍCOLA, etapa 2. Convierte 10 de harina y 1 de hierro en 7 de conservas por minuto y nivel. Las conservas alimentan a la ciudad solas cuando la comida escasea (5 de comida cada una).', coste: { madera: 200, piedra: 300, hierro: 200, oro: 400 }, obra: 26, trabajadores: 5, era: 4 },
  laminadora: { nombre: 'Laminadora', desc: 'Nave larguísima con dos chimeneas y rodillos al aire: INDUSTRIA DEL METAL, etapa 1. Por minuto y nivel convierte 12 de hierro y 4 de carbón en 8 de chapas de acero. Contamina.', coste: { piedra: 400, hierro: 300, cobre: 60, oro: 400 }, obra: 28, trabajadores: 6, era: 4 },
  fabrica_maquinaria: { nombre: 'Fábrica de maquinaria', desc: 'Gran nave con una GRÚA PÓRTICO y una chimenea enorme: INDUSTRIA DEL METAL, etapa 2. Convierte 6 de chapas y 2 de latón en 3 de maquinaria por minuto y nivel. Con maquinaria en el almacén, todos los extractores rinden un 10 % más. Contamina.', coste: { piedra: 500, hierro: 400, laton: 150, oro: 700 }, obra: 34, trabajadores: 8, era: 4 },
  terminal_carga: { nombre: 'Terminal de carga', desc: 'Andén con grúa, vagones y camiones que entran y salen solos: VENDE FUERA las mercancías que sobran (20 por minuto y nivel, lo más caro primero; la ciudad se guarda muebles, conservas y maquinaria). Amplía el almacén de mercancías.', coste: { madera: 300, piedra: 300, hierro: 200, oro: 500 }, obra: 26, trabajadores: 4, era: 4 },
  bloque_pisos: { nombre: 'Bloque de pisos', desc: 'Cinco plantas de pisos en el sitio de una casa: una familia en cada planta, 10 adultos y 10 niños (más en cada era: casa de vecinos, ladrillo, hierro, torre de éter). Muy barato por vecino, pero sus vecinos no suben de categoría como los de una casa, hace algo de ruido y cuesta más mantenerlo.', coste: { piedra: 260, madera: 160, hierro: 60, oro: 120 }, obra: 30, trabajadores: 0, vivienda: 20, era: 2 },
  mansion: { nombre: 'Mansión', desc: 'Casa grande de una familia noble, con alas, pórtico y jardín: 3 adultos y 3 niños, pero pagan mucho oro (más en cada era) y embellecen el barrio. Los nobles quieren buen sitio: junto al río, un lago o el mar, en lo alto de un acantilado o con un parque, una fuente o una plaza cerca.', coste: { piedra: 400, madera: 200, oro: 500 }, obra: 40, trabajadores: 0, vivienda: 6, era: 2 },
  pozo_mina: { nombre: 'Pozo de mina', desc: 'Castillete de hierro con su rueda de cables, un montacargas y una vía de vagonetas: UNE LA CIUDAD DE ARRIBA CON LAS COLONIAS DE LAS CUEVAS (Z5). Pon uno en tu ciudad y otro en una colonia bajo tierra: pulsando E junto a él, el Rey (y las tropas que lleve cerca) baja o sube en el montacargas, y el tren de mina sube la carga, así que esa colonia produce un 30 % más. Uno en la ciudad y uno por colonia subterránea.', coste: { piedra: 400, hierro: 300, madera: 200, oro: 400 }, obra: 26, trabajadores: 3, era: 4 },
  taller_amuletos: { nombre: 'Taller de amuletos y estatuas', desc: 'Taller de joyeros y escultores con un gran portón de piedra: Z5. Con los minerales exclusivos que se pican en las cuevas del sur talla AMULETOS (suben una estadística del Rey o de la ciudad) y levanta ESTATUAS enormes que dan un bono permanente. Se maneja desde su panel.', coste: { piedra: 300, hierro: 150, laton: 80, oro: 500 }, obra: 30, trabajadores: 3, era: 4 },
  fabrica_bombas: { nombre: 'Fábrica de bombas', desc: 'Búnker de hormigón con silos de pólvora y estanterías de bombas, alejado de las casas: Z5. Con materiales de las colonias del norte (petróleo, antracita azul, gas de las grietas y hierro meteórico) y acero y carbón, fabrica BOMBAS de roca. Una bomba abre una boca de cueva sellada del desierto nevado del sur. Cuantos más niveles y obreros, más deprisa (con todos sus obreros, una cada 90 s por nivel).', coste: { piedra: 400, hierro: 250, acero: 120, laton: 60, oro: 700 }, obra: 40, trabajadores: 6, era: 4 },
  sastreria: { nombre: 'Sastrería industrial', desc: 'Nave de telares y máquinas de coser con una fachada de ventanales y una percha de rótulo: INDUSTRIA TEXTIL, etapa 2. Convierte 8 de tela y 1 de latón en 5 de ropa por minuto y nivel. Con ropa en el almacén la gente paga un 6 % más de impuestos. La tela sale de la hilandería.', coste: { madera: 250, piedra: 200, hierro: 100, laton: 40, oro: 350 }, obra: 24, trabajadores: 5, era: 4 },
  taller_real: { nombre: 'Taller del Mobiliario Real', desc: 'FÁBRICA ÚNICA (solo una por ciudad): palacete de taller con cúpula dorada donde se tapizan y tallan los muebles de la corte. Gasta por minuto 6 de muebles, 4 de tela y 2 de ropa (de las cadenas forestal y textil) y, mientras los tenga, da +10 de ánimo y +8 % de oro.', coste: { madera: 800, piedra: 600, hierro: 300, laton: 150, oro: 2500 }, obra: 60, trabajadores: 8, era: 4, unico: true },
  conserveria_imperial: { nombre: 'Gran Conservería Imperial', desc: 'FÁBRICA ÚNICA (solo una por ciudad): enorme nave de ladrillo con tres silos y una chimenea con el escudo del Imperio. Gasta por minuto 10 de conservas y 6 de harina (cadena agrícola) y, mientras las tenga, da +20 % de comida.', coste: { madera: 600, piedra: 900, hierro: 400, laton: 100, oro: 2500 }, obra: 60, trabajadores: 8, era: 4, unico: true },
  fabrica_locomotoras: { nombre: 'Fábrica de Locomotoras', desc: 'FÁBRICA ÚNICA (solo una por ciudad): inmensa nave con una locomotora a medio montar, puente grúa y dos chimeneas. Gasta por minuto 3 de maquinaria, 6 de chapas y 6 de tablones (cadenas del metal y forestal) y, mientras los tenga, todos los extractores rinden un 15 % más.', coste: { piedra: 900, hierro: 800, laton: 300, acero: 100, oro: 3500 }, obra: 70, trabajadores: 10, era: 4, unico: true },
  hilanderia: { nombre: 'Hilandería', desc: 'Nave larguísima de muchas ventanas con techo de dientes de sierra y una chimenea muy alta: hila y teje telas que se venden fuera. Da oro (gasta 1 de carbón por minuto).', coste: { madera: 300, piedra: 250, hierro: 150, oro: 300 }, obra: 26, trabajadores: 6, era: 4, produce: { r: 'oro', porMin: 12, terreno: [], radio: 0, modo: 'fijo' } },
  galeria_comercial: { nombre: 'Galería comercial', desc: 'Pasaje cubierto con bóveda de hierro y cristal y tiendas a los dos lados: la gente pasea y compra. +10 de felicidad por nivel.', coste: { piedra: 300, hierro: 200, laton: 60, oro: 400 }, obra: 24, trabajadores: 3, era: 4 },
  // v0.99.291: más edificios de la ERA DEL ÉTER
  colegio_eter: { nombre: 'Colegio del Éter', desc: 'Torre alta de piedra clara con un ANILLO DE CRISTAL que flota y gira en lo alto, y un ala de aulas a su lado. Entrena las TROPAS DE ÉTER: fusileros de éter, caballeros de éter, tejedores de éter, guardias del rayo, lanzarrayos y jinetes de grifo.', coste: { piedra: 500, acero: 200, laton: 200, eter: 50, oro: 1000 }, obra: 38, trabajadores: 5, era: 5, unico: true },
  destileria_eter: { nombre: 'Destilería de éter', desc: 'Gran esfera de cobre en un armazón de latón, con alambiques y tubos que brillan: destila éter del carbón en cualquier tierra (más lento que un pozo; gasta 2 de carbón por minuto).', coste: { piedra: 300, cobre: 200, laton: 150, oro: 600 }, obra: 30, trabajadores: 4, era: 5, produce: { r: 'eter', porMin: 3, terreno: [], radio: 0, modo: 'fijo' } },
  jardin_flotante: { nombre: 'Jardín flotante', desc: 'Una isla de tierra y árboles que flota sobre un estanque, sujeta con cadenas de latón a cuatro pilares: la gente viene a verla desde lejos. +16 de felicidad por nivel.', coste: { piedra: 300, madera: 200, laton: 100, eter: 40, oro: 600 }, obra: 28, trabajadores: 2, era: 5 },
  // v0.99.290: más edificios de la ERA POLAR (se abren al llegar al continente helado)
  bastion_nieve: { nombre: 'Bastión de las nieves', desc: 'Edificio de la ERA POLAR: fortín redondo de hielo prensado con cúpula de piedra azul y dos torres de vigía. Entrena las TROPAS DE TIERRA DEL NORTE (lanceros del glaciar, hacheros de escarcha, tiradores de la ventisca, guardias de la aurora, osos blancos de guerra y jinetes de mamut), que en los biomas del norte pegan más y van más rápido.', coste: { piedra: 600, acero: 250, laton: 150, eter: 60, oro: 1200 }, obra: 40, trabajadores: 6, era: 5, unico: true },
  invernadero_termal: { nombre: 'Invernadero termal', desc: 'Edificio de la ERA POLAR: bóveda larga de cristal sobre tuberías de agua hirviendo de los géiseres. Da comida en cualquier tierra y con cualquier tiempo (gasta 1 de carbón por minuto para las calderas).', coste: { madera: 300, laton: 200, acero: 100, oro: 600 }, obra: 30, trabajadores: 4, era: 5, produce: { r: 'comida', porMin: 50, terreno: [], radio: 0, modo: 'fijo' } },
  banos_termales: { nombre: 'Baños termales', desc: 'Edificio de la ERA POLAR: pozas humeantes al aire libre bajo una cúpula de cristal y latón, como en los pueblos del norte. +20 de felicidad por nivel, limpian la ciudad y curan a los enfermos.', coste: { piedra: 500, laton: 150, eter: 40, oro: 700 }, obra: 30, trabajadores: 3, era: 5 },
  forja_ascenso: { nombre: 'Forja del Ascenso', desc: 'Edificio de la ERA POLAR (era 6): copia de la forja de los Antiguos hallada en el continente helado (sólo se puede levantar después de descubrirla allí). Reconvierte una tropa ya hecha en otra de categoría más alta de su misma naturaleza (el humano sigue humano, la máquina sigue máquina). También pone estabilizadores polares a tus voladores.', coste: { hierro: 600, acero: 300, carbon: 200, oro: 2500 }, obra: 45, trabajadores: 6, unico: true /* v0.99.159: sin era: es de la Era Polar (sólo la abre el hallazgo de la Z4) */ },
  hangar: { nombre: 'Hangar de dirigibles', desc: 'Construye dirigibles de guerra y dragones mecánicos: vuelan por encima de acantilados y ríos.', coste: { hierro: 500, acero: 200, oro: 1500 }, obra: 40, trabajadores: 6, era: 5 },
  reloj: { nombre: 'Gran Reloj', desc: 'MARAVILLA del mundo (solo una por ciudad): +25 % de producción, +100 de defensa y todos los reyes conectados lo verán. La obra más cara del juego.', coste: { piedra: 3000, hierro: 2000, oro: 8000 }, obra: 120, trabajadores: 10, era: 5, unico: true },
};
/** v0.99.388: LA ERA TRIBAL SE QUEDA CON 24 EDIFICIOS (lista aprobada por el usuario) para que empezar sea más sencillo; estos llegan en
 *  la Era del Hierro. Los que ya estuvieran construidos en una partida siguen en pie y funcionando. */
export const DE_LA_MEDIEVAL: TipoEd[] = ['mina', 'mina_yac', 'molino', 'taberna', 'posada', 'telar', 'bodega', 'joyeria', 'cochera', 'gremio', 'camara_comercio',
  'fuente', 'parque', 'lavadero', 'vertedero', 'bomberos', 'dique', 'refugio', 'hospital', 'hospicio', 'enfermeria_monastica',
  'biblioteca', 'escuela', 'censo', 'cartografo', 'ayuntamiento', 'embajada', 'comisaria', 'cuerpo_guardia',
  'capilla', 'ermita', 'escuela_sacerdotes', 'capilla_militar', 'templo_guerra',
  'teatro', 'hipodromo', 'monumento', 'estatua', 'casa_fieras', 'incubadora',
  // y los que cuelgan de ellos o cuestan hierro
  'trono', 'oficina_colonial', 'colonia', 'plataforma_secuoya', 'altar_eter', 'templo_escamas', 'sala_armas', 'puerta_ciudad', 'aduana'];
for (const t of DE_LA_MEDIEVAL) DEF[t].era = 2;
export const ORDEN_ED: TipoEd[] = ['pozo_mina', 'tablonera', 'ebanisteria', 'molino_vapor', 'conservera', 'laminadora', 'fabrica_maquinaria', 'terminal_carga', 'casa', 'bloque_pisos', 'mansion', 'granja', 'ganaderia', 'aserradero', 'cantera', 'mina', 'almacen', 'mercado', 'cuartel', 'plaza_armas', 'torre', 'criadero', 'incubadora', 'biblioteca', 'herreria', 'forja', 'canon', 'fabrica', 'banco', 'hangar', 'forja_ascenso', 'fuerte_ladrillo', 'hilanderia', 'galeria_comercial', 'colegio_eter', 'destileria_eter', 'jardin_flotante', 'bastion_nieve', 'invernadero_termal', 'banos_termales', 'aeropuerto', 'fabrica_automatas', 'taller_zepelines', 'santuario_norte', 'pabellon_princesas', 'reloj', 'embajada', 'fundicion', 'academia', 'muralla', 'puerto', 'mina_carbon', 'mina_cobre', 'latoneria', 'taller', 'tesla', 'estacion', 'pozo_eter', 'garaje', 'cochera', 'colonia', 'mina_yac', 'bomberos', 'comisaria', 'hospital', 'central_bomberos', 'jefatura', 'hospital_general', 'teatro', 'fuente', 'parque', 'despensa', 'fosil', 'coloso', 'faro', 'almejero', 'pesqueria', 'mejillonera', 'ahumadero', 'langostera', 'ostreria', 'algario', 'plaza', 'templo', 'banos', 'universidad', 'observatorio', 'trampa', 'taberna', 'ayuntamiento', 'campo_tiro', 'arsenal', 'ballesta', 'foso', 'gremio', 'gabinete', 'laboratorio', 'domador', 'establo', 'corral', 'nido_dragones', 'trono', 'puesto', 'farola', 'estatua', 'cuerpo_guardia', 'molino', 'escuela', 'posada', 'lavadero', 'oficina_colonial', 'astillero', 'hospicio', 'vertedero', 'dique', 'cementerio', 'crematorio', 'puesto_socorro', 'hospital_militar', 'monumento', 'bodega', 'telar', 'joyeria', 'hipodromo', 'censo', 'cartografo', 'casa_fieras', 'sala_armas', 'camara_comercio', 'aduana', 'refugio', 'puerta_ciudad', 'caldera', 'tuberias', ...FE_IDS];
export const NIVEL_MAX = 3;
/** Una parte de los vecinos son niños y no trabaja (hogares.ts): cada edificio pide menos manos, para que la ciudad rinda lo mismo que antes. */
export const MANOS = 0.65;
for (const d of Object.values(DEF)) if (d.trabajadores) d.trabajadores = Math.max(1, Math.round(d.trabajadores * MANOS));
/** v0.99.53: las casas crecen en plantas (una familia por planta); desde la Era del Vapor admiten una cuarta planta. */
export const nivelMax = (tipo: TipoEd, era = 1) => (tipo === 'casa' && era >= 3 ? 4 : NIVEL_MAX);

export interface Edificio { /** v0.99.530: lo pagado por levantarlo tras una horda (solo cuenta mientras está en obras; derribo.ts) */ levanta?: Coste; /** v0.99.522: parte de su vida que le ha quitado una horda (0-1; asaltoCasa.ts) */ golpes?: number; /** parcela de árboles de un aserradero, y su tala en marcha (bosqueAserradero.ts) */ arboles?: import('./bosqueAserradero').ArbolParcela[]; corral?: GN.Corral[]; tala?: number; siembra?: number; sinSitio?: 1; /** madera cortada del árbol en el que están: sale a la puerta cuando cae */ tronco?: number; /** v0.99.438: en obras por una mejora (no por estar nuevo ni derribado): sigue dando techo y contando como su nivel anterior */ enMejora?: boolean; /** v0.99.415: golpes de una horda (refugio.ts) */ dano?: number; /** v0.99.406: casillas de campo de una granja (parcelas.ts) */ campos?: number[]; /** v0.99.304: mercancías hechas que esperan en la puerta a un camión */ stockM?: Partial<Record<IND.Merc, number>>; /** v0.99.303: estado de una planta industrial (industria.ts): 'ok', 'poco:x' o 'para:x' */ ind?: string; /** v0.99.166: santuario del norte: panteón que honra y hasta cuándo dura su bendición */ vivero?: boolean; /** v0.99.166 */ sant?: import('./panteonesNorte').Santuario; /** v0.99.164: módulos pegados (cuartel modular, modulos.ts) */ modulos?: import('./modulos').ModuloHecho[]; /** v0.99.103: orientación 0 frente · 1 derecha · 2 trasera · 3 izquierda */ rot?: number; /** v0.99.99: ampliación pegada al lado (anexos.ts) */ anexo?: boolean; /** v0.99.98: patio de la casa (patios.ts): etapa 1-4 y tiempo en ella */ patio?: number; patioT?: number; /** v0.78: id de la colonia a la que pertenece (lo pone `marcarColonias`; sin definir = capital) */ colonia?: number; id: number; tipo: TipoEd; x: number; y: number; nivel: number; obra: number; obraTotal: number; factor: number; /** v1.4: veta que explota una mina de extracción */ yac?: { clave: string; kind: string; riq: number; x: number; y: number }; /** v1.4: ciudadanos trabajando aquí (sin definir = reparto global antiguo) */ asig?: number; /** multiplicador por los caminos (caminos.ts) */ vial?: number; /** v0.45: materiales que aún tienen que llevar los obreros (obras.ts) */ falta?: Partial<Record<Recurso, number>>; /** v0.51: s hasta el próximo barco/tren mercante (mercantes.ts) */ llegada?: number; /** v0.53: desgaste 0-100 (mantenimiento.ts) */ desgaste?: number; /** v0.53: reparación en marcha: materiales por llevar y s de trabajo */ repara?: { falta?: Partial<Record<Recurso, number>>; t: number }; /** v0.47: producción esperando en la puerta a un transportista */ stock?: number; /** v0.55: casillas con vegetación que quedan por despejar antes de la obra, y s de trabajo acumulado */ despejar?: [number, number][]; limpia?: number; /** v0.70: prioridad de la obra (obras.ts): 0 pausa · 1 baja · 2 normal · 3 alta */ prioridad?: number; /** v0.71: categoría de la casa, 0-4 con decimales (confort.ts) */ confort?: number; /** v0.77: multiplicador de producción por las normas de su distrito (lo pone simular) */ normaProd?: number; /** v0.99: tope que el jugador puso a mano (el reparto automático no lo pasa) */ tope?: number }
/** v0.47: un transportista: recoge lo producido en la puerta de los edificios y lo lleva al almacén. */
export interface Transportista { id: number; x: number; y: number; estado: 'libre' | 'va' | 'vuelve'; obj?: number; carga?: { r: Recurso; n: number }; ruta?: [number, number][]; ri?: number; /** edificios a los que no sabe llegar (no hay camino por tierra) */ noLlega?: number[] }
/** v0.45: un obrero de la ciudad (obras.ts): carga materiales, los lleva a la obra y construye. */
export interface Obrero { id: number; x: number; y: number; estado: 'libre' | 'lleva' | 'va' | 'obra' | 'vuelve'; obj?: number; carga?: Partial<Record<Recurso, number>>; /** v0.47: camino por tierra (andar.ts) */ ruta?: [number, number][]; ri?: number; dest?: string; noLlega?: number[] }
export interface Ciudad { /** v0.99.522: parte de la vida del castillo que ha quitado una horda (0-1) */ golpes?: number; nombre: string; x: number; y: number; radio: number; nivel: number; /** hacia dónde mira el castillo (escalas.ts; sin poner = al sur) */ rot?: number; /** v0.99.22: tamaño construido del castillo (1-15; sin definir = el del nivel) */ tam?: number; /** v0.45: mejora del castillo en obras (materiales por llevar y tiempo) */ mejora?: { falta?: Partial<Record<Recurso, number>>; obra: number; obraTotal: number; prioridad?: number } }
export interface Economia extends HOG.ConHogares { /** v0.99.535: paso del consejo de las tropas de éter que ha dejado el jugador (consejoEter.ts) */ callaEter?: string; /** v0.99.532: edificios del barrio sin guardia cuando el jugador dejó el consejo (guardiaBarrio.ts) */ callaGuardia?: number; /** y cuántas veces lo ha dejado */ vecesGuardia?: number; /** v0.99.531 (H081): última era a la que ya se avisó de que se puede pasar */ eraAvisada?: number; /** v0.99.530 (H106): lo que ha derribado una horda y sigue sin levantar (perdidos.ts) */ perdidos?: import('./perdidos').Perdido[]; /** v0.99.501: tratos con el buhonero y minuto en que vuelve (buhonero.ts) */ buhonero?: { n: number; prox: number }; /** semillas de árbol que lleva el Rey (0 si falta; bosqueAserradero.ts) */ semillas?: number; /** animales que el Rey lleva detrás hacia los corrales (ganado.ts) */ arreo?: import('./fauna').IdFauna[]; /** v0.99.367: presupuesto de cada servicio (0,5 a 1,5; 1 = normal) que fija el Rey en el ayuntamiento */ presupuesto?: Partial<Record<'bomberos' | 'comisaria' | 'hospital', number>>; /** v0.99.303: mercancías de la industria (tablones, muebles, harina…) y lo hecho en el último paso */ merc?: Partial<Record<IND.Merc, number>>; indInf?: IND.Informe; /** v0.99.304: fábricas únicas con bono activo */ indUnicas?: IND.Unica[]; /** camiones de la industria */ camiones?: IND.Camion[]; /** v0.99.285: tiempo activo de juego (s) y avisos del ritmo ya dados (ritmo.ts) */ tActivo?: number; ritmoVisto?: string[]; /** versión del calendario de RITMO con la que se guardó y sucesos que ya habían llegado con el anterior (no se quitan) */ ritmoV?: number; ritmoFijo?: string[];
  /** v0.99.496 (H700): cuándo empezó el rato de ausencias y cuánta gente había (vuelta.ts) */
  ausencias?: { t: number; pob: number };
  /** v0.99.496 (H702): cuánto se ha gastado (s) de la hora en que el oro entra entero con el juego cerrado, y cuándo se volvió (vuelta.ts) */
  horaOro?: { fin: number; gastada: number };
  /** v0.99.415: lo que lleva el Rey a cuestas hasta que lo entrega (fardo.ts) */
  fardo?: Partial<Record<Recurso, number>>;
  /** v0.99.281: Árbol del Saber (arbolSaber.ts): lo aprendido y la fama de cada rama. Sin él (pruebas, IA) todo está permitido. */ saber?: Saber; /** v0.99.189: casas y tiendas sobre los puentes */ puentesHab?: import('./puentesHab').PuenteHab[]; /** v0.99.186: trabajadores extra (niños, si se permite el trabajo infantil) */ manoExtra?: number; /** v0.99.164: ya se regalaron los módulos de una partida vieja */ modV?: number; /** v0.99.150: descubrimientos que abren edificios (p. ej. 'forja', en la Z4) */ hallazgos?: string[]; /** v0.99.64: ganado domesticado por el Rey (ganado.ts) */ domesticados?: string[]; /** v0.99.44: ¿hay una Llama de llamas en el establo? (lo pone main.ts; sin definir = no se exige) */ llamaLlamas?: boolean; rec: Record<Recurso, number>; poblacion: number; edificios: Edificio[]; sigId: number; crece: number; soldados?: number; /** de ellos, los que están en campaña o defendiendo: comen menos (racion.ts) */ enGuerra?: number; fieras?: number; era?: number; /** casillas de camino (claves de caminos.ts) */ caminos?: number[]; /** v0.24: puentes y túneles (claves) */ puentes?: number[]; /** v0.99.60: muelles del puerto (claves; armada.ts) */ muelles?: number[]; /** v0.99.61: daño de los muelles por el asalto pirata (clave → daño) */ muelleDano?: Record<number, number>; /** v0.24: vías de tren a otras ciudades */ vias?: { x: number; y: number; nombre: string }[]; /** v0.21: árbol tecnológico */ tec?: Investigacion; /** v0.26b: reliquias conseguidas */ reliquias?: string[]; /** v1.4: ajuste de ánimo (horario, hambre, religión…) y multiplicador de producción; los pone main.ts */ ajusteAnimo?: number; carneMult?: number; /** dogmas: bonos de oro, comida y consumo (0 = sin cambio) */ oroMult?: number; /** v0.99.175: impuestos extra por el precio del suelo de las casas (mapasInfo.ts; lo pone main.ts) */ sueloMult?: number; /** v0.99.343: ajuste de categoría de cada casa por su sitio (+1 río, vistas…; −1 ciénaga…; lo pone main.ts) */ sitio?: Record<number, number>; /** v0.99.177: factor del horario de la CAPITAL (no se aplica a las colonias) */ trabajoCiudad?: number; /** v0.99.177: leyes de las colonias firmadas (leyesNorte.ts) */ leyesNorte?: string[]; /** v1.4: edificios en llamas (no producen) */ fuegos?: number[]; /** v1.5: mineros con pico adecuado por mina (lo pone main.ts); sin definir = sin límite */ picosMin?: Record<number, number>; ataqueMult?: number; /** v0.99.33: crisis (epidemia): no llega gente */ sinCrecer?: boolean; comidaMult?: number; consumoMult?: number; prodMult?: number; /** v0.45: obreros (sin definir = las obras avanzan solas, como antes: tests y simulaciones) */ obreros?: Obrero[]; /** v0.47: la producción la llevan transportistas (sin definir = va directa al almacén, como antes) */ porteo?: boolean; transportistas?: Transportista[]; /** v0.68: muros a tramos y puertas (muros.ts) */ muros?: import('./muros').Muro[]; /** castillo modular: casillas añadidas y sus plantas (alcazar.ts) */ alcazar?: AZ.Pieza[]; /** v0.73: casillas de camino que son calzada principal (caminos.ts) */ calzadas?: number[]; /** v0.74: paradas de la línea de transporte público, en orden (lineas.ts) */ paradas?: number[]; /** v0.76: líneas de transporte (cada una, sus paradas en orden) */ lineas?: number[][]; /** v0.77: distritos con normas (distritos.ts) */ distritos?: import('./distritos').Distrito[]; /** v0.78: colonias mineras como miniciudades, por id del núcleo (colonias.ts) */ colonias?: Record<number, CO.Colonia>; /** v0.80: expediciones mineras en marcha (expediciones.ts) */ expediciones?: import('./expediciones').Expedicion[]; sigExp?: number; /** v0.86: gremio de la alianza (lo pone main.ts desde la nube) */ gremio?: string | null; /** v0.88: tipos de las maravillas del mundo de tu bando (lo pone main.ts) */ maravillas?: string[]; /** v0.93: recetas del recetario del reino ya preparadas (mejoras permanentes) */ recetario?: string[]; /** v0.99.10: habilidades aprendidas por el Rey (habilidades.ts) */ habil?: string[]; /** v0.99.243: padres del Rey (copia de reino.padres; padres.ts) */ donRey?: import('./padres').Don; padres?: import('./padres').Origen; /** v0.99.256 */ hijosEf?: import('./hijos').Efectos; /** v0.99.15: materiales e ingenios del Confín (confin.ts) */ confin?: { mat: IG.Materiales; ingenios: string[] }; /** v0.99.17: saberes de las islas del Poniente (islas.ts) */ saberes?: Partial<Record<import('./islas').IdSaber, number>>; /** v0.99.18: nodos de los grandes árboles (arboles.ts) */ arboles?: string[]; /** v0.99.21: armas y armaduras del ejército (arsenal.ts) */ arsenal?: import('./arsenal').Arsenal; /** v0.99.54: modelo de transporte elegido por clase (modelos.ts) */ modelos?: import('./modelos').Elegidos; /** v0.99.55: hitos de población cumplidos (hitosCiudad.ts) */ hitosPob?: number; /** v0.99.57: el tren de la estación (ferrocarril.ts) */ tren?: import('./ferrocarril').EstadoTren }

/** v1.8: el castillo tiene 15 niveles: 3 por era, cada uno con su aspecto. Pedir materiales de varias cadenas (minas, fundición,
 *  latonería, éter…) y edificios concretos obliga a desarrollar la ciudad entre mejora y mejora. */
export interface NivelCastillo { radio: number; vivienda: number; coste: Coste; era: number; req?: Requisito }
export const NIVELES_CASTILLO = 15;
export const CASTILLO: NivelCastillo[] = [
  { radio: 21, vivienda: 8, coste: {}, era: 1 },
  { radio: 24, vivienda: 14, coste: { madera: 250, piedra: 150, comida: 100 }, era: 1, req: { casas: 3 } },
  { radio: 27, vivienda: 20, coste: { madera: 450, piedra: 350, comida: 200, oro: 150 }, era: 1, req: { casas: 5, ed: ['aserradero', 'cantera'] } },
  { radio: 29, vivienda: 26, coste: { madera: 600, piedra: 600, hierro: 120, oro: 300 }, era: 2, req: { casas: 7, ed: ['mercado', 'almacen', 'biblioteca'] } },
  { radio: 32, vivienda: 32, coste: { piedra: 900, hierro: 280, comida: 300, oro: 500 }, era: 2, req: { casas: 9, ed: ['cuartel', 'torre', 'herreria'] } },
  { radio: 35, vivienda: 40, coste: { piedra: 1300, hierro: 500, madera: 800, oro: 900 }, era: 2, req: { casas: 11, ed: ['fundicion', 'muralla'] } },
  { radio: 37, vivienda: 48, coste: { hierro: 700, carbon: 300, cobre: 200, oro: 1400 }, era: 3, req: { casas: 13, ed: ['mina_carbon', 'mina_cobre', 'forja', 'embajada'] } },
  { radio: 40, vivienda: 56, coste: { hierro: 800, carbon: 500, cobre: 400, laton: 100, oro: 1800 }, era: 3, req: { casas: 15, ed: ['latoneria', 'taller', 'banos'] } },
  { radio: 42, vivienda: 66, coste: { piedra: 1500, carbon: 700, cobre: 600, laton: 300, oro: 2400 }, era: 3, req: { casas: 17, ed: ['tesla', 'universidad', 'canon'] } },
  { radio: 45, vivienda: 76, coste: { hierro: 1500, carbon: 1000, laton: 500, oro: 3200 }, era: 4, req: { casas: 19, ed: ['fabrica', 'banco', 'estacion'] } },
  { radio: 47, vivienda: 88, coste: { hierro: 2000, cobre: 1000, laton: 900, oro: 4200 }, era: 4, req: { casas: 21, ed: ['observatorio', 'hospital', 'teatro'] } },
  { radio: 50, vivienda: 100, coste: { piedra: 3000, carbon: 1800, laton: 1400, oro: 5500 }, era: 4, req: { casas: 23, ed: ['comisaria', 'bomberos', 'plaza'] } },
  { radio: 53, vivienda: 114, coste: { hierro: 2000, acero: 300, laton: 1600, eter: 200, oro: 5000 }, era: 5, req: { casas: 25, ed: ['pozo_eter', 'garaje', 'hangar'] } },
  { radio: 55, vivienda: 128, coste: { piedra: 3500, acero: 500, laton: 2000, eter: 500, oro: 6500 }, era: 5, req: { casas: 27, ed: ['faro', 'observatorio', 'pozo_eter'] } },
  { radio: 58, vivienda: 144, coste: { hierro: 3000, acero: 800, laton: 2500, eter: 900, oro: 8000 }, era: 5, req: { casas: 30, ed: ['hangar', 'faro', 'universidad', 'parque'] } },
];
/** Escala antigua de 1 a 3 (para lo que se calibró con tres niveles: oleadas, defensa, comercio…). */
export const tierCastillo = (nivel: number) => Math.min(3, 1 + Math.floor((nivel - 1) / 5));

/** segundos entre un vecino nuevo y el siguiente: la aldea crece despacio (118 s) y, cuanta más gente, más atrae, sin saltos (mínimo 17 s). v0.99.458: un 40 % más lento (pedido del usuario); va junto con las hordas, los hitos y ritmo.ts: no tocar uno solo.
 *  Baja en curva para que la Era del Hierro no pase volando: los hitos de arbolSaber.ts están calculados con esto. */
/** v0.99.458 (D007): a una ciudad contenta la gente llega hasta un 25 % antes; con el ánimo por los suelos, más tarde */
export const animoLlegada = (animo: number) => 1.25 - 0.5 * animo / 100;
/** v0.99.458 (D004): desde la Era del Hierro los soldados cobran y los servicios se mantienen (oro por minuto) */
export const DE_SERVICIO = new Set<TipoEd>(['bomberos', 'comisaria', 'hospital', 'herbolario', 'cuerpo_guardia', 'escuela', 'biblioteca', 'ayuntamiento', 'teatro']);
export function gastosOro(e: Economia) { const era = eraDe(e); if (era < 2) return 0; let n = 0; for (const b of e.edificios) if (activo(b) && DE_SERVICIO.has(b.tipo)) n++; return era * (n + 0.5 * (e.soldados ?? 0)); }
/** v0.99.494 (H006, pedido del usuario): UN POCO MÁS DE GENTE EN LA PRIMERA MEDIA HORA, para que haya brazos y qué construir. Los primeros llegan 46 s antes; esos
 *  minutos se devuelven entre los 24 y los 60 vecinos, así que con 60 se está en el mismo minuto que antes. Los hitos de hasta 59 se movieron para seguir llegando a su hora. */
/** v0.99.525 (pedido del usuario: «el inicio se siente lento»): más todavía (72 s antes), y se devuelve poco a poco hasta los 100 vecinos. */
export const primerRato = (pob: number) => (pob <= 10 ? -72 : pob < 34 ? -72 + 101.6 * (pob - 10) / 24 : pob < 100 ? 29.6 * (100 - pob) / 66 : 0);
const llegadaBase = (pob: number) => Math.min(118, 17 + 101 * Math.exp((20 - pob) / 130));
export const ritmoLlegada = (pob: number) => llegadaBase(pob) + primerRato(pob);
const segundosPob = [0, 0, 0, 0, 0];
/** segundos que tarda una ciudad que no se para en llegar a esos vecinos */
export function segundosHasta(pob: number) { const n = Math.max(4, Math.floor(pob)); for (let p = segundosPob.length; p <= n; p++) segundosPob.push(segundosPob[p - 1] + ritmoLlegada(p - 1)); return segundosPob[n]; }
/** v0.99.460 (D005): lo que tarda en llegar el siguiente vecino; los soldados cuentan, así que tener ejército no frena la ciudad */
export const esperaVecino = (e: Economia) => ritmoLlegada(e.poblacion) * llegadaBase(e.poblacion + Math.min(e.poblacion, e.soldados ?? 0)) / llegadaBase(e.poblacion);
/** segundos entre vecino y vecino que se van por hambre: el invierno dura media hora y antes (uno cada 10 s) dejaba la ciudad vacía */
export const esperaHambre = (pob: number) => Math.max(20, Math.min(90, 1800 / Math.max(1, pob)));
export function nuevaEconomia(): Economia {
  return { rec: { comida: 270, madera: 350, piedra: 200, hierro: 0, carbon: 0, cobre: 0, laton: 0, acero: 0, eter: 0, oro: 100 }, poblacion: 4, ninos: 0, edificios: [], sigId: 1, crece: 0 };
}

// ---------------- Cálculos ----------------
export const multNivel = (n: number) => 1 + 0.6 * (n - 1);
export function costeMejora(tipo: TipoEd, nivel: number): Coste {
  const c: Coste = {};
  for (const r of RECURSOS) if (DEF[tipo].coste[r]) c[r] = Math.round(DEF[tipo].coste[r]! * Math.pow(1.6, nivel));
  return c;
}
/** Segundos de obra para mejorar a `nivel`. */
export const obraMejora = (tipo: TipoEd, nivel: number) => DEF[tipo].obra * (1 + 0.5 * nivel);
export function puedePagar(e: Economia, c: Coste) {
  return RECURSOS.every((r) => (c[r] ?? 0) <= e.rec[r]);
}
export function pagar(e: Economia, c: Coste) {
  if (!puedePagar(e, c)) return false;
  for (const r of RECURSOS) e.rec[r] -= c[r] ?? 0;
  return true;
}
export const activo = (b: Edificio) => b.obra <= 0;
/** v0.99.438: está en pie: terminado, o subiendo de nivel (mejorar una casa dejaba a su gente en la calle y volvía a pedir «1 casa más») */
export const enPie = (b: Edificio) => b.obra <= 0 || !!b.enMejora;

/** v0.99.415: lo que cabe en el castillo de cada recurso: poco a propósito, para que haga falta levantar almacenes */
export const cabeCastillo = (nivel: number) => 300 + nivel * 200;
/** lo que cabe en un almacén terminado */
export const cabeAlmacen = (b: Edificio, era: number) => (DEF[b.tipo].almacen ?? 0) * b.nivel * (b.tipo === 'almacen' ? multAlmacen(era) : 1);
export function capacidad(e: Economia, ciudad: Ciudad) {
  let c = cabeCastillo(ciudad.nivel);
  for (const b of e.edificios) if (activo(b) && DEF[b.tipo].almacen) c += cabeAlmacen(b, eraDe(e));
  return Math.round(c + AZ.ef(e, 'almacen'));
}
export function vivienda(e: Economia, ciudad: Ciudad) {
  let v = CASTILLO[ciudad.nivel - 1].vivienda;
  for (const b of e.edificios) if (enPie(b) && DEF[b.tipo].vivienda && b.colonia === undefined) v += Math.round(DEF[b.tipo].vivienda! * (activo(b) ? b.nivel : b.nivel - 1) * (b.tipo === 'bloque_pisos' ? valorEra('bloque_pisos', eraDe(e)) : 1)); // v0.78: las casas de las colonias son de los colonos · v0.99.343: bloques de pisos según la era
  return v + HOG.perdon(e) + Math.round(AZ.ef(e, 'vivienda')) + CF.viviendaExtra(e) + PHV(e.puentesHab); // v0.71: casas acomodadas y mansiones · v0.99.189: casas sobre puentes
}
/** plazas que tenían de más las casas y los bloques antes de la regla de las familias (para adaptar partidas) */
export const plazasPerdidas = (e: Economia) => e.edificios.reduce((s, b) => s + (b.colonia === undefined && enPie(b) ? (activo(b) ? b.nivel : b.nivel - 1) * (b.tipo === 'casa' ? 4 : b.tipo === 'bloque_pisos' ? Math.round(10 * valorEra('bloque_pisos', eraDe(e))) : 0) : 0), 0);
/** Partidas de antes: niños, menos puestos por edificio y un tiempo de adaptación para las casas llenas. */
export function adoptarHogares(e: Economia): boolean {
  if (!HOG.adoptar(e, plazasPerdidas(e))) return false;
  for (const b of e.edificios) { if (b.asig !== undefined) b.asig = Math.min(b.asig, puestos(b)); if (b.tope !== undefined && b.tope > 0) b.tope = Math.max(1, Math.round(b.tope * MANOS)); }
  ajustarAsignacion(e); return true;
}
export function trabajadoresNecesarios(e: Economia) {
  let n = 0;
  for (const b of e.edificios) if (activo(b) && b.colonia === undefined) n += Math.round(DEF[b.tipo].trabajadores * (1 + 0.5 * (b.nivel - 1)));
  return n;
}
/** Fracción de los puestos de trabajo cubiertos (todos los edificios comparten la mano de obra). */
export function eficiencia(e: Economia) {
  const n = trabajadoresNecesarios(e);
  return n === 0 ? 1 : Math.min(1, HOG.adultos(e) / n);
}

// ---------------- v1.4: trabajadores asignados y logística ----------------
/** Puestos de trabajo de un edificio. */
export const puestos = (b: Edificio) => Math.round(DEF[b.tipo].trabajadores * (1 + 0.5 * (b.nivel - 1)));
/** Ciudadanos ya colocados en edificios. */
export const asignados = (e: Economia) => e.edificios.reduce((a, b) => a + (b.asig ?? 0), 0);
/** Adultos disponibles para trabajar (los soldados no cuentan). */
export const trabajadoresTotales = (e: Economia) => Math.max(0, HOG.adultos(e) + (e.manoExtra ?? 0)); // v0.99.186: + niños que trabajan
export const libres = (e: Economia) => Math.max(0, trabajadoresTotales(e) - asignados(e));
/** Rendimiento por mano de obra de un edificio: con asignación manual, sus propios trabajadores; si no, el reparto global antiguo. */
export function efEd(e: Economia, b: Edificio) {
  if (b.colonia !== undefined) return e.colonias?.[b.colonia]?.ef ?? 0; // v0.78: en la colonia trabajan sus colonos
  if (b.asig === undefined) return eficiencia(e);
  const n = puestos(b);
  return n === 0 ? 1 : Math.min(1, b.asig / n);
}
/** Cambia los trabajadores de un edificio (sin pasarse de sus puestos ni de los vecinos libres). Devuelve true si cambió. */
export function asignar(e: Economia, id: number, delta: number) {
  const b = e.edificios.find((x) => x.id === id);
  if (!b || b.colonia !== undefined) return false;
  const a = b.asig ?? 0, n = Math.max(0, Math.min(puestos(b), a + delta, a + libres(e)));
  if (n === a) return false;
  b.asig = n;
  return true;
}
/** Recorta asignaciones si la población baja. */
export function ajustarAsignacion(e: Economia) {
  let sobra = asignados(e) - trabajadoresTotales(e);
  for (let i = e.edificios.length - 1; i >= 0 && sobra > 0; i--) { const b = e.edificios[i]; const q = Math.min(b.asig ?? 0, sobra); if (q) { b.asig = (b.asig ?? 0) - q; sobra -= q; } }
}
/** Reparte a los ciudadanos libres entre los edificios: primero comida, luego lo demás. */
export function repartirAuto(e: Economia) {
  const orden = e.edificios.filter((b) => activo(b) && puestos(b) > 0 && b.colonia === undefined).sort((a, b) => (DEF[b.tipo].produce?.r === 'comida' ? 1 : 0) - (DEF[a.tipo].produce?.r === 'comida' ? 1 : 0));
  for (const b of orden) { b.asig = b.asig ?? 0; const q = Math.min(libres(e), puestos(b) - b.asig); if (q > 0) b.asig += q; }
}
/** v0.99: los vecinos parados buscan trabajo solos (como en la vida real): uno cada vez, al edificio que más falta hace.
 *  Primero comida si se gasta más de la que entra, luego lo que menos crece. Respeta el tope puesto a mano. Devuelve el edificio. */
export function buscarTrabajo(e: Economia, t: Record<Recurso, number>): Edificio | null {
  if (libres(e) <= 0) return null;
  const huecos = e.edificios.filter((b) => activo(b) && b.colonia === undefined && puestos(b) > 0 && (b.asig ?? 0) < Math.min(puestos(b), b.tope ?? 99));
  if (!huecos.length) return null;
  const urgencia = (b: Edificio) => {
    const r = DEF[b.tipo].produce?.r;
    if (!r) return 1; // servicios, cuarteles…: después de lo básico
    if (r === 'comida' && !cosecha(b.tipo)) return 0; // fuera de temporada: lo último
    if (r === 'comida' && t.comida < 0) return 10;
    return 3 + Math.max(0, 2 - (t[r] ?? 0) / 10) - (b.asig ?? 0) / Math.max(1, puestos(b)); // reparte entre los del mismo tipo
  };
  const b = huecos.sort((a, c) => urgencia(c) - urgencia(a))[0];
  b.asig = (b.asig ?? 0) + 1;
  return b;
}
for (const t of Object.keys(COSECHA) as TipoEd[]) DEF[t].desc += ' ' + textoTemporada(t);
/** v0.99.500: ¿está lleno el almacén de lo que saca este edificio? (la comida no cuenta: siempre se está gastando) */
export const sacaDeSobra = (e: Economia, b: Edificio, cap: number) => { const r = DEF[b.tipo].produce?.r; return !!r && r !== 'comida' && r !== 'oro' && b.tope === undefined && e.rec[r] >= cap * 0.98; };
/** Los puestos que hacen falta de verdad: donde ya no cabe lo que sacan, basta con media plantilla. */
export function puestosUtiles(e: Economia, cap: number) {
  let n = 0; for (const b of e.edificios) if (activo(b) && b.colonia === undefined) n += sacaDeSobra(e, b, cap) ? Math.ceil(puestos(b) / 2) : puestos(b);
  return n;
}
/** Sin nadie libre, uno de donde ya no cabe lo que sacan (sin bajar de media plantilla) pasa a donde falta gente. De uno en uno; no toca lo puesto a mano. Si se gasta más `comida` de la que entra, primero al campo. */
export function pasarTrabajador(e: Economia, cap: number, comida = 0): Edificio | null {
  if (libres(e) > 0) return null;
  const de = e.edificios.find((b) => activo(b) && b.colonia === undefined && sacaDeSobra(e, b, cap) && (b.asig ?? 0) > Math.ceil(puestos(b) / 2)); if (!de) return null;
  const falta = (b: Edificio) => (b.asig ?? 0) / Math.max(1, puestos(b)), l = e.edificios.filter((b) => { const r = DEF[b.tipo].produce?.r; return b !== de && activo(b) && b.colonia === undefined && (b.asig ?? 0) < Math.min(puestos(b), b.tope ?? 99) && !(r && r !== 'oro' && e.rec[r] >= cap * 0.9); });
  if (!l.length) return null;
  const campo = (b: Edificio) => (comida < 0 && DEF[b.tipo].produce?.r === 'comida' && cosecha(b.tipo) ? 1 : 0), a = l.sort((x, y) => campo(y) - campo(x) || falta(x) - falta(y))[0]; de.asig!--; a.asig = (a.asig ?? 0) + 1; return a;
}
/** Edificios a los que se ha puesto a mano menos gente de la que admiten. */
export const limitados = (e: Economia) => e.edificios.filter((b) => activo(b) && b.colonia === undefined && b.tope !== undefined && b.tope < puestos(b));
/** Quita los límites puestos a mano y coloca a todos los que estén libres. */
export function quitarLimites(e: Economia) { for (const b of e.edificios) if (b.tope !== undefined) b.tope = undefined; repartirAuto(e); }
/** Casillas hasta el almacén (o castillo) más cercano. */
export function distAlmacen(e: Economia, ciudad: Ciudad, b: Edificio) {
  let d = Math.hypot(b.x - ciudad.x, b.y - ciudad.y);
  for (const o of e.edificios) if (o.tipo === 'almacen' && activo(o)) d = Math.min(d, Math.hypot(b.x - o.x, b.y - o.y));
  return d;
}
/** Lo que multiplica la mejor cochera a los transportistas (1 = sin cochera). */
export function multCochera(e: Economia) { const co = e.edificios.filter((o) => o.tipo === 'cochera' && activo(o)).reduce((m, o) => Math.max(m, o.nivel), 0); return co ? valorEra('cochera', eraDe(e)) * (1 + 0.25 * (co - 1)) : 1; }
/** Los porteadores tardan más si el almacén queda lejos (los caminos conectados alargan el alcance). Entre 0.5 y 1. */
export function logistica(e: Economia, ciudad: Ciudad, b: Edificio) {
  if (b.asig === undefined || b.colonia !== undefined || !(DEF[b.tipo].produce || b.yac)) return 1;
  if (e.porteo) return 1; // v0.47: con transportistas de verdad la distancia ya se nota en el viaje
  // v1.4: la cochera (carretas, vapor, camiones…) alarga el alcance según la era y su nivel
  const veh = multCochera(e), co = veh !== 1;
  const alcance = 16 * ((b.vial ?? 1) > 1 ? 1.8 : 1) * veh;
  return Math.max(co ? 0.7 : 0.5, Math.min(1, 1 - (distAlmacen(e, ciudad, b) - alcance) / (alcance * 2)));
}

/** Producción del edificio por minuto, sin contar la eficiencia. */
export function produccionEd(b: Edificio, era = 1) {
  const p = DEF[b.tipo].produce;
  if (!p || !activo(b)) return 0;
  return p.porMin * b.factor * multNivel(b.nivel) * (b.vial ?? 1) * (b.normaProd ?? 1) * ANX.multProd(b.tipo, b.anexo) * multProduccion(b.tipo, era);
}
// ---------------- Desbloqueos (todo se va abriendo poco a poco) ----------------
export interface Requisito { ed?: TipoEd[]; casas?: number; castillo?: number; tec?: IdTec; /** v0.99.150: algo que hay que descubrir antes (Economia.hallazgos) */ hallazgo?: string }
/** Qué hace falta (terminado) para poder construir cada edificio. Sigue el orden de la guía. */
export const REQUISITO: Partial<Record<TipoEd, Requisito>> = {
  ...(Object.fromEntries(FE_IDS.map((id) => [id, eraMin(id) <= 1 ? { casas: 6 } : { ed: ['templo'], casas: 6 + 2 * eraMin(id) }])) as Partial<Record<IdFe, Requisito>>),
  cuartel: { ed: ['casa', 'granja', 'aserradero'] },
  pabellon_princesas: { ed: ['santuario_norte'], hallazgo: 'princesas_norte' }, // v0.99.169: lo abre tener dos princesas de historia y un reino del hielo rendido
  santuario_norte: { ed: ['templo'], hallazgo: 'santuario_norte' }, // v0.99.166: lo abre el primer reino del hielo que se rinde
  aeropuerto: { ed: ['hangar'], hallazgo: 'vuelo_polar' }, // v0.99.162: lo abre el vuelo polar (4.ª recompensa del norte)
  forja_ascenso: { ed: ['cuartel'], hallazgo: 'forja' },
  plataforma_secuoya: { ed: ['aserradero'] }, // v0.99.298
  fabrica_bombas: { ed: ['fabrica_maquinaria', 'laminadora'] }, // v0.99.307
  taller_amuletos: { ed: ['fabrica_bombas'] }, // v0.99.313
  pozo_mina: { ed: ['mina'] }, // v0.99.334
  bloque_pisos: { casas: 6 }, mansion: { casas: 4, ed: ['plaza'] }, // v0.99.343
  sastreria: { ed: ['hilanderia'] }, taller_real: { ed: ['ebanisteria', 'sastreria'] }, conserveria_imperial: { ed: ['conservera'] }, fabrica_locomotoras: { ed: ['fabrica_maquinaria', 'tablonera'] }, // v0.99.304
  tablonera: { ed: ['aserradero', 'fabrica'] }, ebanisteria: { ed: ['tablonera'] }, molino_vapor: { ed: ['granja', 'fabrica'] }, conservera: { ed: ['molino_vapor'] }, // v0.99.303
  laminadora: { ed: ['fabrica', 'aceria'] }, fabrica_maquinaria: { ed: ['laminadora', 'latoneria'] }, terminal_carga: { ed: ['almacen', 'estacion'] },
  fuerte_ladrillo: { ed: ['cuartel'] }, hilanderia: { ed: ['fabrica'] }, galeria_comercial: { ed: ['mercado'] }, // v0.99.292
  colegio_eter: { ed: ['cuartel', 'universidad'] }, destileria_eter: { ed: ['latoneria'] }, jardin_flotante: { ed: ['parque'] }, // v0.99.291
  bastion_nieve: { ed: ['cuartel'], hallazgo: 'era_polar' }, invernadero_termal: { ed: ['granja'], hallazgo: 'era_polar' }, banos_termales: { ed: ['banos'], hallazgo: 'era_polar' }, // v0.99.290 // v0.99.150: se descubre en las ruinas de la Z4
  torre: { ed: ['cuartel'] },
  trampa: { ed: ['cuartel'] },
  cantera: { ed: ['aserradero'] },
  almacen: { ed: ['cantera'] },
  mina: { ed: ['cantera'] },
  mercado: { ed: ['almacen'] },
  criadero: { ed: ['cuartel'] },
  incubadora: { ed: ['cuartel'] },
  biblioteca: { ed: ['mercado'], castillo: 2 },
  embajada: { ed: ['mercado'] },
  fundicion: { tec: 'fundicion' },
  academia: { tec: 'oficiales', ed: ['cuartel'] },
  muralla: { tec: 'murallas' },
  puerto: { tec: 'astilleros' },
  latoneria: { ed: ['mina_cobre', 'mina_carbon'] },
  taller: { ed: ['herreria'] }, // v0.99.165: taller de asedio desde la era 2 (antes pedía la latonería)
  fabrica_automatas: { ed: ['latoneria'] },
  taller_zepelines: { ed: ['latoneria'] },
  aceria: { ed: ['mina_carbon', 'fundicion'] },
  tesla: { ed: ['taller'], tec: 'electricidad' },
  almejero: { ed: ['granja'] }, pesqueria: { ed: ['granja'] }, mejillonera: { ed: ['pesqueria'] }, ahumadero: { ed: ['pesqueria'] }, langostera: { ed: ['pesqueria'] }, ostreria: { ed: ['pesqueria'] }, algario: { ed: ['pesqueria'] },
  universidad: { ed: ['biblioteca'] },
  observatorio: { ed: ['universidad'] },
  plaza: { casas: 3 },
  fuente: { casas: 2 },
  mina_yac: { ed: ['mina', 'almacen'] },
  colonia: { ed: ['oficina_colonial'] },
  oficina_colonial: { casas: 4, ed: ['almacen'] },
  astillero: { ed: ['puerto'] },
  bomberos: { casas: 6 },
  comisaria: { casas: 8, tec: 'ley' },
  hospital: { casas: 10, ed: ['fuente'], tec: 'medicina' },
  central_bomberos: { casas: 18, ed: ['bomberos'] }, // v0.99.79
  jefatura: { casas: 20, ed: ['comisaria'] },
  hospital_general: { casas: 22, ed: ['hospital'] },
  teatro: { casas: 6, ed: ['plaza'], tec: 'dramaturgia' },
  cochera: { ed: ['almacen', 'casa'] },
  parque: { casas: 4 },
  despensa: { casas: 4, ed: ['granja'] },
  molino: { ed: ['granja'], casas: 2 },
  ganaderia: { ed: ['granja'] },
  escuela: { casas: 5 },
  hospicio: { casas: 8, ed: ['mercado'] },
  hipodromo: { casas: 12, ed: ['plaza'] },
  censo: { casas: 10 },
  cartografo: { casas: 4 },
  casa_fieras: { casas: 4 },
  sala_armas: { casas: 6, ed: ['herreria'] },
  camara_comercio: { casas: 10, ed: ['mercado'] },
  aduana: { ed: ['muralla'] },
  refugio: { ed: ['cuartel'] },
  puerta_ciudad: { ed: ['muralla'] },
  caldera: { ed: ['forja'] },
  tuberias: { ed: ['caldera'] },
  escuela_naval: { ed: ['puerto'] },
  calabozo: { ed: ['cuartel'] },
  molino_coral: { ed: ['puerto'] },
  faro_costa: { ed: ['puerto'] },
  vertedero: { casas: 6 },
  dique: { casas: 6 },
  cementerio: { casas: 10 },
  crematorio: { casas: 12, ed: ['cementerio'] },
  puesto_socorro: { ed: ['cuartel'] },
  hospital_militar: { casas: 12, ed: ['cuartel', 'hospital'] },
  monumento: { casas: 8, ed: ['cuartel'] },
  bodega: { casas: 10, ed: ['granja'] },
  telar: { casas: 12, ed: ['granja'] },
  joyeria: { casas: 14, ed: ['mercado'] },
  posada: { ed: ['mercado'], casas: 6 },
  lavadero: { ed: ['fuente'], casas: 4 },
  taberna: { casas: 5 },
  ayuntamiento: { casas: 8 },
  campo_tiro: { ed: ['cuartel'] }, plaza_armas: { ed: ['cuartel'] },
  arsenal: { ed: ['herreria'] },
  ballesta: { ed: ['torre'], tec: 'torsion' },
  canon: { tec: 'polvora' },
  banco: { tec: 'banca' },
  foso: { ed: ['cuartel'] },
  gremio: { ed: ['mercado'], casas: 6 },
  gabinete: { ed: ['taller', 'biblioteca'] },
  laboratorio: { ed: ['biblioteca'] },
  domador: { ed: ['criadero'] },
  establo: { ed: ['criadero'] },
  corral: { ed: ['criadero'] },
  nido_dragones: { ed: ['criadero', 'incubadora'] },
  trono: { ed: ['ayuntamiento'] },
  puesto: { ed: ['torre'] },
  farola: { casas: 2 },
  cuerpo_guardia: { casas: 4 },
  estatua: { casas: 6, ed: ['plaza'] },
};
/** v0.20c: tratados que puedes tener a la vez (activos o propuestos): 2 + 2 por nivel de Embajada. */
export function maxTratados(e: Economia) {
  const b = e.edificios.find((x) => x.tipo === 'embajada' && x.obra <= 0);
  return 2 + valorEra('embajada', eraDe(e)) * (b?.nivel ?? 0) + (tiene(e, 'trono') ? 2 : 0); // v0.48: salón del trono
}
export const tieneEmbajada = (e: Economia) => e.edificios.some((x) => x.tipo === 'embajada' && x.obra <= 0);
/** Defensa de otro reino tal como la ves: exacta con Embajada, redondeada a decenas («~40») sin ella. */
export const defensaVista = (e: Economia, d: number) => (tieneEmbajada(e) ? String(d) : '~' + Math.max(10, Math.round(d / 10) * 10));
/** Requisitos para mejorar el castillo a cada nivel (índice = nivel al que se sube). */
export const REQUISITO_CASTILLO: Record<number, Requisito> = Object.fromEntries(CASTILLO.map((n, i) => [i + 1, n.req ?? {}]).filter(([i]) => (i as number) > 1));
/** Motivo por el que aún no se puede subir el castillo al siguiente nivel (o null si se puede, sin contar el pago). */
export function motivoNoCastillo(e: Economia, c: Ciudad): string | null {
  const sig = CASTILLO[c.nivel];
  if (!sig) return 'Tu castillo ya está al máximo.';
  const f: string[] = [];
  if (sig.era > eraDe(e)) f.push(`estar en la ${ERAS[sig.era - 1].nombre}`);
  const r = faltaRequisito(e, sig.req, c.nivel);
  if (r) f.push(r);
  return f.length ? f.join(', ') : null;
}
const terminado = (e: Economia, t: TipoEd) => e.edificios.some((b) => b.tipo === t && enPie(b));
/** Lo que falta de un requisito, en texto («2 casas más, un cuartel»), o null si se cumple. */
export function faltaRequisito(e: Economia, r: Requisito | undefined, nivelCastillo = 1): string | null {
  if (!r) return null;
  const f: string[] = [];
  for (const t of r.ed ?? []) if (!terminado(e, t)) f.push(DEF[t].nombre.toLowerCase());
  const casas = e.edificios.filter((b) => b.tipo === 'casa' && enPie(b)).length;
  if (r.casas && casas < r.casas) f.push(`${r.casas - casas} casa${r.casas - casas === 1 ? '' : 's'} más`);
  if (r.castillo && nivelCastillo < r.castillo) f.push(`castillo de nivel ${r.castillo}`);
  if (r.tec && !TC.tiene(e, r.tec)) f.push(`aprender «${TC.TEC[r.tec].nombre}» en el Árbol del Saber`);
  if (r.hallazgo && !(e.hallazgos ?? []).includes(r.hallazgo)) f.push(r.hallazgo === 'era_polar' ? 'llegar a la Era Polar (el continente helado)' : r.hallazgo === 'forja' ? 'descubrir la forja de los Antiguos en las ruinas del continente helado (Z4)' : r.hallazgo === 'vuelo_polar' ? 'conseguir el vuelo polar (que se rindan los cuatro reinos del hielo)' : r.hallazgo === 'santuario_norte' ? 'que se te rinda un reino del hielo (Z4)' : r.hallazgo === 'princesas_norte' ? 'que se te rinda un reino del hielo y tengas dos princesas de los modos historia en tu familia' : `descubrir «${r.hallazgo}»`);
  return f.length ? f.join(', ') : null;
}
/** ¿Está desbloqueado (aunque aún no se pueda pagar)? */
export const desbloqueado = (e: Economia, tipo: TipoEd, nivelCastillo = 1) => (DEF[tipo].era ?? 1) <= eraDe(e) && !faltaRequisito(e, REQUISITO[tipo], nivelCastillo);

/** ¿Se puede construir este edificio ya? (era, requisitos y maravillas únicas) */
/** v0.99.281: lo aprendido en el Árbol del Saber. `ap` = nodos sabidos; `fama` = fama por rama (se gasta al aprender). */
export interface Saber { ap: string[]; fama: Record<string, number>;
  /** v0.99.284 (como Cities Skylines): experiencia del reino, nivel alcanzado, puntos por gastar y hitos de población logrados */
  xp?: number; nivel?: number; pd?: number; hitos?: number; /** v0.99.380: versión de la lista de hitos */ vh?: number; /** v0.99.286: ya se avisó de la Era Polar */ polar?: boolean;
  /** v0.99.534: segundos con puntos parados y cuánto sabía entonces; y los puntos que tenía al decir «Ahora no» (puntosParados.ts) */ parado?: { t: number; ap: number }; callaPd?: number }
const cacheSaber = new WeakMap<string[], { n: number; s: Set<string> }>();
/** ¿Sabe este nodo del Árbol del Saber? Sin árbol (pruebas, IA, partidas sin él) todo vale. */
export function sabe(e: { saber?: Saber }, id: string): boolean {
  const a = e.saber?.ap; if (!a) return true;
  let c = cacheSaber.get(a); if (!c || c.n !== a.length) { c = { n: a.length, s: new Set(a) }; cacheSaber.set(a, c); }
  return c.s.has(id);
}
export function motivoNoEdificio(e: Economia, tipo: TipoEd, nivelCastillo = 99): string | null {
  const d = DEF[tipo];
  if (!sabe(e, 'ed:' + tipo)) {
    const h = hitos.de?.(tipo); if (!h) return 'Aún no: mira en el Árbol del Saber cómo se abre.';
    const era = h.era > eraDe(e) ? `la ${ERAS[h.era - 1].nombre}` : '', gente = cuantos(h.pob, e.poblacion) || !era ? conFalta(h.pob, e.poblacion) : '';
    return `Aún no: se abre ${gente ? `con ${gente}${era ? `, en ${era}` : ''}` : `en ${era}`}.`;
  }
  const f = faltaRequisito(e, REQUISITO[tipo], nivelCastillo);
  if ((d.era ?? 1) <= eraDe(e) && f) return `🔒 Necesitas: ${f}.`;
  if ((d.era ?? 1) > eraDe(e)) return `Se desbloquea en la ${ERAS[(d.era ?? 1) - 1].nombre}.`;
  if (d.unico && e.edificios.some((b) => b.tipo === tipo)) return `Solo puedes tener un${tipo === 'biblioteca' ? 'a' : ''} ${d.nombre.toLowerCase()}.`;
  return null;
}

/** Lo que dan los animales de tus granjas ganaderas (comida, oro y pienso por minuto, defensa fija). */
export function ganaderiaDe(e: Economia) {
  const g = { comida: 0, oro: 0, defensa: 0, animales: 0, pienso: 0 };
  for (const b of e.edificios) if (b.tipo === 'ganaderia' && b.corral && activo(b)) { const q = GN.produceGanaderia(b, multGanaderia(e)); for (const k of Object.keys(g) as (keyof typeof g)[]) g[k] += q[k]; }
  return g;
}
export const multGanaderia = (e: Economia) => valorEra('ganaderia', eraDe(e)) * PA.BONO_PARCELA;
/** v0.47: lo que produce UN edificio por minuto antes de los multiplicadores generales (el mismo cálculo que siempre). */
/** v0.53: lo mismo que mantenimiento.factorDesgaste (aquí para no importar en círculo). */
export const desgasteF = (b: Edificio) => 1 - 0.4 * Math.max(0, Math.min(1, ((b.desgaste ?? 0) - 50) / 50));
/** v0.99.55: radio del molino. */
export const RADIO_MOLINO = 8;
/** v0.99.55: multiplicador de una granja por el mejor molino terminado que tenga cerca (crece con el nivel del molino). */
export function bonoMolino(e: Economia, b: Edificio) {
  let mejor = 0;
  for (const m of e.edificios) if (m.tipo === 'molino' && activo(m) && Math.hypot(m.x - b.x, m.y - b.y) <= RADIO_MOLINO) mejor = Math.max(mejor, m.nivel);
  return mejor ? 1 + (valorEra('molino', eraDe(e)) - 1) * (1 + 0.25 * (mejor - 1)) : 1;
}
/** v0.99.415: edificios que sacan comida del agua (tienen que tocarla) */
export const DEL_MAR = new Set<string>(['almejero', 'pesqueria', 'mejillonera', 'langostera', 'ostreria', 'algario']);
/** lo que suman los ahumaderos a la comida del mar (cuentan los tres mejores) */
export function bonoAhumado(e: Economia) {
  const n = e.edificios.filter((b) => b.tipo === 'ahumadero' && activo(b)).map((b) => b.nivel).sort((a, b) => b - a).slice(0, 3).reduce((s, v) => s + v, 0);
  return 1 + 0.12 * n * valorEra('ahumadero', eraDe(e));
}
function prodBruta(e: Economia, ciudad: Ciudad, b: Edificio, ef: number, bono: number): { r: Recurso; v: number } | null {
  if (e.fuegos?.includes(b.id)) return null;
  const p = DEF[b.tipo].produce;
  if (p) return { r: p.r, v: cosecha(b.tipo) * desgasteF(b) * produccionEd(b, eraDe(e)) * (DEL_MAR.has(b.tipo) && p.r === 'comida' ? bonoAhumado(e) : 1) * (b.tipo === 'granja' ? bonoMolino(e, b) * PA.bonoCampos(b) : b.tipo === 'posada' && e.edificios.some((x) => x.tipo === 'estacion' && activo(x)) ? 1.5 : 1) * (b.colonia !== undefined ? efEd(e, b) : b.asig === undefined ? ef : efEd(e, b) * logistica(e, ciudad, b)) * (bono + TC.bonoRecurso(e, p.r) + (p.r === 'comida' && reliq(e, 'cuerno_abundancia') ? 0.15 : 0)) };
  if (b.yac && activo(b)) {
    const v = b.yac as unknown as MN.VetaMina, pm = MN.produccionMina(b.nivel, v, eraDe(e)) * ((b.colonia !== undefined ? e.colonias?.[b.colonia]?.alm.madera ?? 0 : e.rec.madera) > 0 ? 1 : 0.5);
    return { r: MN.recursoDe(v.kind), v: desgasteF(b) * MN.multDe(v.kind) * pm * (b.colonia !== undefined ? efEd(e, b) : b.asig === undefined ? ef : efEd(e, b) * logistica(e, ciudad, b)) * (bono + TC.bonoRecurso(e, MN.recursoDe(v.kind))) * (TC.tiene(e, 'taladros') ? 1.25 : 1) * MN.fraccionPicos(e.picosMin, b.id, b.asig) };
  }
  return null;
}
const bonoBase = (e: Economia) => bonoProduccion(e) + (reliq(e, 'engranaje_eterno') ? 0.1 : 0) + (reliq(e, 'corazon_leviatan') ? 0.2 : 0) + heroeProd;
/** v0.47: lo que cada edificio productor deja por minuto EN SU PUERTA (con los multiplicadores generales). Los transportistas lo llevan al almacén. */
export function produccionPorEdificio(e: Economia, ciudad: Ciudad): Map<number, { r: Recurso; v: number }> {
  const m = new Map<number, { r: Recurso; v: number }>(), ef = eficiencia(e), bono = bonoBase(e);
  let fundi = 0;
  for (const b of e.edificios) if (b.tipo === 'fundicion' && activo(b)) fundi += b.nivel;
  const pm = (e.prodMult ?? 1) * (e.trabajoCiudad ?? 1);
  for (const b of e.edificios) {
    if (b.tipo === 'fabrica' || b.colonia !== undefined) continue; // la fábrica transforma (sin carbón gasta hierro): se queda en el cálculo general
    const pr = prodBruta(e, ciudad, b, ef, bono);
    if (!pr || pr.v <= 0) continue;
    let v = pr.v * (pr.r !== 'oro' ? pm : 1);
    if (pr.r === 'hierro') v *= 1 + valorEra('fundicion', eraDe(e)) * fundi;
    if (pr.r === 'comida') v *= climaComida * (1 + (e.comidaMult ?? 0));
    m.set(b.id, { r: pr.r, v });
  }
  return m;
}
/** v0.78: lo que produce cada colonia por minuto (va a su almacén) y la madera de puntales que gastan sus minas. */
export function produccionColonias(e: Economia, ciudad: Ciudad): Map<number, { prod: CO.Almacen; puntales: number }> {
  const m = new Map<number, { prod: CO.Almacen; puntales: number }>();
  if (!e.colonias) return m;
  const ef = eficiencia(e), bono = bonoBase(e), pm = e.prodMult ?? 1;
  for (const b of e.edificios) {
    if (b.colonia === undefined) continue;
    let o = m.get(b.colonia);
    if (!o) m.set(b.colonia, (o = { prod: {}, puntales: 0 }));
    if (b.yac && activo(b) && !e.fuegos?.includes(b.id)) o.puntales += MN.puntales(b.nivel);
    const pr = prodBruta(e, ciudad, b, ef, bono);
    if (!pr || pr.v <= 0) continue;
    let v = pr.v * (pr.r !== 'oro' ? pm : 1) * CO.TIERRA_VIRGEN;
    if (pr.r === 'comida') v *= climaComida * (1 + (e.comidaMult ?? 0));
    v *= TN.multProd(e.colonias[b.colonia]?.tn, e.leyesNorte); // v0.99.177: el horario PROPIO de la colonia
    v *= 1 + VR.bonos(e.colonias[b.colonia]?.vir).prod; // v0.99.294: el virrey
    if (pozoUnido(e, b.colonia)) v *= POZO_MULT; // v0.99.334: el tren de mina sube la carga
    o.prod[pr.r] = (o.prod[pr.r] ?? 0) + v;
  }
  return m;
}
/** v0.99.334: una colonia está unida a la ciudad si tiene un Pozo de mina terminado y la ciudad también. */
export const POZO_MULT = 1.3;
export function pozoUnido(e: Economia, colonia: number): boolean {
  let ciudad = false, col = false;
  for (const b of e.edificios) if (b.tipo === 'pozo_mina' && activo(b)) { if (b.colonia === undefined) ciudad = true; else if (b.colonia === colonia) col = true; }
  return ciudad && col;
}
/** v0.78: radio del territorio de una colonia (crece con la era). */
export const radioColonia = (e: Economia) => valorEra('colonia', eraDe(e));
/** v0.78: núcleos de colonia terminados. */
/** v0.99.59: cuántas colonias se pueden tener a la vez (según la Casa de Ultramar; sin ella, ninguna). */
export const maxColonias = (e: Economia) => (e.edificios.some((b) => b.tipo === 'oficina_colonial' && activo(b)) ? valorEra('oficina_colonial', eraDe(e)) : 0);
export const nucleosColonia = (e: Economia) => e.edificios.filter((b) => b.tipo === 'colonia' && b.obra <= 0);
/** v0.78: plazas para colonos (núcleo + casas de su territorio) y puestos de trabajo de una colonia. */
export function plazasColonia(e: Economia, id: number) {
  let v = CO.PLAZAS_NUCLEO;
  for (const b of e.edificios) if (b.colonia === id && activo(b) && DEF[b.tipo].vivienda) v += DEF[b.tipo].vivienda! * b.nivel;
  return v;
}
export const puestosColonia = (e: Economia, id: number) => e.edificios.reduce((a, b) => a + (b.colonia === id && activo(b) ? puestos(b) : 0), 0);
/** v0.78: marca qué edificios pertenecen a cada colonia y crea su estado. En partidas antiguas, las colonias que ya
 *  existían reciben gratis los colonos justos para sus puestos (para que sus minas no se paren de golpe). */
export function marcarColonias(e: Economia, ciudad?: Ciudad) {
  const cols = nucleosColonia(e);
  if (!cols.length && !e.colonias) { for (const b of e.edificios) b.colonia = undefined; return; }
  const rc = radioColonia(e);
  for (const b of e.edificios) {
    b.colonia = undefined;
    if (b.tipo === 'colonia' || (ciudad && Math.hypot(b.x - ciudad.x, b.y - ciudad.y) <= ciudad.radio)) continue; // lo que está en el territorio del castillo es de la capital
    for (const c of cols) if (Math.hypot(b.x - c.x, b.y - c.y) <= rc) { b.colonia = c.id; break; }
  }
  const primera = !e.colonias;
  e.colonias ??= {};
  for (const c of cols) if (!e.colonias[c.id]) e.colonias[c.id] = CO.nueva(primera ? Math.min(plazasColonia(e, c.id), puestosColonia(e, c.id)) : 0);
  for (const id of Object.keys(e.colonias)) if (!cols.some((c) => c.id === +id)) { e.poblacion += e.colonias[+id].colonos; delete e.colonias[+id]; } // colonia derribada: vuelven a casa
  for (const c of cols) { const col = e.colonias[c.id]; col.ef = CO.manoObra(col.colonos, puestosColonia(e, c.id)); }
}
/** v0.78: manda colonos de la capital a una colonia (n < 0 los hace volver). Devuelve cuántos se han movido. */
export function moverColonos(e: Economia, id: number, n: number) {
  const col = e.colonias?.[id];
  if (!col) return 0;
  const q = n > 0 ? Math.max(0, Math.min(n, HOG.adultos(e) - 1, plazasColonia(e, id) - col.colonos)) : -Math.min(-n, col.colonos);
  col.colonos += q; e.poblacion -= q;
  col.ef = CO.manoObra(col.colonos, puestosColonia(e, id));
  if (q > 0) ajustarAsignacion(e);
  return q;
}
/** v0.79: ¿vuelan los convoyes? (tecnología «Dirigibles de carga» y carbón para el viaje) */
export const convoyAereo = (e: Economia) => TC.tiene(e, 'dirigibles') && e.rec.carbon >= CO.DIRIGIBLE.carbon;
/** v0.79: las caravanas vuelan en dirigible (el doble de rápido) con la tecnología. */
export const multCaravanaAerea = (e: Economia) => (TC.tiene(e, 'dirigibles') ? CO.DIRIGIBLE.vel : 1);
/** v0.78: avanza las colonias: producción, consumo, hambre y convoy con la capital. */
/** v0.99.329: fuerza de las incursiones topo contra una colonia en (x, y) (0 = no vienen). La pone main (sabe de la tregua y del imperio). */
let multTopos: (x: number, y: number) => number = () => 0;
export function ponerIncursionTopo(f: (x: number, y: number) => number) { multTopos = f; }
export function simularColonias(e: Economia, ciudad: Ciudad, dt: number, azar: () => number = Math.random): string[] {
  if (!e.colonias) return [];
  const av: string[] = [], pc = produccionColonias(e, ciudad), cap = capacidad(e, ciudad), era = eraDe(e), aereo = convoyAereo(e);
  nucleosColonia(e).forEach((c, i) => {
    const col = e.colonias![c.id];
    if (!col) return;
    const p = pc.get(c.id) ?? { prod: {}, puntales: 0 };
    const dur = CO.duracion(Math.hypot(c.x + 1 - ciudad.x, c.y + 1 - ciudad.y), era, col.camino, aereo);
    const r = CO.paso(col, `la colonia ${i + 1}`, p.prod, p.puntales, dt, dur, Math.round(CO.cargaConvoy(era, aereo) * (1 + VR.bonos(col.vir).carga)), e.rec, cap, PRECIO, azar, aereo);
    e.poblacion += r.vuelven;
    av.push(...r.avisos);
    const torres = e.edificios.filter((b) => b.colonia === c.id && (b.tipo === 'torre' || b.tipo === 'ballesta') && activo(b)).length; // v0.89
    av.push(...CO.bandidos(col, `la colonia ${i + 1}`, torres, dt, azar));
    av.push(...CO.incursionTopos(col, `la colonia ${i + 1}`, torres, multTopos(c.x + 1, c.y + 1), dt, azar)); // v0.99.329
  });
  // v0.99.59: si cae una fortaleza colonial, se pierde la colonia entera (edificios, colonos, guarnición y almacén)
  for (const n of nucleosColonia(e)) if (e.colonias[n.id]?.caida) { e.edificios = e.edificios.filter((b) => b.id !== n.id && b.colonia !== n.id); delete e.colonias[n.id]; }
  // v0.90: colonias hermanas: un carro va y viene entre las dos y presta comida y madera a la que le falta
  const nucs = nucleosColonia(e).map((n) => ({ id: n.id, x: n.x, y: n.y })), carga = CO.convoyDe(era).carga;
  const reservaDe = (id: number, n: { x: number; y: number }) => { const p = pc.get(id) ?? { prod: {}, puntales: 0 }, cl = e.colonias![id]; return CO.reserva(cl, p.puntales, CO.duracion(Math.hypot(n.x + 1 - ciudad.x, n.y + 1 - ciudad.y), era, cl.camino, aereo)); };
  for (const n of nucs) {
    const h = CO.hermanaDe(nucs, n.id), a = e.colonias[n.id];
    if (!a) continue;
    if (!h || h.id < n.id || !e.colonias[h.id]) { a.ruta = undefined; continue; } // el carro lo lleva la de id menor
    const b = e.colonias[h.id], nb = nucs.find((x) => x.id === h.id)!;
    a.ruta = (a.ruta ?? 0) + dt;
    if (a.ruta < CO.duracion(h.dist, era)) continue;
    a.ruta = 0;
    const ra = reservaDe(n.id, n), rb = reservaDe(h.id, nb);
    a.ultRuta = { a: h.id, ida: CO.prestamo(a, ra, b, rb, carga), vuelta: CO.prestamo(b, rb, a, ra, carga) };
  }
  return av;
}
/** v0.47: cuánto cabe en la puerta de un edificio antes de que deje de producir (si nadie lo recoge). */
/** Lo deprisa que se investiga por los edificios de saber (1 = solo la biblioteca de la primera era). */
export function sabios(e: Economia, biblio = Math.max(0, ...e.edificios.filter((b) => b.tipo === 'biblioteca' && activo(b)).map((b) => b.nivel))) {
  let n = 1 + (tiene(e, 'gabinete') ? valorEra('gabinete', eraDe(e)) : 0); // v0.46: gabinete de inventores
  for (const b of e.edificios) if (activo(b)) { if (b.tipo === 'universidad') n += valorEra('universidad', eraDe(e)) * b.nivel; if (b.tipo === 'observatorio') n += valorEra('observatorio', eraDe(e)) * b.nivel; }
  return biblio > 0 ? n * valorEra('biblioteca', eraDe(e)) : n; // v0.99.52
}
export const stockMax = (b: Edificio) => 60 * b.nivel;
/** Lo que se gana o se gasta por minuto, para enseñarlo: por debajo de uno, con un decimal (la leña de una casa en invierno); nunca «-0». */
export function textoRitmo(v: number): string {
  const n = Math.abs(v) < 1 ? Math.round(v * 10) / 10 : Math.round(v);
  return n < 0 ? `${n}`.replace('.', ',') : `+${Math.abs(n)}`.replace('.', ',');
}
/** Variación neta por minuto de cada recurso. */
export function tasas(e: Economia, ciudad: Ciudad, /** I063: se le dice de dónde sale cada cambio (desglose.ts) */ anota?: (r: Recurso, causa: string, v: number) => void): Record<Recurso, number> {
  const t: Record<Recurso, number> = { comida: 0, madera: 0, piedra: 0, hierro: 0, carbon: 0, cobre: 0, laton: 0, acero: 0, eter: 0, oro: 0 };
  const antes = { ...t }, va = (causa: string) => { if (anota) for (const r of RECURSOS) { if (t[r] !== antes[r]) anota(r, causa, t[r] - antes[r]); antes[r] = t[r]; } };
  const ef = eficiencia(e), bono = bonoBase(e);
  let banco = 0, fundi = 0;
  for (const b of e.edificios) {
    if (b.colonia !== undefined) continue; // v0.78: lo de las colonias va a su propio almacén
    const pr = prodBruta(e, ciudad, b, ef, bono);
    if (pr) t[pr.r] += pr.v;
    if (b.yac && activo(b) && !e.fuegos?.includes(b.id)) t.madera -= MN.puntales(b.nivel); // v1.4: mina de extracción
    if (b.tipo === 'banco' && activo(b)) banco += b.nivel;
    if (b.tipo === 'fundicion' && activo(b)) fundi += b.nivel;
    // v0.59: acería: hierro + carbón → acero (6 de acero por minuto y nivel; gasta 6 de hierro y 4 de carbón)
    if (b.tipo === 'aceria' && activo(b) && (e.rec.hierro ?? 0) > 0 && (e.rec.carbon ?? 0) > 0) { t.acero += valorEra('aceria', eraDe(e)) * b.nivel * ef; t.hierro -= 6 * b.nivel * ef; t.carbon -= 4 * b.nivel * ef; }
    if (b.tipo === 'latoneria' && activo(b) && (e.rec.cobre ?? 0) > 0 && (e.rec.carbon ?? 0) > 0) { t.laton += valorEra('latoneria', eraDe(e)) * b.nivel * ef; t.cobre -= 8 * b.nivel * ef; t.carbon -= 4 * b.nivel * ef; }
    if (activo(b) && CARBON_MIN[b.tipo]) t.carbon -= CARBON_MIN[b.tipo]! * b.nivel;
    va('ed:' + b.tipo);
  }
  if ((e.rec.carbon ?? 0) <= 0) for (const b of e.edificios) if (b.tipo === 'fabrica' && activo(b)) t.hierro -= produccionEd(b) * ef * (bono + TC.bonoRecurso(e, 'hierro'));
  va('ed:fabrica');
  // los animales de las granjas ganaderas dan leche, huevos y lana, y comen; la carne sale al sacrificarlos (simular)
  const gan = ganaderiaDe(e);
  t.comida += gan.comida * ef * (e.carneMult ?? 1) - gan.pienso; t.oro += gan.oro * ef; va('ganado');
  { const pm = (e.prodMult ?? 1) * (e.trabajoCiudad ?? 1) * IND.multProd({ rec: e.rec as Record<string, number>, merc: e.merc }) * (1 + IND.bonoUnicas(e.indUnicas, 'prod')); if (pm !== 1) for (const r of RECURSOS) if (r !== 'oro' && t[r] > 0) t[r] *= pm; }
  va('bonos');
  // v1.4: la despensa vende comida cuando escasea
  { const dn = e.edificios.filter((b) => b.tipo === 'despensa' && activo(b)).reduce((a, b) => a + b.nivel, 0);
    if (dn && e.rec.comida < 60 && e.rec.oro > 80) { const k = valorEra('despensa', eraDe(e)); t.comida += 30 * dn * k; t.oro -= 60 * dn * k; } }
  va('ed:despensa');
  t.hierro *= 1 + valorEra('fundicion', eraDe(e)) * fundi; va('ed:fundicion');
  if (t.comida > 0) t.comida *= 1 + IND.bonoUnicas(e.indUnicas, 'comida'); // v0.99.304
  if (t.comida > 0) t.comida *= climaComida * (1 + (e.comidaMult ?? 0));
  va('clima');
  t.madera -= lenaInvierno(e); va('lena');
  const tropa = comeTropa(e.soldados ?? 0, e.enGuerra), fieras = (e.fieras ?? 0) * COME.fiera;
  t.comida -= e.poblacion * COME.vecino * (1 + (e.consumoMult ?? 0)) + tropa + fieras;
  if (anota) { if (tropa) anota('comida', 'tropa', -tropa); if (fieras) anota('comida', 'fieras', -fieras); antes.comida -= tropa + fieras; va('vecinos'); }
  t.oro += (1 + (e.oroMult ?? 0)) * e.poblacion * 0.6 * (1 + valorEra('banco', eraDe(e)) * banco + bonoAyuntamiento(e) + efectosClases(e).oro + CF.impuestosExtra(e) + TC.bonoImpuestos(e) + (reliq(e, 'tablilla_oro') ? 0.1 : 0)) * factorFelicidad(e) * evOro * (e.sueloMult ?? 1) + ciudad.nivel * 5 + (reliq(e, 'perla_kraken') ? 20 : 0);
  if (anota) { anota('oro', 'castillo', ciudad.nivel * 5); antes.oro += ciudad.nivel * 5; va('impuestos'); }
  // v0.99.343: las mansiones pagan su oro (más en cada era y en suelo caro); los bloques de pisos cuestan mantenerlos
  for (const b of e.edificios) if (activo(b) && b.colonia === undefined) {
    if (b.tipo === 'mansion') t.oro += valorEra('mansion', eraDe(e)) * b.nivel * (e.sueloMult ?? 1);
    else if (b.tipo === 'bloque_pisos') t.oro -= 2 * b.nivel;
    va('ed:' + b.tipo);
  }
  if (t.oro > 0) t.oro *= (1 + IND.bonoUnicas(e.indUnicas, 'oro')) * IND.multRopa({ rec: e.rec as Record<string, number>, merc: e.merc }); // v0.99.304: ropa y fábricas únicas
  va('bonos');
  t.oro -= gastosOro(e); va('gastos');
  return t;
}

/** v0.99.528 (H097): lo que se cobra de impuestos (vecinos y castillo), con sus bonos: lo mismo que dice la ficha del Oro. */
export function impuestos(e: Economia, ciudad: Ciudad): number { let v = 0; tasas(e, ciudad, (r, causa, n) => { if (r === 'oro' && (causa === 'impuestos' || causa === 'castillo')) v += n; }); return v; }
/** Factor de rendimiento según el terreno que rodea al edificio (se calcula al colocarlo). */
export function factorTerreno(tipo: TipoEd, x: number, y: number, tipoEn: (x: number, y: number) => number) {
  const p = DEF[tipo].produce;
  if (!p || p.modo === 'fijo') return 1;
  let n = 0, total = 0;
  for (let j = -p.radio; j <= p.radio + 1; j++)
    for (let i = -p.radio; i <= p.radio + 1; i++) {
      total++;
      const tt = tipoEn(x + i, y + j), pc = pesoCueva(tipo, tt); // v0.99.324: en las cuevas pesa el bioma
      if (pc !== null) n += pc; else if (p.terreno.includes(tt)) n++;
    }
  // v0.63: en tierra de delta los campos rinden un 30 % más (limo del río)
  // v0.99.183: la ceniza de un volcán cercano abona la tierra (+30 %)
  if (p.modo === 'fertil') return (0.4 + 0.8 * (n / total)) * (p.r === 'comida' && esDelta(x + 1, y + 1) ? 1.3 : 1) * (p.r === 'comida' && volcanCerca(x + 1, y + 1, RADIO_FERTIL, (a, b) => { const t = tipoEn(a, b); return t === T.VOLCAN || t === T.CENIZA; }) ? BONO_FERTIL : 1);
  // v0.65: en el fondo de un cañón la roca está a la vista: minas y canteras rinden un 25 % más
  const canon = (p.r === 'piedra' || p.r === 'hierro') && esCanon(x + 1, y + 1) ? BONO_CANON : 1;
  return Math.min(1.5, Math.max(0.1, n / 14)) * canon;
}

// ---------------- v0.23: vapor, contaminación y felicidad ----------------
/** Carbón que quema cada edificio de vapor por minuto y nivel (sin carbón, la forja no da bono y la fábrica para). */
export const CARBON_MIN: Partial<Record<TipoEd, number>> = { forja: 1, fabrica: 2, banos: 1, caldera: 2, invernadero_termal: 1, destileria_eter: 2, hilanderia: 1 };
/** Humo de cada edificio por nivel. */
export const HUMO: Partial<Record<TipoEd, number>> = { fabrica_bombas: 3, sastreria: 1, conserveria_imperial: 4, fabrica_locomotoras: 8, tablonera: 2, molino_vapor: 2, laminadora: 5, fabrica_maquinaria: 6, forja: 4, fabrica: 6, latoneria: 5, aceria: 5, mina_carbon: 4, canon: 1, hangar: 3, estacion: 3 };
/** Parte del humo que quitan los filtros de los talleres (0 a 1). */
export const filtros = (e: Economia) => Math.min(1, valorEra('taller', eraDe(e)) * e.edificios.reduce((a, b) => a + (b.tipo === 'taller' && activo(b) ? b.nivel : 0), 0));
/** Contaminación de la ciudad (0 o más): humo de los edificios menos los filtros del taller (−20 % por nivel). */
export function contaminacion(e: Economia) {
  let h = 0;
  for (const b of e.edificios) if (activo(b)) h += (HUMO[b.tipo] ?? 0) * b.nivel;
  return Math.round(h * (1 - filtros(e)));
}
/** Felicidad que da cada edificio por nivel (v1.0: plaza, templo, baños; el Gran Reloj, fijo). */
export const ALEGRIA: Partial<Record<TipoEd, number>> = { ...(Object.fromEntries(FE_IDS.filter((id) => FE[id].ef.animo).map((id) => [id, FE[id].ef.animo])) as Partial<Record<IdFe, number>>), lavadero: 2, fuente: 2, parque: 7, plaza: 6, templo: 10, banos: 14, taberna: 8, banos_termales: 20, jardin_flotante: 16, galeria_comercial: 10 };
/** Felicidad 0-100: parte de 80, baja con la contaminación y sube con plazas, templos, baños y el Gran Reloj. */
/** v0.99.344: cómo viven los vecinos: en casa están más contentos; en bloques de pisos, menos.
 *  Media de ánimo por vecino según su vivienda (casa +6, mansión +12, bloque de pisos −10). */
export const ANIMO_VIVIENDA: Partial<Record<TipoEd, number>> = { casa: 6, mansion: 12, bloque_pisos: -10 };
export function animoVivienda(e: Economia) {
  let suma = 0, cap = 0;
  for (const b of e.edificios) {
    const w = ANIMO_VIVIENDA[b.tipo];
    if (w === undefined || !activo(b) || b.colonia !== undefined) continue;
    const c = (DEF[b.tipo].vivienda ?? 0) * b.nivel * (b.tipo === 'bloque_pisos' ? valorEra('bloque_pisos', eraDe(e)) : 1);
    suma += w * c; cap += c;
  }
  return cap ? Math.round(suma / cap) : 0;
}
/** v0.99.458 (D004): sin oro para los sueldos hay malestar, pero nada más: basta con volver a tener algo guardado */
export const sinPaga = (e: Economia) => (e.rec.oro ?? 0) < 1 && gastosOro(e) > 0;
/** COM-02: una causa del ánimo. `ir` = dónde se arregla o se ve: «ver:tipo» (ese edificio), «haz:tipo» (construirlo) o «ap:apartado» (de Vecinos). */
export type ApuntaAnimo = (causa: string, v: number, ir?: string) => void;
/** De dónde sale el `ajusteAnimo` de esta partida, causa a causa. No se guarda: se rehace cada segundo, con el propio ajuste. */
const causasAjuste = new WeakMap<Economia, { causa: string; v: number; ir?: string }[]>();
/** Empieza la cuenta del ajuste de ánimo desde cero. */
export function vaciarAnimo(e: Economia) { e.ajusteAnimo = 0; causasAjuste.set(e, []); }
/** Suma (o resta) al ajuste de ánimo diciendo por qué: es la única forma de tocarlo, para que la lista de Vecinos siempre cuadre. */
export function sumarAnimo(e: Economia, causa: string, v: number, ir?: string) {
  if (!v) return;
  e.ajusteAnimo = (e.ajusteAnimo ?? 0) + v; let l = causasAjuste.get(e); if (!l) causasAjuste.set(e, (l = [])); l.push({ causa, v, ir });
}
const ALEGRES_ERA = new Set<TipoEd>(['plaza', 'templo', 'taberna', 'banos']);
/** Con `apunta` avisa de cada sumando con su nombre (los de edificio, «ed:tipo»), como `tasas`: la lista sale de la misma cuenta. */
export function felicidad(e: Economia, apunta?: ApuntaAnimo) {
  let f = 0; const era = eraDe(e), s = (causa: string, v: number, ir?: string) => { f += v; if (v) apunta?.(causa, v, ir); };
  s('Punto de partida', 80); s('Humo de los talleres', -2 * contaminacion(e), apunta && masHumo(e));
  const viv = animoVivienda(e); s(viv < 0 ? 'Viven apretados en bloques de pisos' : 'Viven bien en sus casas', viv, 'ver:bloque_pisos'); s('Sin oro para los sueldos', sinPaga(e) ? -8 : 0, 'haz:mercado');
  for (const b of e.edificios) if (activo(b)) {
    const v = b.tipo === 'teatro' ? 6 * bonoTeatro(era) * b.nivel : b.tipo === 'parque' ? 7 * valorEra('parque', era) * b.nivel : ALEGRES_ERA.has(b.tipo) ? (ALEGRIA[b.tipo] ?? 0) * valorEra(b.tipo as 'plaza', era) * b.nivel : b.tipo === 'estatua' ? valorEra('estatua', era) * b.nivel : (ALEGRIA[b.tipo] ?? 0) * b.nivel; f += v; if (v) apunta?.('ed:' + b.tipo, v, 'ver:' + b.tipo);
    if (b.tipo === 'reloj') s('ed:reloj', 15); if (b.tipo === 'banos' && (e.rec.carbon ?? 0) <= 0) s('Baños fríos: no hay carbón', -ALEGRIA.banos! * b.nivel, 'haz:mina_carbon');
  }
  s('Fábricas únicas', IND.bonoUnicas(e.indUnicas, 'animo')); s('Tienen muebles', IND.animoMuebles({ rec: e.rec as Record<string, number>, merc: e.merc }, e.poblacion));
  const aj = e.ajusteAnimo ?? 0; f += aj; if (apunta) { let q = aj; for (const c of causasAjuste.get(e) ?? []) { q -= c.v; apunta(c.causa, c.v, c.ir); } if (Math.abs(q) > 0.01) apunta('Otras cosas', q); }
  s('Fiestas y tiempo de la estación', evAnimo); s('Pasan frío: no hay leña', sinLena(e) ? -22 : 0, 'haz:aserradero'); s('Habilidades y familia del Rey', HB.felicidad(e)); // v0.99.10: Carisma del Rey
  const luz = LU.animoLuces(e); s(luz < 0 ? 'Calles a oscuras' : 'Calles iluminadas', luz, 'haz:farola'); // v0.99.11
  s('Obras del Confín', IG.felicidad(e)); s('Árboles de habilidades', AR.ef(e, 'felicidad')); s('Estancias del castillo', AZ.ef(e, 'felicidad'));
  return Math.max(0, Math.min(100, Math.round(f)));
}
/** El edificio que más humo echa (para ir a él desde la lista). */
function masHumo(e: Economia) { const b = e.edificios.filter((q) => activo(q) && HUMO[q.tipo]).sort((a, q) => HUMO[q.tipo]! * q.nivel - HUMO[a.tipo]! * a.nivel)[0]; return b && 'ver:' + b.tipo; }
/** Impuestos: menos si la gente está descontenta (por debajo de 60); hasta +10 % si está muy contenta (90-100). */
export const factorFelicidad = (e: Economia) => { const f = felicidad(e); return f >= 60 ? 1 + Math.max(0, f - 90) / 100 : 0.5 + f / 120; };

/** v0.45: a qué ritmo avanza una obra: 0 si faltan materiales o no hay obreros en ella; 1 con uno, +50 % por cada otro (máx. 3).
 *  Sin obreros definidos (tests antiguos, simulaciones) avanza sola como antes. */
export function ritmoObra(e: Economia, id: number, falta?: Partial<Record<Recurso, number>>) {
  if (!e.obreros) return 1;
  if (falta && Object.values(falta).some((v) => (v ?? 0) > 0)) return 0;
  const n = Math.min(3, e.obreros.filter((o) => o.estado === 'obra' && o.obj === id).length);
  return n ? 1 + 0.5 * (n - 1) : 0;
}
/** v0.55: segundos de trabajo de un obrero para despejar una casilla de vegetación. */
export const LIMPIAR_T = 1.5;
/** v0.45: materiales que hay que llevar a una obra (copia del coste, sin ceros). */
export function materiales(c: Coste): Partial<Record<Recurso, number>> | undefined {
  const o: Partial<Record<Recurso, number>> = {};
  for (const r of RECURSOS) if ((c[r] ?? 0) > 0 && r !== 'oro') o[r] = c[r];
  return Object.keys(o).length ? o : undefined;
}
/** Los aserraderos con parcelas: crecen los árboles, los leñadores cortan y la madera de cada árbol sale a la puerta. */
function avanzarBosques(e: Economia, dt: number) {
  for (const b of e.edificios) {
    if (b.tipo !== 'aserradero' || !b.arboles || b.obra > 0) continue;
    const fuego = e.fuegos?.includes(b.id), ritmo = fuego || !activo(b) ? 0 : b.asig === undefined ? 1 : Math.min(1, b.asig / Math.max(1, puestos(b)));
    const caidos = BA.avanzar(b, dt, ritmo), por = caidos.length ? (b.tronco ?? 0) / caidos.length : 0;
    for (const a of caidos) { const [x, y] = deClave(a.k); BA.alCaer.f?.(b, x, y, !!a.s, por); if (a.s) despejar(x, y); }
    if (caidos.length) { b.stock = Math.min(stockMax(b), (b.stock ?? 0) + (b.tronco ?? 0)); b.tronco = 0; }
    b.factor = BA.factorArboles(b);
  }
}
/** Avanza la simulación dt segundos. Devuelve mensajes para el jugador. */
export function simular(e: Economia, ciudad: Ciudad, dt: number): string[] {
  const avisos: string[] = CF.actualizar(e, dt); // v0.71: las casas suben o bajan de categoría
  for (const b of e.edificios) b.normaProd = e.distritos?.length ? DI.multProd(e, b) : undefined; // v0.77: normas de distrito
  marcarColonias(e, ciudad); // v0.78: qué edificios son de cada colonia
  for (const r of RECURSOS) if (!(e.rec[r] >= 0)) e.rec[r] = 0; // partidas antiguas: recursos nuevos a 0
  for (const b of e.edificios) if (b.obra <= 0 && b.despejar) { for (const [x, y] of b.despejar) despejar(x, y); b.despejar = undefined; b.limpia = undefined; } // terminado de golpe (trucos)
  for (const b of e.edificios)
    if (b.obra > 0) {
      // v0.55: antes de levantar el edificio, los obreros despejan árboles y matas del solar (una casilla cada LIMPIAR_T s)
      if (b.despejar?.length) {
        b.limpia = (b.limpia ?? 0) + dt * ritmoObra(e, b.id, b.falta);
        while (b.limpia >= LIMPIAR_T && b.despejar.length) { const [x, y] = b.despejar.shift()!; despejar(x, y); b.limpia -= LIMPIAR_T; }
        if (b.despejar.length) continue;
        b.despejar = undefined; b.limpia = undefined;
      }
      b.obra -= dt * TC.ritmoObras(e) * heroeObras * ritmoObra(e, b.id, b.falta);
      if (b.obra <= 0) {
        b.obra = 0; b.enMejora = undefined;
        avisos.push(b.nivel > 1 ? `Mejora terminada: ${DEF[b.tipo].nombre}, nivel ${b.nivel}.` : `Obra terminada: ${DEF[b.tipo].nombre}.`);
      }
    }
  // v0.21: investigación en la Biblioteca
  const biblio = Math.max(0, ...e.edificios.filter((b) => b.tipo === 'biblioteca' && activo(b)).map((b) => b.nivel));
  const hecha = TC.avanzar(e, dt * sabios(e, biblio) * TC.ritmoInvestigacion(e), biblio); // v0.81: sabiduría del éter
  if (hecha) avisos.push(`🔬 Investigación terminada: ${TC.TEC[hecha].nombre}. ${TC.TEC[hecha].desc}`);
  { const sig = TC.seguirCola(e, eraDe(e), biblio > 0, (k) => pagar(e, k)); if (sig) avisos.push(`Siguiente de la cola: investigas ${TC.TEC[sig].nombre}.`); } // v0.99.495 (H505)
  avanzarBosques(e, dt);
  for (const b of e.edificios) if (b.tipo === 'ganaderia' && b.corral?.length && b.obra <= 0) {
    const r = GN.pasar(b, dt, e.rec.comida > 5, activo(b) && (b.asig === undefined || b.asig > 0) && !e.fuegos?.includes(b.id));
    if (r.carne) e.rec.comida = Math.min(Math.max(e.rec.comida, capacidad(e, ciudad)), e.rec.comida + r.carne * valorEra('ganaderia', eraDe(e)) * (e.carneMult ?? 1));
  }
  const t = tasas(e, ciudad), cap = capacidad(e, ciudad);
  if (e.porteo) {
    // v0.47: lo producido se queda en la puerta del edificio hasta que un transportista lo lleve (transportistas.ts)
    const porId = new Map(e.edificios.map((x) => [x.id, x])); // v0.99.48: sin buscar en la lista por cada edificio
    for (const [id, p] of produccionPorEdificio(e, ciudad)) {
      t[p.r] -= p.v;
      const b = porId.get(id)!;
      if (b.arboles) { b.tronco = Math.min(stockMax(b), (b.tronco ?? 0) + (p.v * dt) / 60); continue; } // sale cuando cae el árbol
      b.stock = Math.min(stockMax(b), (b.stock ?? 0) + (p.v * dt) / 60);
    }
  }
  // con el almacén vacío (o con todos escondidos por una horda) la gente come de lo que espera en la puerta de las granjas
  let falta = e.porteo ? -(e.rec.comida + (t.comida * dt) / 60) : 0;
  for (const b of e.edificios) { if (falta <= 0) break; if (b.colonia !== undefined || !b.stock || b.obra > 0 || DEF[b.tipo].produce?.r !== 'comida') continue; const q = Math.min(b.stock, falta); b.stock -= q; falta -= q; e.rec.comida += q; }
  const hambre = falta > 0 || !e.porteo;
  for (const r of RECURSOS) {
    const v = e.rec[r] + (t[r] * dt) / 60;
    e.rec[r] = r === 'oro' ? Math.max(0, v) : Math.max(0, Math.min(Math.max(cap, e.rec[r]), v));
  }
  { // v0.99.303: industria: las plantas transforman, la terminal vende y la ciudad gasta, todo solo
    e.merc = e.merc ?? {};
    const alm = { rec: e.rec as Record<string, number>, merc: e.merc };
    e.indInf = IND.simular(alm, e.edificios.filter((b) => b.colonia === undefined), e.poblacion, dt, eficiencia(e)); // sin obreros suficientes, rinde menos como todo
    e.rec.comida += IND.comerConservas(alm, e.poblacion, cap, dt);
    e.indUnicas = IND.simularUnicas(alm, e.edificios.filter((b) => b.colonia === undefined), dt, eficiencia(e));
  }
  avisos.push(...simularColonias(e, ciudad, dt)); // v0.78: colonias y convoyes
  // población: crece si hay casa y comida; se marcha si hay hambre
  const viv = vivienda(e, ciudad);
  e.crece += dt;
  if (hambre && e.rec.comida <= 0 && t.comida < 0) {
    if (e.crece >= esperaHambre(e.poblacion)) { e.crece = 0; HOG.seMarcha(e); e.poblacion = Math.max(1, e.poblacion - 1); avisos.push('¡Hambre! Un vecino abandona la ciudad'); }
  } else if (e.sinCrecer) { // v0.99.33: epidemia: no llega nadie
    e.crece = 0;
  } else if (e.poblacion < viv - HOG.perdon(e) && e.rec.comida > 5 && felicidad(e) >= 30) {
    if (e.crece >= esperaVecino(e) * animoLlegada(felicidad(e))) { e.crece = 0; if (HOG.naceNino(e, viv)) e.ninos!++; e.poblacion++; }
  } else if (!e.adapta && e.poblacion >= viv && e.poblacion < viv + Math.max(2, Math.ceil(viv * 0.15)) && e.rec.comida > 20 && felicidad(e) >= 50) {
    // v0.99.4: si la ciudad atrae, llega gente aunque no haya casa (duerme a la puerta del castillo: pueblo.ts)
    if (e.crece >= 1.5 * esperaVecino(e)) { e.crece = 0; e.poblacion++; avisos.push('🧳 Ha llegado una familia nueva pero no tiene casa: duerme a la puerta del castillo.'); }
  } else if (e.poblacion > viv + Math.max(2, Math.ceil(viv * 0.15))) {
    if (e.crece >= 6) { e.crece = 0; e.poblacion--; }
  } else e.crece = 0;
  { const h = HOG.crecer(e, viv, dt, ritmoLlegada(e.poblacion)); if (h.includes('se-va')) avisos.push('Un joven sin casa propia se marcha a buscarla a otra ciudad. Construye casas para que se queden.'); }
  return avisos;
}

/** Precio en oro de 1 unidad en el mercado (comprar); vender da la mitad. */
export const PRECIO: Record<Recurso, number> = { comida: 1, madera: 1, piedra: 1.5, hierro: 3, carbon: 2, cobre: 3, laton: 6, acero: 7, eter: 12, oro: 1 };
/** Oro que cuesta (comprar) o que da (vender) `cantidad` de `r` con la cotización `factor` (mercado global). */
/** v0.99.458 (D010): por muchos bonos que se junten, nunca se vende más caro de lo que se compra */
export const VENTA_MAX = 0.85;
export const precioMercado = (e: Economia, r: Recurso, cantidad: number, comprar: boolean, factor = 1) =>
  Math.max(1, Math.ceil(PRECIO[r] * factor * cantidad * (comprar ? 1 : Math.min(VENTA_MAX, TC.ventaMercado(e) + bonoVentaMercado(eraDe(e))))));
/** `factor` = cotización del mercado global (src/juego/mercado.ts); 1 = precio base. */
export function comerciar(e: Economia, ciudad: Ciudad, r: Recurso, cantidad: number, comprar: boolean, factor = 1) {
  if (r === 'oro') return false;
  const precio = precioMercado(e, r, cantidad, comprar, factor);
  if (comprar) {
    if (e.rec.oro < precio || e.rec[r] + cantidad > capacidad(e, ciudad)) return false;
    e.rec.oro -= precio;
    e.rec[r] += cantidad;
  } else {
    if (e.rec[r] < cantidad) return false;
    e.rec[r] -= cantidad;
    e.rec.oro += precio;
  }
  return true;
}
