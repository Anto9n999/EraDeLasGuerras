/** v0.99.113: EDUCACIÓN POR NIVELES (lógica pura). Escuela → estudios básicos; academia → medios; universidad → superiores.
 *  Los vecinos estudian poco a poco (según las plazas de cada centro) y quedan titulados. Algunos oficios (fábricas, bancos,
 *  laboratorios, hospitales…) piden vecinos con estudios: si faltan, esos edificios rinden menos. Se evita formando gente a tiempo. */
export type Nivel = 'basico' | 'medio' | 'superior';
export const NIVELES: Nivel[] = ['basico', 'medio', 'superior'];
export const NOMBRE: Record<Nivel, string> = { basico: 'Básicos (escuela)', medio: 'Medios (academia)', superior: 'Superiores (universidad)' };
export interface Educacion { titulados: Record<Nivel, number>; resto: Record<Nivel, number>; /** v0.99.288: especialistas de cada facultad */ campus?: Campus }
export const nuevaEducacion = (): Educacion => ({ titulados: { basico: 0, medio: 0, superior: 0 }, resto: { basico: 0, medio: 0, superior: 0 } });
export const normalizarEducacion = (x?: Partial<Educacion>): Educacion => { const b = nuevaEducacion(); return { titulados: { ...b.titulados, ...(x?.titulados ?? {}) }, resto: { ...b.resto, ...(x?.resto ?? {}) }, campus: { esp: { ...(x?.campus?.esp ?? {}) } } }; };
/** Estudios mínimos que piden los trabajadores de cada edificio (los que no salen no piden nada). */
export const PIDEN: Record<string, Nivel> = {
  mercado: 'basico', banco: 'medio', biblioteca: 'basico', escuela: 'medio', hospital: 'medio', hospital_general: 'superior', comisaria: 'basico', jefatura: 'medio',
  ayuntamiento: 'medio', fabrica: 'basico', taller: 'basico', latoneria: 'basico', laboratorio: 'superior', gabinete: 'superior', observatorio: 'superior', universidad: 'superior',
  academia: 'medio', embajada: 'medio', gremio: 'basico', tesla: 'superior', pozo_eter: 'superior', censo: 'basico', aduana: 'basico', joyeria: 'medio',
};
export interface Ent { poblacion: number; /** niveles de escuela, academia y universidad (ya escalados) */ escuelas: number; academias: number; universidades: number; /** trabajadores por tipo de edificio que pide estudios */ puestos: Record<string, number> }
export const adultos = (poblacion: number) => Math.max(0, Math.round(poblacion * 0.62));
/** Titulados que se forman por minuto en cada nivel (según las plazas de los centros). */
export const capacidad = (e: Ent): Record<Nivel, number> => ({ basico: e.escuelas * 1.2, medio: e.academias * 0.8, superior: e.universidades * 0.5 });
export function tick(s: Educacion, e: Ent, dt: number) {
  const cap = capacidad(e), ad = adultos(e.poblacion);
  for (const n of NIVELES) {
    const tope = n === 'basico' ? ad : s.titulados[n === 'medio' ? 'basico' : 'medio']; // para el siguiente nivel hacen falta titulados del anterior
    const falta = Math.max(0, tope - s.titulados[n]); if (falta <= 0) { s.resto[n] = 0; continue; }
    s.resto[n] += Math.min(falta, (cap[n] * dt) / 60);
    const k = Math.floor(s.resto[n]); if (k > 0) { s.titulados[n] += k; s.resto[n] -= k; }
  }
  // si baja la población (o cierran centros) los titulados no pueden superar a los adultos
  s.titulados.basico = Math.min(s.titulados.basico, ad); s.titulados.medio = Math.min(s.titulados.medio, s.titulados.basico); s.titulados.superior = Math.min(s.titulados.superior, s.titulados.medio);
}
const ORDEN: Record<Nivel, number> = { basico: 0, medio: 1, superior: 2 };
/** Puestos que piden al menos ese nivel de estudios. */
export const demanda = (e: Ent): Record<Nivel, number> => { const d = { basico: 0, medio: 0, superior: 0 }; for (const [t, n] of Object.entries(e.puestos)) { const nv = PIDEN[t]; if (nv) for (const k of NIVELES) if (ORDEN[nv] >= ORDEN[k]) d[k] += n; } return d; };
/** Cuántos de los puestos con estudios se cubren (0-1): el peor de los tres niveles. */
export function cobertura(s: Educacion, e: Ent): number {
  const d = demanda(e); let r = 1;
  for (const n of NIVELES) if (d[n] > 0) r = Math.min(r, Math.min(1, s.titulados[n] / d[n]));
  return r;
}
export interface Efectos { prod: number; oro: number }
/** Sin gente formada, los oficios con estudios rinden hasta un 14 % menos; con muchos superiores hay algo más de oro. */
export const efectos = (s: Educacion, e: Ent): Efectos => {
  const d = demanda(e), hay = d.basico + d.medio + d.superior > 0;
  return { prod: hay ? -0.14 * (1 - cobertura(s, e)) : 0, oro: Math.min(0.08, s.titulados.superior * 0.002) };
};

// ---------------- v0.99.288: FACULTADES (tipos de estudios, al estilo de un campus) ----------------
/** La Universidad crece con FACULTADES (módulos pegados al edificio). Cada una forma ESPECIALISTAS a partir de los
 *  titulados superiores, y cada especialidad mejora una cosa distinta del reino. */
export type IdFacultad = 'ingenieria' | 'medicina' | 'leyes' | 'ciencias' | 'artes';
export const FACULTADES: Record<IdFacultad, { nombre: string; titulo: string; efecto: string; max: number }> = {
  ingenieria: { nombre: 'Facultad de Ingeniería', titulo: 'Ingenieros', efecto: 'producción de todos los edificios', max: 0.1 },
  medicina: { nombre: 'Facultad de Medicina', titulo: 'Médicos', efecto: 'enfermos curados cada minuto', max: 0.35 },
  leyes: { nombre: 'Facultad de Leyes y Comercio', titulo: 'Juristas y mercaderes', efecto: 'oro de impuestos y comercio', max: 0.08 },
  ciencias: { nombre: 'Facultad de Ciencias', titulo: 'Científicos', efecto: 'experiencia del reino (subes de nivel antes)', max: 0.25 },
  artes: { nombre: 'Facultad de Bellas Artes', titulo: 'Artistas', efecto: 'ánimo de la ciudad', max: 5 },
};
export const IDS_FACULTAD = Object.keys(FACULTADES) as IdFacultad[];
/** Especialistas que hacen falta para el efecto completo de una facultad. */
export const ESP_LLENO = 30;
export interface Campus { esp: Partial<Record<IdFacultad, number>> }
/** Especialistas que se gradúan por minuto en cada facultad (según los niveles de la Universidad). */
export const ritmoFacultad = (nivelUni: number) => 0.6 * nivelUni;
/** Los superiores se reparten entre las facultades abiertas: ninguna puede tener más especialistas que su parte. */
export function tickCampus(c: Campus, abiertas: readonly IdFacultad[], superiores: number, nivelUni: number, dt: number) {
  if (!abiertas.length) return;
  const parte = superiores / abiertas.length;
  for (const f of IDS_FACULTAD) {
    const v = c.esp[f] ?? 0;
    if (!abiertas.includes(f)) { if (v) c.esp[f] = Math.max(0, v - dt / 60); continue; } // sin facultad se van jubilando
    c.esp[f] = Math.min(parte, v + (ritmoFacultad(nivelUni) * dt) / 60);
    if (v > parte) c.esp[f] = parte;
  }
}
/** Lo que da cada facultad ahora (0 → nada, `max` → lleno). */
export const efectoFacultad = (c: Campus, f: IdFacultad) => FACULTADES[f].max * Math.min(1, (c.esp[f] ?? 0) / ESP_LLENO);
