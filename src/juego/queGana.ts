// COM-03: «¿qué gano?» antes de mejorar un edificio. Se copia la ciudad con ese edificio un nivel por encima y se vuelven a hacer
// las cuentas del juego (nada de números copiados): lo que cambia es lo que se enseña. Si se añade a un edificio un efecto que crece
// con el nivel, su medida va aquí. Sin DOM.
import * as ACO from './acogida';
import * as B from './bestias';
import * as BA from './bosqueAserradero';
import * as CAL from './calamidades';
import * as C from './combate';
import * as E from './economia';
import type { Ciudad, Economia, Edificio, Recurso } from './economia';
import * as EDU from './educacion';
import * as EM from './emergencias';
import * as FC from './ferrocarril';
import * as FE50 from './fe50';
import * as FUN from './funeraria';
import * as GN from './ganado';
import * as IND from './industria';
import * as INS from './instruccion';
import * as JUS from './justicia';
import * as K from './caminos';
import * as LUJ from './lujos';
import * as LU from './luces';
import * as MC from './mercantes';
import { valorEra } from './mejorasEra';
import * as MN from './minas';
import { coma } from './numeros';
import { cosecha, enEstacion } from './cosechas';
import * as PA from './parcelas';
import { produccionDe } from './produccionFicha';
import * as VOC from './vocacion';
import * as Z5 from './z5';
import * as SMI from './sanidadMilitar';
import * as SO from './sociedad';
import * as PLZ from './plazaArmas';
import * as VC from './vidaCiudad';
import * as VET from './veteranos';

/** v0.99.95: los que mejoran con la era cuentan nivel × su valor de la era. */
const ESCALADOS = new Set<string>(['hospicio', 'vertedero', 'dique', 'cementerio', 'monumento', 'bodega', 'telar', 'joyeria', 'censo', 'aduana', 'refugio', 'puerta_ciudad', 'caldera', 'tuberias', 'escuela_naval', 'calabozo', 'molino_coral', 'faro_costa']);
/** Suma de niveles de cada tipo de edificio terminado. */
export function nivEra(eco: Economia): Record<string, number> {
  const niv: Record<string, number> = {}, era = E.eraDe(eco);
  for (const b of eco.edificios) if (E.activo(b)) niv[b.tipo] = (niv[b.tipo] ?? 0) + b.nivel * (ESCALADOS.has(b.tipo) ? valorEra(b.tipo as Parameters<typeof valorEra>[0], era) : 1);
  return niv;
}
/** Guardias que mantiene un cuerpo de guardia. */
export const guardias = (b: { nivel: number }, era: number) => valorEra('cuerpo_guardia', era) * b.nivel;

/** Impuestos de más por la oficina del censo, y rendimiento de la ciudad con fábricas según la red de vapor (1 = normal). */
export const oroCenso = (niv: Record<string, number>) => 0.03 * (niv.censo ?? 0);
export const vaporTuberias = (niv: Record<string, number>) => 0.92 + Math.min(0.2, 0.05 * (niv.tuberias ?? 0));

export interface Contexto { /** soldados caídos que recuerda el monumento */ caidos?: number }
export interface Medida { nombre: string; v: number; /** decimales */ dec?: number; unidad?: string; /** más es peor (tiempo, gasto) */ alReves?: boolean; signo?: boolean; /** no cuenta como mejora de lo que hace el edificio */ aparte?: boolean }

/** Todo lo que este edificio da con su nivel de ahora. Solo sirve comparado con lo mismo a otro nivel. */
export function medidas(e: Economia, c: Ciudad, b: Edificio, x: Contexto = {}): Medida[] {
  const era = E.eraDe(e), niv = nivEra(e), t = b.tipo, l: Medida[] = [], m = (nombre: string, v: number, o: Partial<Medida> = {}) => { if (Number.isFinite(v)) l.push({ nombre, v, ...o }); }, pc = { dec: 0, unidad: '%', signo: true };
  const def = E.DEF[t], pro = t === 'fabrica' ? null : cosecha(t) ? produccionDe(e, c, b) : enEstacion(null, () => produccionDe(e, c, b)), pp = b.yac ? E.produccionPorEdificio(e, c).get(b.id) : undefined, pr = pro ?? (pp ? { r: pp.r, v: pp.v } : null);
  if (pr) m(E.NOMBRE_RECURSO[pr.r] + (cosecha(t) ? '' : ' en su temporada'), pr.v, { dec: 1, unidad: 'por minuto' });
  if (def.vivienda) { if (t === 'casa') m('Familias', b.nivel); m('Caben', b.colonia === undefined ? E.vivienda(e, c) - E.vivienda({ ...e, edificios: e.edificios.filter((q) => q !== b) }, c) : def.vivienda * b.nivel, { unidad: 'vecinos' }); }
  if (def.almacen) m('Almacén', E.cabeAlmacen(b, era), { unidad: 'de cada recurso', signo: true });
  if (IND.esPlanta(t)) { const r = IND.PLANTAS[t]; for (const [k, n] of Object.entries(r.entra)) m('Gasta', n * b.nivel, { unidad: `de ${((IND.NOMBRE_MERC as Record<string, string>)[k] ?? E.NOMBRE_RECURSO[k as Recurso]).toLowerCase()} por minuto`, alReves: true }); for (const [k, n] of Object.entries(r.sale)) m(IND.NOMBRE_MERC[k as IND.Merc], n! * b.nivel, { unidad: 'por minuto' }); m('Sitio en su puerta', IND.PUERTA_MAX * b.nivel); }
  if (t === IND.TERMINAL) m('Vende', IND.EXPORTA_MIN * b.nivel, { unidad: 'mercancías por minuto' });
  // lo que cambia en la ciudad entera
  if (b.colonia === undefined) { const q = E.tasas(e, c); for (const r of E.RECURSOS) if (r !== pr?.r) m(`${E.NOMBRE_RECURSO[r]} de la ciudad`, q[r], { dec: 1, unidad: 'por minuto', signo: true }); }
  { let bruto = 0; E.felicidad(e, (_n, v) => { bruto += v; }); const fe = FE50.sumar(niv as never), ci = { niv, poblacion: e.poblacion, felicidad: 50, crimen: 0, policia: 0, oro: 0, era, casas: e.edificios.filter((q) => q.tipo === 'casa').length } as CAL.Ciudad;
    m('Ánimo', bruto + fe.animo + CAL.efectos(CAL.nuevasCalamidades(), ci, 0).animo + VET.animoMonumento(niv.monumento ?? 0, x.caidos ?? 0), { dec: 1 });
    m('Oro por la fe', fe.oro * 100, { ...pc, dec: 1 }); m('Producción por la fe', fe.prod * 100, { ...pc, dec: 1 }); m('Ataque por la fe', fe.ataque * 100, { ...pc, dec: 1 }); m('Crimen que evita la fe', fe.crimen, { dec: 1 }); m('Salud por la fe', fe.salud * 100, { ...pc, dec: 1 });
    m('Basura recogida de', CAL.limpieza(ci), { unidad: 'vecinos' }); m('Mendigos atendidos', CAL.beneficencia(ci));
    m('Protección contra la sequía', CAL.prot.sequia(ci) * 100, { unidad: '%' }); m('Protección contra las plagas', CAL.prot.plaga(ci) * 100, { unidad: '%' }); m('Protección contra las riadas', CAL.prot.inundacion(ci) * 100, { unidad: '%' }); m('Protección contra las huelgas', CAL.prot.huelga(ci) * 100, { unidad: '%' });
    const en = { niv, policia: 0, nivelCastillo: c.nivel } as never; m('Presos que caben', JUS.capacidadCarcel(en)); m('Vigilancia', JUS.vigilancia(en) * 100, { unidad: '%' }); m('Sin casa que caben en el castillo', ACO.refugioCastillo(en)); }
  if (t === 'plaza_armas') m('Soldados que forman', PLZ.caben(b.nivel, era));
  m('Humo de la ciudad', E.contaminacion(e), { dec: 1, alReves: true });
  m('Producción de toda la ciudad', (E.bonoProduccion(e) - 1) * 100, pc); m('Ataque de tus tropas y torres', (E.bonoAtaque(e) - 1) * 100, pc); m('Defensa de la muralla', E.defensaMuralla(e)); m('Tratados a la vez', E.maxTratados(e));
  m('Agua para', SO.capacidadAgua(e), { unidad: 'vecinos' }); m('Atractivo para los turistas', VC.atractivo(e.edificios), { dec: 1 });
  m('Plazas de bestias', B.capacidadEstablo(e)); m('Huevos a la vez', B.plazasIncubadora(e)); m('Crías raras o mejores', (1 - B.probRareza(B.nivelIncubadora(e))[0]) * 100, { unidad: '%' });
  // lo de cada edificio
  if (t === 'bomberos' || t === 'comisaria' || t === 'hospital' || Object.values(EM.CENTRAL).includes(t)) { m('Agentes', EM.agentes(b)); m('Llegan a', EM.radio(b, e), { dec: 1, unidad: 'casillas' }); if (t === 'comisaria') m('Detectives', EM.detectives(e)); }
  if (t === 'farola') m('Ilumina a', LU.lucesDe({ ...e, edificios: [b] })[0]?.r ?? 0, { dec: 1, unidad: 'casillas' });
  if (t === 'cementerio') m('Tumbas', FUN.cabenTumbas(b, era)); if (FUN.esFunerario(t)) m('Carros fúnebres', FUN.numCoches(b));
  if (t === 'crematorio') { m('Tarda', FUN.segundosHorno(b, era), { dec: 1, unidad: 'segundos cada vez', alReves: true }); m('Esperan su turno', FUN.colaHorno(b)); }
  if (SMI.esSanidad(t)) { m('Cura', SMI.cura(b, era) * 100, { dec: 1, unidad: '% de la vida por segundo' }); m('Llega a', SMI.radio(b), { dec: 1, unidad: 'casillas' }); m('Camas', SMI.camas(b, era)); }
  if (t === 'puerto') m('Cada barco trae', Math.round(MC.oroLlegada('barco', b.nivel) * valorEra('puerto', era)), { unidad: 'de oro' });
  if (t === 'estacion') { m('Vagones', FC.maxVagones(b.nivel)); if (e.tren) for (const [r, v] of Object.entries(FC.cargaViaje(FC.normalizar(e.tren), b.nivel, valorEra('estacion', era)).rec)) m(`Cada tren: ${E.NOMBRE_RECURSO[r as Recurso].toLowerCase()}`, v!); }
  if (t === 'granja') m('Campos que admite', PA.maxCampos(b.nivel)); if (t === 'aserradero') m('Parcelas de árboles', BA.maxArboles(b.nivel));
  if (t === 'ganaderia') { m('Corrales', GN.corrales(b.nivel)); m('Animales por corral', GN.aforo(b.nivel)); }
  if (b.yac) { m('Profundidad', MN.PROFUNDIDAD(b.nivel), { unidad: 'metros' }); m('Puntales', MN.puntales(b.nivel), { dec: 1, unidad: 'de madera por minuto', alReves: true }); }
  if (t === 'academia') m('Tropas en instrucción', INS.plazas(b.nivel));
  if (t === 'escuela' || t === 'academia' || t === 'universidad') { const cap = EDU.capacidad({ poblacion: 0, escuelas: niv.escuela ?? 0, academias: niv.academia ?? 0, universidades: niv.universidad ?? 0, puestos: {} }); m('Titulados', t === 'escuela' ? cap.basico : t === 'academia' ? cap.medio : cap.superior, { dec: 1, unidad: 'por minuto' }); }
  if (t === 'universidad' || t === 'observatorio' || t === 'biblioteca') m('Velocidad de investigar', E.sabios(e) * 100, { unidad: '%' }); if (t === 'biblioteca') m('Nivel de los estudios', b.nivel);
  for (const k of LUJ.LUJOS) if (LUJ.INFO[k].ed === t) m(LUJ.INFO[k].nombre, LUJ.INFO[k].porMin * (niv[t] ?? 0), { dec: 1, unidad: 'por minuto' });
  if (t === 'cuerpo_guardia') m('Guardias', guardias(b, era));
  if (t === 'torre' || t === 'canon' || t === 'tesla' || t === 'ballesta' || t === 'trampa') { m('Daño', C.danoDefensa(t, b.nivel, era) * E.bonoAtaque(e)); m('Alcance', C.alcanceDefensa(t, b.nivel, era), { dec: 1, unidad: 'casillas' }); }
  if (t === 'cochera') m('Transportistas, carga y alcance', E.multCochera(e) * 100, { unidad: '%' });
  if (t === 'ahumadero') m('Comida del mar', (E.bonoAhumado(e) - 1) * 100, pc);
  if (t === 'fundicion') m('Todo el hierro', valorEra('fundicion', era) * niv.fundicion * 100, pc);
  if (t === 'molino') m('Granjas a su lado', (E.bonoMolino({ ...e, edificios: [b] }, b) - 1) * 100, pc);
  if (t === 'taller') m('Humo que filtra', E.filtros(e) * 100, { unidad: '%' });
  if (t === 'despensa') { const h = (s: boolean) => E.tasas({ ...e, rec: { ...e.rec, comida: 0, oro: 1000 }, edificios: s ? [b] : [] }, c).comida; m('Compra, si falta comida, hasta', h(true) - h(false), { unidad: 'por minuto' }); }
  if (t === 'fabrica_bombas') m('Una bomba cada', Z5.SEG_BOMBA / niv.fabrica_bombas, { unidad: 'segundos', alReves: true });
  if (t === 'caldera' && era >= 3) m('Casas con calefacción en invierno', Math.floor(10 * niv.caldera));
  if (t === 'censo') m('Impuestos', oroCenso(niv) * 100, { ...pc, dec: 1 }); if (t === 'tuberias') m('Rendimiento con la red de vapor', vaporTuberias(niv) * 100, { unidad: '%' });
  if (t === 'aduana') m('Oro del peaje y la aduana', JUS.efectos({ ...JUS.nuevaJusticia(), peaje: 0 }, { niv, felicidad: 60, policia: 0 } as never).oro * 100, { ...pc, dec: 1 });
  if (t === 'estacion') m('Tren blindado que defiende', +(b.nivel >= 2));
  { const v = VOC.IDS_VOC.filter((q) => VOC.VOCACIONES[q].eds[t]).sort((p, q) => VOC.VOCACIONES[q].eds[t]! - VOC.VOCACIONES[p].eds[t]!)[0]; if (v) m(`Puntos para ser ${VOC.VOCACIONES[v].nombre.toLowerCase()}`, VOC.puntos(e.edificios)[v], { aparte: true }); } // la vocación a la que más ayuda
  m('Trabajadores', E.puestos(b), { aparte: true });
  return l;
}
export interface LineaGana { nombre: string; antes: string; despues: string; unidad?: string; peor?: boolean }
export interface Gana { lineas: LineaGana[]; /** lo que hace que mejorar ahora no sirva: en rojo */ avisos: string[] }
/** La misma ciudad con ese edificio ya mejorado y, si hay vecinos libres, con sus puestos nuevos cubiertos. */
export function mejorada(e: Economia, b: Edificio): { e: Economia; b: Edificio } {
  const nb: Edificio = { ...b, nivel: b.nivel + 1, obra: 0 };
  if (b.asig !== undefined) nb.asig = Math.max(b.asig, Math.min(E.puestos(nb), b.asig + E.libres(e), b.tope ?? Infinity));
  if (b.arboles) nb.factor = BA.factorArboles(nb as never);
  const n: Economia = { ...e, edificios: e.edificios.map((q) => (q === b ? nb : q)) }; return { e: n, b: nb };
}
const escribe = (q: Medida) => `${q.signo && q.v > 0 ? '+' : ''}${coma(q.v, q.dec ?? 0)}`.replace('-', '−');
export function queGana(e: Economia, c: Ciudad, b: Edificio, x: Contexto = {}): Gana {
  const d = mejorada(e, b), a = medidas(e, c, b, x), p = medidas(d.e, c, d.b, x), avisos: string[] = [], lineas: LineaGana[] = [];
  let mejor = 0;
  for (const q of p) {
    const o = a.find((y) => y.nombre === q.nombre && y.unidad === q.unidad) ?? { ...q, v: 0 }, dif = q.v - o.v;
    if (/ de la ciudad$/.test(q.nombre) && Math.abs(dif) < 0.5) continue; // migajas de los impuestos
    if (q.nombre === 'Ánimo') { // el tope de 0 a 100 se aplica aquí para poder decir que ya no cabe más
      if (Math.abs(dif) < 0.05) continue; const t = (v: number) => Math.max(0, Math.min(100, Math.round(v)));
      if (t(o.v) === t(q.v)) { if (dif > 0) { avisos.push(t(q.v) === 100 ? `Da ${coma(dif, 1)} más de ánimo, pero la ciudad ya está al 100 %.` : `Da ${coma(dif, 1)} más de ánimo, pero la ciudad está tan mal que no se notará.`); mejor++; } continue; }
      lineas.push({ nombre: 'Ánimo de la ciudad', antes: `${t(o.v)}`, despues: `${t(q.v)}`, unidad: '%', ...(dif < 0 ? { peor: true } : {}) }); if (dif > 0) mejor++; continue;
    }
    const s0 = escribe({ ...q, v: o.v }), s1 = escribe(q); if (s0 === s1) continue;
    const peor = q.alReves ? dif > 0 : dif < 0; if (!peor && !q.aparte) mejor++;
    lineas.push({ nombre: q.nombre, antes: s0, despues: s1, ...(q.unidad ? { unidad: q.unidad } : {}), ...(peor ? { peor } : {}) });
  }
  const orden = (q: LineaGana) => (/^(Trabajadores|Puntos para)/.test(q.nombre) ? 3 : q.nombre === 'Ánimo de la ciudad' ? 1 : / de la ciudad$/.test(q.nombre) ? 2 : 0); lineas.sort((p1, p2) => orden(p1) - orden(p2)); // primero lo del propio edificio
  const r = E.DEF[b.tipo].produce?.r, cap = E.capacidad(e, c), mas = E.puestos(d.b) - E.puestos(b);
  if (r && b.vial === K.CASTIGO_AISLADO) avisos.push('Primero ponle calle: hoy rinde la mitad.');
  if (r && r !== 'oro' && r !== 'comida' && b.colonia === undefined && e.rec[r] >= cap * 0.98) avisos.push(`El almacén de ${E.NOMBRE_RECURSO[r].toLowerCase()} está lleno: antes haz sitio o gástalo.`);
  if (b.asig !== undefined && mas > 0) {
    const vacios = E.puestos(d.b) - d.b.asig!, pierde = lineas.some((q) => q.peor && r && q.nombre === E.NOMBRE_RECURSO[r]);
    if (b.tope !== undefined && b.tope < E.puestos(d.b) && vacios > 0) avisos.push(`Tiene puesto un límite de ${b.tope} trabajadores: súbelo para llenar los puestos nuevos.`);
    else if (vacios > 0) avisos.push(`Faltan vecinos libres: se ${vacios === 1 ? 'quedaría 1 puesto vacío' : `quedarían ${vacios} puestos vacíos`}${pierde ? ' y rendiría menos que ahora' : ''}.`);
  }
  if (!mejor && !lineas.some((q) => q.nombre === E.NOMBRE_RECURSO[r as Recurso])) avisos.push(mas > 0 ? 'Lo que hace no crece con el nivel: solo tendría más puestos de trabajo.' : 'Lo que hace no crece con el nivel.');
  return { lineas, avisos };
}
