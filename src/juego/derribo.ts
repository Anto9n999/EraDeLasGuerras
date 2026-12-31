// B3: derribar un edificio: lo que se devuelve (la mitad de todo lo pagado, mejoras incluidas) y lo que se pierde dentro. Sin DOM.
import * as E from './economia';
import type { Ciudad, Coste, Economia, Edificio } from './economia';
import type { Funeraria } from './funeraria';

/** La mitad de lo que ha costado: el edificio y cada mejora (también la que esté en obras, que ya se pagó). */
export function devuelve(b: Pick<Edificio, 'tipo' | 'nivel' | 'obra' | 'enMejora' | 'levanta'>): Coste {
  const o: Coste = {};
  if (b.levanta && b.obra > 0 && !b.enMejora) { for (const r of E.RECURSOS) { const v = Math.floor((b.levanta[r] ?? 0) / 2); if (v > 0) o[r] = v; } return o; } // v0.99.530: levantándose tras una horda: la mitad de lo pagado ahora (con todo lo de antes, levantar y derribar daba beneficio)
  for (const r of E.RECURSOS) {
    let pagado = E.DEF[b.tipo].coste[r] ?? 0; for (let n = 1; n < b.nivel; n++) pagado += E.costeMejora(b.tipo, n)[r] ?? 0;
    const v = Math.floor(pagado / 2); if (v > 0) o[r] = v;
  }
  return o;
}
/** v0.99.530 (H103): lo que se recupera al dejar una mejora a medias: todo si no han empezado; si no, lo que falta por llevar y la mitad del resto. */
export function dejarMejora(b: Pick<Edificio, 'tipo' | 'nivel' | 'falta' | 'obra' | 'obraTotal'>): Coste {
  const c = E.costeMejora(b.tipo, b.nivel - 1), falta = b.falta ?? {}, entero = b.obra >= b.obraTotal && E.RECURSOS.every((r) => r === 'oro' || (falta[r] ?? 0) >= (c[r] ?? 0));
  if (!entero) for (const r of E.RECURSOS) if (c[r]) { const q = Math.min(c[r]!, Math.ceil(falta[r] ?? 0)); c[r] = q + Math.floor((c[r]! - q) / 2); } return c;
}
export interface Dentro { fun?: Pick<Funeraria, 'tumbas' | 'horno'>; /** soldados ingresados en ese edificio */ ingresados?: number }
/** Lo que se queda sin sitio o se pierde al derribarlo, en frases cortas. */
export function sePierde(e: Economia, c: Ciudad | null, b: Edificio, x: Dentro = {}): string[] {
  const l: string[] = [], pon = (n: number, uno: string, varios: string) => { if (n > 0) l.push(`${n} ${n === 1 ? uno : varios}`); };
  pon(x.fun?.tumbas[b.id] ?? 0, 'tumba', 'tumbas'); pon(x.fun?.horno[b.id] ?? 0, 'fallecido que espera al horno', 'fallecidos que esperan al horno');
  pon(x.ingresados ?? 0, 'soldado ingresado, que saldrá a medio curar', 'soldados ingresados, que saldrán a medio curar');
  if (c && b.colonia === undefined && E.DEF[b.tipo].vivienda) { const queda = E.vivienda({ ...e, edificios: e.edificios.filter((q) => q !== b) }, c), sin = (n: number) => Math.max(0, Math.floor(e.poblacion) - n); pon(sin(queda) - sin(E.vivienda(e, c)), 'vecino que se queda sin casa', 'vecinos que se quedan sin casa'); }
  pon((b.corral ?? []).reduce((a, q) => a + q.n, 0), 'animal de los corrales', 'animales de los corrales');
  pon(b.modulos?.length ?? 0, 'módulo añadido', 'módulos añadidos'); if (b.anexo) l.push('su ampliación'); if (b.patio) l.push('su patio');
  if ((b.stock ?? 0) >= 1 && E.DEF[b.tipo].produce) l.push(`${Math.floor(b.stock!)} de ${E.NOMBRE_RECURSO[E.DEF[b.tipo].produce!.r].toLowerCase()} que esperan en su puerta`);
  return l;
}
/** Un edificio nuevo (sin mejoras), barato y vacío se quita sin preguntar: suele ser un error al construir. */
const BARATO = 400;
/** La pregunta antes de derribar, con lo que se devuelve y lo que se pierde; null si no hace falta preguntar. */
export function pregunta(e: Economia, c: Ciudad | null, b: Edificio, x: Dentro = {}): string | null {
  const pierde = sePierde(e, c, b, x), coste = E.RECURSOS.reduce((a, r) => a + (E.DEF[b.tipo].coste[r] ?? 0), 0);
  const soloPuerta = pierde.length === 1 && / en su puerta$/.test(pierde[0]);
  if (b.nivel <= 1 && (!pierde.length || soloPuerta) && coste < BARATO) return null;
  const da = Object.entries(devuelve(b)).map(([r, v]) => `${v} de ${E.NOMBRE_RECURSO[r as E.Recurso].toLowerCase()}`).join(', ');
  return `¿Derribar ${E.DEF[b.tipo].nombre} (nivel ${b.nivel})?\n\nTe devuelven la mitad de lo pagado: ${da || 'nada'}.${pierde.length ? `\n\nSe pierde: ${pierde.join('; ')}.` : ''}\n\nNo se puede deshacer.`;
}
