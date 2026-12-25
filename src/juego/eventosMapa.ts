/** v0.99.87: EVENTOS DEL MAPA (lógica pura): caravanas errantes, ferias, meteoritos y dragones migrantes. Aparecen cerca del Rey,
 *  duran un rato y se cobran acercándose. No se guardan: son pasajeros. */
import { NOMBRE_RECURSO } from './economia';
export type TipoEv = 'caravana' | 'feria' | 'meteorito' | 'dragon' | 'tesoro' | 'asaltada' | 'manada' | 'cometa' | 'eclipse';
/** v0.99.354 (idea 17 de PROPUESTA_EXPLORAR): eventos del mundo nuevos.
 *  · asaltada: unos bandidos rodean una caravana; si los vences antes de que acaben con ella, los mercaderes te pagan.
 *  · manada: una manada migra cruzando el mapa (el punto se mueve); si la alcanzas, cazas lo justo: comida y trofeos.
 *  · cometa: cae un cometa y deja un mineral raro de la zona.
 *  · eclipse: el cielo se oscurece unos minutos y aparece un altar; quien llega a él gana experiencia y oro. */
export interface EventoMapa { id: number; tipo: TipoEv; x: number; y: number; fin: number; avisado?: boolean; vx?: number; vy?: number; banda?: string }
export interface Estado { lista: EventoMapa[]; prox: number; sig: number }
export const nuevoEstado = (): Estado => ({ lista: [], prox: 0, sig: 1 });
export const INFO: Record<TipoEv, { icono: string; nombre: string; color: string }> = {
  caravana: { icono: '🐪', nombre: 'Caravana errante', color: '#e8c070' },
  feria: { icono: '🎪', nombre: 'Feria ambulante', color: '#e060a0' },
  meteorito: { icono: '☄', nombre: 'Meteorito caído', color: '#ff8a40' },
  dragon: { icono: '🐉', nombre: 'Dragón migrante', color: '#70e0a0' },
  tesoro: { icono: '🗺', nombre: 'Cofre enterrado', color: '#f0d040' },
  asaltada: { icono: '⚔', nombre: 'Caravana asaltada', color: '#d04a3a' },
  manada: { icono: '🐾', nombre: 'Manada migrando', color: '#c8a060' },
  cometa: { icono: '☄', nombre: 'Cometa caído', color: '#9ad8ff' },
  eclipse: { icono: '🌑', nombre: 'Altar del eclipse', color: '#9a7ad8' },
};
/** Minutos que dura cada uno (los que no salen aquí, DURACION_MS). */
const DURA: Partial<Record<TipoEv, number>> = { asaltada: 8, manada: 7, eclipse: 6 };
/** Velocidad de la manada, en casillas por segundo (un poco menos que el Rey a pie). */
export const VEL_MANADA = 1.6;
export const DURACION_MS = 12 * 60_000, MAX_EVENTOS = 2, DIST_COBRO = 1.8;
const PESOS: [TipoEv, number][] = [['caravana', 4], ['feria', 3], ['meteorito', 2], ['dragon', 1], ['asaltada', 3], ['manada', 2.5], ['cometa', 1], ['eclipse', 0.6]];
export function elegir(azar: () => number): TipoEv {
  let t = azar() * PESOS.reduce((a, [, p]) => a + p, 0);
  for (const [k, p] of PESOS) { t -= p; if (t < 0) return k; }
  return 'caravana';
}
/** Hace pasar el tiempo: caducan los viejos y, de vez en cuando, aparece uno nuevo. `pos(d)` da un punto a distancia `d` del Rey o null. */
export function tick(s: Estado, ahora: number, azar: () => number, pos: (d: number) => [number, number] | null): string[] {
  const av: string[] = [];
  for (const e of s.lista) if (e.fin <= ahora) av.push(`${INFO[e.tipo].icono} ${INFO[e.tipo].nombre} se ha ido.`);
  s.lista = s.lista.filter((e) => e.fin > ahora);
  if (s.prox === 0) s.prox = ahora + (3 + azar() * 4) * 60_000;
  if (ahora >= s.prox && s.lista.filter((q) => q.tipo !== 'tesoro').length < MAX_EVENTOS) {
    s.prox = ahora + (6 + azar() * 8) * 60_000;
    const p = pos(22 + azar() * 28);
    if (p) {
      const tipo = elegir(azar), min = DURA[tipo] ?? DURACION_MS / 60_000, e: EventoMapa = { id: s.sig++, tipo, x: p[0], y: p[1], fin: ahora + min * 60_000 };
      if (tipo === 'manada') { const a = azar() * Math.PI * 2; e.vx = Math.cos(a) * VEL_MANADA; e.vy = Math.sin(a) * VEL_MANADA; }
      s.lista.push(e); av.push(`${INFO[e.tipo].icono} ${TEXTO_SALE[tipo] ?? `¡${INFO[tipo].nombre} cerca! ${/^(Caravana|Feria|Manada)/.test(INFO[tipo].nombre) ? 'Búscala' : 'Búscalo'} en el mapa`} (dura ${min} min).`);
    }
  }
  return av;
}
const TEXTO_SALE: Partial<Record<TipoEv, string>> = {
  asaltada: 'Unos bandidos asaltan una caravana cerca de aquí. Si llegas a tiempo y los vences, los mercaderes te lo pagarán',
  manada: 'Una manada cruza la comarca. Síguela antes de que se pierda de vista',
  cometa: 'Un cometa ha caído cerca. En el cráter suele haber minerales raros',
  eclipse: 'Eclipse: el cielo se oscurece y aparece un altar antiguo. Llega a él antes de que vuelva la luz',
};
/** Mueve las manadas: avanzan en línea recta y, si el terreno no deja pasar, giran. */
export function mover(s: Estado, dt: number, pasa: (x: number, y: number) => boolean, azar: () => number) {
  for (const e of s.lista) {
    if (e.tipo !== 'manada' || e.vx === undefined || e.vy === undefined) continue;
    const nx = e.x + e.vx * dt, ny = e.y + e.vy * dt;
    if (pasa(nx, ny)) { e.x = nx; e.y = ny; continue; }
    const a = Math.atan2(e.vy, e.vx) + (azar() < 0.5 ? 1 : -1) * (Math.PI / 2 + azar());
    e.vx = Math.cos(a) * VEL_MANADA; e.vy = Math.sin(a) * VEL_MANADA;
  }
}
/** ¿Hay un eclipse en marcha? (oscurece la pantalla mientras dure) */
export const hayEclipse = (s: Estado) => s.lista.some((e) => e.tipo === 'eclipse');
/** Un mapa del tesoro (de contrabandistas o mazmorras) marca un cofre enterrado a `d` casillas: dura 20 min. */
export function crearTesoro(s: Estado, pos: [number, number], ahora: number): EventoMapa { const e = { id: s.sig++, tipo: 'tesoro' as const, x: pos[0], y: pos[1], fin: ahora + 20 * 60_000 }; s.lista.push(e); return e; }
export const cerca = (s: Estado, x: number, y: number) => s.lista.find((e) => Math.hypot(e.x - x, e.y - y) < DIST_COBRO);
export interface Cobro { aviso: string; da: Record<string, number>; cuesta?: Record<string, number>; ok: boolean; fama?: number; trofeos?: number; mineral?: boolean; xp?: number }
/** Qué pasa al llegar. `era` 1-5; `oro` el que tienes. */
export function cobrar(e: EventoMapa, era: number, oro: number, azar: () => number, enemigos = 0): Cobro {
  const k = Math.max(1, era);
  if (e.tipo === 'asaltada') {
    if (enemigos > 0) return { ok: false, da: {}, aviso: `Los bandidos aún rodean la caravana (${enemigos}). Acaba con ellos para que los mercaderes puedan seguir.` };
    return { ok: true, da: { oro: 160 * k, comida: 60 * k }, fama: 3, aviso: `Has salvado la caravana. Los mercaderes te dan ${160 * k} de oro y ${60 * k} de comida, y contarán en la comarca lo que has hecho.` };
  }
  if (e.tipo === 'manada') return { ok: true, da: { comida: 80 * k }, trofeos: 2 + Math.floor(azar() * 3), fama: 1, aviso: `Alcanzas la manada y cazas solo lo justo: ${80 * k} de comida y unos trofeos para el registro.` };
  if (e.tipo === 'cometa') {
    const r = era >= 5 ? 'eter' : era >= 3 ? 'cobre' : 'hierro';
    return { ok: true, da: { oro: 100 * k, [r]: 120 * k }, mineral: true, fama: 1, aviso: `En el cráter del cometa encuentras ${100 * k} de oro, ${120 * k} de ${NOMBRE_RECURSO[r].toLowerCase()} y un mineral raro.` };
  }
  if (e.tipo === 'eclipse') return { ok: true, da: { oro: 80 * k }, xp: 60 * k, fama: 2, aviso: `Tocas el altar en plena oscuridad: ganas ${60 * k} de experiencia y ${80 * k} de oro. El pueblo dirá que su Rey no teme a nada.` };
  if (e.tipo === 'caravana') {
    const coste = 30 * k;
    if (oro < coste) return { ok: false, da: {}, aviso: `🐪 Los mercaderes piden ${coste} de oro por sus mercancías y no los tienes. Vuelve antes de que se vayan.` };
    const r = (['madera', 'piedra', 'hierro', 'comida'] as const)[Math.floor(azar() * 4)];
    return { ok: true, cuesta: { oro: coste }, da: { [r]: 90 * k }, aviso: `🐪 Compras a la caravana ${90 * k} de ${NOMBRE_RECURSO[r].toLowerCase()} por ${coste} de oro.` };
  }
  if (e.tipo === 'feria') return { ok: true, da: { oro: 70 * k }, aviso: `🎪 La feria te paga ${70 * k} de oro por dejarla instalarse en tu reino. ¡Y el pueblo se divierte!` };
  if (e.tipo === 'meteorito') {
    const r = era >= 5 ? 'eter' : era >= 3 ? 'cobre' : 'hierro';
    return { ok: true, da: { [r]: 60 * k }, aviso: `☄ Del cráter del meteorito sacas ${60 * k} de ${NOMBRE_RECURSO[r].toLowerCase()}.` };
  }
  if (e.tipo === 'tesoro') return { ok: true, da: { oro: 300 * k, hierro: 60 * k }, aviso: `🗺 ¡Desentierras el cofre del mapa! ${300 * k} de oro y ${60 * k} de hierro.` };
  return { ok: true, da: { oro: 120 * k, comida: 40 * k }, aviso: `🐉 El dragón migrante deja a su paso un tesoro: ${120 * k} de oro y ${40 * k} de comida (restos de su caza).` };
}
