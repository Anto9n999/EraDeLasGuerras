/** v0.99.97: LA FE AMPLIADA: 50 edificios religiosos nuevos (5 dominios × 10) y PRESAGIOS (lógica pura, sin dibujo).
 *  Cada uno se dibuja distinto en cada era (render/fachadasFe.ts) y mejora de verdad (mejorasEra.ts, valores por era). */
export type Dominio = 'culto' | 'saber' | 'salud' | 'guerra' | 'misterio';
export interface Efecto { animo?: number; oro?: number; prod?: number; ataque?: number; crimen?: number; salud?: number }
export type Forma = 'capilla' | 'templo' | 'torre' | 'cupula' | 'megalito' | 'jardin' | 'altar' | 'fortaleza' | 'cueva';
export interface DefFe { nombre: string; dom: Dominio; forma: Forma; color: string; picto: string; desc: string; ef: Efecto }
const D = (nombre: string, dom: Dominio, forma: Forma, color: string, picto: string, desc: string, ef: Efecto): DefFe => ({ nombre, dom, forma, color, picto, desc, ef });

export const FE_IDS = [
  'capilla', 'ermita', 'santuario', 'altar_piedra', 'templo_sol', 'templo_luna', 'catedral', 'monasterio', 'abadia', 'basilica',
  'oratorio', 'escuela_sacerdotes', 'biblioteca_sagrada', 'scriptorium', 'observatorio_sagrado', 'circulo_piedras', 'laberinto', 'fuente_bendita', 'campanario', 'relicario',
  'enfermeria_monastica', 'herbolario', 'banos_rituales', 'hospital_orden', 'comedor_fe', 'casa_peregrinos', 'leproseria', 'orfanato', 'sanatorio', 'jardin_sanacion',
  'capilla_militar', 'templo_guerra', 'cripta_heroes', 'estandarte_sagrado', 'orden_caballeros', 'fortaleza_templaria', 'torre_vigilia', 'altar_sacrificio', 'panteon_caidos', 'templo_dragon',
  'altar_eter', 'templo_escamas', 'nido_sagrado', 'pozo_profecias', 'oraculo', 'templo_eclipse', 'torre_estrellas', 'monolito', 'templo_engranajes', 'sala_reliquias',
] as const;
export type IdFe = (typeof FE_IDS)[number];

export const FE: Record<IdFe, DefFe> = {
  capilla: D('Capilla', 'culto', 'capilla', '#c8a050', 'cruz', 'Un rincón de rezo en cada barrio: sube el ánimo.', { animo: 3 }),
  ermita: D('Ermita', 'culto', 'capilla', '#8aa070', 'hoja', 'Un ermitaño reza por el pueblo desde un cerro: sube el ánimo y calma el crimen.', { animo: 3, crimen: 0.1 }),
  santuario: D('Santuario', 'culto', 'altar', '#d8c060', 'estrella', 'Lugar de peregrinación: ánimo y algo de oro de los peregrinos.', { animo: 4, oro: 0.004 }),
  altar_piedra: D('Altar de piedra', 'culto', 'altar', '#a8a094', 'fuego', 'Ofrendas de cosecha: ánimo y comida más abundante (producción).', { animo: 4, prod: 0.004 }),
  templo_sol: D('Templo del Sol', 'culto', 'templo', '#f0b030', 'estrella', 'Culto al sol: ánimo y producción de los campos.', { animo: 5, prod: 0.006 }),
  templo_luna: D('Templo de la Luna', 'culto', 'templo', '#a8b8e8', 'ojo', 'Culto a la luna: ánimo y menos crimen de noche.', { animo: 5, crimen: 0.15 }),
  catedral: D('Catedral', 'culto', 'cupula', '#e0d0a0', 'cruz', 'Gran obra de fe: mucho ánimo y orgullo (oro).', { animo: 8, oro: 0.006 }),
  monasterio: D('Monasterio', 'culto', 'fortaleza', '#8a6a4a', 'libro', 'Monjes que trabajan y rezan: ánimo y producción.', { animo: 4, prod: 0.008 }),
  abadia: D('Abadía', 'culto', 'torre', '#9a7a5a', 'campana', 'Cerveza, queso y rezos: ánimo y oro.', { animo: 5, oro: 0.008 }),
  basilica: D('Gran basílica', 'culto', 'cupula', '#f0e0b0', 'corona', 'Corazón religioso del reino: mucho ánimo y menos crimen.', { animo: 10, crimen: 0.2 }),
  oratorio: D('Oratorio', 'saber', 'capilla', '#7a9ac8', 'libro', 'Sermones y debates: algo de ánimo y producción.', { animo: 2, prod: 0.004 }),
  escuela_sacerdotes: D('Escuela de sacerdotes', 'saber', 'templo', '#8a7ac8', 'pizarra', 'Forma sacerdotes: ánimo y producción.', { animo: 2, prod: 0.006 }),
  biblioteca_sagrada: D('Biblioteca sagrada', 'saber', 'templo', '#6a8ab8', 'libro', 'Textos antiguos: producción y orgullo.', { animo: 1, prod: 0.008 }),
  scriptorium: D('Scriptorium', 'saber', 'capilla', '#c8a888', 'pluma', 'Copistas de pergaminos: oro por copias vendidas.', { oro: 0.008 }),
  observatorio_sagrado: D('Observatorio sagrado', 'saber', 'torre', '#5a6a9a', 'telescopio', 'Los astrónomos explican los presagios (eclipses y cometas dejan de asustar).', { animo: 2, prod: 0.004 }),
  circulo_piedras: D('Círculo de piedras', 'saber', 'megalito', '#9a9a8a', 'ojo', 'Calendario de piedra: explica los presagios y sube el ánimo.', { animo: 3 }),
  laberinto: D('Laberinto de meditación', 'saber', 'jardin', '#5a9a5a', 'ojo', 'Pasear calma la mente: ánimo.', { animo: 4 }),
  fuente_bendita: D('Fuente bendita', 'saber', 'jardin', '#5ab0d8', 'gota', 'Agua bendecida: ánimo y salud.', { animo: 2, salud: 0.05 }),
  campanario: D('Campanario', 'saber', 'torre', '#c8b070', 'campana', 'Marca las horas: producción ordenada y avisos.', { animo: 1, prod: 0.006 }),
  relicario: D('Relicario', 'saber', 'cupula', '#d8c890', 'corona', 'Guarda reliquias: oro de los peregrinos y ánimo.', { animo: 3, oro: 0.008 }),
  enfermeria_monastica: D('Enfermería monástica', 'salud', 'capilla', '#e8e8e8', 'cruz', 'Cuidan a los enfermos: mucha salud.', { salud: 0.1 }),
  herbolario: D('Herbolario sagrado', 'salud', 'jardin', '#6aaa5a', 'hoja', 'Plantas curativas: salud y ánimo.', { animo: 1, salud: 0.08 }),
  banos_rituales: D('Baños rituales', 'salud', 'jardin', '#7ac8d8', 'gota', 'Purificación: salud y ánimo.', { animo: 3, salud: 0.06 }),
  hospital_orden: D('Hospital de la orden', 'salud', 'templo', '#f0f0f0', 'cruz', 'Hospital de la fe: mucha salud.', { salud: 0.15 }),
  comedor_fe: D('Comedor de la fe', 'salud', 'capilla', '#d8a860', 'jarra', 'Comida para todos: ánimo y menos crimen.', { animo: 3, crimen: 0.1 }),
  casa_peregrinos: D('Casa de peregrinos', 'salud', 'capilla', '#b89868', 'cama', 'Techo para viajeros: oro y ánimo.', { animo: 1, oro: 0.008 }),
  'leproseria': D('Leprosería', 'salud', 'capilla', '#9a9a8a', 'cruz', 'Aísla las enfermedades contagiosas: salud.', { salud: 0.1 }),
  orfanato: D('Orfanato', 'salud', 'templo', '#d8a8a8', 'cama', 'Acoge a los huérfanos: ánimo y menos crimen.', { animo: 4, crimen: 0.12 }),
  sanatorio: D('Sanatorio', 'salud', 'cupula', '#c8e8e8', 'cruz', 'Reposo y aire limpio: salud y ánimo.', { animo: 2, salud: 0.12 }),
  jardin_sanacion: D('Jardín de sanación', 'salud', 'jardin', '#8ad88a', 'hoja', 'Flores medicinales: salud y mucho ánimo.', { animo: 5, salud: 0.08 }),
  capilla_militar: D('Capilla militar', 'guerra', 'capilla', '#a8483a', 'casco', 'Los soldados rezan antes de luchar: ataque.', { ataque: 0.006 }),
  templo_guerra: D('Templo de guerra', 'guerra', 'templo', '#c83a2a', 'espada', 'Culto al dios de la guerra: ataque.', { ataque: 0.01 }),
  cripta_heroes: D('Cripta de héroes', 'guerra', 'cueva', '#7a7a8a', 'corona', 'Honra a los héroes: ánimo y ataque.', { animo: 2, ataque: 0.006 }),
  estandarte_sagrado: D('Estandarte sagrado', 'guerra', 'altar', '#d82a4a', 'bandera', 'Bandera bendecida: ataque.', { ataque: 0.008 }),
  orden_caballeros: D('Orden de caballeros', 'guerra', 'fortaleza', '#7a8a9a', 'escudo', 'Caballeros-monje: ataque y menos crimen.', { ataque: 0.008, crimen: 0.15 }),
  fortaleza_templaria: D('Fortaleza templaria', 'guerra', 'fortaleza', '#5a6a7a', 'escudo', 'Fortaleza de la fe: mucho ataque.', { ataque: 0.012 }),
  torre_vigilia: D('Torre de vigilia sagrada', 'guerra', 'torre', '#8a8a6a', 'ojo', 'Vigías devotos: menos crimen y algo de ataque.', { crimen: 0.2, ataque: 0.004 }),
  altar_sacrificio: D('Altar de sacrificio', 'guerra', 'altar', '#8a2a2a', 'fuego', 'Sacrificios al dios: ataque y miedo (menos crimen), pero baja el ánimo.', { ataque: 0.01, crimen: 0.25, animo: -2 }),
  panteon_caidos: D('Panteón de los caídos', 'guerra', 'cupula', '#9a9aaa', 'corona', 'Recuerda a los caídos: ánimo y ataque.', { animo: 3, ataque: 0.006 }),
  templo_dragon: D('Templo del dragón', 'guerra', 'templo', '#2aa86a', 'garra', 'Culto a los dragones: ataque y oro de los devotos.', { ataque: 0.01, oro: 0.006 }),
  altar_eter: D('Altar del éter', 'misterio', 'altar', '#6ad8e8', 'rayo', 'Canaliza el éter: producción.', { prod: 0.008 }),
  templo_escamas: D('Templo de las escamas', 'misterio', 'templo', '#3aa86a', 'garra', 'Culto a los reptiles: ánimo y producción.', { animo: 3, prod: 0.006 }),
  nido_sagrado: D('Nido sagrado', 'misterio', 'cueva', '#a8683a', 'huevo', 'Los huevos sagrados dan suerte: oro y ánimo.', { animo: 2, oro: 0.006 }),
  pozo_profecias: D('Pozo de profecías', 'misterio', 'jardin', '#5a6a9a', 'ojo', 'Las profecías orientan: producción y oro.', { prod: 0.004, oro: 0.004 }),
  oraculo: D('Oráculo', 'misterio', 'templo', '#c8a8e8', 'ojo', 'Predice el futuro: oro y menos crimen.', { oro: 0.008, crimen: 0.1 }),
  templo_eclipse: D('Templo del eclipse', 'misterio', 'cupula', '#3a2a5a', 'ojo', 'Convierte los presagios en buenos augurios (el doble de ánimo en los presagios).', { animo: 3 }),
  torre_estrellas: D('Torre de las estrellas', 'misterio', 'torre', '#4a5a9a', 'estrella', 'Lee el cielo: producción y presagios explicados.', { prod: 0.008 }),
  monolito: D('Monolito', 'misterio', 'megalito', '#6a6a7a', 'ojo', 'Piedra misteriosa: ánimo y turistas (oro).', { animo: 2, oro: 0.006 }),
  templo_engranajes: D('Templo de engranajes', 'misterio', 'templo', '#c8963a', 'engranaje', 'Culto al vapor: producción.', { prod: 0.01 }),
  sala_reliquias: D('Sala de reliquias', 'misterio', 'cupula', '#e8d070', 'corona', 'Reliquias de todos los cultos: ánimo, oro y producción.', { animo: 3, oro: 0.006, prod: 0.004 }),
};

/** Era mínima: cada dominio tiene 10 edificios, dos por era. Los dos últimos de cada dominio son únicos. */
/** los que el usuario adelantó a otra era (22-12) */
const ADELANTADOS: Partial<Record<IdFe, number>> = { monasterio: 2, leproseria: 2, orfanato: 2, abadia: 2, campanario: 2, relicario: 2, templo_engranajes: 3 };
export const eraMin = (id: IdFe) => ADELANTADOS[id] ?? 1 + Math.floor((FE_IDS.indexOf(id) % 10) / 2);
export const esUnico = (id: IdFe) => FE_IDS.indexOf(id) % 10 >= 8;
export const coste = (id: IdFe) => { const e = eraMin(id); return e <= 2 ? { piedra: 80 + 30 * e, madera: 50 + 20 * e, oro: 30 * e } : e === 3 ? { piedra: 200, hierro: 80, laton: 30, oro: 150 } : e === 4 ? { piedra: 300, acero: 40, laton: 60, oro: 300 } : { piedra: 400, acero: 80, eter: 40, oro: 500 }; };
export const NOMBRES_ERA = ['rústico', 'de piedra', 'de vapor', 'industrial', 'del éter'];

export type Efectos = Required<Efecto>;
/** Suma los efectos de todos los edificios (niveles ya multiplicados por el valor de la era). */
export function sumar(niv: Partial<Record<IdFe, number>>): Efectos {
  const t: Efectos = { animo: 0, oro: 0, prod: 0, ataque: 0, crimen: 0, salud: 0 };
  for (const id of FE_IDS) { const n = niv[id] ?? 0; if (!n) continue; for (const k of Object.keys(FE[id].ef) as (keyof Efecto)[]) t[k] += (FE[id].ef[k] ?? 0) * n; }
  t.oro = Math.min(0.12, t.oro); t.prod = Math.min(0.12, t.prod); t.ataque = Math.min(0.15, t.ataque); t.crimen = Math.min(2, t.crimen); t.salud = Math.min(0.5, t.salud);
  return t;
}
// ---------------- presagios ----------------
export interface Presagios { prox: number; fin: number; tipo: string; explicado: boolean; vistos: number }
export const nuevosPresagios = (): Presagios => ({ prox: 0, fin: 0, tipo: '', explicado: false, vistos: 0 });
export const normalizarPres = (x?: Partial<Presagios>): Presagios => ({ ...nuevosPresagios(), ...(x ?? {}) });
export const PRESAGIOS = ['un eclipse de sol', 'un cometa', 'una aurora en el cielo', 'una lluvia de estrellas', 'un gallo que cantó a medianoche', 'una luna roja'];
/** ¿Hay quien explique los presagios (astrónomos o sacerdotes)? */
export const hayExplicacion = (niv: Partial<Record<IdFe, number>>, observatorio: boolean, templo: boolean) => observatorio || templo || !!(niv.observatorio_sagrado || niv.circulo_piedras || niv.torre_estrellas || niv.templo_eclipse);
export function tick(p: Presagios, ahora: number, explicacion: boolean, azar: () => number = Math.random): string[] {
  if (p.prox === 0) p.prox = ahora + (5 + azar() * 5) * 60_000;
  if (p.fin && ahora >= p.fin) { p.fin = 0; p.tipo = ''; }
  if (ahora >= p.prox && !p.fin) {
    p.prox = ahora + (9 + azar() * 9) * 60_000; p.tipo = PRESAGIOS[Math.floor(azar() * PRESAGIOS.length)]; p.fin = ahora + 3 * 60_000; p.explicado = explicacion; p.vistos++;
    return [explicacion ? `🔭 Se ve ${p.tipo}. Tus sacerdotes y astrónomos lo explican: el pueblo lo toma por buen augurio.` : `😨 ¡Se ve ${p.tipo}! Sin sacerdotes ni astrónomos que lo expliquen, el pueblo se asusta y cunde la superstición.`];
  }
  return [];
}
export const animoPresagio = (p: Presagios, ahora: number, niv: Partial<Record<IdFe, number>>) => (p.fin > ahora ? (p.explicado ? (niv.templo_eclipse ? 8 : 4) : -6) : 0);
