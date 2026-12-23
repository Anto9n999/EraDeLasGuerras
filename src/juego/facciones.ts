/** v0.99.111: FACCIONES Y AUDIENCIAS (lógica pura). Cuatro facciones de la ciudad piden audiencia en el salón del trono:
 *  gremios, clero, militares y campesinos. Cada audiencia es una petición con dos salidas: conceder (cuesta algo, sube su
 *  favor y baja un poco el de la rival) o rechazar (baja su favor). Con mucho favor dan bonos; con poco, problemas: se
 *  evita atendiendo las audiencias a tiempo. */
export type IdFac = 'gremios' | 'clero' | 'militares' | 'campesinos';
export const FACS: IdFac[] = ['gremios', 'clero', 'militares', 'campesinos'];
export interface DefFac { nombre: string; icono: string; rival: IdFac; bueno: string; malo: string; peticiones: { texto: string; coste: (era: number) => Record<string, number> }[] }
export const DEF: Record<IdFac, DefFac> = {
  gremios: { nombre: 'Gremios', icono: '🔨', rival: 'clero', bueno: 'producción +6 %', malo: 'huelgas: producción −8 %', peticiones: [
    { texto: 'Los maestros artesanos piden una sede y herramientas nuevas.', coste: (e) => ({ madera: 80 * e, hierro: 30 * e }) },
    { texto: 'El gremio quiere rebajar sus impuestos de mercado este mes.', coste: (e) => ({ oro: 100 * e }) },
    { texto: 'Los aprendices piden una escuela de oficios.', coste: (e) => ({ piedra: 60 * e, oro: 60 * e }) } ] },
  clero: { nombre: 'Clero', icono: '⛪', rival: 'gremios', bueno: 'ánimo +4', malo: 'sermones contra ti: ánimo −4', peticiones: [
    { texto: 'Los sacerdotes piden velas, incienso y una fiesta de culto.', coste: (e) => ({ comida: 60 * e, oro: 50 * e }) },
    { texto: 'El clero quiere ampliar el templo con piedra de la cantera.', coste: (e) => ({ piedra: 100 * e }) },
    { texto: 'Piden limosnas para los pobres de la ciudad.', coste: (e) => ({ oro: 80 * e }) } ] },
  militares: { nombre: 'Militares', icono: '⚔', rival: 'campesinos', bueno: 'ataque +6 %', malo: 'descontento en el cuartel: ataque −8 %', peticiones: [
    { texto: 'Los capitanes piden armas nuevas para la tropa.', coste: (e) => ({ hierro: 50 * e, madera: 40 * e }) },
    { texto: 'Los soldados piden doble ración esta semana.', coste: (e) => ({ comida: 120 * e }) },
    { texto: 'El mariscal quiere un desfile para subir la moral.', coste: (e) => ({ oro: 90 * e }) } ] },
  campesinos: { nombre: 'Campesinos', icono: '🌾', rival: 'militares', bueno: 'comida +6 %', malo: 'cosechas flojas: comida −8 %', peticiones: [
    { texto: 'Los labriegos piden semillas y arados mejores.', coste: (e) => ({ madera: 60 * e, hierro: 20 * e }) },
    { texto: 'Piden que sus hijos no sean reclutados esta temporada.', coste: (e) => ({ oro: 70 * e }) },
    { texto: 'Quieren un granero comunal para el invierno.', coste: (e) => ({ madera: 90 * e, piedra: 40 * e }) } ] },
};
export interface Audiencia { fac: IdFac; i: number; era: number; queda: number }
export interface Facciones { favor: Record<IdFac, number>; actual: Audiencia | null; reloj: number; turno: number; atendidas: number; ignoradas: number }
export const nuevasFacciones = (): Facciones => ({ favor: { gremios: 50, clero: 50, militares: 50, campesinos: 50 }, actual: null, reloj: 0, turno: 0, atendidas: 0, ignoradas: 0 });
export const normalizarFacciones = (x?: Partial<Facciones>): Facciones => { const b = nuevasFacciones(); return { ...b, ...(x ?? {}), favor: { ...b.favor, ...(x?.favor ?? {}) } }; };
export const CADA_S = 420, VALIDA_S = 240, MIN_POB = 15;
export const limite = (v: number) => Math.max(0, Math.min(100, v));
export const bonoDe = (favor: number) => (favor >= 70 ? 1 : favor <= 25 ? -1 : 0);
export const coste = (a: Audiencia) => Object.fromEntries(Object.entries(DEF[a.fac].peticiones[a.i].coste(a.era)).map(([k, v]) => [k, Math.round(v)]));
/** Pasa el tiempo: con la ciudad lo bastante grande llega una audiencia cada CADA_S; si caduca sin atender, baja el favor. */
export function tick(s: Facciones, pob: number, era: number, dt: number, azar: () => number = Math.random): { nueva?: Audiencia; caduca?: Audiencia } {
  for (const f of FACS) s.favor[f] += (50 - s.favor[f]) * 0.0004 * dt; // con el tiempo todo se enfría hacia la neutralidad
  if (s.actual) {
    s.actual.queda -= dt;
    if (s.actual.queda <= 0) { const a = s.actual; s.actual = null; s.favor[a.fac] = limite(s.favor[a.fac] - 8); s.ignoradas++; s.reloj = 0; return { caduca: a }; }
    return {};
  }
  if (pob < MIN_POB) return {};
  s.reloj += dt;
  if (s.reloj < CADA_S) return {};
  s.reloj = 0;
  // la que peor está (o al azar) pide primero: así los problemas llegan avisando
  const orden = [...FACS].sort((a, b) => s.favor[a] - s.favor[b]);
  const fac = azar() < 0.5 ? orden[0] : FACS[Math.floor(azar() * FACS.length)];
  const a: Audiencia = { fac, i: s.turno++ % DEF[fac].peticiones.length, era: Math.max(1, era), queda: VALIDA_S };
  s.actual = a; return { nueva: a };
}
export function resolver(s: Facciones, conceder: boolean, tiene: Record<string, number>): { ok: boolean; aviso: string; gasto?: Record<string, number> } {
  const a = s.actual; if (!a) return { ok: false, aviso: 'No hay audiencia.' };
  const d = DEF[a.fac], uno = a.fac === 'clero';
  if (conceder) {
    const c = coste(a);
    for (const [k, v] of Object.entries(c)) if ((tiene[k] ?? 0) < v) return { ok: false, aviso: `Te falta ${k} para conceder (${v}).` };
    s.favor[a.fac] = limite(s.favor[a.fac] + 15); s.favor[d.rival] = limite(s.favor[d.rival] - 4); s.actual = null; s.atendidas++; s.reloj = 0;
    return { ok: true, gasto: c, aviso: `${d.icono} Concedes la petición ${uno ? 'del clero: está encantado' : `de los ${d.nombre.toLowerCase()}: están encantados`} (${d.rival === 'clero' ? 'el clero lo mira' : `los ${DEF[d.rival].nombre.toLowerCase()} lo miran`} con recelo).` };
  }
  s.favor[a.fac] = limite(s.favor[a.fac] - 10); s.actual = null; s.atendidas++; s.reloj = 0;
  return { ok: true, aviso: `${d.icono} Rechazas ${uno ? 'al clero: se marcha ofendido' : `a los ${d.nombre.toLowerCase()}: se marchan ofendidos`}.` };
}
export interface EfectosFac { prod: number; animo: number; ataque: number; comida: number }
export function efectos(s: Facciones): EfectosFac {
  const b = (f: IdFac) => bonoDe(s.favor[f]);
  return { prod: 0.06 * b('gremios') + (b('gremios') < 0 ? -0.02 : 0), animo: 4 * b('clero'), ataque: 0.06 * b('militares') + (b('militares') < 0 ? -0.02 : 0), comida: 0.06 * b('campesinos') + (b('campesinos') < 0 ? -0.02 : 0) };
}
