// v0.99.415 — el compañero del Rey, con el mismo dibujo detallado que los animales del mundo (antes, unos muñecos de 12×10 puntos).
import type { IdComp } from '../juego/companero';
import { FICHAS, FICHAS_BESTIAS, spriteF, type Dib } from './criaturas';
import { figuraAnimal } from './figuras/indice';

/** los que ya existen como animales usan su dibujo; la cría de dragón y el autómata tienen el suyo */
const FAUNA: Partial<Record<IdComp, keyof typeof FICHAS>> = { lobo: 'lobo', zorro: 'zorro_artico', halcon: 'halcon', lagarto: 'lagarto_cornudo', nutria: 'nutria', salamandra: 'salamandra' };
const PROPIOS: Partial<Record<IdComp, () => Dib>> = {
  dragon: () => ({ ...FICHAS_BESTIAS.dragon_fuego }),
  automata: () => ({ ...FICHAS.lobo, c1: '#c8902c', c2: '#f2d680', c3: '#5a3a1a', r: ['orejas'] }),
};
const cache = new Map<IdComp, HTMLCanvasElement[]>();
export function spriteComp(id: IdComp): HTMLCanvasElement[] {
  let c = cache.get(id); if (c) return c;
  const f = FAUNA[id]; c = f ? spriteF[f]! : figuraAnimal(id === 'dragon' ? 'dragoncillo' : 'lobo_laton', PROPIOS[id]!()); cache.set(id, c); return c;
}
