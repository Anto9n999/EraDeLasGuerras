// Las figuras por su nombre, para que el hilo aparte sepa a quién dibujar: «u:lancero», «c:barro:chaman» o «rey».
import { HORDA_NUEVA } from '../../juego/hordaNueva';
import { ASALTADORES } from '../../juego/asaltadores';
import { CLANES, PAPELES } from '../../juego/hordas';
import { fotograma, type Anim } from '../animar';
import { figuraClan, figuraReySaurio, vestir } from './indice';
let sprites: Record<string, HTMLCanvasElement[]> | null = null;
export function figuraDe(k: string, pose: string): HTMLCanvasElement | null {
  const [clase, a, b] = k.split(':'), [an, i] = pose.split(',');
  if (!sprites) vestir((sprites = {}), { ...HORDA_NUEVA, ...ASALTADORES });
  const clan = CLANES.find((c) => c.id === a), papel = PAPELES.find((p) => p.id === b);
  const f = clase === 'rey' ? figuraReySaurio() : clase === 'c' ? clan && papel && figuraClan(clan, papel) : sprites[a];
  return f ? fotograma(f, an as Anim, +i) : null;
}
