// Las figuras por su nombre, para que el hilo aparte sepa a quién dibujar: «u:lancero», «c:barro:chaman», «rey», «a:vaca» (o «b:vaca», sus poses de pelea) y «a:caballo:2».
import { HORDA_NUEVA } from '../../juego/hordaNueva';
import { ASALTADORES } from '../../juego/asaltadores';
import { CLANES, PAPELES } from '../../juego/hordas';
import { fotograma, type Anim } from '../animar';
import { FICHAS, fichaCaballo } from '../criaturas';
import type { IdFauna } from '../../juego/fauna';
import { figuraAnimal, figuraClan, figuraReySaurio, vestir } from './indice';
const animales = new Map<string, HTMLCanvasElement[]>();
function animal(id: string, pelaje?: string) { const k = id + ':' + (pelaje ?? ''); let f = animales.get(k); if (!f) { const d = pelaje === undefined ? FICHAS[id as IdFauna] : fichaCaballo(+pelaje); if (!d) return undefined; animales.set(k, (f = figuraAnimal(id, d))); } return f; }
let sprites: Record<string, HTMLCanvasElement[]> | null = null;
export function figuraDe(k: string, pose: string): HTMLCanvasElement | null {
  const [clase, a, b] = k.split(':'), [an, i] = pose.split(',');
  if (!sprites) vestir((sprites = {}), { ...HORDA_NUEVA, ...ASALTADORES });
  const clan = CLANES.find((c) => c.id === a), papel = PAPELES.find((p) => p.id === b);
  const f = clase === 'a' || clase === 'b' ? animal(a, b) : clase === 'rey' ? figuraReySaurio() : clase === 'c' ? clan && papel && figuraClan(clan, papel) : sprites[a];
  return f ? fotograma(f, an as Anim, +i) : null;
}
