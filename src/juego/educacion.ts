/** v0.99.113: EDUCACIÓN POR NIVELES (lógica pura). Escuela → estudios básicos; academia → medios; universidad → superiores.
 *  Los vecinos estudian poco a poco (según las plazas de cada centro) y quedan titulados. Algunos oficios (fábricas, bancos,
 *  laboratorios, hospitales…) piden vecinos con estudios: si faltan, esos edificios rinden menos. Se evita formando gente a tiempo. */
export type Nivel = 'basico' | 'medio' | 'superior';
export const NIVELES: Nivel[] = ['basico', 'medio', 'superior'];
export const NOMBRE: Record<Nivel, string> = { basico: 'Básicos (escuela)', medio: 'Medios (academia)', superior: 'Superiores (universidad)' };
export interface Educacion { titulados: Record<Nivel, number>; resto: Record<Nivel, number> }
export const nuevaEducacion = (): Educacion => ({ titulados: { basico: 0, medio: 0, superior: 0 }, resto: { basico: 0, medio: 0, superior: 0 } });
export const normalizarEducacion = (x?: Partial<Educacion>): Educacion => { const b = nuevaEducacion(); return { titulados: { ...b.titulados, ...(x?.titulados ?? {}) }, resto: { ...b.resto, ...(x?.resto ?? {}) } }; };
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
