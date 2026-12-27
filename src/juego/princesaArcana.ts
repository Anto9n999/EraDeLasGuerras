// v0.99.332 — LA PRINCESA ARCANA DEL SUBSUELO (pedido del usuario). Al derrotar al Emperador de Hondura (tomar la Ciudadela, la
// capital del imperio topo de la Z5) liberas a una princesa humana de piel algo azulada, guapísima y con ropas preciosas: la MEJOR
// esposa del juego hasta la fecha (muchos bonos). No se casa contigo por haberla liberado: hay que conquistarla cumpliendo sus
// CAPRICHOS, todos dificilísimos:
//  · LA MONTURA: un UNICORNIO PEGASO (alicornio). Solo aparece, muy de vez en cuando, en el PRADO DE LOS UNICORNIOS: un bioma
//    único (solo uno en todo el mapa) en el extremo sur de la superficie de la Z5, lleno de unicornios, pegasos y enemigos.
//  · LA CITA: un paseo A SOLAS por el GLACIAR DE CRISTAL ROSA (otro bioma único, pegado al prado), lleno de enemigos de cristal
//    muy peligrosos. Si se acerca alguien que no seas tú (otro jugador o sus cosas, tus soldados o tus animales) o si la princesa
//    recibe daño, la cita se estropea y hay que volver a empezarla.
//  · LOS RETOS: la corona de las veinte cavernas (minerales de todos los biomas del subsuelo), el ajuar de los cinco confines
//    (materiales de todo el mapa), el corazón del Coloso de amatista y la cacería de las guaridas de los dos biomas.
// Al casarte, te cuenta quién es: una princesa de una antigua civilización arcana a la que los topos habían secuestrado.
// Regla «cada mecánica, su edificio»: sus caprichos se cumplen en el PABELLÓN DE LAS PRINCESAS (como las del norte).
// Lógica pura (sin DOM).
import type { DefU } from './combate';
import type { IdItem } from './flora';
import type { IdMat } from './confin';
import type { BonoN } from './princesasNorte';

export const NOMBRE = 'Aelira';
/** Su título antes de la boda (aún no te ha dicho quién es) y después. */
export const TITULO_CAUTIVA = 'la princesa cautiva de Hondura';
export const TITULO = 'Princesa de Azuria, la ciudad arcana';
export const ORIGEN = 'arcana' as const;
export const BONO: BonoN = { prod: 0.5, oro: 0.5, comida: 0.4, ataque: 0.5, animo: 10, consumo: -0.3 };
export const TEXTO_BONO = 'un 50 % más de producción, de oro y de ataque, un 40 % más de comida, tu pueblo come un 30 % menos y está mucho más contento';
export const DESC = 'Humana, de piel levemente azulada y ojos violeta, con un vestido de seda arcana bordado de perlas y una tiara de cristales que flotan. Los topos la tenían encerrada en lo más hondo de la Ciudadela. Habla poco de su pasado.';

// ---------------- enemigos nuevos ----------------
export type TipoArcana = 'quimera_prado' | 'manticora_prado' | 'centauro_oscuro' | 'hipogrifo_negro'
  | 'golem_cuarzo' | 'arana_cristal' | 'espectro_prisma' | 'coloso_amatista';
export const TIPOS_PRADO: TipoArcana[] = ['quimera_prado', 'manticora_prado', 'centauro_oscuro', 'hipogrifo_negro'];
export const TIPOS_HIELO: TipoArcana[] = ['golem_cuarzo', 'arana_cristal', 'espectro_prisma'];
export const DEF_ARCANA: Record<TipoArcana, DefU> = {
  quimera_prado: { nombre: 'Quimera del prado', desc: 'León, cabra y serpiente en un solo cuerpo. Guarda las manadas de unicornios y no deja acercarse a nadie.', vida: 1300, ataque: 56, alcance: 1.4, vel: 5, cd: 1.1 },
  manticora_prado: { nombre: 'Mantícora del prado', desc: 'Cara de hombre, cuerpo de león y cola de escorpión que dispara púas venenosas.', vida: 950, ataque: 46, alcance: 4.5, vel: 4.6, cd: 1.3, distancia: true },
  centauro_oscuro: { nombre: 'Centauro oscuro', desc: 'Arquero medio caballo que caza unicornios para venderles el cuerno a los topos.', vida: 1050, ataque: 48, alcance: 5.5, vel: 6, cd: 1.2, distancia: true },
  hipogrifo_negro: { nombre: 'Hipogrifo negro', desc: 'Medio águila, medio caballo, de plumas negras. Se lanza en picado desde las nubes.', vida: 820, ataque: 44, alcance: 1.2, vel: 6.6, cd: 1, vuela: true },
  golem_cuarzo: { nombre: 'Gólem de cuarzo rosa', desc: 'Un gigante de cristal rosa que nace del hielo. Cada puñetazo suena como una campana y rompe huesos.', vida: 2100, ataque: 78, alcance: 1.5, vel: 3.2, cd: 1.5 },
  arana_cristal: { nombre: 'Araña de cristal', desc: 'Una araña transparente del tamaño de un poni: casi no se ve hasta que salta.', vida: 1000, ataque: 62, alcance: 1.1, vel: 7.4, cd: 0.8 },
  espectro_prisma: { nombre: 'Espectro del prisma', desc: 'Un fantasma de luz atrapado en un cristal: dispara rayos de colores que queman.', vida: 1150, ataque: 66, alcance: 5.5, vel: 5, cd: 1.4, vuela: true, distancia: true },
  coloso_amatista: { nombre: 'Coloso de amatista', desc: 'MONSTRUO LEGENDARIO. El corazón del glaciar rosa: una montaña de amatista que anda. Aelira quiere su corazón.', vida: 21000, ataque: 175, alcance: 2.6, vel: 2.6, cd: 1.7 },
};

// ---------------- caprichos ----------------
export type Capricho = 'montura' | 'cita' | 'corona' | 'ajuar' | 'corazon' | 'caceria';
export const CAPRICHOS: Capricho[] = ['montura', 'cita', 'corona', 'ajuar', 'corazon', 'caceria'];
export const TEXTO_CAPRICHO: Record<Capricho, { titulo: string; pide: string }> = {
  montura: { titulo: 'La montura', pide: 'Quiero un unicornio pegaso. En el Prado de los unicornios, al sur del todo de la Z5, viven unicornios y pegasos, y muy de vez en cuando nace uno con cuerno y alas. Pero lo guardan bestias terribles.' },
  cita: { titulo: 'El paseo a solas', pide: 'Llévame a pasear por el Glaciar de cristal rosa, junto al prado. Solos tú y yo: ni soldados, ni animales, ni nadie más. Y que no me toque ni un cristal: si me hacen daño, no cuenta.' },
  corona: { titulo: 'La corona de las veinte cavernas', pide: 'Una corona con dos piedras de cada una de las veinte cavernas del subsuelo, de las raras. Quiero llevar todo el reino de abajo en la cabeza.' },
  ajuar: { titulo: 'El ajuar de los cinco confines', pide: 'Mi ajuar: latón y éter de las Reinadas, coral y perlas del Poniente, zafiros y polvo de aurora del norte, hierro de estrellas y aceite de roca del sur, y flores y plumas de tu continente. Y oro, mucho oro.' },
  corazon: { titulo: 'El corazón de amatista', pide: 'En el centro del glaciar rosa duerme el Coloso de amatista. Su corazón brilla como mi tiara. Lo quiero.' },
  caceria: { titulo: 'La cacería', pide: 'Limpia los dos biomas de bestias: vacía muchas guaridas del glaciar y del prado. Quiero poder volver a pasear sin miedo.' },
};
/** El ajuar: materiales de todas las zonas, objetos de tu continente y oro. */
export const AJUAR: { mat: Partial<Record<IdMat, number>>; item: Partial<Record<IdItem, number>>; oro: number } = {
  mat: { laton: 30, eter: 30, cristal: 20, coral: 20, zafiro_hielo: 12, polvo_aurora: 12, hierro_meteorico: 12, petroleo: 12 },
  item: { perla: 12, orquidea: 6, flor_fuego: 6, plumas: 12, escama: 10 },
  oro: 40000,
};
/** La corona: este número de minerales raros (rareza 4) de cada uno de los 20 biomas del subsuelo. */
export const CORONA_POR_BIOMA = 2;
export const CORONA_RAREZA = 4;
/** La cacería: guaridas que hay que vaciar en cada bioma. */
export const CACERIA = { hielo: 10, prado: 6 } as const;
/** La cita: segundos de paseo dentro del glaciar rosa; radio en el que no puede haber nadie más. */
export const CITA_T = 150, CITA_RADIO = 30;
/** El alicornio: cada minuto que el Rey pasa en el prado hay esta probabilidad de que aparezca; se queda unos minutos. */
export const PROB_ALICORNIO = 0.035, DURA_ALICORNIO = 4 * 60 * 1000;

// ---------------- estado ----------------
export interface EstadoPA {
  /** liberada al tomar la Ciudadela de Hondura */
  libre: boolean;
  /** la Ciudadela ya ha caído, pero su celda sigue sellada hasta reunir a las princesas que hacen falta */
  caida?: boolean;
  /** ya le contó quién es (carta de la liberación vista) */
  vista?: boolean;
  hecho: Partial<Record<Capricho, boolean>>;
  /** guaridas vaciadas de cada bioma (para la cacería) */
  guaridas: { hielo: number; prado: number };
  /** el corazón del Coloso (se entrega en el Pabellón) */
  corazon?: boolean;
  /** el alicornio está en el prado ahora mismo */
  alicornio?: { x: number; y: number; hasta: number } | null;
  /** cita en marcha (segundos de paseo dentro del glaciar) */
  cita?: { t: number } | null;
  casada?: boolean;
}
export const nuevoPA = (): EstadoPA => ({ libre: false, hecho: {}, guaridas: { hielo: 0, prado: 0 } });
export function normalizarPA(x?: Partial<EstadoPA> | null): EstadoPA {
  const hecho: EstadoPA['hecho'] = {};
  for (const c of CAPRICHOS) if (x?.hecho?.[c]) hecho[c] = true;
  const n = (v: unknown) => Math.max(0, Math.floor(Number(v) || 0));
  const a = x?.alicornio, ok = a && Number.isFinite(a.x) && Number.isFinite(a.y) && Number.isFinite(a.hasta);
  return { libre: !!x?.libre, caida: !!x?.caida || !!x?.libre, vista: !!x?.vista, hecho, guaridas: { hielo: n(x?.guaridas?.hielo), prado: n(x?.guaridas?.prado) }, corazon: !!x?.corazon, alicornio: ok ? { x: a!.x, y: a!.y, hasta: a!.hasta } : null, cita: null, casada: !!x?.casada };
}
// ---------------- el sello de la celda (pedido del usuario): solo se abre si en tu familia hay princesas de los otros confines ----------------
/** Princesas de historia de las Tierras Reinadas (zona 3). */
export const PRINCESAS_Z3 = ['legion', 'corona', 'laton', 'brea', 'eter'] as const;
export const PIDE_POLAR = 1, PIDE_Z3 = 4;
/** Cuántas tienes de cada: `historias` son las esposas de los modos historia; `corte`, los orígenes de las esposas de la corte. */
export const cuentaSello = (historias: readonly string[], corte: readonly string[]) => ({ polar: new Set(corte.filter((o) => o.startsWith('norte_'))).size, z3: PRINCESAS_Z3.filter((p) => historias.includes(p)).length });
export const selloAbierto = (n: { polar: number; z3: number }) => n.polar >= PIDE_POLAR && n.z3 >= PIDE_Z3;
export const textoSello = (n: { polar: number; z3: number }) => `Princesas de la era polar: ${Math.min(n.polar, PIDE_POLAR)}/${PIDE_POLAR}. Princesas de las Tierras Reinadas (zona 3): ${Math.min(n.z3, PIDE_Z3)}/${PIDE_Z3}.`;
export const TEXTO_SELLADA = 'En la celda más honda de la Ciudadela hay una princesa. La puerta no tiene cerradura, solo un sello antiguo con cinco huecos: uno de hielo y cuatro de metal. Se abrirá cuando en tu casa vivan una princesa de la era polar y cuatro de las Tierras Reinadas.';
/** Liberarla: hace falta la Ciudadela tomada y el sello abierto. Devuelve true solo la vez que queda libre. */
export function abrirCelda(e: EstadoPA, n: { polar: number; z3: number }): boolean {
  if (e.libre || !e.caida || !selloAbierto(n)) return false;
  e.libre = true; e.vista = true; return true;
}
export const caprichosHechos = (e: EstadoPA) => CAPRICHOS.filter((c) => e.hecho[c]).length;
export const todoHecho = (e: EstadoPA) => CAPRICHOS.every((c) => e.hecho[c]);

/** Lo que el Pabellón necesita saber para dar por cumplido un reto de entrega. */
export interface CtxPA { mineral: (id: string) => number; mat: (id: IdMat) => number; item: (id: IdItem) => number; oro: number }
/** Renglones de lo que pide un capricho de entrega: [texto, tienes, hacen falta]. */
export function renglones(e: EstadoPA, cap: Capricho, c: CtxPA, minerales: { id: string; nombre: string; bioma: string; rareza: number }[], nombreMat: (id: IdMat) => string, nombreItem: (id: IdItem) => string): [string, number, number][] {
  if (cap === 'corona') return minerales.filter((m) => m.rareza === CORONA_RAREZA).map((m) => [m.nombre, c.mineral(m.id), CORONA_POR_BIOMA]);
  if (cap === 'ajuar') return [
    ...Object.entries(AJUAR.mat).map(([k, n]) => [nombreMat(k as IdMat), c.mat(k as IdMat), n!] as [string, number, number]),
    ...Object.entries(AJUAR.item).map(([k, n]) => [nombreItem(k as IdItem), c.item(k as IdItem), n!] as [string, number, number]),
    ['Oro', Math.floor(c.oro), AJUAR.oro],
  ];
  if (cap === 'corazon') return [['Corazón del Coloso de amatista', e.corazon ? 1 : 0, 1]];
  if (cap === 'caceria') return [['Guaridas del glaciar rosa vaciadas', e.guaridas.hielo, CACERIA.hielo], ['Guaridas del prado vaciadas', e.guaridas.prado, CACERIA.prado]];
  return [];
}
/** Los caprichos que se cumplen entregando cosas en el Pabellón. */
export const DE_ENTREGA: Capricho[] = ['corona', 'ajuar', 'corazon', 'caceria'];
export function puedeEntregar(e: EstadoPA, cap: Capricho, filas: [string, number, number][]): string | null {
  if (!e.libre) return 'Primero tienes que liberarla de los topos.';
  if (e.hecho[cap]) return 'Ya lo cumpliste.';
  if (!DE_ENTREGA.includes(cap)) return 'Este capricho no se entrega: se cumple en persona.';
  return filas.some(([, t, n]) => t < n) ? 'Aún te falta algo.' : null;
}

// ---------------- el alicornio ----------------
/** ¿Aparece el alicornio este minuto? Solo si ella lo ha pedido, aún no lo tienes y el Rey está en el prado. */
export function tiradaAlicornio(e: EstadoPA, reyEnPrado: boolean, ahora: number, azar: number): boolean {
  if (!e.libre || e.hecho.montura || !reyEnPrado) return false;
  if (e.alicornio && e.alicornio.hasta > ahora) return false;
  return azar < PROB_ALICORNIO;
}
/** Su guardia: un círculo de las peores bestias del prado. */
export const GUARDIA_ALICORNIO: TipoArcana[] = ['quimera_prado', 'quimera_prado', 'manticora_prado', 'manticora_prado', 'centauro_oscuro', 'centauro_oscuro', 'centauro_oscuro', 'hipogrifo_negro', 'hipogrifo_negro'];
export const GUARDIA_COLOSO: TipoArcana[] = ['coloso_amatista', 'golem_cuarzo', 'golem_cuarzo', 'espectro_prisma', 'espectro_prisma'];

// ---------------- guaridas de los dos biomas ----------------
export interface Guarida { clave: string; bioma: 'prado' | 'hielo' | 'coloso' | 'alicornio'; x: number; y: number; guardia: TipoArcana[] }
export const N_GUARIDAS = { prado: 12, hielo: 16 } as const;
const h32 = (a: number, b: number) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Guardia de una guarida: 4-6 bestias del bioma, siempre las mismas. */
export function guardiaDe(bioma: 'prado' | 'hielo', i: number): TipoArcana[] {
  const tipos = bioma === 'prado' ? TIPOS_PRADO : TIPOS_HIELO, n = 4 + Math.floor(h32(i, bioma === 'prado' ? 71 : 72) * 3);
  return Array.from({ length: n }, (_, k) => tipos[Math.floor(h32(i * 7 + k, bioma === 'prado' ? 73 : 74) * tipos.length)]);
}
/** Las guaridas, repartidas por dentro de cada bioma (busca casillas pisables con `ok`). Deterministas. */
export function guaridas(centro: Record<'prado' | 'hielo', { x: number; y: number; r: number }>, ok: (bioma: 'prado' | 'hielo', x: number, y: number) => boolean): Guarida[] {
  const out: Guarida[] = [];
  for (const b of ['prado', 'hielo'] as const) {
    const z = centro[b];
    for (let i = 0; i < N_GUARIDAS[b]; i++) {
      for (let t = 0; t < 30; t++) {
        const a = h32(i * 31 + t, b === 'prado' ? 81 : 82) * Math.PI * 2, r = (0.2 + h32(i * 17 + t, b === 'prado' ? 83 : 84) * 0.7) * z.r;
        const x = Math.round(z.x + Math.cos(a) * r), y = Math.round(z.y + Math.sin(a) * r);
        if (ok(b, x, y) && !out.some((g) => Math.hypot(g.x - x, g.y - y) < 40)) { out.push({ clave: `arcana:${b}:${i}`, bioma: b, x: x + 0.5, y: y + 0.5, guardia: guardiaDe(b, i) }); break; }
      }
    }
  }
  return out;
}
export function biomaDeClave(clave: string): Guarida['bioma'] | null {
  const m = /^arcana:(prado|hielo|coloso|alicornio)\b/.exec(clave); return m ? (m[1] as Guarida['bioma']) : null;
}
/** Al vaciar una guarida: suma a la cacería, da el corazón o el alicornio. Devuelve qué ha pasado. */
export function vencer(e: EstadoPA, clave: string): 'prado' | 'hielo' | 'corazon' | 'alicornio' | null {
  const b = biomaDeClave(clave); if (!b) return null;
  if (b === 'prado' || b === 'hielo') { e.guaridas[b]++; return b; }
  if (b === 'coloso') { e.corazon = true; return 'corazon'; }
  e.alicornio = null; if (e.libre) e.hecho.montura = true; return 'alicornio';
}

// ---------------- la cita ----------------
export type FinCita = 'intruso' | 'herida' | 'lejos' | null;
/** Avanza la cita: solo cuenta dentro del glaciar rosa. Devuelve 'hecha' cuando termina, o el motivo si se estropea. */
export function tickCita(e: EstadoPA, dt: number, dentro: boolean, intruso: boolean, herida: boolean): 'hecha' | FinCita {
  if (!e.cita) return null;
  if (herida) { e.cita = null; return 'herida'; }
  if (intruso && dentro) { e.cita = null; return 'intruso'; }
  if (dentro) e.cita.t += dt;
  if (e.cita.t >= CITA_T) { e.cita = null; e.hecho.cita = true; return 'hecha'; }
  return null;
}
export const FRASES_CITA = [
  'Escucha: el viento hace cantar a los cristales.', 'En mi casa había jardines de cristal como este. Más pequeños.', 'No mires atrás. Si viene alguien, se rompe el encanto.',
  'Los topos nunca me dejaban ver el cielo. Aquí casi se ve.', 'Este cristal azul es del color de las murallas de mi ciudad.', 'Camina más despacio. No hay prisa.',
];
export const MOTIVO_FIN: Record<Exclude<FinCita, null>, string> = {
  intruso: 'Aelira se para en seco: «Te dije a solas.» Hay alguien más cerca. La cita se ha estropeado: vuelve a invitarla.',
  herida: 'Un cristal ha herido a Aelira. «Así no.» Vuelve con ella a palacio y empezad la cita otra vez.',
  lejos: 'Aelira se ha cansado de esperar. La cita se ha acabado.',
};

// ---------------- textos ----------------
export const TEXTO_LIBERADA = 'En la celda más honda de la Ciudadela, detrás de siete puertas de hierro, había una joven. Humana, de piel levemente azulada, con un vestido roto que aún brillaba como la seda y una tiara de cristales que flotaban sobre su pelo. Te mira largo rato. «Gracias, Rey de arriba. Me llamo Aelira. No te diré más… todavía. Si me quieres a tu lado, tendrás que ganártelo.» Te acompaña a tu Pabellón de las Princesas: allí te dirá sus caprichos.';
export const TEXTO_BODA = [
  'El día de la boda, Aelira se quita la tiara y los cristales se quedan flotando a su alrededor, encendidos como estrellas.',
  '«Te debo la verdad. No soy de ningún reino de arriba. Soy Aelira de Azuria, la última princesa de la ciudad arcana, la que vuestros abuelos llamaban la Ciudad de Cristal. Mi pueblo dominaba la magia de las piedras cuando los vuestros aún vivían en cuevas.»',
  '«Azuria se hundió bajo la tierra hace mil años. Los topos excavaron hasta sus ruinas, robaron nuestros cristales… y a mí. Me tenían encerrada para que les abriera las cámaras que solo abre la sangre real. Por eso la piel azul: es la marca de mi linaje.»',
  '«Tú bajaste, venciste a su emperador y cumpliste cada capricho. Ahora Azuria vuelve a tener un rey. Y yo, un hogar.»',
].join('\n\n');
/** E115: quién ha estropeado la cita va delante: al final del aviso largo se recortaba y no se sabía qué quitar. */
export const textoIntruso = (quien: string) => `Aelira se para en seco: «Te dije a solas.» Cerca hay alguien más: ${quien}. Vuelve a invitarla.`;
