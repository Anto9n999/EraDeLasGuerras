/** v0.99.87: EVENTOS DEL MAPA (lógica pura): caravanas errantes, ferias, meteoritos y dragones migrantes. Aparecen cerca del Rey,
 *  duran un rato y se cobran acercándose. No se guardan: son pasajeros. */
export type TipoEv = 'caravana' | 'feria' | 'meteorito' | 'dragon' | 'tesoro';
export interface EventoMapa { id: number; tipo: TipoEv; x: number; y: number; fin: number; avisado?: boolean }
export interface Estado { lista: EventoMapa[]; prox: number; sig: number }
export const nuevoEstado = (): Estado => ({ lista: [], prox: 0, sig: 1 });
export const INFO: Record<TipoEv, { icono: string; nombre: string; color: string }> = {
  caravana: { icono: '🐪', nombre: 'Caravana errante', color: '#e8c070' },
  feria: { icono: '🎪', nombre: 'Feria ambulante', color: '#e060a0' },
  meteorito: { icono: '☄', nombre: 'Meteorito caído', color: '#ff8a40' },
  dragon: { icono: '🐉', nombre: 'Dragón migrante', color: '#70e0a0' },
  tesoro: { icono: '🗺', nombre: 'Cofre enterrado', color: '#f0d040' },
};
export const DURACION_MS = 12 * 60_000, MAX_EVENTOS = 2, DIST_COBRO = 1.8;
const PESOS: [TipoEv, number][] = [['caravana', 4], ['feria', 3], ['meteorito', 2], ['dragon', 1]];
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
    if (p) { const e = { id: s.sig++, tipo: elegir(azar), x: p[0], y: p[1], fin: ahora + DURACION_MS }; s.lista.push(e); av.push(`${INFO[e.tipo].icono} ¡${INFO[e.tipo].nombre} cerca! Búscala en el mapa (dura 12 min).`); }
  }
  return av;
}
/** Un mapa del tesoro (de contrabandistas o mazmorras) marca un cofre enterrado a `d` casillas: dura 20 min. */
export function crearTesoro(s: Estado, pos: [number, number], ahora: number): EventoMapa { const e = { id: s.sig++, tipo: 'tesoro' as const, x: pos[0], y: pos[1], fin: ahora + 20 * 60_000 }; s.lista.push(e); return e; }
export const cerca = (s: Estado, x: number, y: number) => s.lista.find((e) => Math.hypot(e.x - x, e.y - y) < DIST_COBRO);
export interface Cobro { aviso: string; da: Record<string, number>; cuesta?: Record<string, number>; ok: boolean }
/** Qué pasa al llegar. `era` 1-5; `oro` el que tienes. */
export function cobrar(e: EventoMapa, era: number, oro: number, azar: () => number): Cobro {
  const k = Math.max(1, era);
  if (e.tipo === 'caravana') {
    const coste = 30 * k;
    if (oro < coste) return { ok: false, da: {}, aviso: `🐪 Los mercaderes piden ${coste} de oro por sus mercancías y no los tienes. Vuelve antes de que se vayan.` };
    const r = (['madera', 'piedra', 'hierro', 'comida'] as const)[Math.floor(azar() * 4)];
    return { ok: true, cuesta: { oro: coste }, da: { [r]: 90 * k }, aviso: `🐪 Compras a la caravana ${90 * k} de ${r} por ${coste} de oro.` };
  }
  if (e.tipo === 'feria') return { ok: true, da: { oro: 70 * k }, aviso: `🎪 La feria te paga ${70 * k} de oro por dejarla instalarse en tu reino. ¡Y el pueblo se divierte!` };
  if (e.tipo === 'meteorito') {
    const r = era >= 5 ? 'eter' : era >= 3 ? 'cobre' : 'hierro';
    return { ok: true, da: { [r]: 60 * k }, aviso: `☄ Del cráter del meteorito sacas ${60 * k} de ${r}.` };
  }
  if (e.tipo === 'tesoro') return { ok: true, da: { oro: 300 * k, hierro: 60 * k }, aviso: `🗺 ¡Desentierras el cofre del mapa! ${300 * k} de oro y ${60 * k} de hierro.` };
  return { ok: true, da: { oro: 120 * k, comida: 40 * k }, aviso: `🐉 El dragón migrante deja a su paso un tesoro: ${120 * k} de oro y ${40 * k} de comida (restos de su caza).` };
}
