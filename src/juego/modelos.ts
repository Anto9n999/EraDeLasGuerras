// v0.99.54 — MODELOS DE TRANSPORTE (idea del usuario: «varios modelos con distintas prestaciones»). Cada clase de
// transporte (vehículos de las líneas, trenes de mercancías y barcos mercantes) tiene varios modelos que se desbloquean
// con la era. El jugador elige cuál usar: unos llevan más, otros van más rápido o salen más a menudo, y cuestan distinto.
// Si no elige, se usa el «clásico» de su era (el de siempre). Lógica pura.
export interface ModeloLinea {
  id: string; nombre: string; desc: string; era: number;
  plazas: number; /** casillas/s: los rápidos hacen más viajes al día */ vel: number;
  /** oro por minuto que cuesta cada vehículo */ mant: number;
  /** dibujo (0-9) */ dib: number; /** el de siempre de su era */ clasico?: boolean;
}
export interface ModeloMercante {
  id: string; nombre: string; desc: string; era: number;
  /** segundos entre llegadas */ cada: number; /** multiplicador del oro de cada llegada */ carga: number;
  dib: number; clasico?: boolean;
}
export type Clase = 'linea' | 'tren' | 'barco';
export type Elegidos = Partial<Record<Clase, string>>;

export const LINEA: ModeloLinea[] = [
  { id: 'carreta', nombre: 'Carreta de lagarto', desc: 'Barata y sin gastos.', era: 1, plazas: 10, vel: 2.2, mant: 0, dib: 0, clasico: true },
  { id: 'carro_largo', nombre: 'Carro largo de saurio', desc: 'Lleva mucha gente, pero va despacio.', era: 1, plazas: 18, vel: 1.5, mant: 0.5, dib: 5 },
  { id: 'diligencia', nombre: 'Diligencia de caballos', desc: 'Equilibrada.', era: 2, plazas: 16, vel: 3.2, mant: 1, dib: 1, clasico: true },
  { id: 'postas', nombre: 'Diligencia de postas', desc: 'Pequeña y muy rápida: cambia de caballos en cada parada.', era: 2, plazas: 10, vel: 4.6, mant: 1, dib: 6 },
  { id: 'omnibus', nombre: 'Ómnibus de vapor', desc: 'Equilibrado.', era: 3, plazas: 24, vel: 4, mant: 2, dib: 2, clasico: true },
  { id: 'omnibus_dos', nombre: 'Ómnibus de dos pisos', desc: 'Gente arriba y abajo: muchas plazas, algo lento.', era: 3, plazas: 40, vel: 3.2, mant: 3, dib: 7 },
  { id: 'tranvia', nombre: 'Tranvía de vapor', desc: 'Equilibrado.', era: 4, plazas: 34, vel: 5, mant: 3, dib: 3, clasico: true },
  { id: 'autobus', nombre: 'Autobús de carbón', desc: 'Rápido y barato de mantener, pero con menos plazas.', era: 4, plazas: 26, vel: 6.5, mant: 2, dib: 8 },
  { id: 'tranvia_laton', nombre: 'Tranvía de latón', desc: 'Equilibrado.', era: 5, plazas: 48, vel: 6, mant: 4, dib: 4, clasico: true },
  { id: 'aerobus', nombre: 'Aerobús de éter', desc: 'Vuela sobre las calles: rapidísimo, pero caro.', era: 5, plazas: 36, vel: 9.5, mant: 6, dib: 9 },
];
export const TREN: ModeloMercante[] = [
  { id: 'mercancias', nombre: 'Tren de mercancías', desc: 'Equilibrado.', era: 4, cada: 180, carga: 1, dib: 0, clasico: true },
  { id: 'expreso', nombre: 'Expreso', desc: 'Llega a menudo con poca carga: oro más seguido.', era: 4, cada: 105, carga: 0.65, dib: 1 },
  { id: 'pesado', nombre: 'Tren pesado de doble locomotora', desc: 'Tarda en llegar pero trae muchísimo.', era: 4, cada: 270, carga: 1.75, dib: 2 },
  { id: 'eter', nombre: 'Tren de éter', desc: 'Rápido y con buena carga.', era: 5, cada: 130, carga: 1.35, dib: 3 },
];
export const BARCO: ModeloMercante[] = [
  { id: 'coca', nombre: 'Coca mercante', desc: 'Equilibrada.', era: 1, cada: 180, carga: 1, dib: 0, clasico: true },
  { id: 'carabela', nombre: 'Carabela', desc: 'Ligera y veloz: llega a menudo con poca carga.', era: 2, cada: 115, carga: 0.65, dib: 1 },
  { id: 'galeon', nombre: 'Galeón', desc: 'Enorme y lento: trae mucho de una vez.', era: 2, cada: 280, carga: 1.8, dib: 2 },
  { id: 'vapor_ruedas', nombre: 'Vapor de ruedas', desc: 'No depende del viento: rápido y con buena carga.', era: 3, cada: 150, carga: 1.15, dib: 3 },
  { id: 'carguero', nombre: 'Carguero de hélice', desc: 'Un almacén flotante: el que más trae.', era: 4, cada: 260, carga: 2.1, dib: 4 },
  { id: 'nave_eter', nombre: 'Nave de éter', desc: 'Planea sobre las olas: rapidísima y con buena carga.', era: 5, cada: 120, carga: 1.4, dib: 5 },
];
export const CATALOGO: { linea: ModeloLinea[]; tren: ModeloMercante[]; barco: ModeloMercante[] } = { linea: LINEA, tren: TREN, barco: BARCO };

/** Modelos de una clase que ya se pueden usar en esta era. */
export const disponibles = <C extends Clase>(clase: C, era: number) => (CATALOGO[clase] as (ModeloLinea | ModeloMercante)[]).filter((m) => m.era <= era) as (typeof CATALOGO)[C];
/** El clásico de la era (el que se usa si no eliges nada). */
export function clasico<C extends Clase>(clase: C, era: number): (typeof CATALOGO)[C][number] {
  const l = disponibles(clase, era) as (ModeloLinea | ModeloMercante)[];
  const c = l.filter((m) => m.clasico);
  return (c[c.length - 1] ?? l[0] ?? CATALOGO[clase][0]) as (typeof CATALOGO)[C][number];
}
/** El modelo que se usa: el elegido si ya está disponible; si no, el clásico de la era. */
export function elegido<C extends Clase>(clase: C, era: number, el?: Elegidos): (typeof CATALOGO)[C][number] {
  const id = el?.[clase];
  const m = id ? (disponibles(clase, era) as (ModeloLinea | ModeloMercante)[]).find((x) => x.id === id) : undefined;
  return (m ?? clasico(clase, era)) as (typeof CATALOGO)[C][number];
}
/** Viajes al día de un vehículo de línea comparado con el clásico de la era (el rápido hace más viajes). */
export const factorViajes = (m: ModeloLinea, era: number) => m.vel / clasico('linea', era).vel;
/** Oro por minuto de cada llegada de un mercante, para comparar modelos. */
export const oroMinuto = (m: ModeloMercante, oroLlegadaClasica: number) => (oroLlegadaClasica * m.carga * 60) / m.cada;
