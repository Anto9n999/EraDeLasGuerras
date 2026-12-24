// v0.99.164 — CUARTEL MODULAR (pedido del usuario: «al inicio son solo guerreros normales; al desbloquear arqueros hay que
// construir un anexo de arqueros, luego de mosqueteros…, añadiendo módulos para ir haciendo más grande el complejo»).
// Regla fija: cada mecánica nueva pide su edificio (o módulo) donde comprarla, además de investigarla.
// El cuartel solo entrena la tropa base. Cada clase de tropa pide un MÓDULO pegado al cuartel (bloque de 2×2 casillas que
// se dibuja como un ala más del complejo). Lógica pura.
import type { TipoU } from './combate';
import type { Recurso } from './economia';

export type IdModulo = 'arqueria' | 'armas' | 'cuadras' | 'logia' | 'ingenieros' | 'foso' | 'polvorin' | 'nido'
  // v0.99.165: módulos de los talleres de vehículos (cada vehículo nuevo pide ampliar su taller)
  | 'brazo_catapulta' | 'fundicion_canones' | 'forja_gigantes' | 'grada_zepelines' | 'cadena_blindados' | 'galeria_mina' | 'nave_acorazados' | 'forja_dragones'
  // v0.99.288: facultades de la Universidad (tipos de estudios) y escuelas de instrucción de la Academia de oficiales
  | 'ingenieria' | 'medicina' | 'leyes' | 'ciencias' | 'artes' | 'maniobras' | 'esgrima' | 'tiro' | 'tacticas' | 'estado_mayor';
/** Edificios que crecen con módulos. */
export type EdModular = 'cuartel' | 'taller' | 'fabrica_automatas' | 'taller_zepelines' | 'garaje' | 'hangar' | 'universidad' | 'academia';
export interface DefModulo { nombre: string; icono: string; desc: string; era: number; coste: Partial<Record<Recurso, number>>; ed: EdModular }
export const MODULOS: Record<IdModulo, DefModulo> = {
  arqueria: { nombre: 'Galería de arqueros', icono: '🏹', desc: 'Dianas, parapetos y armeros de arcos: honderos, arqueros, guardabosques y ballesteros.', era: 1, coste: { madera: 120, piedra: 40, oro: 30 }, ed: 'cuartel' },
  cuadras: { nombre: 'Cuadras de guerra', icono: '🦎', desc: 'Cuadras para las monturas de los jinetes: exploradores, jinetes de raptor y toda la caballería de dinosaurios.', era: 1, coste: { madera: 160, piedra: 60, comida: 80, oro: 40 }, ed: 'cuartel' },
  armas: { nombre: 'Sala de esgrima', icono: '⚔', desc: 'Torre de esgrima y armería: espadachines, alabarderos, duelistas, asaltadores y la guardia real.', era: 2, coste: { piedra: 200, hierro: 80, oro: 80 }, ed: 'cuartel' },
  logia: { nombre: 'Logia de cazadores', icono: '🦌', desc: 'Pabellón de pieles y trofeos: los especialistas de cada tierra (nieve, selva, cumbres, pantano, ceniza) y los cazadores de bestias, gigantes, espíritus y máquinas.', era: 2, coste: { madera: 200, piedra: 80, oro: 80 }, ed: 'cuartel' },
  ingenieros: { nombre: 'Taller de zapadores', icono: '🔧', desc: 'Grúa, banco de trabajo y explosivos: ingenieros, zapadores y saboteadores.', era: 3, coste: { madera: 200, piedra: 120, hierro: 100, oro: 100 }, ed: 'cuartel' },
  foso: { nombre: 'Foso de bestias', icono: '🦕', desc: 'Foso hundido con reja de hierro para las bestias de guerra: triceratops, anquilosaurios, rompedores, lomopólvoras y el cuerpo de asedio.', era: 2, coste: { piedra: 300, hierro: 120, comida: 150, oro: 100 }, ed: 'cuartel' },
  polvorin: { nombre: 'Polvorín de mosqueteros', icono: '💥', desc: 'Torre redonda de pólvora con barriles: granaderos, arcabuceros, mosqueteros y fusileros.', era: 3, coste: { piedra: 250, hierro: 150, carbon: 80, oro: 150 }, ed: 'cuartel' },
  nido: { nombre: 'Nido de jinetes del cielo', icono: '🪽', desc: 'Torre-percha con plataforma y nido: la Orden de Lomocielo, los jinetes de wyvern y de búho nival.', era: 3, coste: { piedra: 300, hierro: 150, oro: 250 }, ed: 'cuartel' },
  brazo_catapulta: { nombre: 'Grada de catapultas', icono: '🪵', desc: 'Armazón de vigas y contrapesos junto al taller: catapultas de vapor.', era: 3, coste: { madera: 300, hierro: 120, laton: 40, oro: 120 }, ed: 'taller' },
  fundicion_canones: { nombre: 'Fundición de cañones', icono: '💣', desc: 'Horno y molde de cañones: artillería y obuses de asedio.', era: 4, coste: { piedra: 300, hierro: 250, acero: 80, carbon: 120, oro: 200 }, ed: 'taller' },
  forja_gigantes: { nombre: 'Forja de gigantes', icono: '🤖', desc: 'Andamio alto donde se montan los gigantes de acero: mechas y lanzallamas de vapor.', era: 4, coste: { hierro: 300, acero: 120, laton: 100, oro: 250 }, ed: 'fabrica_automatas' },
  grada_zepelines: { nombre: 'Mástil de amarre', icono: '🎈', desc: 'Torre de amarre y grada larga: zepelines cazadores y bombarderos.', era: 4, coste: { hierro: 250, acero: 100, laton: 120, oro: 250 }, ed: 'taller_zepelines' },
  cadena_blindados: { nombre: 'Cadena de blindados', icono: '🚙', desc: 'Nave de montaje con tejado de dientes de sierra: coches blindados y tanques ligeros y pesados.', era: 5, coste: { hierro: 400, acero: 200, laton: 150, oro: 400 }, ed: 'garaje' },
  galeria_mina: { nombre: 'Galería de minas', icono: '⛏', desc: 'Boca de túnel con vías, vagonetas y un gran taladro: vehículos de mina para la Era Subterránea (Z5): vagonetas blindadas, tanques taladro, arañas de latón, orugas de cristal y colosos de fundición. Gastan minerales de las cuevas.', era: 5, coste: { hierro: 450, acero: 250, laton: 150, oro: 600 }, ed: 'garaje' },
  nave_acorazados: { nombre: 'Nave de acorazados', icono: '🛳', desc: 'Una bóveda más para los gigantes del aire: fortalezas volantes y acorazados celestes.', era: 5, coste: { hierro: 500, acero: 250, oro: 600 }, ed: 'hangar' },
  forja_dragones: { nombre: 'Forja de dragones', icono: '🐉', desc: 'Cúpula de latón donde se ensamblan los dragones mecánicos.', era: 5, coste: { hierro: 400, acero: 200, laton: 200, eter: 60, oro: 500 }, ed: 'hangar' },
  // v0.99.288: FACULTADES (Universidad): cada una forma especialistas de un tipo
  ingenieria: { nombre: 'Facultad de Ingeniería', icono: '⚙', desc: 'Aulas con maquetas y una grúa de prácticas: forma ingenieros, que suben la producción de todo (hasta +10 %).', era: 3, coste: { piedra: 300, hierro: 120, laton: 60, oro: 250 }, ed: 'universidad' },
  medicina: { nombre: 'Facultad de Medicina', icono: '⚕', desc: 'Pabellón blanco con anfiteatro de disección: forma médicos, que bajan los enfermos (hasta −35 %).', era: 3, coste: { piedra: 300, madera: 150, oro: 250 }, ed: 'universidad' },
  leyes: { nombre: 'Facultad de Leyes y Comercio', icono: '⚖', desc: 'Pórtico de columnas con biblioteca de leyes: forma juristas y mercaderes, que suben el oro (hasta +8 %).', era: 3, coste: { piedra: 350, oro: 300 }, ed: 'universidad' },
  ciencias: { nombre: 'Facultad de Ciencias', icono: '⚗', desc: 'Torre con cúpula de cristal y alambiques: forma científicos, que dan más experiencia al reino (hasta +25 %).', era: 4, coste: { piedra: 300, hierro: 150, laton: 120, oro: 350 }, ed: 'universidad' },
  artes: { nombre: 'Facultad de Bellas Artes', icono: '🎨', desc: 'Taller de techo de dientes de sierra con estatuas: forma artistas, que alegran la ciudad (hasta +5 de ánimo).', era: 4, coste: { piedra: 250, madera: 200, oro: 300 }, ed: 'universidad' },
  // v0.99.288: ESCUELAS DE INSTRUCCIÓN (Academia de oficiales): instruyen a las tropas que descansan en el reino
  maniobras: { nombre: 'Campo de maniobras', icono: '🚩', desc: 'Explanada con empalizada y torre de señales: las tropas que descansan en el reino se instruyen (grado 1: +7 % vida y ataque).', era: 2, coste: { madera: 200, piedra: 80, oro: 100 }, ed: 'academia' },
  esgrima: { nombre: 'Sala de esgrima', icono: '🤺', desc: 'Nave alta con maniquíes y armeros: cada grado de instrucción da +5 % de ataque más a las tropas de cuerpo a cuerpo.', era: 2, coste: { piedra: 200, hierro: 80, oro: 120 }, ed: 'academia' },
  tiro: { nombre: 'Galería de tiro', icono: '🎯', desc: 'Galería larga con dianas al fondo: cada grado de instrucción da +5 % de ataque más a las tropas de distancia.', era: 2, coste: { madera: 200, piedra: 120, oro: 120 }, ed: 'academia' },
  tacticas: { nombre: 'Escuela de tácticas', icono: '🗺', desc: 'Torre redonda con mesa de mapas: la instrucción llega al grado 2 (Adiestrada).', era: 3, coste: { piedra: 300, hierro: 120, oro: 250 }, ed: 'academia' },
  estado_mayor: { nombre: 'Estado mayor', icono: '🎖', desc: 'Cúpula con mástil de banderas: la instrucción llega al grado 3 (Disciplinada).', era: 4, coste: { piedra: 400, hierro: 200, laton: 120, oro: 450 }, ed: 'academia' },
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
  ingeniero: 'ingenieros', zapador: 'ingenieros', saboteador: 'ingenieros',
  // v0.99.165: talleres de vehículos (lo que no sale aquí es la máquina base de su taller)
  catapulta: 'brazo_catapulta', artilleria: 'fundicion_canones', obus: 'fundicion_canones',
  mecha: 'forja_gigantes', lanzallamas_vapor: 'forja_gigantes',
  zepelin_cazador: 'grada_zepelines', zepelin_bombardero: 'grada_zepelines',
  vagoneta_blindada: 'galeria_mina', taladro_vapor: 'galeria_mina', arana_laton: 'galeria_mina', oruga_cristal: 'galeria_mina', coloso_fundicion: 'galeria_mina', // v0.99.323
  coche_blindado: 'cadena_blindados', tanque_ligero: 'cadena_blindados', tanque_pesado: 'cadena_blindados',
  fortaleza: 'nave_acorazados', acorazado_celeste: 'nave_acorazados', dragon: 'forja_dragones',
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
export function modulosHechos(eds: readonly { tipo: string; obra: number; modulos?: ModuloHecho[] }[]): Set<IdModulo> {
  const s = new Set<IdModulo>();
  for (const b of eds) if (b.obra <= 0) for (const m of b.modulos ?? []) s.add(m.id);
  return s;
}
/** ¿Se puede entrenar ya esta tropa (por módulos)? */
/** Las tropas (o vehículos) que abre un módulo. */
export const tropasDe = (id: IdModulo) => (Object.keys(MODULO_DE) as TipoU[]).filter((t) => MODULO_DE[t] === id);
export const tieneModulo = (t: string, hechos: Set<IdModulo>) => { const m = moduloDe(t); return !m || hechos.has(m); };
/** Partidas viejas: qué módulos regalar según las tropas que ya tiene el jugador (para no quitarle nada). */
export function modulosRegalo(tipos: Iterable<string>): IdModulo[] {
  const s = new Set<IdModulo>(); for (const t of tipos) { const m = moduloDe(t); if (m) s.add(m); } return ORDEN_MODULOS.filter((m) => s.has(m));
}
/** Módulos que se le pueden poner a este edificio. */
export const modulosDeEd = (ed: string) => ORDEN_MODULOS.filter((m) => MODULOS[m].ed === ed);
export const esModular = (ed: string) => ORDEN_MODULOS.some((m) => MODULOS[m].ed === ed);
/** qué modelo lleva cada módulo en la vista 3D (v0.99.438, MODULOS3D de src/tres/orillas.ts) */
export const MODELO3D: Record<IdModulo, string> = { arqueria: 'tiro', tiro: 'tiro', armas: 'armas', esgrima: 'armas', cuadras: 'cuadras', logia: 'logia', ingenieros: 'taller', brazo_catapulta: 'taller', ingenieria: 'taller', foso: 'foso', polvorin: 'polvorin', nido: 'percha', tacticas: 'mapas', fundicion_canones: 'fundicion', forja_gigantes: 'fundicion', cadena_blindados: 'fundicion', grada_zepelines: 'mastil', galeria_mina: 'mina', nave_acorazados: 'boveda', forja_dragones: 'cupula', estado_mayor: 'cupula', ciencias: 'observatorio', medicina: 'medicina', leyes: 'leyes', artes: 'artes', maniobras: 'maniobras' };
