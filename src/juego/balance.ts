// v0.98 «Balance»: la ciudad dice lo que le falta y por qué. Cada cosa que construyes arregla un problema y a menudo
// crea otro (más casas → más bocas y más manos; más talleres → más humo…). Este módulo lo diagnostica (lógica pura)
// y main.ts lo enseña en el panel «Tu ciudad pide» y en la vista previa al colocar.
import { COME } from './racion';
import { cosecha, enEstacion, temporada, textoTemporada } from './cosechas';
import { ESTACION_MS } from './clima';
import { teFaltan } from './faltaGente';
import { coma } from './numeros';
import * as E from './economia';
import * as HOG from './hogares';
import * as CF from './confort';
import { valorEra } from './mejorasEra';
import type { Economia, Ciudad, TipoEd, Recurso } from './economia';
/** qué edificio echan de menos las casas: «sin comida» parecía que pasaban hambre con el almacén lleno */
const LEJOS_DE: Record<CF.Necesidad, (era: number) => string> = { comida: () => 'una despensa', agua: () => 'una fuente', fe: (e) => (e < 2 ? 'un oratorio' : 'un templo'), ocio: (e) => (e < 2 ? 'una plaza' : 'una taberna'), educacion: () => 'una escuela' };

export type Nivel = 'mal' | 'aviso' | 'bien';
export interface Diagnostico {
  id: 'comida' | 'vivienda' | 'trabajo' | 'felicidad' | 'almacen' | 'servicios' | 'lena' | 'piedra';
  icono: string; nivel: Nivel;
  /** 0..1 para la barrita (1 = perfecto) */
  barra: number;
  texto: string; consejo: string;
  /** edificios que lo arreglarían, en orden de preferencia */
  sugiere: TipoEd[];
  /** lo que se arregla con un botón en vez de con un edificio */ arregla?: 'limites';
}
const ORDEN: Record<Nivel, number> = { mal: 0, aviso: 1, bien: 2 };
export const productoresDe = (r: Recurso) => E.ORDEN_ED.filter((t) => E.DEF[t].produce?.r === r);
const ALEGRES: TipoEd[] = ['plaza', 'taberna', 'templo', 'parque', 'fuente', 'banos', 'teatro'];

/** v0.99.437: con comida para más minutos que estos no se avisa (salía lo primero «se acaba en 261 min»). */
export const COMIDA_AVISO_MIN = 45;
/** v0.99.500: por debajo de esta parte de su rendimiento, la cantera está mal puesta */
export const CANTERA_FLOJA = 0.35;
/** Comida que se va a gastar en todo el invierno, quitando lo que sí da en invierno. */
export const gastoInvierno = (e: Economia, c: Ciudad) => Math.max(0, -enEstacion('invierno', () => E.tasas(e, c)).comida) * (ESTACION_MS / 60000);
/** v0.99.528: vecinos que habrán llegado dentro de esos minutos si sigue habiendo casas. El primer aviso del otoño no los contaba: decía «faltan 20» y acababan faltando 520. */
export function llegaran(e: Economia, minutos: number): number {
  const an = E.felicidad(e); if (e.sinCrecer || an < 30) return 0;
  const q = { poblacion: e.poblacion, soldados: e.soldados } as Economia; let s = minutos * 60; while (s > 0 && (s -= E.esperaVecino(q) * E.animoLlegada(an)) >= 0) q.poblacion++;
  return q.poblacion - e.poblacion;
}
/** la ciudad con esos vecinos de más, solo para echar la cuenta de la comida */
const con = (e: Economia, n: number): Economia => ({ ...e, poblacion: e.poblacion + n });
const INVIERNO_MIN = ESTACION_MS / 60000;
/** Lo que se gastará en el invierno que viene dentro de `quedan` minutos, con la gente que habrá a mitad de él. */
export const gastoInviernoQueViene = (e: Economia, c: Ciudad, quedan: number) => gastoInvierno(con(e, llegaran(e, quedan + INVIERNO_MIN / 2)), c);
/** En otoño: lo que faltará si todo sigue como ahora y siguen llegando vecinos (con lo guardado y lo que quede de cosecha, hasta donde cabe). Fuera del otoño, 0. */
export function faltaInvierno(e: Economia, c: Ciudad): number {
  const q = temporada(); if (q?.est !== 'otono') return 0;
  return Math.max(0, gastoInviernoQueViene(e, c, q.quedan) - Math.min(E.capacidad(e, c), e.rec.comida + E.tasas(con(e, llegaran(e, q.quedan / 2)), c).comida * q.quedan));
}
/** Diagnóstico de la ciudad, de lo más urgente a lo que va bien. */
export function diagnostico(e: Economia, c: Ciudad): Diagnostico[] {
  const out: Diagnostico[] = [], t = E.tasas(e, c), cap = E.capacidad(e, c), viv = E.vivienda(e, c), pob = e.poblacion;
  // 🍞 comida: lo primero, sin comida la gente se va
  {
    const tc = t.comida, r = e.rec.comida;
    const min = tc < -0.05 ? r / -tc : Infinity;
    if (min <= COMIDA_AVISO_MIN) {
      out.push({ id: 'comida', icono: '🍞', nivel: min < 3 ? 'mal' : 'aviso', barra: Math.max(0, Math.min(1, min / 15)),
        texto: `Comida ${tc.toFixed(0)}/min${r < 1 ? ': ¡se acabó!' : ` · se acaba en ${min < 1 ? 'menos de 1' : Math.floor(min)} min`}`,
        consejo: temporada()?.est === 'invierno' ? `En invierno el campo no da nada. ${r < 1 ? 'La gente pasa hambre y se marcha: compra' : 'Compra'} comida en la despensa o el mercado, caza, pesca o busca marisco; el ganado sí da.` : r < 1 ? 'La gente pasa hambre y se marcha. Construye una granja ya o pon más trabajadores en las que tienes.' : 'Gastas más comida de la que produces. Una granja más, o un pesquero junto al agua.',
        sugiere: productoresDe('comida').filter((q) => cosecha(q)) });
    } else if (faltaInvierno(e, c) > 0) {
      const f = faltaInvierno(e, c), quedan = temporada()!.quedan, gasta = gastoInviernoQueViene(e, c, quedan), mas = llegaran(e, quedan + INVIERNO_MIN / 2);
      out.push({ id: 'comida', icono: '🍞', nivel: 'aviso', barra: Math.max(0, 1 - f / gasta), texto: `Para el invierno faltan ${Math.ceil(f / 10) * 10} de comida`,
        consejo: `En invierno las granjas no dan nada y gastarás unas ${Math.ceil(gasta / 10) * 10}${mas > 1 ? `, contando ${mas} vecinos más que llegarán` : ''}. ${gasta > cap ? `En tu almacén solo caben ${cap}: haz otro almacén.` : 'Llena el almacén antes de que hiele.'}`, sugiere: gasta > cap ? ['almacen'] : productoresDe('comida').filter((q) => cosecha(q)) });
    } else out.push({ id: 'comida', icono: '🍞', nivel: 'bien', barra: 1, texto: `Comida ${tc < 0 ? '' : '+'}${tc.toFixed(0)}/min`, consejo: min < Infinity ? `Gastas un poco más de lo que produces, pero tienes para ${min < 120 ? `${Math.floor(min)} min` : `${Math.floor(min / 60)} horas`}.` : 'Hay comida de sobra: la ciudad puede crecer.', sugiere: [] });
  }
  // 🏠 vivienda: sin casas libres no llega nadie
  {
    const lleno = pob >= viv, hijos = HOG.sinCasaPropia(e, viv), faltan = e.adapta ? Math.ceil((pob - viv + HOG.perdon(e)) / 4) : 0;
    out.push(hijos > 0 && pob <= viv
      ? { id: 'vivienda', icono: '🏠', nivel: hijos > HOG.aguantan(viv) ? 'mal' : 'aviso', barra: 0.25, texto: `${hijos} ${hijos > 1 ? 'jóvenes' : 'joven'} sin casa propia`, consejo: `Se ${hijos > 1 ? 'han' : 'ha'} hecho mayor${hijos > 1 ? 'es' : ''} y no cabe${hijos > 1 ? 'n' : ''} con sus padres: cada planta de una casa es para 2 adultos y 2 niños. Construye casas o sube de nivel las que tienes.`, sugiere: ['casa'] }
      : faltan > 0 && pob <= viv
      ? { id: 'vivienda', icono: '🏠', nivel: 'aviso', barra: 0.35, texto: `Harán falta ${faltan} ${faltan > 1 ? 'casas' : 'casa'}`, consejo: `En cada planta caben 2 adultos y 2 niños, y tus casas tenían a más gente. Tienes ${Math.ceil((e.adapta?.t ?? 0) / 60)} min de juego para construir o mejorar casas antes de que nadie duerma fuera.`, sugiere: ['casa'] }
      : lleno
      ? pob > viv
        ? { id: 'vivienda', icono: '🏠', nivel: pob - viv >= 3 ? 'mal' : 'aviso', barra: 0.15, texto: `${Math.floor(pob) - viv} ${Math.floor(pob) - viv === 1 ? 'vecino' : 'vecinos'} sin casa`, consejo: 'Duermen con una manta a la puerta del castillo. Si en 2 días no tienen casa, se manifestarán. ¡Construye casas!', sugiere: ['casa'] }
        : { id: 'vivienda', icono: '🏠', nivel: 'aviso', barra: 0.3, texto: `Casas llenas (${pob}/${viv})`, consejo: 'No cabe nadie más: construye casas para que lleguen vecinos (más impuestos y más trabajadores).', sugiere: ['casa'] }
      : { id: 'vivienda', icono: '🏠', nivel: 'bien', barra: Math.min(1, 0.5 + (viv - pob) / Math.max(4, viv)), texto: `Vecinos ${pob}/${viv}`, consejo: 'Hay sitio: llegará gente nueva mientras haya comida y estén contentos.', sugiere: [] });
  }
  // 👷 trabajo: puestos frente a vecinos
  {
    const puestos = E.puestosUtiles(e, E.capacidad(e, c)), manos = HOG.adultos(e), sobran = manos - puestos, parados = E.libres(e), lim = E.limitados(e), huecos = lim.reduce((s, b) => s + E.puestos(b) - (b.asig ?? 0), 0);
    if (parados >= 2 && huecos > 0) { // hay gente y hay puestos, pero se limitaron a mano: un solo aviso con la causa
      const nom = [...new Set(lim.map((b) => E.DEF[b.tipo].nombre.toLowerCase()))];
      out.push({ id: 'trabajo', icono: '👷', nivel: 'aviso', barra: 0.6, texto: `${parados} sin trabajo y ${huecos} ${huecos > 1 ? 'puestos cerrados' : 'puesto cerrado'}`, consejo: `Limitaste a mano los trabajadores de ${lim.length > 1 ? `${lim.length} edificios` : 'un edificio'} (${nom.slice(0, 3).join(', ')}${nom.length > 3 ? '…' : ''}). Quita los límites y se colocarán solos.`, sugiere: [], arregla: 'limites' });
    } else if (puestos > manos) {
      const ef = manos / puestos, sitio = viv - pob;
      out.push({ id: 'trabajo', icono: '👷', nivel: ef < (sitio >= 3 ? 0.5 : 0.7) ? 'mal' : 'aviso' /* v0.99.500: con casas libres la gente ya viene: no hay nada urgente que hacer */, barra: ef, texto: `${puestos - manos > 1 ? `Faltan ${puestos - manos} trabajadores` : 'Falta 1 trabajador'} (rinden al ${Math.round(ef * 100)} %)`,
        // v0.99.438: con camas libres pedía «más casas» mientras al lado decía que sobraba sitio
        consejo: sitio >= 3 ? 'Tienes más puestos que adultos. Hay casas libres y seguirá llegando gente: no abras más talleres todavía y, si algo te sobra, pasa a sus trabajadores a lo que falte (tócalo y usa − y +).'
          : 'Tienes más puestos que adultos: los edificios trabajan a medias. Construye casas (y comida para llenarlas) antes que más producción.', sugiere: sitio >= 3 ? [] : ['casa'] });
    } else if (sobran >= 4) {
      out.push({ id: 'trabajo', icono: '👷', nivel: 'aviso', barra: 0.6, texto: `${sobran} adultos sin trabajo`, consejo: 'Gente parada: un edificio que produzca lo que más te falte les dará trabajo.', sugiere: [...productoresDe(recursoMasEscaso(e, t)), ...productoresDe('madera'), ...productoresDe('piedra')] });
    } else out.push({ id: 'trabajo', icono: '👷', nivel: 'bien', barra: 1, texto: `Trabajo ${Math.min(manos, puestos)}/${puestos}`, consejo: 'Casi todos tienen trabajo y no faltan manos.', sugiere: [] });
  }
  // 😊 felicidad
  {
    const f = E.felicidad(e), humo = E.contaminacion(e);
    const av = E.animoVivienda(e);
    const causa = E.sinLena(e) ? 'pasan frío (sin leña)' : humo >= 8 ? `hay mucho humo (−${humo * 2})` : av < 0 ? `viven apretados en pisos (${av})` : 'les falta ocio';
    const sug = humo >= 8 ? ['taller', ...ALEGRES] as TipoEd[] : ALEGRES;
    out.push(f < 45 ? { id: 'felicidad', icono: '😊', nivel: 'mal', barra: f / 100, texto: `Felicidad ${f} %: ${causa}`, consejo: f < 30 ? 'Tan descontentos que no llega nadie y pagan la mitad. Plaza, taberna o templo los animan.' : 'Pagan menos impuestos. Una plaza, una taberna o un templo los animan.', sugiere: sug }
      : f < 60 ? { id: 'felicidad', icono: '😊', nivel: 'aviso', barra: f / 100, texto: `Felicidad ${f} %: ${causa}`, consejo: 'Por debajo del 60 % pagan menos impuestos.', sugiere: sug }
      : { id: 'felicidad', icono: '😊', nivel: 'bien', barra: f / 100, texto: `Felicidad ${f} %`, consejo: f >= 90 ? 'Muy contentos: pagan un poco más de impuestos.' : 'Contentos.', sugiere: [] });
  }
  // 🔥 leña en invierno
  if (E.lenaInvierno(e) > 0 && t.madera < 0 && e.rec.madera < 60) out.push({ id: 'lena', icono: '🔥', nivel: e.rec.madera < 1 ? 'mal' : 'aviso', barra: Math.min(1, e.rec.madera / 60), texto: `Leña: ${Math.floor(e.rec.madera)} y bajando`, consejo: 'En invierno las casas queman madera. Sin leña la gente se congela y se enfada mucho.', sugiere: productoresDe('madera') });
  // 📦 almacén lleno: se pierde lo que sobra. v0.99.506: solo cuando de verdad no cabe más (castillo y almacenes juntos), no al 97 %
  {
    let peor: Recurso | null = null, fr = 0;
    for (const r of E.RECURSOS) if (r !== 'oro' && t[r] > 0 && e.rec[r] / cap > fr) { fr = e.rec[r] / cap; peor = r; }
    const guarda = (['almacen', 'mercado'] as TipoEd[]).some((x) => !E.motivoNoEdificio(e, x, c.nivel)), faltan = E.trabajadoresNecesarios(e) > pob;
    if (peor && e.rec[peor] >= cap - 1) out.push({ id: 'almacen', icono: '📦', nivel: 'aviso', barra: 1 - fr, texto: `No cabe más ${E.NOMBRE_RECURSO[peor].toLowerCase()}`, consejo: `${faltan ? 'Te sobra: quita ahí trabajadores (tócalo y usa −) y ponlos donde falten' : 'Lo que no cabe se pierde: gástalo en obras'}${guarda ? ', amplía con un almacén o véndelo en el mercado' : ''}.`, sugiere: faltan && peor === 'comida' ? ['mercado'] : ['almacen', 'mercado'] });
  }
  // v0.99.500: la piedra es lo que frena el principio: o la cantera está mal puesta, o se compra con lo que sobra
  {
    const cs = e.edificios.filter((b) => b.tipo === 'cantera' && b.obra <= 0 && b.colonia === undefined), floja = cs.length > 0 && cs.every((b) => b.factor < CANTERA_FLOJA), pide = E.CASTILLO[c.nivel]?.coste.piedra ?? 0, falta = pide - e.rec.piedra;
    const sobra = e.rec.oro >= 300 || (['comida', 'madera'] as Recurso[]).some((r) => e.rec[r] >= cap * 0.9), hay = e.edificios.some((b) => b.tipo === 'mercado' && b.obra <= 0);
    if (floja && e.rec.piedra < cap * 0.9) out.push({ id: 'piedra', icono: '🪨', nivel: 'aviso', barra: 0.3, texto: `La cantera rinde poco (${Math.round(Math.max(...cs.map((b) => b.factor)) * 100)} %)`, consejo: 'Tiene pocas rocas cerca. Tócala y muévela pegada a unas colinas: sacará mucha más piedra.', sugiere: [] });
    else if (falta > 0 && sobra && falta / Math.max(0.1, t.piedra) > 4 && (hay || !E.motivoNoEdificio(e, 'mercado', c.nivel))) out.push({ id: 'piedra', icono: '🪨', nivel: 'aviso', barra: e.rec.piedra / pide, texto: `Faltan ${Math.ceil(falta)} de piedra para el castillo`, consejo: hay ? 'Cómprala en el Mercado con el oro que te sobra. Si no te llega, vende antes comida o madera.' : 'Con un Mercado puedes vender lo que te sobra y comprar piedra.', sugiere: hay ? [] : ['mercado'] });
  }
  // 🏘 servicios de las casas (comida, agua, fe, ocio cerca): más categoría = más vecinos e impuestos
  {
    const casas = e.edificios.filter((b) => b.tipo === 'casa' && b.obra <= 0 && b.colonia === undefined);
    if (casas.length >= 2) {
      const falta = new Map<CF.Necesidad, number>();
      const sv = CF.servicios(e); for (const b of casas) { const cu = CF.cubiertas(e, b, sv); for (const n of CF.pedidas(E.eraDe(e))) if (!cu[n.id]) falta.set(n.id, (falta.get(n.id) ?? 0) + 1); }
      // v0.99.438: solo lo que ya se puede construir (pedía una despensa media hora antes de abrirse)
      const abierta = (id: CF.Necesidad) => CF.NECESIDADES.find((x) => x.id === id)!.tipos.some((x) => !E.motivoNoEdificio(e, x as TipoEd, c.nivel));
      const [peor, n] = [...falta.entries()].filter(([id]) => abierta(id)).sort((a, b) => b[1] - a[1])[0] ?? [null, 0];
      const nec = CF.NECESIDADES.find((x) => x.id === peor);
      if (nec && n > 0) out.push({ id: 'servicios', icono: '🏘', nivel: n >= casas.length * 0.5 && n >= 3 ? 'aviso' : 'bien', barra: 1 - n / casas.length,
        texto: `${n} de ${casas.length} casas lejos de ${LEJOS_DE[nec.id](E.eraDe(e))}`, consejo: `Con ${nec.nombre.toLowerCase()} cerca, las casas suben de categoría: más vecinos y más impuestos.`, sugiere: nec.tipos });
      else if (falta.size) out.push({ id: 'servicios', icono: '🏘', nivel: 'bien', barra: 0.6, texto: 'Casas sencillas', consejo: 'Subirán de categoría cuando tu pueblo aprenda a construir más servicios.', sugiere: [] });
      else out.push({ id: 'servicios', icono: '🏘', nivel: 'bien', barra: 1, texto: 'Casas bien servidas', consejo: E.eraDe(e) < 2 ? 'Todas tienen comida, fe y ocio cerca.' : 'Todas tienen comida, agua, fe y ocio cerca.', sugiere: [] });
    }
  }
  return out.sort((a, b) => ORDEN[a.nivel] - ORDEN[b.nivel]);
}
/** El recurso básico que menos crece (para dar trabajo a los parados en algo útil). */
export function recursoMasEscaso(e: Economia, t: Record<Recurso, number>): Recurso {
  const basicos: Recurso[] = ['comida', 'madera', 'piedra'];
  return basicos.sort((a, b) => (t[a] + e.rec[a] / 50) - (t[b] + e.rec[b] / 50))[0];
}

/** Lo que pasaría al construir `tipo` en (x, y): frases cortas para la vista previa. */
export function efectoColocar(e: Economia, c: Ciudad, tipo: TipoEd, x: number, y: number, factor: number): { bien: string[]; mal: string[]; servidas: number[] } {
  const d = E.DEF[tipo], bien: string[] = [], mal: string[] = [], servidas: number[] = [];
  if (d.produce) {
    const v = E.produccionEd({ id: -1, tipo, x, y, nivel: 1, obra: 0, obraTotal: 1, factor } as E.Edificio, E.eraDe(e)) * (1 + E.bonoProduccion(e)) * (d.produce.r === 'comida' ? E.climaDeComida() : 1); // v0.99.494 (H005): con el tiempo que hace
    const k = cosecha(tipo), tt = textoTemporada(tipo);
    bien.push(`+${Math.round(v * (k || 1))} ${E.NOMBRE_RECURSO[d.produce.r].toLowerCase()}/min${k ? '' : ' en su temporada'}${d.trabajadores ? ' con todos sus trabajadores' : ''}`);
    if (tt) (k ? bien : mal).push(k ? tt : `ahora no es su temporada. ${tt}`);
  }
  if (d.vivienda) bien.push(`sitio para ${HOG.texto(d.vivienda)}`);
  if (d.almacen) bien.push(`+${d.almacen} de almacén`);
  const av = E.ANIMO_VIVIENDA[tipo];
  if (av) (av > 0 ? bien : mal).push(av > 0 ? 'sus vecinos viven contentos en casa propia' : 'sus vecinos viven apretados: menos felicidad');
  const al = E.ALEGRIA[tipo];
  if (al) bien.push(`+${coma(al)} felicidad`);
  const humo = E.HUMO[tipo];
  if (humo) mal.push(`humo: −${coma(humo * 2)} felicidad`);
  if (d.trabajadores) {
    const libres = HOG.adultos(e) - E.trabajadoresNecesarios(e);
    if (libres >= d.trabajadores) bien.push(`${d.trabajadores} trabajadores (tienes ${libres} libres)`);
    else mal.push(`necesita ${d.trabajadores} trabajadores y ${libres <= 0 ? 'no tienes ninguno libre' : `solo tienes ${libres} libre${libres > 1 ? 's' : ''}`} (${teFaltan(d.trabajadores, Math.max(0, libres))}): rendirá menos`);
  }
  // servicios para casas: a cuántas casas que no lo tienen llegaría
  for (const n of CF.NECESIDADES) if (n.tipos.includes(tipo)) {
    const sv = CF.servicios(e);
    for (const b of e.edificios) if (b.tipo === 'casa' && b.obra <= 0 && Math.hypot(b.x - x, b.y - y) <= CF.radioDe(n, E.eraDe(e)) && !CF.cubiertas(e, b, sv)[n.id]) servidas.push(b.id);
    if (servidas.length) bien.push(`${n.id === 'educacion' ? 'educación' : n.id} para ${servidas.length} casa${servidas.length > 1 ? 's' : ''} que no lo tenían`);
    else mal.push(`no llega a ninguna casa nueva (alcance ${CF.radioDe(n, E.eraDe(e))})`);
  }
  // v0.99.55: el molino mejora las granjas que tiene cerca
  if (tipo === 'molino') {
    const ext = (valorEra('molino', E.eraDe(e)) - 1) * 100;
    for (const b of e.edificios) if (b.tipo === 'granja' && b.obra <= 0 && Math.hypot(b.x - x, b.y - y) <= E.RADIO_MOLINO && E.bonoMolino(e, b) === 1) servidas.push(b.id);
    if (servidas.length) bien.push(`+${Math.round(ext)} % de comida en ${servidas.length} granja${servidas.length > 1 ? 's' : ''} cercana${servidas.length > 1 ? 's' : ''}`);
    else mal.push(`no hay granjas sin molino a ${E.RADIO_MOLINO} casillas`);
  }
  if (tipo === 'granja') { const f = E.bonoMolino(e, { id: -1, tipo, x, y, nivel: 1, obra: 0, obraTotal: 1, factor: 1 } as E.Edificio); if (f > 1) bien.push(`molino cerca: +${Math.round((f - 1) * 100)} %`); }
  // una casa: qué servicios tendría ahí
  if (tipo === 'casa') {
    const fake = { id: -1, tipo, x, y, nivel: 1, obra: 0, obraTotal: 1, factor: 1 } as E.Edificio, cu = CF.cubiertas(e, fake);
    const tiene = CF.NECESIDADES.filter((n) => cu[n.id]).map((n) => (n.id === 'educacion' ? 'educación' : n.id)), faltan = CF.pedidas(E.eraDe(e)).filter((n) => !cu[n.id]).map((n) => n.id);
    bien.push(`aquí sería «${CF.CATEGORIAS[Math.min(4, tiene.length)]}»${tiene.length ? ` (${tiene.join(', ')})` : ''}`);
    if (faltan.length) mal.push(`sin ${faltan.join(', ')} cerca`);
    const t = E.tasas(e, c);
    if (t.comida < d.vivienda! * COME.vecino) mal.push(`cada vecino come: ya vas justo de comida`);
  }
  return { bien, mal, servidas };
}
