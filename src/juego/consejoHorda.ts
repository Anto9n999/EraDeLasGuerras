// v0.99.503: ¿ESTÁS PREPARADO PARA LA PRÓXIMA HORDA? El jugador pasó toda la Era 3 con lanceros y arqueros de la Tribal, dos torres y sin muralla, y perdía
// casi todo el ejército en cada horda. Medido con el simulador (hordas 9 a 16): así caen 9 de cada 10; con tropa de su era, torres y muralla, 1 de cada 8.
// v0.99.526: medido otra vez con las hordas que derriban el castillo (v0.99.522), sin el Rey: con todo lo que se pide, aguanta de la horda 6 a la 18; con la mitad de
// torres, 2 de cada 3 en la 14; sin ninguna, el castillo cae casi siempre. Por eso las torres pesan más que lo demás.
// El juego no se lo decía. Aquí se mira qué falta, por orden, y qué tropa conviene. Lógica pura (sin DOM).
import * as C from './combate';
export type IdPrep = 'frente' | 'torres' | 'muralla' | 'tiro' | 'numero';
export interface Bloqueo { /** qué hacer para poder entrenarla */ texto: string; /** nodo del Árbol del Saber que se puede aprender primero */ saber?: string; /** lo que cuesta llegar (puntos del Saber y módulos) */ cuesta?: number; /** hoy no se puede: faltan puntos o algo que llega con la población */ lejos?: boolean }
export interface Punto { id: IdPrep; ok: boolean; /** corto, para la lista */ texto: string; /** qué hacer */ consejo: string; tropa?: C.TipoU; saber?: string; lejos?: boolean; /** falta lo que tira el castillo: 1, menos de la mitad de las torres · 2, ninguna */ grave?: 1 | 2; ir: 'cuartel' | 'defensa' }
export interface Entrada { era: number; /** número de la horda que viene */ oleada: number; /** soldados del Rey, vivos o en la cola */ tropas: readonly C.TipoU[]; torres: number; cerrada: boolean; bloqueo: (t: C.TipoU) => Bloqueo | null }
/** Antes de la Era 2 y de la quinta horda no se dice nada: esas son flojas a propósito. */
export const DESDE_ERA = 2, DESDE_OLEADA = 5;
/** vida mínima para la primera fila y golpe por segundo mínimo de los de lejos (por era) */
const VIDA = [0, 45, 80, 80, 95, 120], GOLPE = [0, 3, 4, 6, 7.5, 7.5], TORRES = [0, 1, 3, 5, 6, 7];
const LISTA_F: C.TipoU[] = ['espadachin', 'rodelero', 'guardia_real', 'automata'], LISTA_T: C.TipoU[] = ['fusilero', 'mosquetero', 'granadero', 'ballestero', 'arquero'];
const deEra = (l: number[], era: number) => l[Math.max(1, Math.min(era, l.length - 1))];
export const esFrente = (t: C.TipoU, era: number) => { const d = C.DEFU[t]; return !!d && !d.distancia && d.vida >= deEra(VIDA, era); };
export const esTiro = (t: C.TipoU, era: number) => { const d = C.DEFU[t]; return !!d && !!d.distancia && d.ataque / d.cd >= deEra(GOLPE, era); };
export const torresPara = (era: number) => deEra(TORRES, era);
/** Soldados que hacen falta para esta horda (de 14 a 36). */
export const soldadosPara = (oleada: number) => Math.min(36, Math.round(8 + 1.3 * oleada));
/** La tropa que conviene: la primera de la lista que ya se puede entrenar y vale para la era; si ninguna, la que antes se consigue, con lo que le falta. */
export function recomendada(clase: 'frente' | 'tiro', era: number, bloqueo: Entrada['bloqueo']): { t: C.TipoU; no: Bloqueo | null } | null {
  const vale = (clase === 'frente' ? LISTA_F : LISTA_T).filter((t) => (C.DEFU[t].era ?? 1) <= era && (clase === 'frente' ? esFrente : esTiro)(t, era)); if (era >= 4 && clase === 'frente') vale.reverse(); // con la industria sobra hierro: la más dura que se tenga
  const ya = vale.find((t) => !bloqueo(t)); if (ya) return { t: ya, no: null };
  const f = vale.map((t) => ({ t, no: bloqueo(t)! })).sort((a, b) => +!!a.no.lejos - +!!b.no.lejos || (a.no.cuesta ?? 0) - (b.no.cuesta ?? 0) || (C.DEFU[a.t].era ?? 1) - (C.DEFU[b.t].era ?? 1))[0]; return f ?? null;
}
export const toca = (era: number, oleada: number) => era >= DESDE_ERA && oleada >= DESDE_OLEADA;
const plural = (t: C.TipoU) => { const n = C.DEFU[t].nombre.toLowerCase(), [a, ...r] = n.split(' '); return [/n$/.test(a) ? a.replace(/í(?=n$)/, 'i') + 'es' : a + 's', ...r].join(' '); };
/** Lo que pide la horda que viene, de lo que más pesa a lo que menos. */
export function preparacion(e: Entrada): Punto[] {
  const n = soldadosPara(e.oleada), parte = Math.round(n * 0.4), nF = e.tropas.filter((t) => esFrente(t, e.era)).length, nT = e.tropas.filter((t) => esTiro(t, e.era)).length, mt = torresPara(e.era);
  const tropa = (id: 'frente' | 'tiro', tiene: number, nombre: string, para: string): Punto => {
    const r = recomendada(id, e.era, e.bloqueo), falta = Math.max(0, parte - tiene);
    return { id, ok: tiene >= parte, texto: `${nombre}: ${Math.min(tiene, parte)} de ${parte}`, ir: 'cuartel', tropa: r?.t, saber: r?.no?.saber, lejos: r?.no?.lejos,
      consejo: !r ? '' : r.no ? `Te hacen falta ${plural(r.t)}, ${para}. ${r.no.texto}` : `Entrena ${falta} ${falta === 1 ? C.DEFU[r.t].nombre.toLowerCase() : plural(r.t)}: ${para}.` };
  };
  return [
    tropa('frente', nF, 'Primera fila fuerte', 'aguantan el golpe para que no caigan los demás'),
    { id: 'torres', ok: e.torres >= mt, texto: `Torres y cañones: ${Math.min(e.torres, mt)} de ${mt}`, ir: 'defensa', grave: e.torres <= 0 ? 2 : e.torres * 2 < mt ? 1 : undefined, consejo: `Levanta ${mt - e.torres === 1 ? 'una torre o un cañón más' : `${mt - e.torres} torres o cañones más`} y mejora los que tienes.` },
    { id: 'muralla', ok: e.cerrada, texto: e.cerrada ? 'Muralla: cerrada' : 'Muralla: abierta', ir: 'defensa', consejo: 'Cierra la ciudad con murallas y puertas: ganas tiempo para que disparen las torres. El agua y los barrancos también cierran.' },
    tropa('tiro', nT, 'Tiradores buenos', 'hieren antes de que el enemigo llegue'),
    { id: 'numero', ok: e.tropas.length >= n, texto: `Soldados: ${Math.min(e.tropas.length, n)} de ${n}`, ir: 'cuartel', consejo: `Entrena ${n - e.tropas.length} soldados más.` },
  ];
}
/** v0.99.526: las primeras hordas y toda la Era 1. Si el castillo cae se acaba la partida, así que también se avisa, pero pidiendo poco: soldados y, desde la segunda, una torre.
 *  Medido sin Rey ni torres: a la primera (3 enemigos) la paran 4 soldados; a la tercera (8), 10; sin nadie, el castillo cae siempre. */
export const soldadosPronto = (oleada: number) => Math.min(soldadosPara(oleada), 2 + 3 * Math.max(1, oleada));
export function preparacionPronto(e: Pick<Entrada, 'oleada' | 'tropas' | 'torres'>): Punto[] {
  const n = soldadosPronto(e.oleada), hay = e.tropas.length, falta = n - hay;
  return [
    { id: 'numero', ok: hay >= n, texto: `Soldados: ${Math.min(hay, n)} de ${n}`, ir: 'cuartel', grave: hay * 3 < n ? 2 : hay * 3 < n * 2 ? 1 : undefined, consejo: `Entrena ${falta} ${falta === 1 ? 'soldado' : 'soldados'} más: el Rey solo no puede con una horda, y si cae tu castillo se acaba la partida.` },
    ...(e.oleada >= 2 ? [{ id: 'torres' as const, ok: e.torres >= 1, texto: `Torres: ${Math.min(e.torres, 1)} de 1`, ir: 'defensa' as const, grave: e.torres >= 1 ? undefined : (1 as const), consejo: 'Levanta una torre: dispara a los que se acercan y avisa antes de por dónde vienen.' }] : []),
  ];
}
/** 0 bien preparado (o casi) · 1 flojo · 2 mal: vas a perder a casi todos */
export const riesgo = (l: readonly Punto[]): 0 | 1 | 2 => { const m = l.filter((p) => !p.ok).length; const g = Math.max(0, ...l.map((p) => p.grave ?? 0)); return m >= 3 || g === 2 ? 2 : m >= 2 || g ? 1 : 0; };
/** v0.99.532: «Cierra la ciudad» también cuando es lo único que falta, desde la Era del Vapor (con un solo fallo no salía nada, y una partida entera llegó a la Era del Éter sin un tramo). */
export const ERA_CIERRA = 3;
export const soloMuralla = (l: readonly Punto[], era: number): Punto | null => { const m = l.filter((p) => !p.ok); return era >= ERA_CIERRA && m.length === 1 && m[0].id === 'muralla' ? m[0] : null; };
export const TEXTO_RIESGO = ['Preparado', 'Te falta preparación', 'Mal preparado: pueden derribar tu castillo'];
/** Sin torres, las torres. Si no, lo primero que falta y se puede arreglar ya; si no hay nada así, lo primero que falta. */
export const primero = (l: readonly Punto[]): Punto | null => l.find((p) => p.grave === 2) ?? l.find((p) => !p.ok && p.consejo && !p.lejos) ?? l.find((p) => !p.ok && p.consejo) ?? null;
