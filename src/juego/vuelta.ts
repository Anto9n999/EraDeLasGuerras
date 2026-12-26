/** v0.99.495 (H507): qué ha pasado mientras el juego estaba cerrado. Compara la economía de antes y la de después; no cambia nada. */
import * as E from './economia';
import * as TC from './tecnologia';

/** desde cuántos segundos fuera sale la tarjeta (menos: el aviso corto de siempre) */
export const MINIMO = 600;
/** v0.99.495 (H700): cerrar el juego no vacía la ciudad: por ausencia se va, como mucho, uno de cada diez vecinos (y llega como mucho otro tanto, U003) */
export const PIERDE_MAX = 0.1, GANA_MAX = 0.1;
/** las ausencias de este rato (segundos) cuentan como una sola: recargar la página varias veces no quita un 10 % cada vez */
export const JUNTA = 8 * 3600;
/** si faltó comida, al volver hay para estos minutos: tiempo de arreglarlo antes de que se vaya nadie más */
export const RESERVA_MIN = 5;
/** v0.99.496 (H702, H700): la hora entera de oro es una: cerrar y abrir cada rato no da otra. Lo que se juega entre medias la va devolviendo, minuto a minuto. */
function horaGastada(e: E.Economia, seg: number, ahora?: number): number {
  if (ahora === undefined) return 0;
  const h = e.horaOro, jugado = h ? Math.max(0, (ahora - h.fin) / 1000 - seg) : Infinity, g = h ? Math.max(0, h.gastada - jugado) : 0;
  e.horaOro = { fin: ahora, gastada: Math.min(ORO_ENTERO, g + seg) }; return g;
}
/** v0.99.496 (H702): el oro de los impuestos no tiene almacén que lo frene, y 8 horas fuera daban 40.000-140.000: más que el castillo y la era siguiente juntos.
 *  La primera hora fuera entra entera; después, la séptima parte: 8 horas fuera dan como 2 jugando. Lo demás ya lo frena el almacén. */
export const ORO_ENTERO = 3600, ORO_LUEGO = 1 / 7;
export interface Ausencia { /** el oro entró más despacio desde la primera hora */ oroLento?: boolean;  /** la comida llegó a cero */ hambre: boolean; /** había más gente que casas */ sinCasa: boolean }
/** El tiempo con el juego cerrado. Lo producido va directo al almacén, como si los transportistas siguieran. `antes`: obreros y castillo. */
export function pasar(e: E.Economia, c: E.Ciudad, seg: number, antes: (dt: number) => void = () => {}, paso = 30, ahora?: number): Ausencia {
  const porteo = e.porteo, pob = e.poblacion, tope = Math.max(pob + 1, Math.ceil(pob * (1 + GANA_MAX))), base = basePob(e, pob, ahora), suelo = Math.min(pob, Math.ceil(base * (1 - PIERDE_MAX))), gastada = horaGastada(e, seg, ahora), r: Ausencia = { hambre: false, sinCasa: false };
  e.porteo = false;
  for (let t = 0; t < seg; t += paso) {
    const dt = Math.min(paso, seg - t); if (e.poblacion >= tope) e.crece = 0;
    if (e.poblacion > E.vivienda(e, c)) r.sinCasa = true;
    antes(dt); const oro = e.rec.oro; E.simular(e, c, dt); if (t + gastada >= ORO_ENTERO && e.rec.oro > oro) { e.rec.oro = oro + (e.rec.oro - oro) * ORO_LUEGO; r.oroLento = true; }
    e.poblacion = Math.max(suelo, Math.min(tope, e.poblacion));
    if (e.rec.comida < 1) r.hambre = true;
  }
  e.porteo = porteo;
  if (r.hambre && seg >= MINIMO) e.rec.comida = Math.max(e.rec.comida, Math.ceil(-E.tasas(e, c).comida * RESERVA_MIN));
  return r;
}
/** La gente que había en la primera ausencia del rato (o más, si creció). Sin `ahora`, esta ausencia va sola. */
function basePob(e: E.Economia, pob: number, ahora?: number): number {
  if (ahora === undefined) return pob;
  const a = e.ausencias, junta = !!a && ahora >= a.t && ahora - a.t < JUNTA * 1000;
  e.ausencias = { t: junta ? a.t : ahora, pob: junta ? Math.max(a.pob, pob) : pob };
  return e.ausencias.pob;
}
export interface Foto { rec: Record<E.Recurso, number>; niveles: Record<number, number>; hechas: string[]; pob: number; castillo: number }
export interface Vuelta { fuera: number; ganado: [E.Recurso, number][]; perdido: [E.Recurso, number][]; obras: string[]; avances: string[]; vecinos: number; llenos: E.Recurso[]; /** H702 */ oroLento?: boolean; /** la comida llegó a cero en algún momento */ hambre: boolean; /** había más gente que casas */ sinCasa: boolean }

/** nivel ya terminado de cada edificio (0 = en obra la primera vez) */
const nivelHecho = (b: E.Edificio) => (b.obra > 0 ? b.nivel - 1 : b.nivel);
export function foto(e: E.Economia, c: E.Ciudad): Foto {
  return { rec: { ...e.rec }, niveles: Object.fromEntries(e.edificios.map((b) => [b.id, nivelHecho(b)])), hechas: [...(e.tec?.hechas ?? [])], pob: e.poblacion, castillo: c.nivel };
}
export function comparar(a: Foto, e: E.Economia, c: E.Ciudad, fuera: number, a2: Ausencia = { hambre: false, sinCasa: false }): Vuelta {
  const cap = E.capacidad(e, c), dif = E.RECURSOS.map((r) => [r, Math.trunc(e.rec[r] - a.rec[r])] as [E.Recurso, number]);
  const obras = new Map<string, number>(); const suma = (t: string) => obras.set(t, (obras.get(t) ?? 0) + 1);
  if (c.nivel > a.castillo) suma(`Castillo, nivel ${c.nivel}`);
  for (const b of e.edificios) { const n = nivelHecho(b); if (n > (a.niveles[b.id] ?? 0)) suma(n > 1 ? `${E.DEF[b.tipo].nombre}, nivel ${n}` : E.DEF[b.tipo].nombre); }
  return { fuera, ...a2, ganado: dif.filter(([, v]) => v > 0), perdido: dif.filter(([, v]) => v < 0), obras: [...obras].map(([t, n]) => (n > 1 ? `${t} ×${n}` : t)),
    avances: (e.tec?.hechas ?? []).filter((t) => !a.hechas.includes(t)).map((t) => TC.TEC[t].nombre), vecinos: Math.floor(e.poblacion) - Math.floor(a.pob),
    llenos: dif.filter(([r, v]) => r !== 'oro' && v > 0 && e.rec[r] >= cap - 1).map(([r]) => r) };
}
export function tiempo(seg: number): string {
  const m = Math.round(seg / 60), h = Math.floor(m / 60); return h ? `${h} h${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`;
}
/** por qué se ha ido gente (vacío si no se ha ido nadie) */
export const porQueSeVan = (v: Vuelta) => (v.vecinos >= 0 ? '' : `${v.hambre ? 'se acabó la comida' : v.sinCasa ? 'no había casas para todos' : 'no estaban a gusto'}. Con el juego cerrado se va, como mucho, uno de cada diez.`);
/** H702: por qué hay menos oro del que habría jugando */
export const textoOro = (v: Vuelta) => (v.oroLento ? 'Sin su Rey, la ciudad recauda como siempre la primera hora; después, mucho más despacio.' : '');
export const lista = (l: string[]) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} y ${l[l.length - 1]}` : l[0] ?? '');
export const textoLlenos = (l: E.Recurso[]) => (l.length ? `El almacén se llenó de ${lista(l.map((r) => E.NOMBRE_RECURSO[r].toLowerCase()))}. Construye otro.` : '');
