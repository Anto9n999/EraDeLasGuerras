// v0.99.309 — Dibujos de los 100 animales y monstruos de las cuevas de la Z5 (juego/vidaZ5.ts): una silueta por arquetipo,
// coloreada con la paleta de su bioma; los monstruos salen más grandes y con rasgos de fiera.
import type { Dib, Rasgo } from './criaturas';
import { LISTA_Z5, LISTA_SUP_Z5, type EntradaZ5, type Arq } from '../juego/vidaZ5';
import { BIOMAS_Z5 } from '../juego/z5';
import { ENCANTADOS, comoEntrada } from '../juego/vidaZonas';

const mezcla = (hex: string, k: number, a = 255) => '#' + [1, 3, 5].map((o) => { const v = parseInt(hex.slice(o, o + 2), 16); return Math.max(0, Math.min(255, Math.round(v + (a - v) * k))).toString(16).padStart(2, '0'); }).join('');
const BASE: Record<Arq, Omit<Dib, 'c1' | 'c2' | 'c3'>> = {
  roedor: { f: 'cuad', w: 14, h: 9, largo: 8, alto: 4, patas: 2, cab: 4, hocico: 2, cola: 5, r: ['orejas'] },
  cuadrupedo: { f: 'cuad', w: 26, h: 18, largo: 14, alto: 7, patas: 5, cab: 5, hocico: 3, cola: 3, r: ['orejas', 'pelaje'] },
  jaguar: { f: 'cuad', w: 30, h: 19, largo: 16, alto: 7, patas: 5, cab: 6, hocico: 3, cola: 8, r: ['orejas', 'manchas', 'pelaje'] },
  oso: { f: 'cuad', w: 34, h: 24, largo: 18, alto: 10, patas: 5, cab: 7, hocico: 3, cola: 1, r: ['orejas', 'pelaje', 'joroba'] },
  lagarto: { f: 'cuad', w: 22, h: 9, largo: 13, alto: 3, patas: 2, cab: 4, hocico: 3, cola: 10, r: ['cola-larga', 'cresta'] },
  rana: { f: 'cuad', w: 13, h: 10, largo: 7, alto: 4, patas: 3, cab: 5, hocico: 1, cola: 0, r: ['ojo-grande', 'lengua'] },
  tortuga: { f: 'cuad', w: 20, h: 13, largo: 11, alto: 6, patas: 2, cab: 4, hocico: 1, cola: 2, r: ['caparazon', 'cola-corta'] },
  caracol: { f: 'bicho', w: 14, h: 11, largo: 6, alto: 6, r: ['caparazon', 'ojo-grande'] },
  escarabajo: { f: 'bicho', w: 16, h: 11, largo: 8, alto: 5, r: ['caparazon', 'cuernos'] },
  arana: { f: 'bicho', w: 20, h: 12, largo: 8, alto: 5, r: ['ojo-grande', 'colmillos'] },
  insecto: { f: 'bicho', w: 14, h: 12, largo: 7, alto: 5, r: ['abeja'] },
  mariposa: { f: 'bicho', w: 18, h: 14, largo: 6, alto: 5, r: ['mariposa', 'vuela'] },
  escorpion: { f: 'bicho', w: 20, h: 12, largo: 9, alto: 4, r: ['escorpion'] },
  ciempies: { f: 'serpiente', w: 28, h: 8, largo: 22, alto: 4, r: ['ciempies'] },
  gusano: { f: 'serpiente', w: 24, h: 9, largo: 18, alto: 6, r: ['cola-corta'] },
  serpiente: { f: 'serpiente', w: 28, h: 10, largo: 22, alto: 5, r: ['cobra'] },
  anguila: { f: 'serpiente', w: 34, h: 8, largo: 28, alto: 4, r: ['aleta-alta'] },
  murcielago: { f: 'ave', w: 22, h: 15, largo: 5, alto: 5, cab: 3, cuello: 0, cola: 2, r: ['vuela', 'alas-murcielago', 'orejas'] },
  pajaro: { f: 'ave', w: 18, h: 14, largo: 6, alto: 5, cab: 3, cuello: 1, cola: 4, r: ['vuela', 'alas', 'cabeza-ave'] },
  pez: { f: 'pez', w: 18, h: 9, largo: 14, alto: 6, r: ['aleta-alta'] },
  kraken: { f: 'pez', w: 44, h: 28, largo: 30, alto: 20, r: ['tentaculos', 'ojo-grande'] },
  ojo: { f: 'ave', w: 12, h: 12, largo: 5, alto: 5, cab: 6, cuello: 0, cola: 0, r: ['vuela', 'ojo-grande', 'tentaculos'] },
  humanoide: { f: 'bipedo', w: 24, h: 28, largo: 10, alto: 13, patas: 8, cab: 6, hocico: 2, cola: 0, r: ['pelaje', 'orejas', 'barba'] },
  golem: { f: 'bipedo', w: 28, h: 32, largo: 12, alto: 15, patas: 8, cab: 6, hocico: 1, cola: 0, r: ['placas'] },
  esqueleto: { f: 'bipedo', w: 22, h: 30, largo: 8, alto: 13, patas: 9, cab: 6, hocico: 1, cola: 0, r: ['dientes', 'cuernos'] },
  espectro: { f: 'bipedo', w: 22, h: 30, largo: 8, alto: 14, patas: 6, cab: 6, hocico: 1, cola: 0, r: ['vela', 'ojo-grande'] },
  elemental: { f: 'bipedo', w: 26, h: 32, largo: 10, alto: 14, patas: 7, cab: 6, hocico: 1, cola: 0, r: ['llamas'] },
  hongo: { f: 'bipedo', w: 26, h: 30, largo: 10, alto: 12, patas: 6, cab: 9, hocico: 1, cola: 0, r: ['cresta', 'ojo-grande'] },
  planta: { f: 'bipedo', w: 24, h: 32, largo: 10, alto: 13, patas: 5, cab: 8, hocico: 3, cola: 0, r: ['lengua', 'dientes', 'tentaculos'] },
  dragon: { f: 'cuad', w: 44, h: 32, largo: 22, alto: 10, patas: 6, cab: 8, hocico: 4, cuello: 5, cola: 10, r: ['alas-grandes', 'cresta', 'dientes', 'cola-espinas'] },
  hidra: { f: 'serpiente', w: 32, h: 26, largo: 22, alto: 12, n: 3, r: ['cobra'] },
  quimera: { f: 'cuad', w: 38, h: 26, largo: 20, alto: 9, patas: 6, cab: 7, hocico: 3, cola: 9, r: ['alas', 'cola-escorpion', 'cuernos', 'melena'] },
};
export function dibZ5(e: EntradaZ5): Dib {
  const b = { color: e.color ?? BIOMAS_Z5[e.bioma].color }, base = BASE[e.arq], esc = e.monstruo ? 1.35 : 1;
  const num = (v?: number) => (v === undefined ? v : Math.round(v * esc));
  const r: Rasgo[] = [...(base.r ?? [])];
  if (e.arq === 'elemental' || e.arq === 'dragon') {
    const n = e.nombre;
    if (/rayo|trueno/.test(n)) r.push('rayos'); else if (/vapor/.test(n)) r.push('chorro'); else if (/escarcha|hielo/.test(n)) r.push('hielo'); else if (e.arq === 'dragon' && !/no-muerto|wyrm/.test(n)) r.push('llamas');
  }
  if (e.monstruo && e.arq === 'elemental' && !r.includes('llamas') && !r.includes('rayos') && !r.includes('chorro') && !r.includes('hielo')) r.push('llamas');
  const c1 = mezcla(b.color, 0.3), c2 = mezcla(b.color, 0.6), c3 = e.monstruo ? mezcla(b.color, 0.85) : mezcla(b.color, 0.5, 0);
  return { ...base, f: base.f, w: num(base.w)!, h: num(base.h)!, largo: num(base.largo), alto: num(base.alto), patas: num(base.patas), cab: num(base.cab), hocico: num(base.hocico), cuello: num(base.cuello), cola: num(base.cola), c1, c2, c3, r };
}
export const FICHAS_Z5: Record<string, Dib> = Object.fromEntries([...LISTA_Z5, ...LISTA_SUP_Z5, ...ENCANTADOS.map(comoEntrada)].map((e) => [e.id, dibZ5(e)])); // v0.99.346: + encantados del Poniente y las Reinadas
