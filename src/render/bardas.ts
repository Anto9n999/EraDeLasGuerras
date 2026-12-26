// Las armaduras (bardas) de monturas y bestias: si el animal está modelado, se vuelve a modelar con la armadura puesta (`bardasCuerpo.ts`).
import { hereda } from './hd';
import { vestirHD } from './cuerpos';
import { anillar } from './bardasCuerpo';
import type { IdBarda } from '../juego/bardas';

const cache = new WeakMap<HTMLCanvasElement, Partial<Record<IdBarda, HTMLCanvasElement>>>();
/** El fotograma BASE de una bestia con su armadura. Las animaciones se sacan de aquí (vestir primero, mover después). */
export function conBarda(spr: HTMLCanvasElement, id: IdBarda): HTMLCanvasElement {
  let m = cache.get(spr); if (!m) { m = {}; cache.set(spr, m); }
  let c = m[id]; if (c) return c;
  c = vestirHD(spr, id);
  if (!c) { c = document.createElement('canvas'); c.width = spr.width; c.height = spr.height; const g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(spr, 0, 0); anillar(g, c.width, c.height, id); hereda(spr, c); }
  return (m[id] = c);
}
