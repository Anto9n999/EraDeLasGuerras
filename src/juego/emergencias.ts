/** v1.4: incendios, delincuencia y salud de la ciudad (lógica pura). Bomberos, policía y hospitales mejoran con la era. */
import * as RLJ from '../reloj';
import * as LU from './luces';
import { conDe, conEl, terminacion } from './peticiones';
import * as E from './economia';
import { valorEra } from './mejorasEra';
import { nuevosPresagios, normalizarPres, type Presagios } from './fe50';
import { nuevaCoaccion, normalizarCoa, type Coaccion } from './coaccion';
import { nuevasHistorias, normalizarHistorias, type Historias } from './historias';
import { nuevaCorte, normalizarCorte, type Corte } from './cortejo';
import { nuevosMatrimonios, normalizarMat, type Matrimonios } from './matrimonios';
import { nuevoNeutrales, normalizarNeutrales, type Neutrales } from './neutrales';
import { nuevaEducacion, normalizarEducacion, type Educacion } from './educacion';
import { nuevaHigiene, normalizarHigiene, type Higiene } from './ambiente';
import { nuevasFacciones, normalizarFacciones, type Facciones } from './facciones';
import { nuevoFes, normalizarFes, type EstadoFes } from './festivales';
import { nuevosEscombros, crear as crearEscombro, type Escombro } from './escombros';
import * as HU from './huella';
import { nuevosLujos, normalizarLujos, type Lujos } from './lujos';
import { nuevoSitio, normalizarSitio, type Sitio } from './sitio';
import { nuevaEsperanza, normalizarEsp, type Esperanza } from './esperanza';
import { nuevaAcogida, normalizarAco, type Acogida } from './acogida';
import { nuevasFamilias, normalizarFam, type Familias } from './familias';
import { nuevaJusticia, normalizarJus, type Justicia } from './justicia';
import { nuevasCalamidades, normalizarCal, type Calamidades } from './calamidades';
import { nuevosDetectives, normalizarDetectives, type Detectives } from './detectives';

import * as FU from './funeraria';
import * as SMI from './sanidadMilitar';
export interface Incendio { ed: number; f: number } // f: intensidad 0-100 (a 100 el edificio se quema)
export interface Emergencias {
  incendios: Incendio[];
  /** delincuencia 0-100 */
  crimen: number;
  /** fracción de vecinos enfermos 0-1 */
  enfermos: number;
  detenidos: number;
  robado: number;
  quemados: number;
  /** v1.9.7: casos de los detectives */
  det: Detectives;
  /** v0.99.85: basura, sequías, plagas, inundaciones, huelgas y mendigos */
  cal: Calamidades;
  /** v0.99.88: cárcel, juicios, contrabando, espías, miedo y amor */
  jus: Justicia;
  /** v0.99.88: vecinos con nombre, bodas, hijos y la dinastía */
  fam: Familias;
  /** v0.99.90: leyes de acogida, refugiados, tensión y ceremonias */
  aco: Acogida;
  /** v0.99.512: fallecidos, carros fúnebres y cementerios */
  fun: FU.Funeraria;
  /** v0.99.512: soldados en cama */
  san: SMI.Sanidad;
  /** v0.99.91: esperanza y descontento */
  esp: Esperanza;
  /** v0.99.93: esclavos, amenazas y sobornos */
  coa: Coaccion;
  /** v0.99.97: presagios (eclipses, cometas…) */
  pres: Presagios;
  /** v0.99.101: ciudad sitiada */
  sit: Sitio;
  /** v0.99.106: lujos de la nobleza */
  luj: Lujos;
  /** v0.99.109: escombros de edificios quemados */
  esc: Escombro[];
  /** v0.99.110: festivales por estación */
  fes: EstadoFes;
  /** v0.99.111: facciones y audiencias */
  fac: Facciones;
  /** v0.99.112: higiene de la ciudad */
  hig: Higiene;
  /** v0.99.113: estudios de los vecinos */
  edu: Educacion;
  /** v0.99.114: pueblos neutrales */
  neu: Neutrales;
  /** v0.99.115: bodas diplomáticas y herederos */
  mat: Matrimonios;
  /** v0.99.116: modos historia con los reinos (y esposas del Rey) */
  his: Historias;
  /** v0.99.122: esposas de la corte (pueblo, mercaderes, nobles…) */
  cor: Corte;
}
export const nuevasEmergencias = (): Emergencias => ({ incendios: [], crimen: 0, enfermos: 0, detenidos: 0, robado: 0, quemados: 0, det: nuevosDetectives(), cal: nuevasCalamidades(), jus: nuevaJusticia(), fam: nuevasFamilias(), aco: nuevaAcogida(), esp: nuevaEsperanza(), coa: nuevaCoaccion(), pres: nuevosPresagios(), sit: nuevoSitio(), luj: nuevosLujos(), esc: nuevosEscombros(), fes: nuevoFes(), fac: nuevasFacciones(), hig: nuevaHigiene(), edu: nuevaEducacion(), neu: nuevoNeutrales(), mat: nuevosMatrimonios(), his: nuevasHistorias(), cor: nuevaCorte(), fun: FU.nueva(), san: SMI.nueva() });
export function normalizar(x: Partial<Emergencias> | undefined): Emergencias { return { ...nuevasEmergencias(), ...(x ?? {}), incendios: x?.incendios ?? [], det: normalizarDetectives(x?.det), cal: normalizarCal(x?.cal), jus: normalizarJus(x?.jus), fam: normalizarFam(x?.fam), aco: normalizarAco(x?.aco), esp: normalizarEsp(x?.esp), coa: normalizarCoa(x?.coa), pres: normalizarPres(x?.pres), sit: normalizarSitio(x?.sit), luj: normalizarLujos(x?.luj), esc: Array.isArray(x?.esc) ? x!.esc! : [], fes: normalizarFes(x?.fes), fac: normalizarFacciones(x?.fac), hig: normalizarHigiene(x?.hig), edu: normalizarEducacion(x?.edu), neu: normalizarNeutrales(x?.neu), mat: normalizarMat(x?.mat), his: normalizarHistorias(x?.his), cor: normalizarCorte(x?.cor), fun: FU.normalizar(x?.fun), san: SMI.normalizar(x?.san) }; }

// v0.99.341 (rendimiento): se pedía cientos de veces por fotograma recorriendo todos los edificios; ahora se agrupan una vez
// cada 200 ms (o al cambiar el número de edificios) y se reutiliza.
let cacheL: { arr: E.Edificio[]; n: number; t: number; m: Map<E.TipoEd, E.Edificio[]> } | null = null;
const lista = (e: E.Economia, t: E.TipoEd): E.Edificio[] => {
  const ahora = RLJ.ahora();
  if (!cacheL || cacheL.arr !== e.edificios || cacheL.n !== e.edificios.length || ahora - cacheL.t > 200 || ahora < cacheL.t) {
    const m = new Map<E.TipoEd, E.Edificio[]>();
    for (const b of e.edificios) if (E.activo(b)) { const l = m.get(b.tipo); if (l) l.push(b); else m.set(b.tipo, [b]); }
    cacheL = { arr: e.edificios, n: e.edificios.length, t: ahora, m };
  }
  return cacheL.m.get(t) ?? [];
};
// ---------------- v0.99.79: RADIO DE EFICACIA y AGENTES ----------------
// Cada servicio llega con toda su fuerza hasta la mitad de su radio; de ahí hasta el borde va perdiendo (al borde,
// un 35 %), y pasado el radio casi no llega (a 1,3 veces el radio, nada). Las CENTRALES (central de bomberos,
// jefatura de policía, hospital general) llegan el doble de lejos y tienen muchos más agentes.
export type Servicio = 'bomberos' | 'comisaria' | 'hospital';
export const CENTRAL: Record<Servicio, E.TipoEd> = { bomberos: 'central_bomberos', comisaria: 'jefatura', hospital: 'hospital_general' };
const esCentral = (t: E.TipoEd) => t === 'central_bomberos' || t === 'jefatura' || t === 'hospital_general';
/** Edificios de un servicio (los normales y su central). */
export const edificiosDe = (e: E.Economia, sv: Servicio) => [...lista(e, sv), ...lista(e, CENTRAL[sv])];
/** Agentes de un edificio: bomberos (dotaciones), policías o médicos. */
export const agentes = (b: E.Edificio) => (esCentral(b.tipo) ? 6 + 2 * b.nivel : 2 + b.nivel);
/** Radio de eficacia (casillas): crece con la era y el nivel; el de una central es el doble. */
export function radio(b: E.Edificio, e: E.Economia): number {
  const sv = (esCentral(b.tipo) ? (Object.keys(CENTRAL) as Servicio[]).find((k) => CENTRAL[k] === b.tipo)! : b.tipo) as Servicio;
  const r = 13 + 2 * valorEra(sv, E.eraDe(e)) + 1.5 * b.nivel;
  return esCentral(b.tipo) ? r * 2 : r;
}
/** Eficacia 0-1 a una distancia `d` de un servicio de radio `r` (como en los city builders: dentro del radio llegan a
 *  tiempo; fuera también acuden, pero tardan tanto que apenas sirven: cae con el cuadrado de la distancia, nunca a 0). */
export function eficacia(d: number, r: number): number {
  if (d <= r * 0.5) return 1;
  if (d <= r) return 1 - 0.65 * ((d - r * 0.5) / (r * 0.5));
  return 0.35 * (r / d) ** 2;
}
/** Velocidad de los vehículos de emergencia (casillas/segundo): mejora con la era (carros → coches de vapor). */
export const velocidad = (e: E.Economia) => 1.5 + 0.5 * E.eraDe(e);
/** Segundos que tarda en llegar a (x,y) el edificio de ese servicio más cercano (Infinity si no hay ninguno). */
export function tiempoLlegada(e: E.Economia, sv: Servicio, x: number, y: number): number {
  let d = Infinity;
  for (const b of edificiosDe(e, sv)) d = Math.min(d, Math.hypot(b.x - x, b.y - y));
  return d / velocidad(e);
}
/** Tiempo medio de llegada a las casas (para el panel). */
export function tiempoMedio(e: E.Economia, sv: Servicio): number {
  const cs = e.edificios.filter((b) => b.tipo === 'casa' && E.activo(b));
  if (!cs.length || !edificiosDe(e, sv).length) return Infinity;
  return cs.reduce((a, b) => a + tiempoLlegada(e, sv, b.x, b.y), 0) / cs.length;
}
/** Fuerza de un servicio en un punto: agentes × mejora de la era × eficacia por la distancia (3 agentes = 1). */
export function cobertura(e: E.Economia, sv: Servicio, x: number, y: number): number {
  const v = valorEra(sv, E.eraDe(e));
  let p = 0;
  for (const b of edificiosDe(e, sv)) p += (agentes(b) / 3) * v * eficacia(Math.hypot(b.x - x, b.y - y), radio(b, e));
  return p * presu(e, sv);
}
/** Cobertura media de las viviendas (donde vive la gente: ahí se roba y se enferma). Sin casas, la de cualquier edificio. */
export function coberturaMedia(e: E.Economia, sv: Servicio): number {
  const cs = e.edificios.filter((b) => b.tipo === 'casa' && E.activo(b)), l = cs.length ? cs : e.edificios.filter((b) => E.activo(b));
  if (!l.length) return potencia(e, sv);
  return l.reduce((a, b) => a + cobertura(e, sv, b.x, b.y), 0) / l.length;
}
/** Fracción de viviendas bien atendidas (cobertura ≥ 0,5) por un servicio: para el panel. */
export function atendidas(e: E.Economia, sv: Servicio): number {
  const cs = e.edificios.filter((b) => b.tipo === 'casa' && E.activo(b));
  if (!cs.length) return 1;
  return cs.filter((b) => cobertura(e, sv, b.x, b.y) >= 0.5).length / cs.length;
}
/** Potencia total de un servicio (suma de agentes × era, sin contar distancias). */
export const potencia = (e: E.Economia, t: Servicio) => edificiosDe(e, t).reduce((a, b) => a + (agentes(b) / 3) * valorEra(t, E.eraDe(e)), 0) * presu(e, t);
// v0.99.367: presupuesto por servicio. Más dinero = más agentes en la calle (más cobertura), menos = ahorras oro
// pero el servicio llega peor y sus trabajadores se quejan.
export const PRESU_MIN = 0.5, PRESU_MAX = 1.5, SERVICIOS: Servicio[] = ['bomberos', 'comisaria', 'hospital'];
export const NOMBRE_SERVICIO: Record<Servicio, string> = { bomberos: 'Bomberos', comisaria: 'Guardia', hospital: 'Sanidad' };
export function presu(e: E.Economia, sv: Servicio): number { const v = e.presupuesto?.[sv]; return v === undefined || !Number.isFinite(v) ? 1 : Math.max(PRESU_MIN, Math.min(PRESU_MAX, v)); }
export function fijarPresu(e: E.Economia, sv: Servicio, v: number) { (e.presupuesto ??= {})[sv] = Math.round(Math.max(PRESU_MIN, Math.min(PRESU_MAX, v)) * 10) / 10; }
/** Oro por minuto de más (o de menos, si es negativo) que cuesta el presupuesto frente al normal. */
export function costePresu(e: E.Economia): number {
  let c = 0; for (const sv of SERVICIOS) c += (presu(e, sv) - 1) * 4 * E.eraDe(e) * edificiosDe(e, sv).reduce((a, b) => a + b.nivel, 0);
  return c;
}
/** Ánimo: recortar enfada (a los trabajadores y a quien no le llega el servicio); gastar más gusta un poco. */
export function animoPresu(e: E.Economia): number {
  let a = 0; for (const sv of SERVICIOS) if (edificiosDe(e, sv).length) { const p = presu(e, sv); a += p < 1 ? (p - 1) * 10 : (p - 1) * 3; }
  return Math.round(a);
}
/** Alcance de un parque de bomberos (casillas). */
export const alcanceBomberos = (b: E.Edificio, e: E.Economia) => radio(b, e) * 1.3;

/** Potencia de extinción sobre un edificio: la de los bomberos que llegan hasta él (con su eficacia por la distancia). */
export function extincion(e: E.Economia, b: E.Edificio) { return cobertura(e, 'bomberos', b.x, b.y); }
/** v0.99.527 (H093): qué hacer con ese incendio: si los bomberos llegan, no se pide otro parque */
export function quienApaga(e: E.Economia, b: E.Edificio, avance = 1): string {
  const n = extincion(e, b); if (2.4 * n > 0.7 * avance) return 'Los bomberos van para allá.';
  return edificiosDe(e, 'bomberos').length ? 'Tus bomberos quedan lejos: construye otro parque más cerca.' : 'Construye un parque de bomberos cerca.';
}
/** Probabilidad por minuto de que prenda un incendio en un edificio concreto. */
export function riesgoIncendio(e: E.Economia, b: E.Edificio) {
  const base = E.HUMO[b.tipo] ? 0.012 * (E.HUMO[b.tipo] as number) / 4 : b.tipo === 'casa' || b.tipo === 'taberna' ? 0.004 : 0.0015;
  return base * (1 + E.contaminacion(e) / 40);
}
/** Detectives de la ciudad: 1 por nivel de Comisaría, y más con la era (valor de la Comisaría de esa era). */
export const detectives = (e: E.Economia) => Math.floor(lista(e, 'comisaria').reduce((a, b) => a + b.nivel * Math.max(1, valorEra('comisaria', E.eraDe(e))), 0));
export const delincuentes = (em: Emergencias, pob: number) => Math.round((em.crimen / 100) * pob * 0.3);

/** Salud objetivo de la ciudad: sube con suciedad, hambre, falta de agua y hacinamiento; el hospital la baja. */
export function riesgoSalud(e: E.Economia, aguaOk: boolean) {
  const hambre = (e.rec.comida ?? 0) <= 0 ? 0.25 : 0;
  return Math.max(0, Math.min(0.6, 0.012 * E.contaminacion(e) + hambre + (aguaOk ? 0 : 0.18) + Math.max(0, e.poblacion - 20) / 600 - 0.09 * coberturaMedia(e, 'hospital')));
}
/** Descontento: sube el riesgo de delincuencia. `animo` 0-100. */
export function riesgoCrimen(e: E.Economia, animo: number) {
  return Math.max(0, Math.min(100, 8 + Math.min(70, e.poblacion * 0.25) + (50 - animo) * 0.6 - 18 * coberturaMedia(e, 'comisaria') - LU.menosCrimen(e))); // v0.99.11: calles iluminadas
}
/** Efectos para la economía: producción (enfermos, fuegos), ánimo (delitos, enfermos, fuegos). */
export function efectos(em: Emergencias, apunta?: (causa: string, v: number, ir?: string) => void) {
  let animo = 0; const s = (causa: string, v: number, ir?: string) => { animo += v; if (v) apunta?.(causa, v, ir); };
  s('Delincuencia', -Math.round(em.crimen / 10), 'haz:comisaria'); s('Vecinos enfermos', -Math.round(em.enfermos * 30), 'haz:hospital'); s('Incendios', -Math.min(10, em.incendios.length * 4), 'haz:bomberos');
  return { prod: Math.max(0.3, 1 - em.enfermos * 0.6), animo, fuegos: em.incendios.map((i) => i.ed) };
}

/** Avanza dt segundos. Devuelve avisos para el jugador. `azar()` debe dar valores en [0,1). */
export function tick(em: Emergencias, e: E.Economia, animo: number, aguaOk: boolean, dt: number, azar: () => number, fuegoPosible = true, crimenPosible = true, dif: { desgracias: number; avance: number } = { desgracias: 1, avance: 1 }): string[] {
  const av: string[] = [];
  const min = dt / 60;
  // ---- incendios
  // v0.99.4: hasta que no se puede construir el parque de bomberos no prende nada (sería injusto)
  if (fuegoPosible) for (const b of e.edificios) {
    if (!E.activo(b) || em.incendios.some((i) => i.ed === b.id)) continue;
    if (azar() < riesgoIncendio(e, b) * min * dif.desgracias) { em.incendios.push({ ed: b.id, f: 20 }); av.push(`🔥 ¡Incendio en ${conEl(b.tipo)}! ${quienApaga(e, b, dif.avance)}`); }
  }
  for (const inc of [...em.incendios]) {
    const b = e.edificios.find((x) => x.id === inc.ed);
    if (!b) { em.incendios = em.incendios.filter((i) => i !== inc); continue; }
    inc.f += (0.7 * dif.avance - 2.4 * extincion(e, b)) * dt; // v0.99.458 (D019): dos minutos y medio de margen; // sin bomberos crece; con ellos se apaga
    if (inc.f <= 0) { em.incendios = em.incendios.filter((i) => i !== inc); av.push(`🚒 Los bomberos apagan el incendio ${conDe(b.tipo)}.`); continue; }
    if (inc.f >= 60 && azar() < 0.02 * dt) { // salta a un vecino
      const v = e.edificios.find((o) => o.id !== b.id && E.activo(o) && Math.hypot(o.x - b.x, o.y - b.y) < 5 && !em.incendios.some((i) => i.ed === o.id));
      if (v) { em.incendios.push({ ed: v.id, f: 15 }); av.push('🔥 ¡El fuego se extiende a otro edificio!'); }
    }
    if (inc.f >= 100) {
      em.incendios = em.incendios.filter((i) => i !== inc); em.quemados++;
      if (b.nivel > 1) { b.nivel--; av.push(`💥 El incendio destroza ${conEl(b.tipo)}: pierde un nivel.`); }
      else { e.edificios = e.edificios.filter((x) => x.id !== b.id); crearEscombro(em.esc, b.tipo, HU.rectDe(b), E.DEF[b.tipo].coste); av.push(`💥 ${E.DEF[b.tipo].nombre} reducid${terminacion(b.tipo)} a cenizas: quedan escombros que se pueden reciclar.`); }
    }
  }
  // ---- delincuencia
  const objetivo = crimenPosible ? riesgoCrimen(e, animo) : 0; // v0.99.285: sin delincuencia hasta que llega su momento (ritmo.ts)
  em.crimen = Math.max(0, Math.min(100, em.crimen + Math.sign(objetivo - em.crimen) * Math.min(Math.abs(objetivo - em.crimen), 4 * min)));
  const del = delincuentes(em, e.poblacion);
  if (del > 0 && em.crimen >= 20) {
    const robo = Math.min((e.rec.oro ?? 0) * 0.2, del * min);
    e.rec.oro -= robo; em.robado += robo;
    if (em.crimen >= 60 && azar() < 0.05 * min * 4) { const q = Math.floor(Math.min((e.rec.oro ?? 0) * 0.04, 3 * e.poblacion + 20)); e.rec.oro -= q; em.robado += q; av.push(`🦹 Los delincuentes asaltan un almacén: −${q} oro. Hacen falta más policías.`); }
  }
  // v0.99.79: detienen más cuantos más policías llegan a donde vive la gente (las jefaturas, muchos más)
  const pol = coberturaMedia(e, 'comisaria');
  if (pol > 0 && del > 0 && azar() < 0.8 * min * pol) {
    em.detenidos++; em.crimen = Math.max(0, em.crimen - 3);
    const multa = Math.round(8 * pol); e.rec.oro += multa;
    av.push(`👮 La policía detiene a un delincuente (+${multa} oro en multas).`);
  }
  // ---- salud
  const rs = riesgoSalud(e, aguaOk);
  em.enfermos = Math.max(0, Math.min(1, em.enfermos + Math.sign(rs - em.enfermos) * Math.min(Math.abs(rs - em.enfermos), 0.03 * min * (rs > em.enfermos ? dif.avance : 1))));
  if (e.poblacion > 25 && E.desbloqueado(e, 'herbolario', 99) && (!e.saber || e.saber.ap.includes('ed:herbolario')) && azar() < 0.015 * (1 - 0.8 * Math.min(1, coberturaMedia(e, 'hospital'))) * min * dif.desgracias) { em.enfermos = Math.min(1, em.enfermos + 0.2); av.push(`🤒 ¡Brote de peste! ${E.eraDe(e) < 2 ? 'Un herbolario' : 'Un hospital'} ayuda a curar a los enfermos.`); }
  const cura = 0.06 * coberturaMedia(e, 'hospital') * min; // v0.99.79: según lo cerca que estén los hospitales
  if (cura > 0) em.enfermos = Math.max(0, em.enfermos - cura);
  if (em.enfermos > 0.35 && azar() < 0.2 * min && e.poblacion > 2) { e.poblacion -= 1; av.push('☠ La enfermedad se cobra una vida.'); }
  return av;
}
