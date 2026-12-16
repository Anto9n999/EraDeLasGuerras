/** v1.5: partes de la interfaz que se desbloquean según avanzas, para no saturar al principio. Una vez desbloqueadas, se quedan. */
export type IdPieza = 'construir' | 'caminos' | 'vista' | 'orden' | 'mochila' | 'ciudadanos' | 'rey' | 'imperios' | 'reinos' | 'minimapa' | 'guia_mina';
export interface Progreso { ciudad: boolean; nivelCiudad: number; edificios: number; casas: number; poblacion: number; era: number; nivelRey: number; soldados: number; imperiosVistos: number; items: number; enLinea: boolean; minerales: number }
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
};
export const IDS_PIEZAS = Object.keys(PIEZAS) as IdPieza[];
/** Piezas que acaban de cumplir su condición (y aún no estaban desbloqueadas). */
export function nuevas(hechas: Record<string, 1>, p: Progreso): IdPieza[] { return IDS_PIEZAS.filter((i) => !hechas[i] && PIEZAS[i].ok(p)); }
/** Siguiente meta visible para el jugador: la pieza bloqueada más cercana. */
export function siguiente(hechas: Record<string, 1>): IdPieza | null { return (['construir', 'caminos', 'mochila', 'ciudadanos', 'rey', 'imperios'] as IdPieza[]).find((i) => !hechas[i]) ?? null; }
