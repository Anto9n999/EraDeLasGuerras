/** v1.5: partes de la interfaz que se desbloquean según avanzas, para no saturar al principio. Una vez desbloqueadas, se quedan. */
export type IdPieza = 'construir' | 'caminos' | 'vista' | 'orden' | 'mochila' | 'ciudadanos' | 'rey' | 'imperios' | 'reinos' | 'minimapa' | 'guia_mina'
  | 'libro' | 'diario' | 'capas' | 'saber' | 'salon' | 'genealogia' | 'harem' | 'panteon' | 'fama' | 'tactico' | 'mando';
export interface Progreso { ciudad: boolean; nivelCiudad: number; edificios: number; casas: number; poblacion: number; era: number; nivelRey: number; soldados: number; imperiosVistos: number; items: number; enLinea: boolean; minerales: number;
  /** v0.99.380: hitos de población hechos, minutos de juego activo, damas en palacio o en camino, dioses, comarcas que hablan de ti */ hitos?: number; minutos?: number; damas?: number; dioses?: number; fama?: number }
export interface Pieza { nombre: string; icono: string; pista: string; ok: (p: Progreso) => boolean; falta: string }
export const PIEZAS: Record<IdPieza, Pieza> = {
  construir: { nombre: 'Construir', icono: '🏗', pista: 'Abre el menú y levanta casas, granjas y más dentro de tu territorio.', ok: (p) => p.ciudad, falta: 'Funda tu ciudad' },
  vista: { nombre: 'Cámara libre', icono: '👁', pista: 'Mira tu ciudad desde arriba para construir y organizar la defensa.', ok: (p) => p.ciudad, falta: 'Funda tu ciudad' },
  caminos: { nombre: 'Caminos', icono: '🛤', pista: 'Todo edificio tiene que tocar una calle que llegue al castillo.', ok: (p) => p.ciudad, falta: 'Funda tu ciudad' }, // v0.99.7: desde el principio (las calles son obligatorias)
  orden: { nombre: 'Órdenes a las tropas', icono: '⚔', pista: 'Haz que tus soldados te sigan o defiendan la ciudad.', ok: (p) => p.soldados >= 1, falta: 'Ten un soldado' },
  mochila: { nombre: 'Mochila', icono: '🎒', pista: 'Ingredientes, pociones, minerales y picos.', ok: (p) => p.items > 0 || p.minerales > 0 || p.edificios >= 4, falta: 'Recoge una planta o construye 4 edificios' },
  ciudadanos: { nombre: 'Ciudadanos', icono: '👥', pista: 'Ánimo, horarios, religión y revueltas de tu gente.', ok: (p) => p.poblacion >= 12, falta: 'Llega a 12 habitantes' },
  rey: { nombre: 'Mi Rey', icono: '👑', pista: 'Nivel, equipo, héroes y linaje de tu Rey.', ok: (p) => p.nivelRey >= 2, falta: 'Sube al Rey a nivel 2' },
  imperios: { nombre: 'Imperios', icono: '🏰', pista: 'Los imperios que has descubierto, sus ofertas y su religión.', ok: (p) => p.imperiosVistos >= 1 || p.nivelCiudad >= 3, falta: 'Descubre un imperio explorando' },
  reinos: { nombre: 'Reinos', icono: '🌍', pista: 'Alianzas, guerras y mensajes con otros jugadores.', ok: (p) => p.enLinea, falta: 'Conéctate a internet' },
  minimapa: { nombre: 'Minimapa', icono: '🗺', pista: 'Una vista general del mundo que vas descubriendo.', ok: (p) => p.ciudad, falta: 'Funda tu ciudad' },
  guia_mina: { nombre: 'Minería', icono: '⛏', pista: 'Los picos y las minas empiezan en la Mochila.', ok: (p) => p.minerales > 0, falta: 'Extrae un mineral' },
  // v0.99.380: antes estos botones estaban desde el primer minuto; ahora cada uno aparece cuando empieza a servir para algo
  saber: { nombre: 'Árbol del Saber', icono: '', pista: 'Tres consejos para gastar tus puntos según cómo va tu reino. Los edificios llegan solos al crecer.', ok: (p) => (p.hitos ?? 0) >= 1 || p.poblacion >= 10 || p.era > 1, falta: 'Llega a 8 habitantes' },
  libro: { nombre: 'Libro del mundo', icono: '', pista: 'Todo lo que descubres queda escrito aquí: gentes, bestias, plantas y lugares.', ok: (p) => p.edificios >= 5 || p.items > 0 || p.era > 1, falta: 'Construye 5 edificios o recoge algo' },
  diario: { nombre: 'Diario', icono: '', pista: 'Tres encargos cada día y las aventuras que tienes a medias.', ok: (p) => p.poblacion >= 14 || p.era > 1, falta: 'Llega a 14 habitantes' },
  salon: { nombre: 'Salón del trono', icono: '', pista: 'Lleva al Rey a la puerta del castillo y entra: audiencias y visitas te esperan.', ok: (p) => p.poblacion >= 22 || p.era > 1, falta: 'Llega a 22 habitantes' },
  capas: { nombre: 'Mapas de información', icono: '', pista: 'Tiñe el mapa con la temperatura, el tráfico, el aire, la belleza o el precio del suelo.', ok: (p) => p.poblacion >= 28 || p.era > 1, falta: 'Llega a 28 habitantes' },
  tactico: { nombre: 'Modo táctico', icono: '', pista: 'Elige soldados con un recuadro y mándalos adonde quieras.', ok: (p) => p.soldados >= 4, falta: 'Ten 4 soldados' },
  mando: { nombre: 'Cadena de mando', icono: '', pista: 'Nombra oficiales y forma compañías con su formación.', ok: (p) => p.soldados >= 8, falta: 'Ten 8 soldados' },
  genealogia: { nombre: 'Árbol genealógico', icono: '', pista: 'Las familias de tu pueblo y la tuya, generación a generación.', ok: (p) => p.poblacion >= 32 || p.era > 1, falta: 'Llega a 32 habitantes' },
  harem: { nombre: 'Harén', icono: '', pista: 'Tus damas, la Reina y vuestros hijos.', ok: (p) => (p.damas ?? 0) >= 1, falta: 'Conoce a una dama' },
  panteon: { nombre: 'Panteón', icono: '', pista: 'Los dioses de tu fe: su favor, sus rituales y su enfado.', ok: (p) => (p.dioses ?? 0) >= 1, falta: 'Funda tu religión' },
  fama: { nombre: 'Fama en las comarcas', icono: '', pista: 'Qué piensa de ti cada comarca y qué encargos te da.', ok: (p) => (p.fama ?? 0) >= 1, falta: 'Haz algo que se recuerde en una comarca' },
};
/** las que llegaron en la v0.99.380: las partidas de antes ya las tenían a la vista, así que se les quedan puestas */
export const PIEZAS_380: IdPieza[] = ['saber', 'libro', 'diario', 'salon', 'capas', 'tactico', 'mando', 'genealogia', 'harem', 'panteon', 'fama'];
export const AL_FUNDAR: IdPieza[] = ['construir', 'caminos', 'vista', 'minimapa', 'guia_mina'];
export const IDS_PIEZAS = Object.keys(PIEZAS) as IdPieza[];
/** Piezas que acaban de cumplir su condición (y aún no estaban desbloqueadas). */
export function nuevas(hechas: Record<string, 1>, p: Progreso): IdPieza[] { return IDS_PIEZAS.filter((i) => !hechas[i] && PIEZAS[i].ok(p)); }
/** Siguiente meta visible para el jugador: la pieza bloqueada más cercana. */
export function siguiente(hechas: Record<string, 1>): IdPieza | null { return (['construir', 'caminos', 'mochila', 'ciudadanos', 'rey', 'imperios'] as IdPieza[]).find((i) => !hechas[i]) ?? null; }
