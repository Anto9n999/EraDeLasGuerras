/** v1.4: incendios, delincuencia y salud de la ciudad (lógica pura). Bomberos, policía y hospitales mejoran con la era. */
import * as E from './economia';
import { valorEra } from './mejorasEra';
import { nuevosDetectives, normalizarDetectives, type Detectives } from './detectives';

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
}
export const nuevasEmergencias = (): Emergencias => ({ incendios: [], crimen: 0, enfermos: 0, detenidos: 0, robado: 0, quemados: 0, det: nuevosDetectives() });
export function normalizar(x: Partial<Emergencias> | undefined): Emergencias { return { ...nuevasEmergencias(), ...(x ?? {}), incendios: x?.incendios ?? [], det: normalizarDetectives(x?.det) }; }

const lista = (e: E.Economia, t: E.TipoEd) => e.edificios.filter((b) => b.tipo === t && E.activo(b));
/** Potencia total de un servicio (suma de nivel × valor de la era). */
export const potencia = (e: E.Economia, t: 'bomberos' | 'comisaria' | 'hospital') => lista(e, t).reduce((a, b) => a + b.nivel * valorEra(t, E.eraDe(e)), 0);
/** Alcance de un parque de bomberos (casillas). */
export const alcanceBomberos = (b: E.Edificio, e: E.Economia) => 14 + 3 * valorEra('bomberos', E.eraDe(e)) + 2 * b.nivel;

/** Potencia de extinción sobre un edificio: la suma de los parques de bomberos a su alcance. */
export function extincion(e: E.Economia, b: E.Edificio) {
  let p = 0;
  for (const s of lista(e, 'bomberos')) if (Math.hypot(s.x - b.x, s.y - b.y) <= alcanceBomberos(s, e)) p += s.nivel * valorEra('bomberos', E.eraDe(e));
  return p;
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
  return Math.max(0, Math.min(0.6, 0.012 * E.contaminacion(e) + hambre + (aguaOk ? 0 : 0.18) + Math.max(0, e.poblacion - 20) / 600 - 0.09 * potencia(e, 'hospital')));
}
/** Descontento: sube el riesgo de delincuencia. `animo` 0-100. */
export function riesgoCrimen(e: E.Economia, animo: number) {
  return Math.max(0, Math.min(100, 8 + e.poblacion * 0.8 + (50 - animo) * 1.2 - 18 * potencia(e, 'comisaria')));
}
/** Efectos para la economía: producción (enfermos, fuegos), ánimo (delitos, enfermos, fuegos). */
export function efectos(em: Emergencias) {
  return { prod: Math.max(0.3, 1 - em.enfermos * 0.6), animo: -Math.round(em.crimen / 10) - Math.round(em.enfermos * 30) - Math.min(10, em.incendios.length * 4), fuegos: em.incendios.map((i) => i.ed) };
}

/** Avanza dt segundos. Devuelve avisos para el jugador. `azar()` debe dar valores en [0,1). */
export function tick(em: Emergencias, e: E.Economia, animo: number, aguaOk: boolean, dt: number, azar: () => number): string[] {
  const av: string[] = [];
  const min = dt / 60;
  // ---- incendios
  for (const b of e.edificios) {
    if (!E.activo(b) || em.incendios.some((i) => i.ed === b.id)) continue;
    if (azar() < riesgoIncendio(e, b) * min) { em.incendios.push({ ed: b.id, f: 20 }); av.push(`🔥 ¡Incendio en ${E.DEF[b.tipo].nombre.toLowerCase()}! Construye un parque de bomberos cerca.`); }
  }
  for (const inc of [...em.incendios]) {
    const b = e.edificios.find((x) => x.id === inc.ed);
    if (!b) { em.incendios = em.incendios.filter((i) => i !== inc); continue; }
    inc.f += (1.3 - 3 * extincion(e, b)) * dt; // sin bomberos crece; con ellos se apaga
    if (inc.f <= 0) { em.incendios = em.incendios.filter((i) => i !== inc); av.push(`🚒 Los bomberos apagan el incendio de ${E.DEF[b.tipo].nombre.toLowerCase()}.`); continue; }
    if (inc.f >= 60 && azar() < 0.02 * dt) { // salta a un vecino
      const v = e.edificios.find((o) => o.id !== b.id && E.activo(o) && Math.hypot(o.x - b.x, o.y - b.y) < 5 && !em.incendios.some((i) => i.ed === o.id));
      if (v) { em.incendios.push({ ed: v.id, f: 15 }); av.push('🔥 ¡El fuego se extiende a otro edificio!'); }
    }
    if (inc.f >= 100) {
      em.incendios = em.incendios.filter((i) => i !== inc); em.quemados++;
      if (b.nivel > 1) { b.nivel--; av.push(`💥 El incendio destroza ${E.DEF[b.tipo].nombre.toLowerCase()}: pierde un nivel.`); }
      else { e.edificios = e.edificios.filter((x) => x.id !== b.id); av.push(`💥 ${E.DEF[b.tipo].nombre} reducido a cenizas.`); }
    }
  }
  // ---- delincuencia
  const objetivo = riesgoCrimen(e, animo);
  em.crimen = Math.max(0, Math.min(100, em.crimen + Math.sign(objetivo - em.crimen) * Math.min(Math.abs(objetivo - em.crimen), 4 * min)));
  const del = delincuentes(em, e.poblacion);
  if (del > 0 && em.crimen >= 20) {
    const robo = Math.min((e.rec.oro ?? 0) * 0.2, del * 3 * min);
    e.rec.oro -= robo; em.robado += robo;
    if (em.crimen >= 60 && azar() < 0.05 * min * 4) { const q = Math.floor((e.rec.oro ?? 0) * 0.08); e.rec.oro -= q; em.robado += q; av.push(`🦹 Los delincuentes asaltan un almacén: −${q} oro. Hacen falta más policías.`); }
  }
  const pol = potencia(e, 'comisaria');
  if (pol > 0 && del > 0 && azar() < 0.8 * min * pol) {
    em.detenidos++; em.crimen = Math.max(0, em.crimen - 3);
    const multa = Math.round(8 * pol); e.rec.oro += multa;
    av.push(`👮 La policía detiene a un delincuente (+${multa} oro en multas).`);
  }
  // ---- salud
  const rs = riesgoSalud(e, aguaOk);
  em.enfermos = Math.max(0, Math.min(1, em.enfermos + Math.sign(rs - em.enfermos) * Math.min(Math.abs(rs - em.enfermos), 0.03 * min)));
  if (e.poblacion > 25 && azar() < 0.015 * min) { em.enfermos = Math.min(1, em.enfermos + 0.2); av.push('🤒 ¡Brote de peste! Un hospital ayuda a curar a los enfermos.'); }
  const cura = 0.06 * potencia(e, 'hospital') * min;
  if (cura > 0) em.enfermos = Math.max(0, em.enfermos - cura);
  if (em.enfermos > 0.35 && azar() < 0.2 * min && e.poblacion > 2) { e.poblacion -= 1; av.push('☠ La enfermedad se cobra una vida.'); }
  return av;
}
