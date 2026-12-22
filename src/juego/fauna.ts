// v1.1 — FAUNA: animales de granja (viven junto a tus granjas y dan algo de comida/oro) y fauna salvaje del mapa
// (decoración viva: pasta, huye del Rey y se caza a espadazos desde v0.97). Todo es determinista (misma semilla = mismos animales
// para todos) y sin estado: la posición sale de la hora, así no hace falta guardar ni sincronizar nada.
// Funciones puras (sin DOM). Los dibujos están en render/criaturas.ts y los sonidos en audio.ts (voz).
import { azar, T, ampliarTerreno, heredarDensidad, SUELO_SUBT } from '../mundo/mundo';
import { FAUNA_NORTE } from './vidaPolar';
import { FAUNA_Z5 } from './vidaZ5';
import { FAUNA_ZONAS } from './vidaZonas';

export type Voz =
  | 'rugido' | 'chillido' | 'siseo' | 'mugido' | 'balido' | 'cloqueo' | 'oink' | 'relincho' | 'aullido' | 'gruñido'
  | 'trino' | 'graznido' | 'bramido' | 'croar' | 'chapoteo' | 'llama' | 'cristal' | 'trueno' | 'zumbido' | 'canto' | 'ladrido' | 'maullido' | 'cacareo' | 'cuac' | 'ulular' | 'chasquido'
  | 'chirrido_topo' | 'tambor_topo' // v0.99.328: Imperio Topo
  | 'vagoneta_golpe' | 'vagoneta_rieles' | 'taladro_broca' | 'taladro_vapor' | 'arana_dardo' | 'arana_patas' | 'oruga_rayo' | 'oruga_zumbido' | 'coloso_martillo' | 'coloso_pisada'; // v0.99.331: vehículos de mina (Z5)

export type Habitat = 'tierra' | 'agua' | 'aire';
export type Categoria = 'granja' | 'mamifero' | 'ave' | 'reptil' | 'marino' | 'insecto';
export interface DefFauna {
  nombre: string; plural: string; cat: Categoria; voz: Voz;
  hab: Habitat;
  /** Terrenos donde vive de forma salvaje (vacío = solo de granja). */
  terreno: number[];
  /** Peso al elegir especie en un terreno (más = más común). */
  peso: number;
  /** Se aleja del Rey cuando se acerca. */
  huye: boolean;
  /** Botín al cazarlo con E (null = no se puede cazar). */
  caza: { comida: number; oro?: number } | null;
  /** Tamaño aproximado en casillas (para la sombra y la distancia de caza). */
  tam: number;
  desc: string;
  /** v0.99.190: solo vive en el continente helado (y < 0). */
  soloNorte?: boolean;
}

const A = (nombre: string, plural: string, cat: Categoria, voz: Voz, hab: Habitat, terreno: number[], peso: number, huye: boolean, caza: DefFauna['caza'], tam: number, desc: string): DefFauna =>
  ({ nombre, plural, cat, voz, hab, terreno: hab === 'agua' ? terreno : ampliarTerreno(terreno), peso, huye, caza, tam, desc });
const { PRADERA: PR, BOSQUE: BO, SELVA: SE, COLINA: CO, MONTANA: MO, CUMBRE: CU, DESIERTO: DE, SABANA: SA, TUNDRA: TU, CIENAGA: CI, VOLCAN: VO, ARENA: AR, COSTA: CT, LAGO: LA, RIO: RI, PROFUNDO: PF } = T;

/** Todos los animales (de granja y salvajes). La clave es el id del sprite (render/criaturas.ts). */
export const FAUNA = {
  ...FAUNA_ZONAS, // v0.99.346: 60 animales encantados del Poniente y las Reinadas (vidaZonas.ts)
  ...FAUNA_Z5, // v0.99.309: 100 animales y monstruos de las cuevas de la Z5 (vidaZ5.ts)
  ...FAUNA_NORTE, // v0.99.190: 107 animales del continente helado (vidaPolar.ts)
  // ---- granja ----
  gallina: A('Gallina', 'gallinas', 'granja', 'cloqueo', 'tierra', [], 0, false, null, 0.6, 'Pone huevos todo el día.'),
  gallo: A('Gallo', 'gallos', 'granja', 'cacareo', 'tierra', [], 0, false, null, 0.7, 'Despierta a toda la granja.'),
  pato: A('Pato', 'patos', 'granja', 'cuac', 'tierra', [], 0, false, null, 0.6, 'Siempre va en fila.'),
  ganso: A('Ganso', 'gansos', 'granja', 'graznido', 'tierra', [], 0, false, null, 0.8, 'Mejor vigilante que un perro.'),
  oveja: A('Oveja', 'ovejas', 'granja', 'balido', 'tierra', [], 0, false, null, 0.9, 'Lana para vender.'),
  cabra: A('Cabra', 'cabras', 'granja', 'balido', 'tierra', [], 0, false, null, 0.9, 'Sube a todas partes.'),
  cerdo: A('Cerdo', 'cerdos', 'granja', 'oink', 'tierra', [], 0, false, null, 0.9, 'Se come lo que sobra.'),
  vaca: A('Vaca', 'vacas', 'granja', 'mugido', 'tierra', [], 0, false, null, 1.4, 'Leche y queso para todos.'),
  caballo: A('Caballo', 'caballos', 'granja', 'relincho', 'tierra', [], 0, false, null, 1.5, 'Tira de los carros.'),
  burro: A('Burro', 'burros', 'granja', 'relincho', 'tierra', [], 0, false, null, 1.1, 'Terco pero fiel.'),
  perro: A('Perro', 'perros', 'granja', 'ladrido', 'tierra', [], 0, false, null, 0.8, 'Guarda la granja de los saqueadores.'),
  gato: A('Gato', 'gatos', 'granja', 'maullido', 'tierra', [], 0, false, null, 0.6, 'Caza a los ratones del almacén.'),
  // v0.99.64: más ganado (solo en las granjas ganaderas, una vez domesticado su antepasado)
  buey: A('Buey', 'bueyes', 'granja', 'mugido', 'tierra', [], 0, false, null, 1.5, 'Tira del arado y de los carros pesados.'),
  conejo_casero: A('Conejo de corral', 'conejos de corral', 'granja', 'chasquido', 'tierra', [], 0, false, null, 0.5, 'Cría sin parar: carne y piel.'),
  pavo_casero: A('Pavo de corral', 'pavos de corral', 'granja', 'cloqueo', 'tierra', [], 0, false, null, 0.9, 'El rey de los banquetes.'),
  alpaca: A('Alpaca', 'alpacas', 'granja', 'balido', 'tierra', [], 0, false, null, 1.2, 'La lana más fina del reino.'),
  // ---- v0.99.64: antepasados salvajes del ganado (hay que DOMESTICARLOS para criarlos en una granja ganadera) ----
  uro: A('Uro', 'uros', 'mamifero', 'mugido', 'tierra', [PR, BO], 1.5, true, { comida: 95, oro: 8 }, 1.6, 'El toro salvaje, abuelo de todas las vacas. Domesticable.'),
  muflon: A('Muflón', 'muflones', 'mamifero', 'balido', 'tierra', [CO, MO], 2.5, true, { comida: 35 }, 0.9, 'Oveja salvaje de cuernos en espiral. Domesticable.'),
  gallo_bankiva: A('Gallo bankiva', 'gallos bankiva', 'ave', 'cacareo', 'tierra', [SE, BO], 3, true, { comida: 10 }, 0.6, 'Gallo salvaje de la selva: de él vienen gallinas y gallos. Domesticable.'),
  asno_salvaje: A('Asno salvaje', 'asnos salvajes', 'mamifero', 'relincho', 'tierra', [DE, SA], 2, true, { comida: 40 }, 1.1, 'Resiste la sed como nadie. Domesticable.'),
  gato_montes: A('Gato montés', 'gatos monteses', 'mamifero', 'maullido', 'tierra', [BO, MO], 2, true, { comida: 8, oro: 6 }, 0.6, 'Arisco y rayado. Domesticable (con paciencia).'),
  anade: A('Ánade real', 'ánades reales', 'ave', 'cuac', 'tierra', [CI, PR], 3, true, { comida: 12 }, 0.6, 'Pato salvaje de cabeza verde. Domesticable.'),
  ansar: A('Ánsar común', 'ánsares', 'ave', 'graznido', 'tierra', [CI, TU, PR], 2, true, { comida: 18 }, 0.8, 'Ganso salvaje que viaja en uve. Domesticable.'),
  // ---- pradera y bosque ----
  conejo: A('Conejo', 'conejos', 'mamifero', 'chasquido', 'tierra', [PR, BO, CO], 5, true, { comida: 12 }, 0.5, 'Rápido y asustadizo.'),
  ciervo: A('Ciervo', 'ciervos', 'mamifero', 'bramido', 'tierra', [PR, BO], 3, true, { comida: 45, oro: 5 }, 1.4, 'Elegante, con grandes astas.'),
  lobo: A('Lobo', 'lobos', 'mamifero', 'aullido', 'tierra', [PR, BO, TU], 2, true, { comida: 30, oro: 12 }, 1.0, 'Caza en manada y aúlla a la luna.'),
  zorro: A('Zorro', 'zorros', 'mamifero', 'chasquido', 'tierra', [PR, BO, CO], 3, true, { comida: 15, oro: 10 }, 0.7, 'Listo y de cola frondosa.'),
  caballo_salvaje: A('Caballo salvaje', 'caballos salvajes', 'mamifero', 'relincho', 'tierra', [PR, SA], 2, true, { comida: 50 }, 1.5, 'Libre como el viento.'),
  bisonte: A('Bisonte', 'bisontes', 'mamifero', 'bramido', 'tierra', [PR], 2, true, { comida: 90, oro: 10 }, 1.6, 'Una mole peluda.'),
  jabali: A('Jabalí', 'jabalíes', 'mamifero', 'gruñido', 'tierra', [BO, SE], 3, true, { comida: 50, oro: 5 }, 1.0, 'Embiste si se le molesta.'),
  oso: A('Oso pardo', 'osos pardos', 'mamifero', 'gruñido', 'tierra', [BO, CO, MO], 1, true, { comida: 100, oro: 30 }, 1.6, 'Fuerte y hambriento.'),
  ardilla: A('Ardilla', 'ardillas', 'mamifero', 'chasquido', 'tierra', [BO], 4, true, { comida: 8 }, 0.4, 'Guarda bellotas para el invierno.'),
  buho: A('Búho', 'búhos', 'ave', 'ulular', 'aire', [BO, TU], 2, true, { comida: 10 }, 0.6, 'Vigila de noche.'),
  mariposa: A('Mariposa', 'mariposas', 'insecto', 'zumbido', 'aire', [PR, SE, BO], 4, false, null, 0.3, 'Colores sobre las flores.'),
  // ---- selva ----
  jaguar: A('Jaguar', 'jaguares', 'mamifero', 'gruñido', 'tierra', [SE], 1, true, { comida: 70, oro: 40 }, 1.2, 'Cazador silencioso de manchas.'),
  mono: A('Mono', 'monos', 'mamifero', 'chillido', 'tierra', [SE], 4, true, { comida: 20 }, 0.7, 'Salta de rama en rama.'),
  loro: A('Loro', 'loros', 'ave', 'trino', 'aire', [SE], 4, true, { comida: 8, oro: 8 }, 0.5, 'Repite lo que oye.'),
  tapir: A('Tapir', 'tapires', 'mamifero', 'chillido', 'tierra', [SE], 2, true, { comida: 60 }, 1.2, 'Tímido, con trompa corta.'),
  serpiente: A('Serpiente', 'serpientes', 'reptil', 'siseo', 'tierra', [SE, DE, CI], 3, true, { comida: 14 }, 0.9, 'Silba entre la maleza.'),
  rana: A('Rana', 'ranas', 'reptil', 'croar', 'tierra', [SE, CI], 4, true, { comida: 6 }, 0.3, 'Croa al caer la tarde.'),
  // ---- sabana ----
  cebra: A('Cebra', 'cebras', 'mamifero', 'relincho', 'tierra', [SA], 4, true, { comida: 60 }, 1.4, 'Rayas que confunden al enemigo.'),
  jirafa: A('Jirafa', 'jirafas', 'mamifero', 'bramido', 'tierra', [SA], 2, true, { comida: 90, oro: 15 }, 2.0, 'La más alta del mundo.'),
  leon: A('León', 'leones', 'mamifero', 'rugido', 'tierra', [SA], 1, true, { comida: 90, oro: 60 }, 1.5, 'El rey de la sabana.'),
  elefante: A('Elefante', 'elefantes', 'mamifero', 'bramido', 'tierra', [SA], 1, true, { comida: 150, oro: 80 }, 2.2, 'Colmillos de marfil.'),
  avestruz: A('Avestruz', 'avestruces', 'ave', 'graznido', 'tierra', [SA, DE], 2, true, { comida: 40, oro: 10 }, 1.3, 'No vuela, pero corre mucho.'),
  hiena: A('Hiena', 'hienas', 'mamifero', 'aullido', 'tierra', [SA], 2, true, { comida: 30 }, 1.0, 'Su risa pone los pelos de punta.'),
  antilope: A('Antílope', 'antílopes', 'mamifero', 'bramido', 'tierra', [SA], 4, true, { comida: 40 }, 1.2, 'Salta como un resorte.'),
  // ---- desierto ----
  camello: A('Camello', 'camellos', 'mamifero', 'bramido', 'tierra', [DE], 3, true, { comida: 70, oro: 20 }, 1.5, 'Cruza el desierto sin beber.'),
  escorpion: A('Escorpión', 'escorpiones', 'insecto', 'chasquido', 'tierra', [DE], 3, true, { comida: 6, oro: 6 }, 0.4, 'Cola con aguijón.'),
  buitre: A('Buitre', 'buitres', 'ave', 'graznido', 'aire', [DE, SA], 2, true, { comida: 15 }, 0.9, 'Da vueltas esperando.'),
  lagartija: A('Lagartija', 'lagartijas', 'reptil', 'chasquido', 'tierra', [DE, CO], 4, true, { comida: 4 }, 0.3, 'Toma el sol sobre las rocas.'),
  fenec: A('Zorro del desierto', 'zorros del desierto', 'mamifero', 'chasquido', 'tierra', [DE], 2, true, { comida: 12, oro: 10 }, 0.6, 'Orejas enormes.'),
  // ---- montaña ----
  cabra_montes: A('Cabra montés', 'cabras monteses', 'mamifero', 'balido', 'tierra', [CO, MO, CU], 4, true, { comida: 50 }, 1.0, 'Trepa por riscos imposibles.'),
  aguila: A('Águila', 'águilas', 'ave', 'chillido', 'aire', [MO, CU, CO], 3, true, { comida: 15, oro: 20 }, 1.0, 'Domina las cumbres.'),
  marmota: A('Marmota', 'marmotas', 'mamifero', 'chillido', 'tierra', [CO, MO], 3, true, { comida: 14 }, 0.5, 'Silba si ve peligro.'),
  condor: A('Cóndor', 'cóndores', 'ave', 'graznido', 'aire', [MO, CU], 1, true, { comida: 20, oro: 30 }, 1.3, 'Alas de tres metros.'),
  // ---- frío ----
  reno: A('Reno', 'renos', 'mamifero', 'bramido', 'tierra', [TU], 4, true, { comida: 55, oro: 5 }, 1.3, 'Astas enormes sobre la nieve.'),
  zorro_artico: A('Zorro ártico', 'zorros árticos', 'mamifero', 'chasquido', 'tierra', [TU], 3, true, { comida: 12, oro: 15 }, 0.6, 'Blanco como la nieve.'),
  mamut: A('Mamut', 'mamuts', 'mamifero', 'bramido', 'tierra', [TU], 1, true, { comida: 160, oro: 100 }, 2.3, 'Gigante peludo de la era del hielo.'),
  oso_polar: A('Oso polar', 'osos polares', 'mamifero', 'gruñido', 'tierra', [TU], 1, true, { comida: 110, oro: 40 }, 1.7, 'Rey del hielo.'),
  pinguino: A('Pingüino', 'pingüinos', 'ave', 'graznido', 'tierra', [TU, AR], 3, true, { comida: 10 }, 0.6, 'Camina como un caballero.'),
  // ---- ciénaga, costa y agua dulce ----
  cocodrilo: A('Cocodrilo', 'cocodrilos', 'reptil', 'siseo', 'tierra', [CI], 2, true, { comida: 80, oro: 50 }, 1.8, 'Acecha medio sumergido.'),
  garza: A('Garza', 'garzas', 'ave', 'graznido', 'tierra', [CI, AR], 3, true, { comida: 10 }, 0.9, 'Inmóvil en la orilla.'),
  libelula: A('Libélula', 'libélulas', 'insecto', 'zumbido', 'aire', [CI, SE], 4, false, null, 0.3, 'Destellos sobre el agua.'),
  cangrejo: A('Cangrejo', 'cangrejos', 'marino', 'chasquido', 'tierra', [AR], 5, true, { comida: 10 }, 0.4, 'Camina de lado.'),
  gaviota: A('Gaviota', 'gaviotas', 'ave', 'graznido', 'aire', [AR], 5, true, { comida: 6 }, 0.6, 'Siempre quiere tu comida.'),
  tortuga: A('Tortuga', 'tortugas', 'reptil', 'siseo', 'tierra', [AR], 2, true, { comida: 40, oro: 15 }, 0.8, 'Lenta y longeva.'),
  foca: A('Foca', 'focas', 'marino', 'bramido', 'tierra', [AR, TU], 2, true, { comida: 50, oro: 10 }, 1.1, 'Aplaude con las aletas.'),
  nutria: A('Nutria', 'nutrias', 'mamifero', 'chillido', 'agua', [LA, RI], 3, true, { comida: 14, oro: 12 }, 0.6, 'Juega con una piedra.'),
  castor: A('Castor', 'castores', 'mamifero', 'chapoteo', 'agua', [RI, LA], 2, true, { comida: 25, oro: 12 }, 0.7, 'Construye diques.'),
  pez: A('Pez', 'peces', 'marino', 'chapoteo', 'agua', [LA, RI, CT, PF], 6, true, { comida: 10 }, 0.5, 'Brilla bajo el agua.'),
  // ---- mar ----
  delfin: A('Delfín', 'delfines', 'marino', 'chillido', 'agua', [CT, PF], 3, false, null, 1.2, 'Salta junto a los barcos.'),
  ballena: A('Ballena', 'ballenas', 'marino', 'bramido', 'agua', [PF], 1, false, null, 3.0, 'Su canto se oye a leguas.'),
  tiburon: A('Tiburón', 'tiburones', 'marino', 'chapoteo', 'agua', [PF, CT], 2, true, { comida: 60, oro: 40 }, 1.6, 'Su aleta corta el agua.'),
  medusa: A('Medusa', 'medusas', 'marino', 'chapoteo', 'agua', [CT, PF], 3, false, null, 0.6, 'Flota y brilla.'),
  // ---- volcán y cuevas ----
  salamandra: A('Salamandra de fuego', 'salamandras de fuego', 'reptil', 'llama', 'tierra', [VO], 4, true, { comida: 10, oro: 25 }, 0.6, 'Vive sobre la lava.'),
  murcielago: A('Murciélago', 'murciélagos', 'mamifero', 'chillido', 'aire', [VO, CO, MO], 3, true, { comida: 5 }, 0.5, 'Sale al caer la noche.'),
  // ---- v1.3: más variedad ----
  tejon: A('Tejón', 'tejones', 'mamifero', 'gruñido', 'tierra', [BO, CO], 3, true, { comida: 25, oro: 5 }, 0.7, 'Cava madrigueras y no se deja.'),
  erizo: A('Erizo', 'erizos', 'mamifero', 'chasquido', 'tierra', [PR, BO], 4, true, { comida: 10 }, 0.4, 'Se hace una bola de pinchos.'),
  pavo_real: A('Pavo real', 'pavos reales', 'ave', 'chillido', 'tierra', [CO, SA, PR], 2, true, { comida: 20, oro: 20 }, 0.9, 'Abanico de plumas brillantes.'),
  flamenco: A('Flamenco', 'flamencos', 'ave', 'graznido', 'tierra', [CI, AR], 3, true, { comida: 14, oro: 10 }, 1.0, 'Rosa sobre una pata.'),
  cisne: A('Cisne', 'cisnes', 'ave', 'graznido', 'agua', [LA, RI], 3, true, { comida: 20, oro: 10 }, 1.0, 'Elegante en el agua.'),
  lince: A('Lince', 'linces', 'mamifero', 'maullido', 'tierra', [MO, BO, TU], 1.5, true, { comida: 35, oro: 25 }, 0.9, 'Cazador sigiloso de orejas con pincel.'),
  puma: A('Puma', 'pumas', 'mamifero', 'maullido', 'tierra', [MO, CO, DE], 1.5, true, { comida: 55, oro: 30 }, 1.1, 'Felino de las rocas.'),
  coyote: A('Coyote', 'coyotes', 'mamifero', 'aullido', 'tierra', [DE, SA, PR], 3, true, { comida: 25, oro: 10 }, 0.9, 'Aúlla al atardecer.'),
  nu: A('Ñu', 'ñus', 'mamifero', 'bramido', 'tierra', [SA], 3, true, { comida: 70, oro: 5 }, 1.4, 'Migra en grandes manadas.'),
  rinoceronte: A('Rinoceronte', 'rinocerontes', 'mamifero', 'bramido', 'tierra', [SA], 1, true, { comida: 120, oro: 60 }, 2.0, 'Cuerno y coraza.'),
  hipopotamo: A('Hipopótamo', 'hipopótamos', 'mamifero', 'gruñido', 'agua', [RI, LA], 2, true, { comida: 110, oro: 30 }, 1.8, 'Pasa el día en el agua.'),
  gorila: A('Gorila', 'gorilas', 'mamifero', 'gruñido', 'tierra', [SE], 1.5, true, { comida: 80, oro: 25 }, 1.4, 'Fuerte y tranquilo.'),
  panda: A('Panda', 'pandas', 'mamifero', 'gruñido', 'tierra', [BO, MO], 1, true, { comida: 70, oro: 45 }, 1.3, 'Blanco, negro y siempre masticando.'),
  canguro: A('Canguro', 'canguros', 'mamifero', 'chasquido', 'tierra', [SA, DE, PR], 2, true, { comida: 55, oro: 10 }, 1.3, 'Salta con la cría en la bolsa.'),
  lemur: A('Lémur', 'lémures', 'mamifero', 'chillido', 'tierra', [SE], 3, true, { comida: 12, oro: 15 }, 0.6, 'Cola a rayas.'),
  suricata: A('Suricata', 'suricatas', 'mamifero', 'chasquido', 'tierra', [DE, SA], 3, true, { comida: 8 }, 0.5, 'Centinela de pie.'),
  armadillo: A('Armadillo', 'armadillos', 'mamifero', 'chasquido', 'tierra', [DE, SA], 2, true, { comida: 20, oro: 10 }, 0.6, 'Con coraza de placas.'),
  perezoso: A('Perezoso', 'perezosos', 'mamifero', 'chillido', 'tierra', [SE], 2, false, { comida: 20 }, 0.8, 'Tarda una hora en cruzar el camino.'),
  tucan: A('Tucán', 'tucanes', 'ave', 'trino', 'aire', [SE], 3, true, { comida: 8, oro: 12 }, 0.6, 'Gran pico naranja.'),
  colibri: A('Colibrí', 'colibríes', 'ave', 'zumbido', 'aire', [SE, PR, SA], 4, false, null, 0.3, 'Liba flores sin posarse.'),
  pavo: A('Pavo', 'pavos', 'ave', 'cloqueo', 'tierra', [BO, PR], 3, true, { comida: 30 }, 0.9, 'Buen botín para el banquete.'),
  mapache: A('Mapache', 'mapaches', 'mamifero', 'chasquido', 'tierra', [BO, CI], 3, true, { comida: 15, oro: 8 }, 0.6, 'Antifaz y manos hábiles.'),
  alce: A('Alce', 'alces', 'mamifero', 'bramido', 'tierra', [TU, BO], 2, true, { comida: 100, oro: 15 }, 1.9, 'Enormes astas palmeadas.'),
  yak: A('Yak', 'yaks', 'mamifero', 'mugido', 'tierra', [MO, TU], 2, true, { comida: 90, oro: 10 }, 1.5, 'Peludo de alta montaña.'),
  llama: A('Llama', 'llamas', 'mamifero', 'balido', 'tierra', [MO, CO], 3, true, { comida: 50, oro: 10 }, 1.3, 'Carga y escupe.'),
  luciernaga: A('Luciérnaga', 'luciérnagas', 'insecto', 'zumbido', 'aire', [BO, CI, SE], 4, false, null, 0.2, 'Lucecitas en la noche.'),
  abeja: A('Abeja', 'abejas', 'insecto', 'zumbido', 'aire', [PR, BO, SA], 4, false, null, 0.2, 'Fabrica miel.'),
  escarabajo: A('Escarabajo', 'escarabajos', 'insecto', 'chasquido', 'tierra', [DE, SA, CO], 4, true, { comida: 3 }, 0.3, 'Rueda bolas más grandes que él.'),
  // v1.4: fauna propia de los biomas nuevos
  gloton: A('Glotón', 'glotones', 'mamifero', 'gruñido', 'tierra', [T.TAIGA], 1.4, true, { comida: 25, oro: 18 }, 0.8, 'Esquivo y feroz: su piel vale oro.'),
  saiga: A('Saiga', 'saigas', 'mamifero', 'balido', 'tierra', [T.ESTEPA], 5, true, { comida: 35 }, 1.0, 'Nariz hinchada, patas veloces: corre por la estepa.'),
  perro_pradera: A('Perro de la pradera', 'perros de la pradera', 'mamifero', 'chillido', 'tierra', [T.ESTEPA], 6, true, { comida: 8 }, 0.4, 'Vigía de su madriguera: ladra al peligro.'),
  ibis: A('Ibis escarlata', 'ibis escarlatas', 'ave', 'graznido', 'tierra', [T.MANGLAR], 4, true, { comida: 10, oro: 4 }, 0.8, 'Rojo como una llama entre las raíces.'),
  pez_fango: A('Pez del fango', 'peces del fango', 'marino', 'chasquido', 'tierra', [T.MANGLAR], 5, true, { comida: 6 }, 0.3, 'Sale del agua y trepa a las raíces.'),
  lagarto_cornudo: A('Lagarto cornudo', 'lagartos cornudos', 'reptil', 'siseo', 'tierra', [T.TIERRAS_ROJAS], 4, true, { comida: 12, oro: 6 }, 0.4, 'Se camufla entre la roca roja.'),
  chacal: A('Chacal', 'chacales', 'mamifero', 'aullido', 'tierra', [T.TIERRAS_ROJAS], 3, true, { comida: 28, oro: 8 }, 0.9, 'Merodea por las tierras rojas al anochecer.'),
  caracol: A('Caracol', 'caracoles', 'insecto', 'chasquido', 'tierra', [BO, CI, PR], 4, false, { comida: 4 }, 0.3, 'Despacito.'),
  // ---- v1.11: 100 animales nuevos ----
  gamo: A('Gamo', 'gamos', 'mamifero', 'bramido', 'tierra', [PR,BO], 3, true, { comida: 40, oro: 5 }, 1.3, 'Lunares blancos en el lomo.'),
  liebre: A('Liebre', 'liebres', 'mamifero', 'chasquido', 'tierra', [PR,T.ESTEPA], 5, true, { comida: 14 }, 0.5, 'Más rápida que el conejo.'),
  topo: A('Topo', 'topos', 'mamifero', 'chasquido', 'tierra', [PR,BO], 3, true, { comida: 5 }, 0.3, 'Casi ciego, cava sin parar.'),
  armino: A('Armiño', 'armiños', 'mamifero', 'chasquido', 'tierra', [TU,T.TAIGA], 3, true, { comida: 8, oro: 15 }, 0.4, 'Blanco en invierno, con la punta de la cola negra.'),
  raton: A('Ratón de campo', 'ratones de campo', 'mamifero', 'chillido', 'tierra', [PR,T.ESTEPA], 5, true, { comida: 2 }, 0.2, 'Corre entre el trigo.'),
  oso_negro: A('Oso negro', 'osos negros', 'mamifero', 'gruñido', 'tierra', [BO,T.TAIGA], 1, true, { comida: 90, oro: 25 }, 1.5, 'Trepa a los árboles por miel.'),
  lobo_blanco: A('Lobo blanco', 'lobos blancos', 'mamifero', 'aullido', 'tierra', [TU,T.TAIGA], 2, true, { comida: 30, oro: 20 }, 1.0, 'Fantasma de la nieve.'),
  dingo: A('Dingo', 'dingos', 'mamifero', 'aullido', 'tierra', [DE,T.TIERRAS_ROJAS], 3, true, { comida: 25, oro: 8 }, 0.9, 'Perro salvaje del desierto rojo.'),
  licaon: A('Licaón', 'licaones', 'mamifero', 'ladrido', 'tierra', [SA], 2, true, { comida: 25, oro: 12 }, 0.9, 'Perro pintado de la sabana.'),
  tigre: A('Tigre', 'tigres', 'mamifero', 'rugido', 'tierra', [SE,BO], 1, true, { comida: 90, oro: 60 }, 1.6, 'El gran gato a rayas.'),
  leopardo: A('Leopardo', 'leopardos', 'mamifero', 'gruñido', 'tierra', [SA,SE], 1.2, true, { comida: 60, oro: 40 }, 1.2, 'Sube sus presas a los árboles.'),
  guepardo: A('Guepardo', 'guepardos', 'mamifero', 'gruñido', 'tierra', [SA], 1.2, true, { comida: 50, oro: 40 }, 1.2, 'El más rápido de la tierra.'),
  leopardo_nieves: A('Leopardo de las nieves', 'leopardos de las nieves', 'mamifero', 'gruñido', 'tierra', [MO,CU], 0.8, true, { comida: 50, oro: 70 }, 1.2, 'Fantasma de las cumbres.'),
  ocelote: A('Ocelote', 'ocelotes', 'mamifero', 'maullido', 'tierra', [SE], 2, true, { comida: 20, oro: 25 }, 0.8, 'Manchas como joyas.'),
  caracal: A('Caracal', 'caracales', 'mamifero', 'maullido', 'tierra', [DE,SA], 1.5, true, { comida: 20, oro: 20 }, 0.8, 'Salta para cazar pájaros al vuelo.'),
  gacela: A('Gacela', 'gacelas', 'mamifero', 'bramido', 'tierra', [SA,DE], 4, true, { comida: 35 }, 1.1, 'Brinca sin esfuerzo.'),
  kudu: A('Kudú', 'kudús', 'mamifero', 'bramido', 'tierra', [SA], 2, true, { comida: 70, oro: 10 }, 1.5, 'Cuernos en espiral.'),
  bufalo: A('Búfalo cafre', 'búfalos cafres', 'mamifero', 'mugido', 'tierra', [SA,CI], 2, true, { comida: 120, oro: 20 }, 1.8, 'Nunca anda solo.'),
  bufalo_agua: A('Búfalo de agua', 'búfalos de agua', 'mamifero', 'mugido', 'tierra', [CI,T.MANGLAR], 2, true, { comida: 110, oro: 15 }, 1.8, 'Se baña en el barro.'),
  buey_almizclero: A('Buey almizclero', 'bueyes almizcleros', 'mamifero', 'mugido', 'tierra', [TU], 2, true, { comida: 100, oro: 20 }, 1.7, 'Abrigo larguísimo.'),
  oryx: A('Órix', 'órix', 'mamifero', 'bramido', 'tierra', [DE], 2, true, { comida: 60, oro: 15 }, 1.4, 'Cuernos como lanzas.'),
  dromedario: A('Dromedario', 'dromedarios', 'mamifero', 'bramido', 'tierra', [DE,T.TIERRAS_ROJAS], 2, true, { comida: 70, oro: 15 }, 1.5, 'Una sola joroba.'),
  vicuna: A('Vicuña', 'vicuñas', 'mamifero', 'balido', 'tierra', [MO,CU], 3, true, { comida: 35, oro: 20 }, 1.1, 'Lana más fina que la seda.'),
  rebeco: A('Rebeco', 'rebecos', 'mamifero', 'balido', 'tierra', [MO,CU], 3, true, { comida: 35, oro: 10 }, 1.1, 'Salta de risco en risco.'),
  okapi: A('Okapi', 'okapis', 'mamifero', 'bramido', 'tierra', [SE], 1, true, { comida: 70, oro: 35 }, 1.4, 'Primo secreto de la jirafa.'),
  jabali_verrugoso: A('Facóquero', 'facóqueros', 'mamifero', 'gruñido', 'tierra', [SA], 3, true, { comida: 45, oro: 5 }, 1.0, 'Corre con la cola tiesa.'),
  hormiguero: A('Oso hormiguero', 'osos hormigueros', 'mamifero', 'chasquido', 'tierra', [SA,SE], 1.5, true, { comida: 40, oro: 15 }, 1.3, 'Lengua de medio metro.'),
  capibara: A('Capibara', 'capibaras', 'mamifero', 'chillido', 'tierra', [CI,RI,SE], 3, true, { comida: 35 }, 1.0, 'El roedor más grande: amigo de todos.'),
  puercoespin: A('Puercoespín', 'puercoespines', 'mamifero', 'chasquido', 'tierra', [BO,DE], 2, true, { comida: 15, oro: 10 }, 0.6, 'Púas que no se tocan.'),
  koala: A('Koala', 'koalas', 'mamifero', 'gruñido', 'tierra', [BO,SA], 1.5, false, { comida: 20, oro: 25 }, 0.7, 'Duerme 20 horas al día.'),
  ornitorrinco: A('Ornitorrinco', 'ornitorrincos', 'mamifero', 'chapoteo', 'agua', [RI,LA], 1, true, { comida: 15, oro: 40 }, 0.6, 'Pico de pato y pone huevos.'),
  chimpance: A('Chimpancé', 'chimpancés', 'mamifero', 'chillido', 'tierra', [SE], 2, true, { comida: 40, oro: 20 }, 1.0, 'Usa palos como herramientas.'),
  orangutan: A('Orangután', 'orangutanes', 'mamifero', 'chillido', 'tierra', [SE,T.MANGLAR], 1.2, true, { comida: 60, oro: 30 }, 1.2, 'Hombre del bosque, de pelo naranja.'),
  mandril: A('Mandril', 'mandriles', 'mamifero', 'chillido', 'tierra', [SE,SA], 1.5, true, { comida: 35, oro: 20 }, 1.0, 'Cara de colores vivos.'),
  murcielago_frutero: A('Zorro volador', 'zorros voladores', 'mamifero', 'chillido', 'aire', [SE,T.MANGLAR], 3, true, { comida: 6, oro: 4 }, 0.6, 'Murciélago gigante que come fruta.'),
  iguana: A('Iguana', 'iguanas', 'reptil', 'siseo', 'tierra', [SE,AR], 3, true, { comida: 14, oro: 6 }, 0.6, 'Toma el sol en las ramas.'),
  camaleon: A('Camaleón', 'camaleones', 'reptil', 'siseo', 'tierra', [SE], 2, true, { comida: 6, oro: 15 }, 0.4, 'Cambia de color.'),
  dragon_komodo: A('Dragón de Komodo', 'dragones de Komodo', 'reptil', 'siseo', 'tierra', [SA,AR], 0.8, true, { comida: 70, oro: 50 }, 1.8, 'El lagarto más grande del mundo.'),
  monstruo_gila: A('Monstruo de Gila', 'monstruos de Gila', 'reptil', 'siseo', 'tierra', [DE,T.TIERRAS_ROJAS], 2, true, { comida: 10, oro: 20 }, 0.5, 'Lagarto de manchas naranjas.'),
  caiman: A('Caimán', 'caimanes', 'reptil', 'siseo', 'tierra', [CI,T.MANGLAR,RI], 1.5, true, { comida: 60, oro: 40 }, 1.6, 'Primo pequeño del cocodrilo.'),
  tortuga_gigante: A('Tortuga gigante', 'tortugas gigantes', 'reptil', 'siseo', 'tierra', [AR,SA], 0.8, false, { comida: 80, oro: 40 }, 1.5, 'Vive más de 150 años.'),
  cobra: A('Cobra', 'cobras', 'reptil', 'siseo', 'tierra', [SE,SA,DE], 2, true, { comida: 12, oro: 15 }, 0.9, 'Abre su capucha y sisea.'),
  cascabel: A('Serpiente de cascabel', 'serpientes de cascabel', 'reptil', 'siseo', 'tierra', [DE,T.TIERRAS_ROJAS], 3, true, { comida: 10, oro: 12 }, 0.8, 'Avisa antes de morder.'),
  piton: A('Pitón', 'pitones', 'reptil', 'siseo', 'tierra', [SE,T.MANGLAR], 1.5, true, { comida: 30, oro: 25 }, 1.4, 'Abraza muy, muy fuerte.'),
  anaconda: A('Anaconda', 'anacondas', 'reptil', 'siseo', 'agua', [RI,LA], 1, true, { comida: 40, oro: 30 }, 1.6, 'La serpiente más pesada.'),
  vibora_nieve: A('Víbora de hielo', 'víboras de hielo', 'reptil', 'siseo', 'tierra', [TU,CU], 1.5, true, { comida: 8, oro: 25 }, 0.6, 'Escamas frías como el cristal.'),
  sapo: A('Sapo', 'sapos', 'reptil', 'croar', 'tierra', [CI,PR,BO], 4, true, { comida: 4 }, 0.3, 'Verrugoso pero inofensivo.'),
  rana_dardo: A('Rana dardo', 'ranas dardo', 'reptil', 'croar', 'tierra', [SE], 3, true, null, 0.2, 'Tan bonita como venenosa: no se caza.'),
  ajolote: A('Ajolote', 'ajolotes', 'reptil', 'chapoteo', 'agua', [LA,RI], 2, true, { comida: 4, oro: 20 }, 0.3, 'Siempre sonríe y le vuelven a crecer las patas.'),
  petirrojo: A('Petirrojo', 'petirrojos', 'ave', 'trino', 'aire', [BO,PR], 5, true, null, 0.3, 'Pecho rojo, canto alegre.'),
  cuervo: A('Cuervo', 'cuervos', 'ave', 'graznido', 'aire', [BO,MO,TU,PR], 4, true, { comida: 4 }, 0.5, 'Listo como un consejero.'),
  pajaro_carpintero: A('Pájaro carpintero', 'pájaros carpinteros', 'ave', 'chasquido', 'aire', [BO,T.TAIGA], 3, true, { comida: 3 }, 0.3, 'Toc, toc, toc en los troncos.'),
  martin_pescador: A('Martín pescador', 'martines pescadores', 'ave', 'trino', 'aire', [RI,LA], 3, true, { comida: 3, oro: 6 }, 0.3, 'Un rayo azul sobre el río.'),
  halcon: A('Halcón', 'halcones', 'ave', 'chillido', 'aire', [CO,MO,PR,T.ESTEPA], 2, true, { comida: 10, oro: 20 }, 0.8, 'El ave más veloz en picado.'),
  quebrantahuesos: A('Quebrantahuesos', 'quebrantahuesos', 'ave', 'chillido', 'aire', [CU,MO], 0.8, true, { comida: 15, oro: 40 }, 1.2, 'Suelta huesos desde lo alto para romperlos.'),
  lechuza: A('Lechuza', 'lechuzas', 'ave', 'ulular', 'aire', [PR,BO,CO], 2, true, { comida: 8, oro: 5 }, 0.5, 'Cara de corazón y vuelo silencioso.'),
  buho_nival: A('Búho nival', 'búhos nivales', 'ave', 'ulular', 'aire', [TU], 2, true, { comida: 10, oro: 15 }, 0.6, 'Blanco como la ventisca.'),
  grulla: A('Grulla', 'grullas', 'ave', 'graznido', 'aire', [CI,PR,T.ESTEPA], 2, true, { comida: 20, oro: 10 }, 1.2, 'Baila para cortejar.'),
  ciguena: A('Cigüeña', 'cigüeñas', 'ave', 'chasquido', 'tierra', [PR,CI], 3, true, { comida: 15, oro: 5 }, 1.1, 'Anida en los campanarios.'),
  pelicano: A('Pelícano', 'pelícanos', 'ave', 'graznido', 'tierra', [AR,CI,T.MANGLAR], 2, true, { comida: 20, oro: 8 }, 1.2, 'Pesca con una bolsa en el pico.'),
  marabu: A('Marabú', 'marabúes', 'ave', 'chasquido', 'tierra', [SA,CI], 2, true, { comida: 15 }, 1.2, 'Feo pero útil: limpia la sabana.'),
  avutarda: A('Avutarda', 'avutardas', 'ave', 'graznido', 'tierra', [T.ESTEPA,PR], 2, true, { comida: 35, oro: 10 }, 1.0, 'El ave voladora más pesada.'),
  faisan: A('Faisán', 'faisanes', 'ave', 'cacareo', 'tierra', [PR,BO], 3, true, { comida: 20, oro: 8 }, 0.8, 'Plumas de cobre y esmeralda.'),
  kiwi: A('Kiwi', 'kiwis', 'ave', 'trino', 'tierra', [BO,SE], 1.5, true, { comida: 10, oro: 25 }, 0.4, 'No vuela y huele con el pico.'),
  emu: A('Emú', 'emús', 'ave', 'graznido', 'tierra', [SA,DE,T.TIERRAS_ROJAS], 2, true, { comida: 35, oro: 10 }, 1.3, 'Corre a 50 por hora.'),
  casuario: A('Casuario', 'casuarios', 'ave', 'bramido', 'tierra', [SE], 1, true, { comida: 40, oro: 30 }, 1.3, 'Casco en la cabeza y garras de cuidado.'),
  pinguino_emperador: A('Pingüino emperador', 'pingüinos emperador', 'ave', 'graznido', 'tierra', [TU], 2, true, { comida: 20, oro: 15 }, 0.8, 'El más grande y elegante.'),
  frailecillo: A('Frailecillo', 'frailecillos', 'ave', 'graznido', 'tierra', [AR,TU], 3, true, { comida: 6, oro: 8 }, 0.4, 'Pico de payaso.'),
  pato_mandarin: A('Pato mandarín', 'patos mandarines', 'ave', 'cuac', 'agua', [LA,RI], 3, true, { comida: 8, oro: 15 }, 0.5, 'El pato más colorido.'),
  albatros: A('Albatros', 'albatros', 'ave', 'graznido', 'aire', [CT,PF], 2, true, null, 1.2, 'Vuela meses sin tocar tierra.'),
  salmon: A('Salmón', 'salmones', 'marino', 'chapoteo', 'agua', [RI,LA], 4, true, { comida: 18, oro: 5 }, 0.6, 'Remonta los ríos saltando.'),
  pirana: A('Piraña', 'pirañas', 'marino', 'chapoteo', 'agua', [RI], 3, true, { comida: 8, oro: 6 }, 0.4, 'Dientes como cuchillas.'),
  pez_globo: A('Pez globo', 'peces globo', 'marino', 'chapoteo', 'agua', [CT], 3, true, null, 0.4, 'Se hincha como una pelota.'),
  pez_espada: A('Pez espada', 'peces espada', 'marino', 'chapoteo', 'agua', [PF], 1.5, true, { comida: 60, oro: 25 }, 1.6, 'Una espada por nariz.'),
  manta: A('Manta raya', 'mantas rayas', 'marino', 'chapoteo', 'agua', [CT,PF], 1.5, false, null, 2.0, 'Vuela bajo el agua.'),
  pulpo: A('Pulpo', 'pulpos', 'marino', 'chapoteo', 'agua', [CT], 3, true, { comida: 15, oro: 10 }, 0.6, 'Ocho brazos y mucha astucia.'),
  calamar_gigante: A('Calamar gigante', 'calamares gigantes', 'marino', 'chapoteo', 'agua', [PF], 0.6, true, { comida: 60, oro: 50 }, 2.0, 'Vive en lo más hondo del mar.'),
  orca: A('Orca', 'orcas', 'marino', 'chillido', 'agua', [PF,CT], 1, false, null, 2.5, 'La reina de los mares.'),
  narval: A('Narval', 'narvales', 'marino', 'canto', 'agua', [PF], 0.8, false, null, 1.8, 'Unicornio del mar helado.'),
  morsa: A('Morsa', 'morsas', 'marino', 'bramido', 'tierra', [TU,AR], 1.5, true, { comida: 90, oro: 30 }, 1.6, 'Colmillos para trepar al hielo.'),
  nutria_marina: A('Nutria marina', 'nutrias marinas', 'mamifero', 'chillido', 'agua', [CT], 3, true, { comida: 14, oro: 15 }, 0.6, 'Duerme flotando de la mano.'),
  caballito_mar: A('Caballito de mar', 'caballitos de mar', 'marino', 'chapoteo', 'agua', [CT], 3, false, null, 0.2, 'El papá lleva a las crías.'),
  langosta: A('Langosta', 'langostas', 'marino', 'chasquido', 'tierra', [AR], 3, true, { comida: 15, oro: 15 }, 0.5, 'Pinzas y armadura roja.'),
  mariposa_monarca: A('Mariposa monarca', 'mariposas monarca', 'insecto', 'zumbido', 'aire', [PR,SA], 4, false, null, 0.3, 'Viaja miles de leguas.'),
  mariposa_azul: A('Mariposa morfo', 'mariposas morfo', 'insecto', 'zumbido', 'aire', [SE], 4, false, null, 0.3, 'Azul metálico que deslumbra.'),
  polilla_luna: A('Polilla lunar', 'polillas lunares', 'insecto', 'zumbido', 'aire', [BO,T.TAIGA], 3, false, null, 0.3, 'Sale con la luna llena.'),
  avispa: A('Avispa', 'avispas', 'insecto', 'zumbido', 'aire', [PR,BO,SA], 4, false, null, 0.2, 'Mejor no molestarla.'),
  mantis: A('Mantis religiosa', 'mantis religiosas', 'insecto', 'chasquido', 'tierra', [PR,SE,SA], 3, false, null, 0.2, 'Reza antes de cazar.'),
  saltamontes: A('Saltamontes', 'saltamontes', 'insecto', 'chasquido', 'tierra', [PR,T.ESTEPA,SA], 5, false, null, 0.2, 'Salta veinte veces su tamaño.'),
  hormiga_roja: A('Hormiga gigante', 'hormigas gigantes', 'insecto', 'chasquido', 'tierra', [SE,T.TIERRAS_ROJAS], 3, true, { comida: 3, oro: 2 }, 0.3, 'Trabaja sin descanso.'),
  tarantula: A('Tarántula', 'tarántulas', 'insecto', 'chasquido', 'tierra', [SE,DE], 2, true, { comida: 4, oro: 10 }, 0.3, 'Peluda pero tímida.'),
  grifo_menor: A('Grifillo', 'grifillos', 'ave', 'chillido', 'aire', [MO,CU], 0.4, true, { comida: 25, oro: 90 }, 1.2, 'Cría de grifo: medio águila, medio león.'),
  salamandra_hielo: A('Salamandra de escarcha', 'salamandras de escarcha', 'reptil', 'cristal', 'tierra', [TU,T.GLACIAR], 2, true, { comida: 8, oro: 30 }, 0.5, 'Deja huellas de escarcha.'),
  escarabajo_vapor: A('Escarabajo de vapor', 'escarabajos de vapor', 'insecto', 'zumbido', 'tierra', [VO,T.TIERRAS_ROJAS], 1, true, { comida: 5, oro: 40 }, 0.3, 'Caparazón de latón que echa humo.'),
  polilla_eter: A('Polilla de éter', 'polillas de éter', 'insecto', 'cristal', 'aire', [BO,CU,SE], 0.6, false, null, 0.3, 'Brilla con la luz de los cristales.'),
  lagarto_cristal: A('Lagarto de cristal', 'lagartos de cristal', 'reptil', 'cristal', 'tierra', [MO,CU,VO], 0.6, true, { comida: 6, oro: 60 }, 0.5, 'Sus escamas son gemas.'),
  fenix_menor: A('Pájaro de fuego', 'pájaros de fuego', 'ave', 'llama', 'aire', [VO,DE], 0.4, true, null, 0.6, 'Arde sin quemarse.'),
  basilisco: A('Basilisco joven', 'basiliscos jóvenes', 'reptil', 'siseo', 'tierra', [DE,CI], 0.4, true, { comida: 20, oro: 80 }, 1.0, 'No le mires a los ojos.'),
  unicornio: A('Unicornio', 'unicornios', 'mamifero', 'relincho', 'tierra', [BO,PR,T.PRADO_UNICORNIO], 0.15, true, null, 1.5, 'Muy raro: dicen que trae suerte. No se caza.'),
  // v0.99.332: el prado de los unicornios (Z5) es el único sitio con manadas de unicornios y pegasos juntos
  pegaso: A('Pegaso', 'pegasos', 'mamifero', 'relincho', 'tierra', [T.PRADO_UNICORNIO], 0.15, true, null, 1.5, 'Caballo blanco con alas de plumas. Solo vive en el Prado de los unicornios. No se caza.'),
  sapo_trueno: A('Sapo trueno', 'sapos trueno', 'reptil', 'trueno', 'tierra', [CI,T.MANGLAR], 1, true, { comida: 8, oro: 30 }, 0.4, 'Croa y retumba el cielo.'),
  // ---- v0.99.66: 16 animales más ----
  corzo: A('Corzo', 'corzos', 'mamifero', 'bramido', 'tierra', [BO, PR], 3, true, { comida: 30, oro: 4 }, 1.0, 'Pequeño ciervo que ladra si se asusta.'),
  comadreja: A('Comadreja', 'comadrejas', 'mamifero', 'chasquido', 'tierra', [PR, BO, CO], 3, true, { comida: 5, oro: 6 }, 0.4, 'Pequeña, rápida y feroz.'),
  mofeta: A('Mofeta', 'mofetas', 'mamifero', 'siseo', 'tierra', [BO, PR], 2, true, { comida: 6, oro: 4 }, 0.5, 'Mejor no asustarla.'),
  gineta: A('Gineta', 'ginetas', 'mamifero', 'maullido', 'tierra', [BO, SE], 2, true, { comida: 6, oro: 10 }, 0.6, 'Manchada y de cola anillada.'),
  coati: A('Coatí', 'coatíes', 'mamifero', 'chasquido', 'tierra', [SE], 3, true, { comida: 10, oro: 4 }, 0.6, 'Hocico largo y cola tiesa.'),
  quokka: A('Quokka', 'quokkas', 'mamifero', 'chasquido', 'tierra', [SA, PR], 2, true, { comida: 8 }, 0.5, 'Siempre parece sonreír.'),
  wombat: A('Wombat', 'wombats', 'mamifero', 'gruñido', 'tierra', [SA, CO], 2, true, { comida: 25 }, 0.9, 'Un tonel peludo que cava madrigueras.'),
  lagarto_ocelado: A('Lagarto ocelado', 'lagartos ocelados', 'reptil', 'siseo', 'tierra', [DE, CO, PR], 3, true, { comida: 6, oro: 6 }, 0.6, 'Verde con ocelos azules.'),
  abubilla: A('Abubilla', 'abubillas', 'ave', 'canto', 'aire', [PR, SA], 3, true, { comida: 4 }, 0.4, 'Cresta en abanico: «up-up-up».'),
  urogallo: A('Urogallo', 'urogallos', 'ave', 'cloqueo', 'tierra', [BO, TU], 2, true, { comida: 20, oro: 8 }, 0.8, 'El gallo del bosque, raro y orgulloso.'),
  perdiz: A('Perdiz', 'perdices', 'ave', 'cacareo', 'tierra', [PR, CO, DE], 4, true, { comida: 10 }, 0.5, 'Sale en bandada de entre la hierba.'),
  codorniz: A('Codorniz', 'codornices', 'ave', 'trino', 'tierra', [PR, SA], 4, true, { comida: 5 }, 0.3, 'Diminuta y escondidiza.'),
  ciervo_cristal: A('Ciervo de cristal', 'ciervos de cristal', 'mamifero', 'cristal', 'tierra', [T.CRISTALES, T.BOSQUE_ARCANO], 2, true, { comida: 40, oro: 60 }, 1.4, 'Astas de cristal arcano que tintinean.'),
  lobo_eter: A('Lobo de éter', 'lobos de éter', 'mamifero', 'aullido', 'tierra', [T.BOSQUE_ARCANO, T.CRISTALES], 2, true, { comida: 30, oro: 45 }, 1.1, 'Su pelaje brilla azul de noche.'),
  jabali_vapor: A('Jabalí de vapor', 'jabalíes de vapor', 'mamifero', 'gruñido', 'tierra', [T.CHATARRAL, T.CENIZA], 2, true, { comida: 40, oro: 30 }, 1.1, 'Le salen bufidos de vapor de los colmillos de latón.'),
  tortuga_laton: A('Tortuga de latón', 'tortugas de latón', 'reptil', 'chasquido', 'tierra', [T.CHATARRAL, T.BREA], 2, false, { comida: 20, oro: 50 }, 0.9, 'Caparazón de placas remachadas.'),
} satisfies Record<string, DefFauna>;
export type IdFauna = keyof typeof FAUNA;
export const IDS_FAUNA = Object.keys(FAUNA) as IdFauna[];
/** Animales de granja, en el orden en que van llegando a tus granjas. */
export const ANIMALES_GRANJA: IdFauna[] = ['gallina', 'oveja', 'vaca', 'cerdo', 'cabra', 'pato', 'caballo', 'gallo', 'burro', 'ganso', 'perro', 'gato'];
/** v0.99.64: todo el ganado (el de la granja de siempre + el que solo vive en las granjas ganaderas). */
export const GANADO: IdFauna[] = [...ANIMALES_GRANJA, 'buey', 'conejo_casero', 'pavo_casero', 'alpaca'];
export const SALVAJES = IDS_FAUNA.filter((id) => FAUNA[id].terreno.length > 0);

// ---------------- Granja: cuántos animales y qué dan ----------------
/** Lo que da cada animal de granja por minuto (la eficiencia del edificio ya cuenta aparte). */
export const PRODUCE_GRANJA: Partial<Record<IdFauna, { comida?: number; oro?: number; defensa?: number }>> = {
  gallina: { comida: 0.5 }, gallo: { comida: 0.2 }, pato: { comida: 0.5 }, ganso: { comida: 0.5, defensa: 1 },
  oveja: { comida: 0.5, oro: 0.4 }, cabra: { comida: 0.8 }, cerdo: { comida: 1 }, vaca: { comida: 1.4 },
  caballo: { oro: 0.5 }, burro: { oro: 0.3, comida: 0.2 }, perro: { defensa: 3 }, gato: { oro: 0.3 },
  buey: { comida: 1.2, oro: 0.4 }, conejo_casero: { comida: 0.7 }, pavo_casero: { comida: 0.9 }, alpaca: { oro: 0.9 },
};
export const MAX_ANIMALES_GRANJA = 12;
/** Animales que tiene una granja de ese nivel y era: 2 de base, +2 por nivel y +1 por era. */
export const numAnimales = (nivel: number, era: number) => Math.min(MAX_ANIMALES_GRANJA, 2 + 2 * (nivel - 1) + (era - 1));
/** Los animales de una granja (siempre los mismos para la misma granja: id estable). */
export function animalesDe(idEdificio: number, nivel: number, era: number): IdFauna[] {
  const n = numAnimales(nivel, era);
  // se baraja el orden de llegada un poco por granja para que no todas tengan lo mismo
  const lista = ANIMALES_GRANJA.slice(0, Math.min(ANIMALES_GRANJA.length, 3 + n));
  return lista
    .map((id, i) => ({ id, k: azar(idEdificio, i, 8801) + (i < 3 ? -1 : 0) }))
    .sort((a, b) => a.k - b.k)
    .slice(0, n)
    .map((a) => a.id);
}
export interface Ganaderia { comida: number; oro: number; defensa: number; animales: number }
/** Lo que dan todos los animales de tus granjas terminadas (por minuto; la defensa es fija). */
export function ganaderia(granjas: { id: number; nivel: number }[], era: number): Ganaderia {
  const g: Ganaderia = { comida: 0, oro: 0, defensa: 0, animales: 0 };
  for (const b of granjas) for (const id of animalesDe(b.id, b.nivel, era)) {
    const p = PRODUCE_GRANJA[id];
    g.animales++;
    if (!p) continue;
    g.comida += p.comida ?? 0; g.oro += p.oro ?? 0; g.defensa += p.defensa ?? 0;
  }
  return g;
}

// ---------------- Paseo (posición a partir de la hora) ----------------
export interface Paseo { x: number; y: number; flip: boolean; mueve: boolean; /** hacia dónde va */ dx: number; dy: number }
/** Posición de un animal que pasea alrededor de (hx, hy) con un radio: sin estado, solo hora + semilla. */
export function paseo(hx: number, hy: number, semilla: number, ms: number, radio: number, ritmo = 1): Paseo {
  // el tiempo del paseo no corre siempre igual: va frenando hasta pararse, descansa y vuelve a arrancar (antes se paraban las patas pero el cuerpo seguía resbalando)
  const t0 = (ms / 1000) * 0.13 * ritmo, w = 1.7, fase = t0 * w + semilla, t = t0 - Math.sin(fase) / w, anda = 1 - Math.cos(fase);
  const f1 = 0.6 + azar(semilla, 1, 8811) * 0.9, f2 = 0.6 + azar(semilla, 2, 8812) * 0.9;
  const p1 = azar(semilla, 3, 8813) * 6.28, p2 = azar(semilla, 4, 8814) * 6.28;
  const pos = (u: number) => [hx + Math.sin(u * f1 + p1) * radio, hy + Math.sin(u * f2 + p2) * radio * 0.75] as const;
  const [x, y] = pos(t), [x2, y2] = pos(t + 0.02);
  const dx = x2 - x, dy = y2 - y;
  return { x, y, dx, dy, flip: dx < 0, mueve: anda > 0.35 };
}

// ---------------- Fauna salvaje por el mapa ----------------
export const CELDA_FAUNA = 11;
export interface Salvaje { clave: string; id: IdFauna; x: number; y: number; semilla: number }
/** Elige especie para un terreno según pesos (null si ninguna vive ahí). */
// v0.99.341 (rendimiento): los candidatos de cada terreno se calculan una vez (antes se filtraban todas las especies en cada consulta)
const cacheEsp = new Map<number, { c: IdFauna[]; total: number }>();
export function especieSalvaje(tipo: number, r: number, norte = false): IdFauna | null {
  const k = tipo * 2 + (norte ? 1 : 0);
  let e = cacheEsp.get(k);
  if (!e) {
    const c = SALVAJES.filter((id) => (FAUNA[id].terreno as number[]).includes(tipo) && (norte || !(FAUNA[id] as DefFauna).soloNorte));
    e = { c, total: c.reduce((a, id) => a + FAUNA[id].peso, 0) }; cacheEsp.set(k, e);
  }
  const { c, total } = e;
  if (!total) return null;
  let u = r * total;
  for (const id of c) { u -= FAUNA[id].peso; if (u <= 0) return id; }
  return c[c.length - 1];
}
/** Densidad por terreno (probabilidad de que una celda tenga animales). */
const DENSIDAD: Record<number, number> = { [PR]: 0.55, [BO]: 0.55, [SE]: 0.6, [SA]: 0.6, [DE]: 0.3, [CO]: 0.4, [MO]: 0.3, [CU]: 0.15, [TU]: 0.35, [CI]: 0.5, [VO]: 0.2, [AR]: 0.45, [LA]: 0.5, [RI]: 0.4, [CT]: 0.4, [PF]: 0.22 };
heredarDensidad(DENSIDAD);
DENSIDAD[T.MAR_BRAVO] = 0.14; // v0.99.346: peces, anguilas y sierpes encantadas del mar bravo del Poniente
DENSIDAD[T.MAR_HELADO] = 0.18; // v0.99.190: focas, pingüinos y aves sobre la banquisa
for (let i = 0; i < 20; i++) DENSIDAD[SUELO_SUBT + i] = 0.55; // v0.99.309: cuevas de la Z5
DENSIDAD[T.PRADO_UNICORNIO] = 0.6; // v0.99.332
DENSIDAD[52] = 0.35; // v0.99.316: desierto nevado del sur (T.DESIERTO_NEVADO)
DENSIDAD[T.GEISERES] = 0.5; DENSIDAD[T.TURBERA_HELADA] = 0.45; DENSIDAD[T.BOSQUE_ESCARCHA] = 0.45; DENSIDAD[T.ESTEPA_MAMUT] = 0.5; DENSIDAD[T.AGUJAS_HIELO] = 0.25;
/** Animales salvajes de la zona: 1 o 2 por celda, siempre los mismos. `cazados` = claves cazadas (y hasta cuándo). */
export function salvajesEn(x0: number, y0: number, x1: number, y1: number, tipoEn: (x: number, y: number) => number, cazados?: { get(clave: string): number | undefined }, ahora = 0): Salvaje[] {
  const out: Salvaje[] = [];
  for (let j = Math.floor(y0 / CELDA_FAUNA); j <= Math.floor(y1 / CELDA_FAUNA); j++)
    for (let i = Math.floor(x0 / CELDA_FAUNA); i <= Math.floor(x1 / CELDA_FAUNA); i++) {
      const n = azar(i, j, 8821) > 0.78 ? 2 : 1;
      for (let k = 0; k < n; k++) {
        const hx = i * CELDA_FAUNA + 1 + azar(i, j, 8822 + k) * (CELDA_FAUNA - 2), hy = j * CELDA_FAUNA + 1 + azar(i, j, 8830 + k) * (CELDA_FAUNA - 2);
        const t = tipoEn(Math.floor(hx), Math.floor(hy));
        if (azar(i, j, 8840 + k) > (DENSIDAD[t] ?? 0)) continue;
        const id = especieSalvaje(t, azar(i, j, 8850 + k), hy < 0);
        if (!id) continue;
        const clave = `f${i},${j},${k}`;
        if (cazados && (cazados.get(clave) ?? 0) > ahora) continue;
        out.push({ clave, id, x: hx, y: hy, semilla: Math.abs(i * 131 + j * 17 + k) }); // v0.99.16: sin negativos en el Poniente
      }
    }
  return out;
}
/** Radio del paseo de un animal salvaje según su hábitat. */
export const radioPaseo = (id: IdFauna) => (FAUNA[id].hab === 'aire' ? 4.5 : FAUNA[id].hab === 'agua' ? 3 : 2.2);
/** Hasta dónde se aparta del Rey un animal asustadizo: devuelve el desplazamiento (en casillas) a sumar a su posición. */
export function huida(ax: number, ay: number, rx: number, ry: number, huye: boolean): { dx: number; dy: number } {
  if (!huye) return { dx: 0, dy: 0 };
  const d = Math.hypot(ax - rx, ay - ry);
  const ALCANCE = 7;
  if (d >= ALCANCE || d < 0.001) return { dx: 0, dy: 0 };
  const f = ((ALCANCE - d) / ALCANCE) * 5; // hasta 5 casillas de empuje
  return { dx: ((ax - rx) / d) * f, dy: ((ay - ry) / d) * f };
}
export const DIST_CAZA = 3.6; // casillas: el Rey caza a distancia (los asustadizos nunca se dejan acercar más de ~2,5)
export const REAPARECE_MS = 10 * 60 * 1000;
export const textoCaza = (id: IdFauna) => {
  const c = FAUNA[id].caza;
  return c ? `${c.comida} de comida${c.oro ? ` y ${c.oro} de oro` : ''}` : '';
};

// ---------------- v0.97: caza a espadazos con animales que se mueven de verdad ----------------
/** Fieras: si las hieres, se dan la vuelta y atacan al Rey. */
export const FIERAS = new Set<IdFauna>((Object.keys(FAUNA) as IdFauna[]).filter((id) => FAUNA[id].hab === 'tierra' && (FAUNA[id].voz === 'rugido' || (FAUNA[id].voz === 'gruñido' && FAUNA[id].tam >= 1))));
/** Vida de un animal salvaje (el espadazo base quita 10): conejos de un golpe, elefantes de 6-7. */
export function vidaFauna(id: IdFauna): number {
  const c = FAUNA[id].caza;
  return Math.round(6 + (c?.comida ?? 10) * 0.35 + FAUNA[id].tam * 6);
}
/** Velocidad al huir (casillas/s). Siempre algo menos que el Rey a pie (3,8), para que se les pueda dar alcance. */
export function velHuida(id: IdFauna): number {
  const d = FAUNA[id];
  if (d.hab === 'aire') return 2.6;
  if (d.hab === 'agua') return 1.7;
  return d.tam >= 1.8 ? 2 : d.tam <= 0.5 ? 2.3 : 2.9;
}
export const DIST_SUSTO = 5.5; // a esta distancia del Rey se ponen nerviosos y se alejan
export const SUSTO_GOLPE = 4; // segundos huyendo a toda prisa tras recibir un golpe
/** Daño de un zarpazo de fiera al Rey. */
export const danoFiera = (id: IdFauna) => Math.round(5 + FAUNA[id].tam * 5);
/** Un paso hacia (tx, ty) sin pasar de `max` casillas. */
export function acercar(x: number, y: number, tx: number, ty: number, max: number): [number, number] {
  const dx = tx - x, dy = ty - y, d = Math.hypot(dx, dy);
  if (d <= max || d < 1e-6) return [tx, ty];
  return [x + (dx / d) * max, y + (dy / d) * max];
}

// ---------------- v0.99.301: ecología (los animales se miran entre sí, no solo al Rey) ----------------
export const DIST_FIERA = 6;   // un herbívoro huye de una fiera a esta distancia
export const DIST_ACECHO = 9;  // una fiera ve una presa a esta distancia
export const DIST_MANADA = 7;  // el susto de uno se contagia a su especie a esta distancia
export interface Vecino { id: IdFauna; x: number; y: number; dom: boolean }
export type Intencion = { tipo: 'huir' | 'acechar'; x: number; y: number; d: number; v: Vecino } | null;
/** ¿Es presa de las fieras? Animal de tierra, asustadizo y que no es fiera. */
export const esPresa = (id: IdFauna) => FAUNA[id].hab === 'tierra' && FAUNA[id].huye && !FIERAS.has(id);
/** Qué hace un animal salvaje al ver a los de su alrededor: el herbívoro se aparta de la fiera más cercana;
 *  la fiera acecha a la presa más cercana (solo animales de tierra, ninguno domado). */
export function intencion(yo: Vecino, vecinos: readonly Vecino[]): Intencion {
  if (yo.dom || FAUNA[yo.id].hab !== 'tierra') return null;
  const fiera = FIERAS.has(yo.id), presa = esPresa(yo.id);
  if (!fiera && !presa) return null;
  const alcance = fiera ? DIST_ACECHO : DIST_FIERA;
  let mejor: Intencion = null, md = alcance;
  for (const v of vecinos) {
    if (v === yo || v.dom || Math.abs(v.x - yo.x) > alcance || Math.abs(v.y - yo.y) > alcance) continue;
    if (fiera ? !esPresa(v.id) : !FIERAS.has(v.id)) continue;
    const d = Math.hypot(v.x - yo.x, v.y - yo.y);
    if (d < md) { md = d; mejor = { tipo: fiera ? 'acechar' : 'huir', x: v.x, y: v.y, d, v }; }
  }
  return mejor;
}
/** Distancia a la que una fiera muerde a su presa, y daño del mordisco (las fieras grandes la matan de un par de bocados). */
export const DIST_MORDISCO = 1.4;
export const danoMordisco = (id: IdFauna) => danoFiera(id) * 1.5;
