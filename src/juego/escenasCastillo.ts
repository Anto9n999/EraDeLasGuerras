/** v0.99.125: interiores de castillo de los reinos NPC con escenas guionizadas (como el modo historia de los juegos de
 *  gestión: retratos, diálogos, actores que se mueven y objetivos de «ve aquí / habla con»). La gran decisión de cada
 *  historia se puede tomar en persona, dentro del castillo de su reino: el Rey recorre las salas, encuentra pistas y elige
 *  delante de todos. Mejora sobre el estilo clásico: la decisión se ve representada (los actores reaccionan), y explorar
 *  el castillo da pistas y relación extra. La decisión es la MISMA del motor de historias (`decidir`), así que la historia
 *  nunca se atasca: si no puedes llegar al castillo, sigues pudiendo decidir por carta desde el panel. */
import type { IdHist } from './historias';

// ---------------- planta (igual para todos; cambian colores, guardias y el objeto propio del reino) ----------------
export const SUELO = 0, MURO = 1, ALFOMBRA = 2, COLUMNA = 3, TRONO = 4, PUERTA = 5, MESA = 6, ESTANTE = 7, ARMERO = 8,
  BRASERO = 9, FIRMA = 10, ESTANDARTE = 11, VENTANA = 12, MADERA = 13, BANCO = 14, BARRA = 15, BARRIL = 16, CHIMENEA = 17,
  CAJA = 18, ALTAR = 19, CATRE = 20,
  /** v0.99.272: casillas de las alas nuevas de tu castillo */ CESPED = 21, ESTANQUE = 22, ARRIATE = 23, TESORO = 24, VITRINA = 25;
export const SOLIDOS = new Set([MURO, COLUMNA, TRONO, MESA, ESTANTE, ARMERO, BRASERO, FIRMA, ESTANDARTE, VENTANA, BANCO, BARRA, BARRIL, CHIMENEA, CAJA, ALTAR, CATRE, ESTANQUE, ARRIATE, TESORO, VITRINA]);
/** v0.99.133: interiores que usa el motor de escenas (cada uno con su plano y los MISMOS nombres de puntos). */
export type Lugar = 'castillo' | 'taberna' | 'tienda' | 'almacen' | 'templo';
export const ANCHO = 27, ALTO = 24;
export const PUNTOS = {
  puerta: { x: 13.5, y: 21.5 }, vestibulo: { x: 13.5, y: 18.5 }, arco: { x: 13.5, y: 14.5 }, centro: { x: 13.5, y: 9 },
  alfombra: { x: 13.5, y: 6.5 }, pie_trono: { x: 13.5, y: 4 }, trono: { x: 13.5, y: 2.6 },
  izq: { x: 10.5, y: 5.5 }, der: { x: 16.5, y: 5.5 }, izq2: { x: 10.5, y: 9.5 }, der2: { x: 16.5, y: 9.5 },
  g1: { x: 11.5, y: 12.5 }, g2: { x: 15.5, y: 12.5 }, g3: { x: 11.5, y: 2.5 }, g4: { x: 15.5, y: 2.5 },
  biblio: { x: 3.5, y: 7 }, mapas: { x: 23.5, y: 7 }, armeria: { x: 5, y: 18.5 }, capilla: { x: 22, y: 18.5 },
  fuera_izq: { x: 3.5, y: 10.5 }, fuera_der: { x: 23.5, y: 10.5 },
} as const;
export type Punto = keyof typeof PUNTOS;
/** v0.99.133: la taberna (barra con el tabernero, chimenea, mesas y un reservado al fondo a la derecha). */
export const PUNTOS_TABERNA: Record<Punto, { x: number; y: number }> = {
  puerta: { x: 12.5, y: 15.5 }, vestibulo: { x: 12.5, y: 13.5 }, arco: { x: 12.5, y: 11 }, centro: { x: 11.5, y: 7.5 },
  alfombra: { x: 11.5, y: 6 }, pie_trono: { x: 6.5, y: 5.5 }, trono: { x: 5.5, y: 2.5 },
  izq: { x: 9.5, y: 6.5 }, der: { x: 13.5, y: 5.5 }, izq2: { x: 5.5, y: 10.5 }, der2: { x: 16.5, y: 8.5 },
  g1: { x: 3.5, y: 13.5 }, g2: { x: 9.5, y: 13.5 }, g3: { x: 2.5, y: 2.5 }, g4: { x: 8.5, y: 2.5 },
  biblio: { x: 5.5, y: 7.5 }, mapas: { x: 18.5, y: 2.5 }, armeria: { x: 19.5, y: 13.5 }, capilla: { x: 15.5, y: 13.5 },
  fuera_izq: { x: 1.5, y: 6.5 }, fuera_der: { x: 21.5, y: 8.5 },
};
/** v0.99.135: tienda de campaña del campamento antes de una batalla (mesa de guerra en el centro). */
export const PUNTOS_TIENDA: Record<Punto, { x: number; y: number }> = {
  puerta: { x: 8.5, y: 11.5 }, vestibulo: { x: 8.5, y: 9.5 }, arco: { x: 8.5, y: 8 }, centro: { x: 8.5, y: 6.5 },
  alfombra: { x: 8.5, y: 7 }, pie_trono: { x: 8.5, y: 4 }, trono: { x: 8.5, y: 2.5 },
  izq: { x: 5.5, y: 5.5 }, der: { x: 11.5, y: 5.5 }, izq2: { x: 4.5, y: 8.5 }, der2: { x: 12.5, y: 8.5 },
  g1: { x: 6.5, y: 10.5 }, g2: { x: 10.5, y: 10.5 }, g3: { x: 4.5, y: 2.5 }, g4: { x: 12.5, y: 2.5 },
  biblio: { x: 2.5, y: 3.5 }, mapas: { x: 10.5, y: 4.5 }, armeria: { x: 2.5, y: 6.5 }, capilla: { x: 14.5, y: 5.5 },
  fuera_izq: { x: 1.5, y: 8.5 }, fuera_der: { x: 15.5, y: 7.5 },
};
/** v0.99.135: almacén del puerto / lonja del mercado (pasillos entre pilas de cajas, el intendente en su mostrador). */
export const PUNTOS_ALMACEN: Record<Punto, { x: number; y: number }> = {
  puerta: { x: 11.5, y: 14.5 }, vestibulo: { x: 11.5, y: 12.5 }, arco: { x: 11.5, y: 10 }, centro: { x: 11.5, y: 8.5 },
  alfombra: { x: 11.5, y: 6 }, pie_trono: { x: 11.5, y: 3.5 }, trono: { x: 10.5, y: 1.5 },
  izq: { x: 9.5, y: 5.5 }, der: { x: 13.5, y: 5.5 }, izq2: { x: 5.5, y: 9.5 }, der2: { x: 16.5, y: 9.5 },
  g1: { x: 3.5, y: 13.5 }, g2: { x: 17.5, y: 13.5 }, g3: { x: 1.5, y: 1.5 }, g4: { x: 19.5, y: 2.5 },
  biblio: { x: 5.5, y: 5.5 }, mapas: { x: 16.5, y: 5.5 }, armeria: { x: 4.5, y: 12.5 }, capilla: { x: 16.5, y: 12.5 },
  fuera_izq: { x: 1.5, y: 8.5 }, fuera_der: { x: 20.5, y: 8.5 },
};
/** v0.99.135: templo (altar al fondo, bancos a los lados de la alfombra, columnas). */
export const PUNTOS_TEMPLO: Record<Punto, { x: number; y: number }> = {
  puerta: { x: 9.5, y: 18.5 }, vestibulo: { x: 9.5, y: 17 }, arco: { x: 9.5, y: 13.5 }, centro: { x: 9.5, y: 8.5 },
  alfombra: { x: 9.5, y: 6 }, pie_trono: { x: 9.5, y: 3.5 }, trono: { x: 9.5, y: 1.5 },
  izq: { x: 7.5, y: 3.5 }, der: { x: 11.5, y: 3.5 }, izq2: { x: 3.5, y: 9.5 }, der2: { x: 15.5, y: 9.5 },
  g1: { x: 1.5, y: 17.5 }, g2: { x: 17.5, y: 17.5 }, g3: { x: 1.5, y: 1.5 }, g4: { x: 17.5, y: 1.5 },
  biblio: { x: 2.5, y: 4.5 }, mapas: { x: 16.5, y: 4.5 }, armeria: { x: 1.5, y: 13.5 }, capilla: { x: 16.5, y: 13.5 },
  fuera_izq: { x: 1.5, y: 9.5 }, fuera_der: { x: 17.5, y: 9.5 },
};
const TABLA_PUNTOS: Record<Lugar, Record<Punto, { x: number; y: number }>> = { castillo: PUNTOS, taberna: PUNTOS_TABERNA, tienda: PUNTOS_TIENDA, almacen: PUNTOS_ALMACEN, templo: PUNTOS_TEMPLO };
export const puntos = (l: Lugar = 'castillo'): Record<Punto, { x: number; y: number }> => TABLA_PUNTOS[l] ?? PUNTOS;
/** Nombre de cada interior para los textos («Sal de la taberna»…). */
export const NOMBRE_LUGAR: Record<Lugar, { icono: string; de: string }> = { castillo: { icono: '🏰', de: 'del castillo' }, taberna: { icono: '🍺', de: 'de la taberna' },
  tienda: { icono: '⛺', de: 'de la tienda' }, almacen: { icono: '📦', de: 'del almacén' }, templo: { icono: '🕯', de: 'del templo' } };
/** Ventanas de cada interior (de ahí salen los rayos de luz). */
export const VENTANAS: Record<Lugar, [number, number][]> = { castillo: [[9, 0], [17, 0], [25, 2]], taberna: [[12, 0], [20, 0]], tienda: [], almacen: [[5, 0], [16, 0]], templo: [[4, 0], [14, 0]] };
type Pon = { t: number[]; rect: (x0: number, y0: number, x1: number, y1: number, v: number) => void; pon: (x: number, y: number, v: number) => void };
function lienzoPlanta(w: number, h: number): Pon {
  const t = new Array<number>(w * h).fill(MURO);
  return { t, rect: (x0, y0, x1, y1, v) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) t[y * w + x] = v; }, pon: (x, y, v) => { t[y * w + x] = v; } };
}
function plantaTienda(): Planta {
  const w = 17, h = 13, { t, rect, pon } = lienzoPlanta(w, h);
  rect(1, 1, 15, 11, SUELO); pon(8, 12, PUERTA); rect(8, 6, 8, 11, ALFOMBRA);
  for (const x of [7, 8, 9]) pon(x, 5, MESA);                 // la mesa de guerra con el mapa
  pon(8, 0, ESTANDARTE); pon(3, 0, ESTANDARTE); pon(13, 0, ESTANDARTE);
  pon(1, 1, ARMERO); pon(1, 6, ARMERO); pon(15, 1, BARRIL); pon(15, 2, BARRIL);
  pon(1, 10, CAJA); pon(2, 10, CAJA); pon(1, 9, CAJA);
  pon(14, 10, CATRE); pon(15, 10, CATRE); pon(15, 4, BRASERO); pon(5, 1, MESA); pon(6, 1, MESA);
  return { w, h, t };
}
function plantaAlmacen(): Planta {
  const w = 22, h = 16, { t, rect, pon } = lienzoPlanta(w, h);
  rect(1, 1, 20, 14, MADERA); pon(11, 15, PUERTA);
  pon(10, 2, MESA); pon(11, 2, MESA); pon(9, 1, ESTANTE); pon(8, 1, ESTANTE); pon(13, 1, ESTANTE);
  for (const y of [3, 7]) { rect(2, y, 8, y, CAJA); rect(13, y, 19, y, CAJA); }
  rect(2, 11, 6, 11, CAJA); rect(15, 11, 19, 11, CAJA);
  pon(1, 14, BARRIL); pon(2, 14, BARRIL); pon(20, 14, BARRIL); pon(20, 13, BARRIL); pon(14, 1, BARRIL); pon(15, 1, BARRIL);
  pon(5, 0, VENTANA); pon(16, 0, VENTANA); pon(11, 0, ESTANDARTE);
  return { w, h, t };
}
function plantaTemplo(): Planta {
  const w = 19, h = 20, { t, rect, pon } = lienzoPlanta(w, h);
  rect(1, 1, 17, 18, SUELO); pon(9, 19, PUERTA); rect(9, 3, 9, 18, ALFOMBRA);
  rect(8, 2, 10, 2, ALTAR); pon(9, 0, ESTANDARTE); pon(6, 2, BRASERO); pon(12, 2, BRASERO);
  for (const y of [5, 9, 13]) { pon(5, y, COLUMNA); pon(13, y, COLUMNA); }
  for (const y of [7, 11, 15]) { rect(2, y, 7, y, BANCO); rect(11, y, 16, y, BANCO); }
  pon(4, 0, VENTANA); pon(14, 0, VENTANA); pon(1, 18, BRASERO); pon(17, 18, BRASERO);
  return { w, h, t };
}
function plantaTaberna(): Planta {
  const w = 24, h = 18, t = new Array<number>(w * h).fill(MURO);
  const rect = (x0: number, y0: number, x1: number, y1: number, v: number) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) t[y * w + x] = v; };
  const pon = (x: number, y: number, v: number) => { t[y * w + x] = v; };
  rect(1, 1, 22, 15, MADERA);
  pon(12, 16, PUERTA);
  rect(1, 4, 9, 4, BARRA); for (const x of [2, 3, 5, 6, 8]) pon(x, 1, ESTANTE); pon(1, 1, BARRIL); pon(9, 1, BARRIL);
  pon(16, 1, CHIMENEA); pon(17, 1, CHIMENEA); pon(12, 0, VENTANA); pon(20, 0, VENTANA); pon(14, 0, ESTANDARTE);
  for (const [x, y] of [[3, 8], [4, 8], [8, 11], [9, 11], [14, 7], [15, 7], [3, 12], [4, 12], [20, 6]]) pon(x, y, MESA);
  for (const [x, y] of [[3, 9], [4, 9], [8, 12], [9, 12], [14, 8], [15, 8], [21, 6]]) pon(x, y, BANCO);
  rect(17, 10, 22, 10, MURO); rect(17, 11, 17, 15, MURO); pon(17, 13, MADERA); // el reservado
  pon(20, 12, MESA); pon(21, 12, MESA); pon(22, 11, BARRIL); pon(1, 15, BARRIL); pon(2, 15, BARRIL);
  return { w, h, t };
}

export interface Planta { w: number; h: number; t: number[]; /** v0.99.272: dónde empieza el castillo de siempre dentro de un plano ampliado */ ox?: number; oy?: number }
/** Mapa de casillas del castillo: salón del trono arriba, vestíbulo abajo y cuatro salas (biblioteca, sala de mapas,
 *  armería y capilla) a los lados. */
export function planta(l: Lugar = 'castillo'): Planta {
  if (l === 'taberna') return plantaTaberna();
  if (l === 'tienda') return plantaTienda();
  if (l === 'almacen') return plantaAlmacen();
  if (l === 'templo') return plantaTemplo();
  const w = ANCHO, h = ALTO, t = new Array<number>(w * h).fill(MURO);
  const rect = (x0: number, y0: number, x1: number, y1: number, v: number) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) t[y * w + x] = v; };
  const pon = (x: number, y: number, v: number) => { t[y * w + x] = v; };
  rect(7, 1, 19, 13, SUELO);        // salón del trono
  rect(10, 15, 16, 21, SUELO);      // vestíbulo
  rect(1, 2, 5, 12, MADERA);        // biblioteca
  rect(21, 2, 25, 12, MADERA);      // sala de mapas
  rect(1, 16, 8, 21, SUELO);        // armería
  rect(18, 16, 25, 21, MADERA);     // capilla / salón
  rect(12, 14, 14, 14, SUELO);      // arco salón ↔ vestíbulo
  rect(6, 8, 6, 9, SUELO); rect(20, 8, 20, 9, SUELO);   // puertas laterales del salón
  rect(9, 18, 9, 19, SUELO); rect(17, 18, 17, 19, SUELO); // puertas del vestíbulo
  rect(13, 3, 13, 21, ALFOMBRA);
  pon(13, 22, PUERTA);
  pon(13, 2, TRONO); pon(12, 1, ESTANDARTE); pon(14, 1, ESTANDARTE); pon(9, 0, VENTANA); pon(17, 0, VENTANA);
  for (const y of [4, 7, 10]) { pon(9, y, COLUMNA); pon(17, y, COLUMNA); }
  pon(8, 1, BRASERO); pon(18, 1, BRASERO); pon(11, 13, BRASERO); pon(15, 13, BRASERO);
  for (const y of [2, 4, 11]) { pon(1, y, ESTANTE); pon(2, y, ESTANTE); } pon(3, 8, MESA);
  pon(23, 5, MESA); pon(24, 5, MESA); pon(25, 2, VENTANA); pon(21, 2, ESTANDARTE);
  pon(1, 16, ARMERO); pon(2, 16, ARMERO); pon(3, 16, ARMERO); pon(1, 21, ARMERO); pon(6, 21, ARMERO);
  pon(21, 16, FIRMA); for (const x of [19, 20, 23, 24]) pon(x, 20, BANCO);
  pon(10, 21, BRASERO); pon(16, 21, BRASERO);
  return { w, h, t };
}

// ---------------- guiones ----------------
export type Aspecto = 'dama' | 'noble' | 'villano' | 'consejero' | 'guardia' | 'criado' | 'monstruo';
export interface Actor { id: string; nombre: string; retrato: string; aspecto: Aspecto; en: Punto; color?: string }
export type Gesto = 'rodilla' | 'sale' | 'cae' | 'salta' | 'levanta';
export type Efecto = 'temblor' | 'fuego' | 'chispas' | 'campanas' | 'oscuro' | 'luz';
export type Paso =
  | { t: 'dice'; q: string; x: string }
  | { t: 'mueve'; q: string; a: Punto }
  | { t: 'ir'; a: Punto; x: string }
  | { t: 'habla'; q: string; x: string }
  | { t: 'gesto'; q: string; g: Gesto }
  | { t: 'efecto'; e: Efecto }
  | { t: 'elige' }
  /** v0.99.133: fin de una escena sin decisión (taberna): cumple el objetivo del capítulo */
  | { t: 'cumple' };
export interface Pista { en: Punto; nombre: string; x: string }
export interface Escena { id: IdHist; cap: number; sala: string; actores: Actor[]; guion: Paso[]; tras: { a: Paso[]; b: Paso[] }; pistas: Pista[];
  /** v0.99.133: interior (castillo si falta) y dónde espera la protagonista al entrar (vestíbulo si falta) */
  lugar?: Lugar; damaEn?: Punto;
  /** v0.99.496 (H019): casillas con gente en los bancos (solo miran) y con ramos de flores */
  publico?: { x: number; y: number }[]; flores?: { x: number; y: number }[];
  /** v0.99.133: visita libre (sin la protagonista de ninguna historia) */
  sinDama?: boolean;
  /** v0.99.138: audiencia en el salón del trono de TU castillo (se entra junto a tu ciudad, con los colores de tu reino) */
  enCasa?: boolean }
/** «dama» (la protagonista de la historia) y «rey» (tú) existen siempre; «narr» es el narrador. */
export const SIEMPRE = ['dama', 'rey', 'narr'];
/** Distancia (casillas) a su capital a la que el Rey puede entrar en el castillo. */
export const DIST_CASTILLO = 30;
/** Relación extra por decidir en persona, y por cada pista encontrada. */
export const REL_PRESENCIA = 3, REL_PISTA = 1;

const G = (id: string, en: Punto, nombre = 'Guardia real'): Actor => ({ id, nombre, retrato: '💂', aspecto: 'guardia', en });
const guardias = (nombre?: string) => [G('g1', 'g1', nombre), G('g2', 'g2', nombre), G('g3', 'g3', nombre), G('g4', 'g4', nombre)];
const llegar = (x: string): Paso[] => [{ t: 'ir', a: 'arco', x }, { t: 'mueve', q: 'dama', a: 'izq' }];

export const ESCENAS: Record<IdHist, Escena> = {
  marfil: { id: 'marfil', cap: 7, sala: 'Patio de armas de Marfilia', actores: [...guardias('Guardia de Marfil'),
    { id: 'corvan', nombre: 'Corvan', retrato: '🗡️', aspecto: 'villano', en: 'alfombra' },
    { id: 'viejo', nombre: 'El Rey de Marfil', retrato: '🤴', aspecto: 'noble', en: 'trono' }],
    guion: [{ t: 'dice', q: 'narr', x: 'La corte de Marfil se ha reunido en silencio. Huele a hierro y a cera de velas.' }, ...llegar('Entra en el salón del trono.'),
      { t: 'gesto', q: 'corvan', g: 'rodilla' }, { t: 'dice', q: 'corvan', x: 'Hermana… sólo quería que Marfil fuese fuerte. Majestad, os lo suplico: piedad.' },
      { t: 'dice', q: 'viejo', x: 'Mi hija luchó en vuestro nombre. Por la ley de Marfil, la sentencia es vuestra, no mía.' },
      { t: 'habla', q: 'dama', x: 'Habla con Ysara antes de dictar sentencia.' },
      { t: 'dice', q: 'dama', x: 'No me preguntes qué quiero. Si hablo, hablará la rabia. Decide tú… y mírale a los ojos.' },
      { t: 'ir', a: 'centro', x: 'Acércate a Corvan, ante el trono.' }, { t: 'elige' }],
    tras: { a: [{ t: 'gesto', q: 'corvan', g: 'levanta' }, { t: 'dice', q: 'corvan', x: 'Os… os lo agradezco. No volveréis a verme.' }, { t: 'gesto', q: 'corvan', g: 'sale' }, { t: 'dice', q: 'dama', x: '…' }],
      b: [{ t: 'mueve', q: 'g1', a: 'izq2' }, { t: 'mueve', q: 'g2', a: 'der2' }, { t: 'efecto', e: 'campanas' }, { t: 'gesto', q: 'corvan', g: 'cae' }, { t: 'dice', q: 'viejo', x: 'La ley se ha cumplido. Que nadie olvide quién la cumplió.' }] },
    pistas: [{ en: 'biblio', nombre: 'Crónica de Marfil', x: 'La ley del duelo dice que el vencedor decide. Ningún rey ha perdonado nunca a un traidor… pero tampoco ninguno tenía hijas.' },
      { en: 'armeria', nombre: 'Espada rota de Corvan', x: 'La hoja está mellada por dentro: alguien la debilitó antes del duelo. ¿Quería perder?' },
      { en: 'capilla', nombre: 'Velas de Ysara', x: 'Ysara ha encendido dos velas: una por su madre y otra… por su hermano.' }] },

  escudo: { id: 'escudo', cap: 6, sala: 'Sala capitular de la Orden del Escudo', actores: [...guardias('Caballero de la Orden'),
    { id: 'senescal', nombre: 'Senescal Bram', retrato: '🛡️', aspecto: 'noble', en: 'pie_trono' }],
    guion: [{ t: 'dice', q: 'narr', x: 'El sitial del gran maestre está vacío, cubierto con su capa negra. Los caballeros no se atreven a mirarlo.' }, ...llegar('Entra en la sala capitular.'),
      { t: 'dice', q: 'senescal', x: 'Majestad. La Orden se equivocó con Dama Elowen. Le ofrecemos el sitial… si ella lo quiere.' },
      { t: 'habla', q: 'dama', x: 'Habla con Elowen.' },
      { t: 'dice', q: 'dama', x: 'Toda mi vida quise ese sitial. Ahora que me lo dan, sólo pienso en lo que dejaría atrás. ¿Qué hago?' },
      { t: 'ir', a: 'alfombra', x: 'Ponte ante el sitial vacío.' }, { t: 'elige' }],
    tras: { a: [{ t: 'mueve', q: 'dama', a: 'pie_trono' }, { t: 'efecto', e: 'luz' }, { t: 'gesto', q: 'g1', g: 'rodilla' }, { t: 'gesto', q: 'g2', g: 'rodilla' }, { t: 'dice', q: 'dama', x: 'Por el escudo… y por quien me enseñó a llevarlo sin vergüenza.' }],
      b: [{ t: 'mueve', q: 'dama', a: 'alfombra' }, { t: 'dice', q: 'senescal', x: 'Lo entendemos, Dama Elowen. El sitial esperará.' }, { t: 'gesto', q: 'senescal', g: 'sale' }] },
    pistas: [{ en: 'biblio', nombre: 'Regla de la Orden', x: 'Artículo nueve: «El gran maestre no tomará esposa ni señor». Si acepta, no podrá casarse.' },
      { en: 'capilla', nombre: 'Capilla del Juramento', x: 'El nombre de Elowen estaba tachado en el muro de los juramentos. Alguien lo ha vuelto a escribir esta noche.' },
      { en: 'armeria', nombre: 'Escudo negro', x: 'Su viejo escudo negro sigue colgado aquí, limpio. Los caballeros lo han cuidado todo este tiempo.' }] },

  jade: { id: 'jade', cap: 6, sala: 'Jardín interior del Palacio de Jade', actores: [...guardias('Guardián de Jade'),
    { id: 'abad', nombre: 'Abad Lien', retrato: '🧘', aspecto: 'consejero', en: 'pie_trono' },
    { id: 'enfermo', nombre: 'Un enfermo', retrato: '🤒', aspecto: 'criado', en: 'der2' }],
    guion: [{ t: 'dice', q: 'narr', x: 'En el jardín del palacio crece la raíz de la vida, verde y luminosa, entre los cerezos.' }, ...llegar('Entra en el jardín del palacio.'),
      { t: 'dice', q: 'abad', x: 'Hay raíz para todos, Majestad. Para los nuestros… y para quienes quemaron nuestros templos.' },
      { t: 'dice', q: 'enfermo', x: 'Vengo de un reino que os odia. Mi hija tiene la fiebre verde. Por favor.' },
      { t: 'habla', q: 'dama', x: 'Habla con Suyin junto a la raíz.' },
      { t: 'dice', q: 'dama', x: 'Los cerezos no eligen a quién dan sombra. Pero yo no soy un árbol: tengo miedo. Decide conmigo.' },
      { t: 'ir', a: 'alfombra', x: 'Acércate al altar de la raíz.' }, { t: 'elige' }],
    tras: { a: [{ t: 'efecto', e: 'luz' }, { t: 'mueve', q: 'enfermo', a: 'alfombra' }, { t: 'dice', q: 'enfermo', x: 'Gracias… gracias. Contaré en mi tierra quién nos curó.' }, { t: 'gesto', q: 'enfermo', g: 'sale' }],
      b: [{ t: 'gesto', q: 'enfermo', g: 'sale' }, { t: 'dice', q: 'abad', x: 'Que los cerezos nos perdonen.' }, { t: 'dice', q: 'dama', x: 'Está hecho. No me pidas que me guste.' }] },
    pistas: [{ en: 'biblio', nombre: 'Herbario de Suyin', x: 'Suyin ha anotado: «Si se comparte, en diez años la fiebre desaparecerá del mundo».' },
      { en: 'mapas', nombre: 'Mapa de la fiebre', x: 'Manchas verdes por todo el continente. Las más grandes, en los reinos que te son hostiles.' },
      { en: 'capilla', nombre: 'Pagoda de oración', x: 'Cientos de cintas de papel: cada una, el nombre de un enfermo que Suyin no pudo salvar.' }] },

  sal: { id: 'sal', cap: 3, sala: 'Lonja del Gremio de la Sal', actores: [...guardias('Guardia del Gremio'),
    { id: 'maestre', nombre: 'Maestre Orsino', retrato: '🧂', aspecto: 'noble', en: 'trono' },
    { id: 'contable', nombre: 'Contable del Gremio', retrato: '📒', aspecto: 'consejero', en: 'der' }],
    guion: [{ t: 'dice', q: 'narr', x: 'Barriles de sal negra se apilan bajo el faro de la lonja. Nadie del Gremio quiere mirarlos.' }, ...llegar('Entra en la lonja del Gremio.'),
      { t: 'dice', q: 'maestre', x: 'Tirarla nos arruinaría. Venderla… bueno, la gente come sal de todos modos.' },
      { t: 'dice', q: 'contable', x: 'Ciento cincuenta monedas, Majestad. Es lo que cuesta salvarle la cara al Gremio.' },
      { t: 'habla', q: 'dama', x: 'Habla con Nerea.' },
      { t: 'dice', q: 'dama', x: 'Mi padre sirvió al Gremio toda su vida. No sé si quiero salvarlo o hundirlo.' },
      { t: 'ir', a: 'alfombra', x: 'Ponte frente al maestre del Gremio.' }, { t: 'elige' }],
    tras: { a: [{ t: 'efecto', e: 'campanas' }, { t: 'dice', q: 'maestre', x: '¡Nos habéis arruinado! …Pero nadie comerá sal negra. Supongo que debería daros las gracias.' }, { t: 'gesto', q: 'maestre', g: 'sale' }],
      b: [{ t: 'mueve', q: 'contable', a: 'alfombra' }, { t: 'dice', q: 'contable', x: 'Trato hecho. Los barriles irán al fondo del mar esta noche.' }, { t: 'efecto', e: 'fuego' }] },
    pistas: [{ en: 'mapas', nombre: 'Cartas de rutas', x: 'La sal negra iba a venderse en catorce mercados. Tres de ellos son tuyos.' },
      { en: 'biblio', nombre: 'Libro de cuentas', x: 'El Gremio debe más de lo que tiene. Una denuncia pública lo dejaría en la ruina.' },
      { en: 'capilla', nombre: 'Lámpara del faro', x: 'La lámpara del faro lleva grabado: «Sal limpia, mar limpio». Es el lema del Gremio… y de Nerea.' }] },

  vapor: { id: 'vapor', cap: 6, sala: 'Gran Taller de la República del Vapor', actores: [...guardias('Guardia de la República'),
    { id: 'consul', nombre: 'Cónsul Ferrán', retrato: '🎩', aspecto: 'noble', en: 'der' },
    { id: 'general', nombre: 'General Hollín', retrato: '🎖️', aspecto: 'villano', en: 'izq2' }],
    guion: [{ t: 'efecto', e: 'temblor' }, { t: 'dice', q: 'narr', x: 'El prototipo ruge en el centro del taller. Las chimeneas cantan y el suelo tiembla.' }, ...llegar('Entra en el Gran Taller.'),
      { t: 'dice', q: 'general', x: 'Con cien de estos, los Clanes de la Ceniza no volverán a atacarnos jamás.' },
      { t: 'dice', q: 'consul', x: 'Con cien de estos, la República tendría pan y telas para un siglo. Vos pagasteis la caldera, Majestad: vos decidís.' },
      { t: 'habla', q: 'dama', x: 'Habla con Odalys junto a la máquina.' },
      { t: 'dice', q: 'dama', x: 'La construí para que nadie más muriera en una caldera. No sé construir otra cosa… pero sé obedecer.' },
      { t: 'ir', a: 'centro', x: 'Acércate a la máquina.' }, { t: 'elige' }],
    tras: { a: [{ t: 'efecto', e: 'chispas' }, { t: 'dice', q: 'dama', x: '¡Telares! ¡Cien telares!' }, { t: 'gesto', q: 'dama', g: 'salta' }, { t: 'gesto', q: 'general', g: 'sale' }],
      b: [{ t: 'efecto', e: 'temblor' }, { t: 'efecto', e: 'fuego' }, { t: 'dice', q: 'general', x: '¡Por fin un rey que entiende el progreso!' }, { t: 'dice', q: 'dama', x: '…Como ordenéis.' }] },
    pistas: [{ en: 'biblio', nombre: 'Planos de Odalys', x: 'En el margen, con letra pequeña: «Nunca un cañón. Lo prometí en el entierro de mi padre».' },
      { en: 'armeria', nombre: 'Cañones a medio hacer', x: 'El General ya ha encargado los moldes del coloso. Sin esperar tu permiso.' },
      { en: 'capilla', nombre: 'Placa de los caídos', x: 'Cuarenta nombres de obreros muertos en la explosión de la vieja caldera.' }] },

  ambar: { id: 'ambar', cap: 8, sala: 'Salón del Consejo de la Liga del Ámbar', actores: [...guardias('Guardia dorado'),
    { id: 'decana', nombre: 'Decana Orla', retrato: '🪙', aspecto: 'noble', en: 'trono' },
    { id: 'socio', nombre: 'Consejero Brisco', retrato: '💼', aspecto: 'consejero', en: 'der' }],
    guion: [{ t: 'dice', q: 'narr', x: 'El salón del Consejo brilla de ámbar y oro. Hay un asiento vacío: el de Mordaunt.' }, ...llegar('Entra en el Salón del Consejo.'),
      { t: 'dice', q: 'decana', x: 'La Liga ofrece a Calista Vell el asiento de Mordaunt. Tendría que vivir aquí, en Puerto Ámbar.' },
      { t: 'dice', q: 'socio', x: 'Veinticinco años y en el Consejo. Algunos aún no lo digieren, Majestad.' },
      { t: 'habla', q: 'dama', x: 'Habla con Calista.' },
      { t: 'dice', q: 'dama', x: 'Mi padre soñaba con ese asiento. Yo sueño con… bueno. Dímelo tú, que siempre aciertas con los precios.' },
      { t: 'ir', a: 'alfombra', x: 'Ponte ante el Consejo.' }, { t: 'elige' }],
    tras: { a: [{ t: 'mueve', q: 'dama', a: 'pie_trono' }, { t: 'efecto', e: 'campanas' }, { t: 'dice', q: 'decana', x: 'Consejera Vell. Bienvenida a la Liga.' }],
      b: [{ t: 'dice', q: 'socio', x: 'Rechazar el Consejo… Hay quien no lo olvidará.' }, { t: 'gesto', q: 'socio', g: 'sale' }, { t: 'dice', q: 'dama', x: 'Que no lo olviden. Yo tampoco olvidaré quién me pidió que me quedara.' }] },
    pistas: [{ en: 'biblio', nombre: 'Libro mayor de la Liga', x: 'Las cuentas de Mordaunt tienen agujeros por todas partes. Brisco firmaba muchas de ellas.' },
      { en: 'mapas', nombre: 'Rutas del ámbar', x: 'Con Calista en el Consejo, tus caravanas pagarían menos peaje en todos los puertos de la Liga.' },
      { en: 'capilla', nombre: 'Retrato del viejo Vell', x: 'El padre de Calista, pintado con el sello del Consejo en la mano. Nunca llegó a tenerlo.' }] },

  ceniza: { id: 'ceniza', cap: 6, sala: 'Salón de la Hoguera, Fortaleza de Ceniza', actores: [...guardias('Guerrero del clan'),
    { id: 'gharr', nombre: 'Gharr Tizón', retrato: '🔥', aspecto: 'villano', en: 'trono' },
    { id: 'chaman', nombre: 'Chamana de los clanes', retrato: '🪶', aspecto: 'consejero', en: 'der' }],
    guion: [{ t: 'efecto', e: 'fuego' }, { t: 'dice', q: 'narr', x: 'Todos los clanes rodean la hoguera. Gharr se levanta de su trono de huesos.' }, ...llegar('Entra en el Salón de la Hoguera.'),
      { t: 'mueve', q: 'gharr', a: 'pie_trono' }, { t: 'dice', q: 'gharr', x: '¡El mercenario era un rey! Lucha conmigo a muerte, delante de los clanes, si tienes valor.' },
      { t: 'habla', q: 'dama', x: 'Habla con Ashra antes de que Gharr pierda la paciencia.' }, { t: 'mueve', q: 'dama', a: 'alfombra' }, { t: 'dice', q: 'dama', x: 'Es mi padre. Es mi deuda.' },
      { t: 'dice', q: 'chaman', x: 'La ley del fuego permite un campeón. Pero sólo uno saldrá del círculo.' },
      { t: 'ir', a: 'centro', x: 'Entra en el círculo de la hoguera.' }, { t: 'elige' }],
    tras: { a: [{ t: 'efecto', e: 'chispas' }, { t: 'gesto', q: 'gharr', g: 'rodilla' }, { t: 'dice', q: 'dama', x: 'Vive, padre. Y mira lo que hace tu hija con el fuego.' }, { t: 'gesto', q: 'g1', g: 'rodilla' }, { t: 'gesto', q: 'g2', g: 'rodilla' }],
      b: [{ t: 'efecto', e: 'fuego' }, { t: 'gesto', q: 'gharr', g: 'cae' }, { t: 'efecto', e: 'temblor' }, { t: 'dice', q: 'chaman', x: '¡La fortaleza arde! ¡Salid, salid todos!' }] },
    pistas: [{ en: 'armeria', nombre: 'El hacha de Gharr', x: 'Pesa como un hombre. Tiene muescas por cada jefe de clan vencido: veintitrés.' },
      { en: 'biblio', nombre: 'Pieles pintadas', x: 'La historia de los clanes en dibujos: ningún hijo ha vencido nunca a su padre en el círculo… ni ninguna hija lo ha intentado.' },
      { en: 'capilla', nombre: 'Altar de brasas', x: 'Hay un colgante de niña entre las brasas: el de Ashra. Gharr lo guardó todos estos años.' }] },

  laton: { id: 'laton', cap: 3, sala: 'Taller prohibido del Palacio de Latón', actores: [...guardias('Guardia autómata'),
    { id: 'herrero', nombre: 'Maese Tuercas', retrato: '🔧', aspecto: 'criado', en: 'der' },
    { id: 'capataz', nombre: 'Capataz mayor', retrato: '⛓️', aspecto: 'villano', en: 'izq2' }],
    guion: [{ t: 'dice', q: 'narr', x: 'El taller prohibido huele a aceite y a metal caliente. Ferra te espera al fondo, de pie, con la placa del pecho abierta: dentro, algo late.' }, ...llegar('Entra en el taller.'),
      { t: 'dice', q: 'herrero', x: 'Majestad, mirad: un muelle real. Con esto vuestras fábricas no pararían nunca. Pero si se lo quito, tendré que ponerle uno peor.' },
      { t: 'dice', q: 'capataz', x: 'Es una máquina. Las máquinas sirven.' },
      { t: 'habla', q: 'dama', x: 'Habla con Ferra.' },
      { t: 'dice', q: 'dama', x: 'Lo oigo latir. Tic, tac. Es lo único que es mío de verdad. Pero tú me sacaste de aquí… decide tú.' },
      { t: 'ir', a: 'centro', x: 'Acércate a la mesa de trabajo.' }, { t: 'elige' }],
    tras: { a: [{ t: 'efecto', e: 'chispas' }, { t: 'efecto', e: 'luz' }, { t: 'gesto', q: 'dama', g: 'levanta' }, { t: 'dice', q: 'dama', x: '…Respiro. Respiro de verdad.' }, { t: 'gesto', q: 'capataz', g: 'sale' }],
      b: [{ t: 'efecto', e: 'chispas' }, { t: 'dice', q: 'herrero', x: 'Listo. Late… algo más despacio.' }, { t: 'dice', q: 'dama', x: 'Tic… tac.' }] },
    pistas: [{ en: 'biblio', nombre: 'Registro de autómatas', x: 'Ferra figura como «unidad 17». Pero en el margen alguien escribió su nombre, con letra de niña.' },
      { en: 'armeria', nombre: 'Cadenas de obreros', x: 'Grilletes con el sello de las fundiciones. Hay cientos colgados aquí.' },
      { en: 'capilla', nombre: 'Engranaje grabado', x: '«Al corazón que late sin permiso». Un regalo de los obreros a Ferra.' }] },

  brea: { id: 'brea', cap: 6, sala: 'Salón de los Barones del Señorío de la Brea', actores: [...guardias('Guardia de la Brea'),
    { id: 'baron', nombre: 'Barón Graso', retrato: '🛢️', aspecto: 'villano', en: 'trono' },
    { id: 'baron2', nombre: 'Barón Cieno', retrato: '🎩', aspecto: 'noble', en: 'der' }],
    guion: [{ t: 'efecto', e: 'oscuro' }, { t: 'dice', q: 'narr', x: 'Humo negro bajo las lámparas. Los barones han descubierto a Umbra.' }, ...llegar('Entra en el salón de los barones.'),
      { t: 'dice', q: 'baron', x: 'La Baronesa nos ha traicionado. Y vos, Majestad, habéis venido a escucharlo todo, ¿eh?' },
      { t: 'dice', q: 'baron2', x: 'Algunos sólo queremos tierras y paz. Otros… ya veis cómo afilan los cuchillos.' },
      { t: 'habla', q: 'dama', x: 'Habla con Umbra.' },
      { t: 'dice', q: 'dama', x: 'Conozco a cada uno. Si les das tierras, callarán. Si los aplastas, callarán para siempre. Tú eliges el silencio.' },
      { t: 'ir', a: 'alfombra', x: 'Ponte en el centro del salón.' }, { t: 'elige' }],
    tras: { a: [{ t: 'gesto', q: 'baron2', g: 'rodilla' }, { t: 'gesto', q: 'baron', g: 'rodilla' }, { t: 'dice', q: 'baron', x: 'Tierras… Está bien. Por ahora.' }],
      b: [{ t: 'mueve', q: 'g3', a: 'pie_trono' }, { t: 'efecto', e: 'fuego' }, { t: 'gesto', q: 'baron', g: 'cae' }, { t: 'gesto', q: 'baron2', g: 'sale' }, { t: 'dice', q: 'dama', x: 'Ya está. Las arcas son tuyas.' }] },
    pistas: [{ en: 'mapas', nombre: 'Mapa de los pozos', x: 'Cada barón controla un pozo. Si los aplastas, todos los pozos quedan sin dueño… o con uno nuevo.' },
      { en: 'armeria', nombre: 'Cuchillos escondidos', x: 'Cuchillos bajo las mesas. Graso pensaba acabar con Umbra hoy mismo.' },
      { en: 'biblio', nombre: 'Títulos de tierras', x: 'Hay tierras sin dueño al sur del Señorío. Darlas no te costaría nada… salvo orgullo.' }] },

  eter: { id: 'eter', cap: 6, sala: 'Torre del Velo, sala del Cónclave', actores: [...guardias('Guardián del Velo'),
    { id: 'archimago', nombre: 'Archimago Vesper', retrato: '🧙', aspecto: 'noble', en: 'trono' },
    { id: 'aprendiz', nombre: 'Aprendiz del Cónclave', retrato: '📜', aspecto: 'criado', en: 'der2' }],
    guion: [{ t: 'efecto', e: 'luz' }, { t: 'dice', q: 'narr', x: 'Las estrellas giran en el techo de cristal de la Torre del Velo. El Cónclave entero espera.' }, ...llegar('Entra en la sala del Cónclave.'),
      { t: 'dice', q: 'archimago', x: 'Lumbria Aster. El Cónclave te perdona. Vuelve con nosotros y tendrás un asiento en el consejo.' },
      { t: 'dice', q: 'aprendiz', x: '(susurrando) Dicen que es la mayor maga en cien años. Dicen que nunca la dejarán salir otra vez.' },
      { t: 'habla', q: 'dama', x: 'Habla con Lumbria.' },
      { t: 'dice', q: 'dama', x: 'Aquí está todo lo que siempre quise aprender. Y aquí está todo lo que me encerró. No sé qué pesa más.' },
      { t: 'ir', a: 'alfombra', x: 'Ponte ante el Cónclave.' }, { t: 'elige' }],
    tras: { a: [{ t: 'efecto', e: 'luz' }, { t: 'dice', q: 'dama', x: 'Gracias por dejarme elegir. Nadie lo había hecho nunca. Dame una noche.' }, { t: 'mueve', q: 'dama', a: 'mapas' }],
      b: [{ t: 'efecto', e: 'oscuro' }, { t: 'dice', q: 'archimago', x: 'Un rey que prohíbe… Muy bien. El Cónclave lo recordará.' }, { t: 'mueve', q: 'dama', a: 'arco' }] },
    pistas: [{ en: 'biblio', nombre: 'Biblioteca prohibida', x: 'Los libros que Lumbria escribió de niña, encadenados a los estantes.' },
      { en: 'mapas', nombre: 'Esfera celeste', x: 'Una profecía marca este día: «la renegada elegirá, o será elegida».' },
      { en: 'capilla', nombre: 'Celda vacía', x: 'La celda donde la tuvieron encerrada sigue preparada. Con sábanas limpias.' }] },

  tormenta: { id: 'tormenta', cap: 8, sala: 'Salón del Pacto de la Tormenta', actores: [...guardias('Marinero del Pacto'),
    { id: 'vharos', nombre: 'Vharos', retrato: '🌩️', aspecto: 'villano', en: 'trono' },
    { id: 'capitan', nombre: 'Capitán leal', retrato: '⚓', aspecto: 'consejero', en: 'der' }],
    guion: [{ t: 'efecto', e: 'temblor' }, { t: 'dice', q: 'narr', x: 'Los rayos caen sobre la torre pararrayos. En el salón, Vharos ya no parece un almirante: parece un hombre con hambre.' }, ...llegar('Entra en el salón del Pacto.'),
      { t: 'mueve', q: 'vharos', a: 'pie_trono' }, { t: 'dice', q: 'vharos', x: 'Me rindo. Que Kaela gobierne el Pacto si quiere. Sólo pido seguir vivo.' },
      { t: 'dice', q: 'capitan', x: 'Algunos capitanes no se rendirán nunca. Si aceptáis, se encerrarán en la Ciudadela.' },
      { t: 'habla', q: 'dama', x: 'Habla con Kaela.' },
      { t: 'dice', q: 'dama', x: 'Quiero su cabeza. Lo quiero tanto que me asusta. Si me la das, no sé en qué me convertiré.' },
      { t: 'ir', a: 'alfombra', x: 'Ponte ante Vharos.' }, { t: 'elige' }],
    tras: { a: [{ t: 'gesto', q: 'vharos', g: 'rodilla' }, { t: 'mueve', q: 'dama', a: 'pie_trono' }, { t: 'dice', q: 'dama', x: 'El Pacto es mío. Y lo será sin sangre… casi.' }, { t: 'gesto', q: 'capitan', g: 'sale' }],
      b: [{ t: 'efecto', e: 'temblor' }, { t: 'efecto', e: 'fuego' }, { t: 'gesto', q: 'vharos', g: 'cae' }, { t: 'dice', q: 'capitan', x: 'Ni Pacto, ni rendición… Que el mar nos perdone a todos.' }] },
    pistas: [{ en: 'mapas', nombre: 'Carta de la flota', x: 'El bloqueo ha funcionado: veinte barcos del Pacto pudriéndose en sus muelles.' },
      { en: 'armeria', nombre: 'Polvorín vacío', x: 'No queda ni un barril de pólvora. Vharos no podría resistir ni un día más.' },
      { en: 'biblio', nombre: 'Diario de Vharos', x: '«Kaela era la mejor de todos. Por eso tuve que traicionarla». Una sola línea, repetida diez veces.' }] },

  legion: { id: 'legion', cap: 7, sala: 'Pretorio de la Legión de Ceniza', actores: [...guardias('Pretoriano'),
    { id: 'tribuno', nombre: 'Tribuno Varro', retrato: '🦅', aspecto: 'noble', en: 'der' },
    { id: 'veterano', nombre: 'Legionario veterano', retrato: '🛡️', aspecto: 'guardia', en: 'izq2' }],
    guion: [{ t: 'dice', q: 'narr', x: 'El águila de la Legión preside el pretorio. Diez mil soldados esperan fuera una respuesta.' }, ...llegar('Entra en el pretorio.'),
      { t: 'dice', q: 'tribuno', x: 'Media Legión duda. Si les dais un futuro, se rendirán a Pavesa. ¿Cuál será ese futuro?' },
      { t: 'dice', q: 'veterano', x: 'Llevo treinta años con la lanza. No sé arar… pero podría aprender.' },
      { t: 'habla', q: 'dama', x: 'Habla con Pavesa.' },
      { t: 'dice', q: 'dama', x: 'Son mis hermanos. Darles tierras los salvaría. Darte su lealtad te salvaría a ti. No puedo elegir por ellos.' },
      { t: 'ir', a: 'alfombra', x: 'Ponte bajo el águila.' }, { t: 'elige' }],
    tras: { a: [{ t: 'gesto', q: 'veterano', g: 'levanta' }, { t: 'dice', q: 'veterano', x: '¡Tierras! ¡Mis nietos no verán una guerra!' }, { t: 'gesto', q: 'veterano', g: 'sale' }, { t: 'efecto', e: 'campanas' }],
      b: [{ t: 'gesto', q: 'g1', g: 'rodilla' }, { t: 'gesto', q: 'g2', g: 'rodilla' }, { t: 'gesto', q: 'veterano', g: 'rodilla' }, { t: 'dice', q: 'tribuno', x: 'La Legión jura lealtad a vuestra corona.' }] },
    pistas: [{ en: 'mapas', nombre: 'Tierras baldías', x: 'Hay valles enteros sin labrar al sur. Diez mil familias cabrían en ellos.' },
      { en: 'armeria', nombre: 'Lanzas melladas', x: 'Las armas de la Legión están gastadas de tantas guerras. Igual que sus hombres.' },
      { en: 'capilla', nombre: 'Muro de los caídos', x: 'El nombre del padre de Pavesa está aquí, entre miles.' }] },

  draconis: { id: 'draconis', cap: 10, sala: 'Salón del Trono de Escamas', actores: [...guardias('Varano de la guardia'),
    { id: 'ignaroth', nombre: 'Emperador Ignaroth', retrato: '🐲', aspecto: 'monstruo', en: 'trono' },
    { id: 'chaman', nombre: 'Chamán de las escamas', retrato: '🦎', aspecto: 'consejero', en: 'izq' }],
    guion: [{ t: 'efecto', e: 'fuego' }, { t: 'dice', q: 'narr', x: 'El Trono de Escamas está hecho con las escamas de cien dragones. Ignaroth está solo en él.' }, ...llegar('Entra en el Salón del Trono de Escamas.'),
      { t: 'dice', q: 'ignaroth', x: 'Sin alas. Sin crías. Y mi propia hija a tu lado. ¿Vienes a mirarme o a acabar conmigo?' },
      { t: 'dice', q: 'chaman', x: 'Las escamas recuerdan, rey de los cálidos. Elijas lo que elijas, Draconia lo recordará.' },
      { t: 'habla', q: 'dama', x: 'Habla con Vaelis.' },
      { t: 'dice', q: 'dama', x: 'He visto caer a mi gente por él. Y aun así, es mi padre. Dime qué harás con él antes del último golpe.' },
      { t: 'ir', a: 'pie_trono', x: 'Sube hasta el pie del trono.' }, { t: 'elige' }],
    tras: { a: [{ t: 'gesto', q: 'ignaroth', g: 'levanta' }, { t: 'dice', q: 'ignaroth', x: 'Volaré al norte. Y no volveré. Cuídala mejor que yo.' }, { t: 'gesto', q: 'ignaroth', g: 'sale' }, { t: 'efecto', e: 'luz' }],
      b: [{ t: 'efecto', e: 'temblor' }, { t: 'efecto', e: 'fuego' }, { t: 'gesto', q: 'ignaroth', g: 'cae' }, { t: 'dice', q: 'dama', x: 'Adiós, padre.' }] },
    pistas: [{ en: 'biblio', nombre: 'Tablillas de escamas', x: 'La línea de los Ignaroth: veinte emperadores. Ninguno murió de viejo.' },
      { en: 'armeria', nombre: 'Arpones de Vaelis', x: 'Los arpones que derribaron a los wyverns. Vaelis los forjó con sus propias garras.' },
      { en: 'capilla', nombre: 'Nido vacío', x: 'El nido real, frío desde hace un año. Ignaroth dormía aquí, solo.' }] },

  corona: { id: 'corona', cap: 10, sala: 'Cámara del Gran Reloj', actores: [...guardias('Guardia del Reloj'),
    { id: 'relojero', nombre: 'El Rey Relojero', retrato: '⏱️', aspecto: 'villano', en: 'trono' },
    { id: 'cronista', nombre: 'Cronista de la Corona', retrato: '📖', aspecto: 'consejero', en: 'der' }],
    guion: [{ t: 'efecto', e: 'campanas' }, { t: 'dice', q: 'narr', x: 'Tic… tac. El Gran Reloj marca el tiempo de medio mundo. Sus engranajes ocupan toda la cámara.' }, ...llegar('Entra en la Cámara del Gran Reloj.'),
      { t: 'dice', q: 'relojero', x: 'Un giro y cinco reinos se quedarán quietos para siempre. Otro, y el tiempo será tuyo. Elige bien, joven rey.' },
      { t: 'dice', q: 'cronista', x: 'Hace trescientos años que nadie toca esa llave. Yo lo apunto todo, Majestad. Todo.' },
      { t: 'habla', q: 'dama', x: 'Habla con Aurelia.' },
      { t: 'dice', q: 'dama', x: 'Esta es la llave. Te la doy a ti, delante del reloj, como prometí. No me digas qué vas a hacer: hazlo.' },
      { t: 'ir', a: 'centro', x: 'Acércate al mecanismo del reloj.' }, { t: 'elige' }],
    tras: { a: [{ t: 'efecto', e: 'temblor' }, { t: 'efecto', e: 'chispas' }, { t: 'efecto', e: 'campanas' }, { t: 'gesto', q: 'relojero', g: 'cae' }, { t: 'dice', q: 'dama', x: '¿Lo oyes? El tiempo vuelve a correr.' }],
      b: [{ t: 'efecto', e: 'oscuro' }, { t: 'dice', q: 'relojero', x: 'Ja… Ahora eres tú el relojero. Bienvenido a la jaula.' }, { t: 'gesto', q: 'relojero', g: 'sale' }, { t: 'dice', q: 'cronista', x: 'Apuntado.' }] },
    pistas: [{ en: 'biblio', nombre: 'Crónica de los cinco reinos', x: 'Cinco reinos viven atados al Gran Reloj: si se para, sus cosechas y sus guerras dejan de girar al ritmo de la Corona.' },
      { en: 'mapas', nombre: 'Esfera del mundo', x: 'Las agujas del reloj señalan las capitales de las Tierras Reinadas. Una de ellas es la tuya.' },
      { en: 'armeria', nombre: 'Dagas de los relojeros', x: 'Las dagas de los asesinos que saltan entre segundos. Todas paradas en el mismo minuto.' }] },
};

/** Escena de castillo del capítulo actual de la historia (si ese capítulo se juega dentro del castillo). */
export function escenaDe(id: IdHist, cap: number): Escena | null { const e = ESCENAS[id]; return e && e.cap === cap ? e : null; }
/** Actores que un guion puede nombrar. */
export function nombres(e: Escena) { return new Set([...SIEMPRE, ...e.actores.map((a) => a.id)]); }
/** Relación extra al decidir dentro del castillo. */
export const relExtra = (pistas: number) => REL_PRESENCIA + Math.min(3, Math.max(0, pistas)) * REL_PISTA;
