// v0.99.528: DÓNDE RINDE UNA CANTERA O UNA MINA. Con la cantera junto a la primera calle (10 %) salían 4 de piedra por minuto; pegada a las rocas, 36.
// El juego enseñaba lo que rinde un sitio solo si ya tocaba una calle, así que no había manera de saber hacia dónde llevarla. Al ir a ponerla se marca el mejor
// sitio del territorio. No regala nada: la calle hasta allí se paga. Lógica pura.
import { DEF, type TipoEd } from './economia';
import { T } from '../mundo/mundo';

export interface Sitio { x: number; y: number; f: number }
/** por debajo de esto, un sitio no merece la pena */
export const FLOJO = 0.35;
/** lo que resta cada casilla de calle que haya que hacer: entre dos sitios parecidos, el de más cerca; pasar del 120 % no compensa irse lejos */
const LEJOS = 0.012, SOBRA = 1.2;
/** Qué edificios tienen un sitio bueno que buscar (minas, canteras, pesquerías…), qué lo hace bueno, y cómo se dice. El aserradero no: planta sus árboles. */
export function rocasDe(tipo: TipoEd): string | null {
  const p = DEF[tipo].produce; if (!p || p.modo !== 'cerca' || tipo === 'aserradero') return null;
  return p.terreno.includes(T.COSTA) ? 'el agua' : tipo === 'cantera' || tipo === 'mina' ? 'las rocas' : 'el terreno bueno';
}
/** El mejor sitio del círculo, o null si no hay ninguno que rinda. `vale`: se podría construir ahí (o solo le falta la calle); se mira solo en los mejores. */
export function mejorSitio(cx: number, cy: number, radio: number, factor: (x: number, y: number) => number, /** casillas de calle que faltan hasta ahí */ calle: (x: number, y: number) => number, vale: (x: number, y: number) => boolean): Sitio | null {
  const l: (Sitio & { v: number })[] = [], R = Math.ceil(radio), X = Math.floor(cx), Y = Math.floor(cy);
  for (let j = -R; j <= R; j += 2) for (let i = -R; i <= R; i += 2) { const d = Math.hypot(i, j); if (d > radio) continue; const f = factor(X + i, Y + j); if (f < FLOJO) continue; const n = calle(X + i, Y + j); if (n < Infinity) l.push({ x: X + i, y: Y + j, f, v: Math.min(f, SOBRA) - n * LEJOS }); }
  l.sort((a, b) => b.v - a.v);
  for (const q of l) if (vale(q.x, q.y)) return { x: q.x, y: q.y, f: q.f };
  return null;
}
/** lo que se dice al coger el edificio para ponerlo */
export function consejoSitio(nombre: string, rocas: string, s: Sitio | null, /** el terreno está, pero no hay por dónde llegar con una calle */ hay = false): string {
  return s ? `${nombre}: rinde según ${rocas} que tenga cerca. El marco verde es el mejor sitio (${Math.round(s.f * 100)} %): si no hay calle, llévala hasta allí.`
    : hay ? `${nombre}: hay ${rocas.replace(/^(l[ao]s|el) /, '')} en tu territorio, pero a ningún sitio bueno llega una calle (acantilados, agua o edificios por medio). Al ampliar el castillo tendrás más donde elegir.`
    : `${nombre}: en tu territorio casi no hay ${rocas.replace(/^(l[ao]s|el) /, '')} y rendirá poco. Al ampliar el castillo llegarás más lejos.`;
}
/** Lo que falta en un sitio que por lo demás vale: la calle (se lleva después) o los recursos. */
export const soloFalta = (no: string | null) => !no || /^(Tiene que tocar una calle|Esa calle no llega|No tienes recursos)/.test(no);
/** Bajo el edificio que se está colocando: lo que rinde se dice siempre, aunque falte la calle (antes solo se veía el motivo). */
export const textoSitio = (rinde: string, no: string | null | undefined) => !no ? rinde : /^Tiene que tocar una calle/.test(no) ? `${rinde} · falta llevar la calle` : /^Esa calle no llega/.test(no) ? `${rinde} · la calle no llega al castillo` : no;
/** rojo si rinde poco: que se vea antes de pagarla */
export const rindePoco = (f: number) => f < FLOJO;
