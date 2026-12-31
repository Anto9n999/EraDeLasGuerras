// I062: «Qué hago ahora»: una sola tarjeta. Aquí se decide qué va primero (lo más urgente) y a qué edificio lleva la
// cámara cada cosa. El dibujo está en main.ts (pintarGuia). Sin DOM.
import * as E from './economia';
import * as CF from './confort';
import { CANTERA_FLOJA } from './balance';
import type { Economia, TipoEd } from './economia';
import type { Diagnostico } from './balance';

/** Menor = antes. Un problema grave o algo con prisa va por delante del objetivo; lo demás, detrás. */
export const PESO = { /** H084: están matando al Rey */ rey: -1, hambre: 0, /** H081: ya se puede pasar de era, o solo falta juntar los recursos (detrás de lo que tiene cuenta atrás: riada, rebelión, horda) */ eraLista: 0.85, eraRecursos: 0.9, /** con prisa y cuenta atrás */ reloj: 0.8, /** mal preparado y la horda al caer */ horda: 0.82, prisa: 1, grave: 2, objetivo: 3, aviso: 4, peticion: 5, /** adorno parado: detrás de cualquier consejo */ adorno: 5.5, hito: 6 } as const;
export interface Cosa { id: string; peso: number }
export const pesoDe = (d: Pick<Diagnostico, 'id' | 'nivel'>): number => (d.nivel !== 'mal' ? PESO.aviso : d.id === 'comida' ? PESO.hambre : PESO.grave);
/** Lo que pesa una obra a la que no llegan los obreros. */
const ADORNO = new Set<TipoEd>(['parque', 'fuente', 'estatua', 'farola']);
export const pesoObra = (t: TipoEd): number => (ADORNO.has(t) ? PESO.adorno : PESO.prisa);
export const ordenar = <T extends Cosa>(l: T[]): T[] => l.map((c, i) => ({ c, i })).sort((a, b) => a.c.peso - b.c.peso || a.i - b.i).map((x) => x.c);

/** Lo que ha elegido mirar el jugador, y lo que había cuando lo eligió. */
export interface Elegida { id: string; habia: string[] }
/** La cosa que se enseña: la elegida por el jugador mientras siga ahí y no llegue algo nuevo con más prisa; si no, la primera. */
export function cual<T extends Cosa>(l: T[], sel: Elegida | null): T | null {
  const s = sel && l.find((c) => c.id === sel.id);
  return s && !l.some((c) => c.peso <= PESO.grave && c.peso < s.peso && !sel!.habia.includes(c.id)) ? s : ordenar(l)[0] ?? null;
}

const ALEGRES: TipoEd[] = ['plaza', 'taberna', 'templo', 'parque', 'fuente'];
/** Edificio al que lleva un problema de la ciudad; 'castillo' si no hay ninguno mejor. */
export function edificioDe(id: Diagnostico['id'], e: Economia): number | 'castillo' {
  const l = e.edificios.filter((b) => b.colonia === undefined), hechos = l.filter((b) => b.obra <= 0), huecos = (b: E.Edificio) => E.puestos(b) - (b.asig ?? 0);
  const masHueco = (q: E.Edificio[]) => q.filter((b) => huecos(b) > 0).sort((a, b) => huecos(b) - huecos(a))[0];
  const de = (f: (t: TipoEd) => boolean) => l.filter((b) => f(b.tipo));
  const b = id === 'comida' ? masHueco(hechos.filter((x) => E.DEF[x.tipo].produce?.r === 'comida')) ?? de((t) => E.DEF[t].produce?.r === 'comida')[0]
    : id === 'trabajo' ? E.limitados(e)[0] ?? masHueco(hechos)
    : id === 'vivienda' ? de((t) => t === 'casa')[0]
    : id === 'lena' ? de((t) => t === 'aserradero')[0]
    : id === 'almacen' ? de((t) => t === 'almacen')[0]
    : id === 'piedra' ? de((t) => t === 'cantera').find((b) => b.factor < CANTERA_FLOJA) ?? de((t) => t === 'mercado')[0]
    : id === 'felicidad' ? de((t) => ALEGRES.includes(t))[0]
    : (() => { const sv = CF.servicios(e), pide = CF.pedidas(E.eraDe(e)); return hechos.filter((x) => x.tipo === 'casa').find((x) => { const c = CF.cubiertas(e, x, sv); return pide.some((n) => !c[n.id]); }); })();
  return b?.id ?? 'castillo';
}
/** Edificio al que lleva cada objetivo de la guía cuando ya está levantado; 'rey' = donde esté el Rey. */
export const LUGAR_OBJETIVO: Record<string, TipoEd | 'castillo' | 'rey'> = { casa: 'casa', granja: 'granja', aserradero: 'aserradero', cuartel: 'cuartel', soldados: 'cuartel', ofrenda: 'castillo', horda: 'castillo', bestia: 'rey', rey3: 'rey', era2: 'plaza', investigar: 'biblioteca', cria: 'incubadora', navegar: 'puerto', reliquia: 'rey', boda: 'castillo', castillo5: 'castillo', era3: 'biblioteca', mazmorra: 'rey', clan1: 'rey', era4: 'biblioteca', maravilla: 'fosil', mascara: 'castillo', llama: 'rey', era5: 'biblioteca', corona: 'castillo', rey_saurio: 'castillo' };
/** I063: los edificios que tienen un problema ahora mismo, de lo peor a lo menor, para ir pasando de uno a otro. */
export interface Problema { id: number; que: string }
export function conProblema(e: Economia, sinCalle: (b: E.Edificio) => boolean, sinArboles: (b: E.Edificio) => boolean = () => false): Problema[] {
  const l: (Problema & { p: number })[] = [];
  for (const b of e.edificios) {
    if (b.colonia !== undefined) continue;
    const q: [number, string] | null = e.fuegos?.includes(b.id) ? [0, 'arde'] : b.obra <= 0 && sinCalle(b) ? [1, 'no tiene calle hasta el castillo']
      : b.obra <= 0 && b.tipo === 'aserradero' && sinArboles(b) ? [2, 'no tiene árboles que cortar'] : E.activo(b) && b.tope === undefined && b.asig === 0 && E.puestos(b) > 0 && !(E.DEF[b.tipo].almacen && !E.DEF[b.tipo].produce) /* guardan igual sin nadie */ ? [3, 'no tiene trabajadores'] : null;
    if (q) l.push({ id: b.id, p: q[0], que: q[1] });
  }
  return l.sort((a, b) => a.p - b.p).map(({ id, que }) => ({ id, que }));
}
