// v0.99.164 — CUARTEL MODULAR (pedido del usuario: «al inicio son solo guerreros normales; al desbloquear arqueros hay que
// construir un anexo de arqueros, luego de mosqueteros…, añadiendo módulos para ir haciendo más grande el complejo»).
// Regla fija: cada mecánica nueva pide su edificio (o módulo) donde comprarla, además de investigarla.
// El cuartel solo entrena la tropa base. Cada clase de tropa pide un MÓDULO pegado al cuartel (bloque de 2×2 casillas que
// se dibuja como un ala más del complejo). Lógica pura.
import type { TipoU } from './combate';
import type { Recurso } from './economia';

export type IdModulo = 'arqueria' | 'armas' | 'cuadras' | 'logia' | 'ingenieros' | 'foso' | 'polvorin' | 'nido';
export interface DefModulo { nombre: string; icono: string; desc: string; era: number; coste: Partial<Record<Recurso, number>>; ed: 'cuartel' }
export const MODULOS: Record<IdModulo, DefModulo> = {
  arqueria: { nombre: 'Galería de arqueros', icono: '🏹', desc: 'Dianas, parapetos y armeros de arcos: honderos, arqueros, guardabosques y ballesteros.', era: 1, coste: { madera: 120, piedra: 40, oro: 30 }, ed: 'cuartel' },
  cuadras: { nombre: 'Cuadras de guerra', icono: '🦎', desc: 'Cuadras para las monturas de los jinetes: exploradores, jinetes de raptor y toda la caballería de dinosaurios.', era: 1, coste: { madera: 160, piedra: 60, comida: 80, oro: 40 }, ed: 'cuartel' },
  armas: { nombre: 'Sala de armas', icono: '⚔', desc: 'Torre de esgrima y armería: espadachines, alabarderos, duelistas, asaltadores y la guardia real.', era: 2, coste: { piedra: 200, hierro: 80, oro: 80 }, ed: 'cuartel' },
  logia: { nombre: 'Logia de cazadores', icono: '🦌', desc: 'Pabellón de pieles y trofeos: los especialistas de cada tierra (nieve, selva, cumbres, pantano, ceniza) y los cazadores de bestias, gigantes, espíritus y máquinas.', era: 2, coste: { madera: 200, piedra: 80, oro: 80 }, ed: 'cuartel' },
  ingenieros: { nombre: 'Taller de zapadores', icono: '🔧', desc: 'Grúa, banco de trabajo y explosivos: arietes, ingenieros, autómatas, zapadores, saboteadores y el tanque de vapor.', era: 2, coste: { madera: 200, piedra: 120, hierro: 100, oro: 100 }, ed: 'cuartel' },
  foso: { nombre: 'Foso de bestias', icono: '🦕', desc: 'Foso hundido con reja de hierro para las bestias de guerra: triceratops, anquilosaurios, rompedores, lomopólvoras y el cuerpo de asedio.', era: 2, coste: { piedra: 300, hierro: 120, comida: 150, oro: 100 }, ed: 'cuartel' },
  polvorin: { nombre: 'Polvorín de mosqueteros', icono: '💥', desc: 'Torre redonda de pólvora con barriles: granaderos, arcabuceros, mosqueteros y fusileros.', era: 3, coste: { piedra: 250, hierro: 150, carbon: 80, oro: 150 }, ed: 'cuartel' },
  nido: { nombre: 'Nido de jinetes del cielo', icono: '🪽', desc: 'Torre-percha con plataforma y nido: la Orden de Lomocielo, los jinetes de wyvern y de búho nival.', era: 3, coste: { piedra: 300, hierro: 150, oro: 250 }, ed: 'cuartel' },
};
export const ORDEN_MODULOS = Object.keys(MODULOS) as IdModulo[];
/** Tropas base del cuartel: no piden módulo (los «guerreros normales» del principio). */
export const BASE_CUARTEL = new Set<string>(['lancero', 'rodelero', 'rompesaurios', 'cazasombras']);
/** Qué módulo pide cada tropa del cuartel. */
export const MODULO_DE: Partial<Record<TipoU, IdModulo>> = {
  hondero: 'arqueria', arquero: 'arqueria', guardabosques: 'arqueria', ballestero: 'arqueria',
  lagarto_explorador: 'cuadras', jinete: 'cuadras', caballeria_raptor: 'cuadras', jinete_dunas: 'cuadras', flanqueador: 'cuadras', montaraz_pantano: 'cuadras',
  agente_sombra: 'cuadras', jinete_tirano: 'cuadras', guardia_alosaurio: 'cuadras', desgarrador_rio: 'cuadras',
  espadachin: 'armas', alabardero: 'armas', duelista: 'armas', guardia_real: 'armas', asaltador: 'armas',
  cazador_nieve: 'logia', guerrillero_selva: 'logia', montero: 'logia', batidor_pantano: 'logia', coracero_ceniza: 'logia', cazabestias: 'logia',
  matagigantes: 'logia', exorcista: 'logia', desguazador: 'logia',
  ariete: 'ingenieros', ingeniero: 'ingenieros', automata: 'ingenieros', zapador: 'ingenieros', saboteador: 'ingenieros', tanque: 'ingenieros',
  triceratops_carga: 'foso', anquilosaurio: 'foso', rompedor: 'foso', lomo_polvora: 'foso', cuerpo_asedio: 'foso',
  granadero: 'polvorin', arcabucero: 'polvorin', mosquetero: 'polvorin', fusilero: 'polvorin',
  orden_cielo: 'nido', jinete_wyvern: 'nido', jinete_buho: 'nido',
} as Partial<Record<TipoU, IdModulo>>;
export const moduloDe = (t: string): IdModulo | null => (MODULO_DE as Record<string, IdModulo>)[t] ?? null;

// ---------------- dónde se pega cada módulo ----------------
export interface Rect { x: number; y: number; w: number; h: number }
export interface ModuloHecho { id: IdModulo; /** hueco que ocupa (−1 = sin sitio en el mapa: cuenta, pero no se dibuja) */ slot: number }
/** Huecos de 2×2 alrededor del edificio (w×h ya girado): a los lados por la fila de abajo, luego detrás, luego más lejos.
 *  La fila de la puerta (debajo) nunca se usa. */
export function slotRect(b: { x: number; y: number }, w: number, h: number, i: number): Rect | null {
  const yb = b.y + h - 2, S: [number, number][] = [
    [b.x + w, yb], [b.x - 2, yb], [b.x, b.y - 2], [b.x + w - 2, b.y - 2], [b.x + w + 2, yb], [b.x - 4, yb], [b.x + w, b.y - 2], [b.x - 2, b.y - 2],
  ];
  // si el edificio es estrecho (w < 4), los dos huecos de detrás se pisarían: el segundo se corre
  if (w < 4) S[3] = [b.x + w, b.y - 4];
  const s = S[i];
  return s ? { x: s[0], y: s[1], w: 2, h: 2 } : null;
}
export const N_SLOTS = 8;
/** Módulos que ya tienes (de todos tus cuarteles terminados). */
export function modulosHechos(eds: readonly { tipo: string; obra: number; modulos?: ModuloHecho[] }[], ed = 'cuartel'): Set<IdModulo> {
  const s = new Set<IdModulo>();
  for (const b of eds) if (b.tipo === ed && b.obra <= 0) for (const m of b.modulos ?? []) s.add(m.id);
  return s;
}
/** ¿Se puede entrenar ya esta tropa (por módulos)? */
export const tieneModulo = (t: string, hechos: Set<IdModulo>) => { const m = moduloDe(t); return !m || hechos.has(m); };
/** Partidas viejas: qué módulos regalar según las tropas que ya tiene el jugador (para no quitarle nada). */
export function modulosRegalo(tipos: Iterable<string>): IdModulo[] {
  const s = new Set<IdModulo>(); for (const t of tipos) { const m = moduloDe(t); if (m) s.add(m); } return ORDEN_MODULOS.filter((m) => s.has(m));
}
