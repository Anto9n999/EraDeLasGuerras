// v0.99.237: el REY con más píxeles que los demás, por ser el rey (petición del usuario); desde la v0.99.386, 48×48.
// Se dibuja en el mismo hueco que antes (16 casillas de pantalla × k), así que sale más detallado sin cambiar de tamaño.
// [dir][fotograma]: dir 0 de frente, 1 de espaldas, 2 a la derecha, 3 a la izquierda; fotogramas 0-1 andar, 2-3 correr.
import type { PielRey } from './sprites';
import { perezosa } from './hd';
import { persona, type Persona } from './personas';
export interface AspectoHD { ropa?: string; piel?: string; pelo?: string; ojos?: string; peinado?: string; barba?: string; marca?: string; complemento?: string; capa?: string; corona?: string }
const CABS = ['gorro', 'yelmo', 'boina', 'coronilla', 'ducal', 'rey', 'gafas', 'copa', 'eter', 'emperador'];
const osc = (h: string, f = 0.72) => { const n = parseInt(h.slice(1, 7), 16); return '#' + [16, 8, 0].map((d) => Math.round(((n >> d) & 255) * f).toString(16).padStart(2, '0')).join(''); };
const cache = new Map<string, HTMLCanvasElement[][]>();

export function reyHD(k: PielRey, sk: number, a: AspectoHD): HTMLCanvasElement[][] {
  const clave = `${sk}|${JSON.stringify(a)}`;
  let v = cache.get(clave); if (v) return v;
  v = [0, 1, 2, 3].map((dir) => { const l: HTMLCanvasElement[] = []; for (let fr = 0; fr < 4; fr++) perezosa(l, fr, () => dibuja(k, sk, a, dir, fr)); return l; });
  if (cache.size > 30) cache.clear();
  cache.set(clave, v); return v;
}

function dibuja(k: PielRey, sk: number, a: AspectoHD, dir: number, fr: number): HTMLCanvasElement {
  // v0.99.386: modelado con volumen (personas.ts) a 48×48, el triple que la plantilla de siempre y en el mismo hueco
  const ropa = a.ropa ?? k.r;
  return persona({ piel: a.piel ?? '#f0c8a0', pelo: a.pelo ?? '#5a3a22', ojos: a.ojos ?? '#2a1c14', ropa, ropa2: a.ropa ? osc(a.ropa) : k.R, calza: '#4a3a2c', bota: '#5a3824', cinto: '#5a3a1a', hebilla: k.hebilla,
    peinado: (a.peinado ?? 'corto') as Persona['peinado'], barba: (a.barba ?? 'ninguna') as Persona['barba'], capa: a.capa ?? (a.ropa ? osc(a.ropa) : k.R), cuello: k.w, joyaCuello: dir === 1 ? undefined : k.c,
    sombrero: CABS[sk] ?? 'rey', tocado: a.corona ?? k.c, tocado2: a.corona ? osc(a.corona) : k.C, marca: a.marca, complemento: a.complemento }, dir, fr, 3);
}
