/** v0.99.148: AYUDA SI TE ATASCAS. Si llevas mucho tiempo en el mismo capítulo, la protagonista te da una pista según el tipo de objetivo
 *  (aunque la opción de compañera esté quitada, sale como aviso). Lógica pura. */
import type { IdHist, Obj } from './historias';
import { HISTORIAS } from './historias';

export const ESPERA_ATASCO = 420, REPETIR_ATASCO = 600; // segundos de juego en el mismo capítulo
export interface Atasco { clave: string; t: number; proximo: number }
export const nuevoAtasco = (): Atasco => ({ clave: '', t: 0, proximo: ESPERA_ATASCO });
/** Avanza el tiempo; devuelve true cuando toca dar una pista. Cambiar de capítulo (o de historia, o perder) lo reinicia. */
export function tickAtasco(a: Atasco, clave: string, dt: number): boolean {
  if (a.clave !== clave) { a.clave = clave; a.t = 0; a.proximo = ESPERA_ATASCO; return false; }
  a.t += dt; if (a.t < a.proximo) return false;
  a.proximo = a.t + REPETIR_ATASCO; return true;
}
const PISTAS: Record<Obj['t'], string> = {
  pob: 'Para crecer hacen falta casas y comida. Mira «Tu ciudad pide»: ahí dice lo que falta.',
  soldados: 'Entrena soldados en el cuartel y mantenlos alimentados: cuenta los que están vivos, no los que has pagado.',
  edificio: 'Abre el menú de construir (B): el edificio que pide está en su categoría. Comprueba que tienes sus materiales.',
  rel: 'La relación sube con regalos, tratados y ofrendas en su templo. Lo que la baja: saquear o romper pactos.',
  pacto: 'Abre Imperios (I) y propón el pacto. Si te lo rechazan, sube antes la relación con regalos.',
  hordas: 'Las hordas llegan solas; refuerza la muralla y las torres y deja soldados en la ciudad.',
  abatidos: 'Cada enemigo abatido cuenta. Sal con el Rey y tu ejército a cazar a los que rondan tu territorio.',
  entregar: 'Reúne lo que pide en el almacén y pulsa «Entregar» en el panel de la historia, o llévalo en persona al almacén de su ciudad.',
  aguantar: 'Solo hay que resistir: mantén la ciudad en pie y los vecinos contentos hasta que pase el tiempo.',
  era: 'Avanza de era investigando en el árbol de tecnologías y construyendo lo que la nueva era exige.',
  visita: 'Lleva al Rey a su capital: sigue la flecha dorada del mapa.',
  decidir: 'Es tu decisión: ve a la escena que marca la flecha dorada (o decide desde Imperios). Las pistas de la sala dan relación extra.',
  batalla: 'Lleva a tu ejército junto al campamento (flecha dorada). Si dudas, entra en la tienda de campaña: cada pista le quita fuerza al enemigo. Si pierdes, la historia empieza de nuevo: prepárate bien.',
  estancia: 'Ve SOLO con el Rey, sin soldados cerca, y quédate en la taberna de su ciudad el tiempo que pide.',
  capitalReino: 'Conquista su capital con tu ejército: lleva asedio (arietes, catapultas) y muchas tropas.',
  victorias: 'Saquea ciudades de ese reino con tu ejército; cada victoria cuenta.',
  plazas: 'Conquista plazas de ese imperio con tu ejército: sigue la flecha dorada.',
  sometido: 'Vence a ese imperio hasta que se someta: ataca sus plazas y no firmes la paz.',
  capitales: 'Conquista capitales de reino con tu ejército.',
  guarnicion: 'Lleva tropas y déjalas junto a su ciudad (círculo del suelo): hace falta llenarlo al 100 %.',
  operacion: 'Paga la operación y pulsa «▶ Lanzar». Si fallas, construye más edificios de espionaje y entra en la sala del consejo para subir la probabilidad.',
  asalto: 'Atacarán tu ciudad, esté o no el Rey: refuerza muralla, torres y soldados dentro. Si te saquean, se repite este capítulo.',
  capital: 'Lleva al Rey a la capital del reino.',
} as Record<Obj['t'], string>;
/** v0.99.503 (H086): el imperio que hay que tener a la vista en Imperios para poder cumplir el capítulo (pacto, relación), o null. */
export function imperioPedido(id: IdHist, cap: number): string | null {
  const h = HISTORIAS[id], o = h.caps[cap]?.obj; return o?.t === 'pacto' ? o.con ?? h.imperio : o?.t === 'rel' ? h.imperio : null;
}
export function pistaAtasco(id: IdHist, cap: number): string | null {
  const o = HISTORIAS[id].caps[cap]?.obj; if (!o) return null;
  return PISTAS[o.t] ?? null;
}
