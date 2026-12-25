/** v0.99.137: EL PANTEÓN. Cada combinación de dogmas de tu religión (0 a 3) te da uno o varios dioses.
 *  - 0 dogmas: Áxion (Cientifismo).
 *  - Dioses MAYORES: ciertas parejas/tríos de dogmas los llaman; esos dogmas quedan «gastados».
 *  - Dioses PATRONES: cada dogma no gastado llama a su patrón (cada dogma tiene exactamente uno).
 *  Cada dios tiene favor (0-100): con 40+ bendice, por debajo de 20 castiga. Pide un ritual cada X horas de juego
 *  ACTIVO (en tu Templo) y le enfadan ciertos hechos. Plan completo: apuntes/PANTEON.md. Lógica pura, sin DOM. */
import type { Dogma } from './dogmas';
import { IDS_DOGMAS } from './dogmas';
import { NOMBRE_RECURSO, type Recurso } from './economia';
import { ITEMS, type IdItem } from './flora';
const nombreDe = (k: string) => (ITEMS[k as IdItem]?.nombre ?? NOMBRE_RECURSO[k as Recurso] ?? k).toLowerCase();

export interface Bendicion { prod?: number; oro?: number; comida?: number; ataque?: number; animo?: number; consumo?: number }
export type Ritual =
  | { t: 'sacrificio'; comida: number }
  | { t: 'ofrenda'; rec: Record<string, number> }
  | { t: 'objetos'; items: Record<string, number> }
  | { t: 'caza'; n: number }
  | { t: 'batalla'; n: number }
  | { t: 'vigilia'; rec?: Record<string, number> }
  | { t: 'fiesta'; rec: Record<string, number> };
export type Forma = 'humano' | 'lagarto' | 'animal' | 'aberracion' | 'demonio' | 'angel' | 'automata' | 'muerto' | 'espiritu';
export interface DefDios {
  nombre: string; titulo: string; forma: Forma; lore: string;
  /** patrón: dogmas que lo llaman (cualquiera de ellos) */ dogmas?: Dogma[];
  /** mayor: dogmas que lo llaman (todos a la vez) */ invoca?: Dogma[];
  bendicion: Bendicion; castigo: Bendicion;
  /** horas de juego activo entre rituales */ cada: number; ritual: Ritual; textoRitual: string;
  /** favor que quita cada hecho (claves de dogmas.clavesHecho) */ ira?: Record<string, number>;
  /** descontento de la gente que aún no se ha convertido (ánimo) */ adapta?: number;
}
const P = (nombre: string, titulo: string, forma: Forma, dogmas: Dogma[], lore: string, bendicion: Bendicion, castigo: Bendicion, cada: number, ritual: Ritual, textoRitual: string, ira: Record<string, number> = {}, adapta = 3): DefDios =>
  ({ nombre, titulo, forma, dogmas, lore, bendicion, castigo, cada, ritual, textoRitual, ira, adapta });
const M = (nombre: string, titulo: string, forma: Forma, invoca: Dogma[], lore: string, bendicion: Bendicion, castigo: Bendicion, cada: number, ritual: Ritual, textoRitual: string, ira: Record<string, number> = {}, adapta = 5): DefDios =>
  ({ nombre, titulo, forma, invoca, lore, bendicion, castigo, cada, ritual, textoRitual, ira, adapta });

export const DIOSES = {
  // ---------------- sin dogmas ----------------
  axion: { nombre: 'Áxion', titulo: 'el Ojo de la Razón', forma: 'automata', lore: 'El dios de los que no creen en dioses. Una cabeza de cristal con un cerebro de luz que todo lo mide. No quiere oraciones: quiere experimentos.', bendicion: { prod: 0.1 }, castigo: { prod: -0.08 }, cada: 3, ritual: { t: 'ofrenda', rec: { oro: 150 } }, textoRitual: 'Financiar un experimento en el templo (150 oro).', ira: {}, adapta: 0 } as DefDios,
  // ---------------- patrones ----------------
  totehl: P('Totehl', 'el Que No Prueba la Miel', 'lagarto', ['sin_dulce', 'ayuno'], 'Un lagarto flaco de cuatro ojos con máscara de mimbre. Ayuna desde que el mundo es mundo y bendice los campos de quien no se rinde al azúcar. Odia la carne muerta en su ciudad.',
    { comida: 0.15 }, { comida: -0.12 }, 3, { t: 'sacrificio', comida: 60 }, 'Cebar bien a una bestia de tu establo (60 comida) y sacrificarla en su altar.', { carne: 12, cazar: 8, dulce: 15 }, 8),
  ixhara: P('Ixhara', 'la Cierva de Luna', 'animal', ['vegetariana', 'protectora'], 'Una cierva blanca que camina erguida, con astas de plata floridas. Llora por cada animal cazado.',
    { animo: 6 }, { animo: -6 }, 2, { t: 'objetos', items: { flor_blanca: 3 } }, 'Tres margaritas blancas en su altar.', { cazar: 10, carne: 8, cazar_raro: 10 }, 5),
  saydra: P('Saydra', 'la Llama Pura', 'espiritu', ['sin_cerdo', 'sin_alcohol', 'austera'], 'Una mujer de fuego blanco. Arde todo lo impuro: el vino, el cerdo y el lujo.',
    { prod: 0.08 }, { prod: -0.08 }, 2, { t: 'ofrenda', rec: { madera: 150 } }, 'Una hoguera sagrada (150 madera).', { cazar_cerdo: 15, cerdo: 15, comerciar: 4 }, 4),
  ceressa: P('Ceressa', 'la Madre Espiga', 'humano', ['pan_bendito', 'autosuficiente'], 'Su pelo es trigo y su vestido, tierra arada. Mientras la alimentes, los campos no fallan.',
    { comida: 0.12 }, { comida: -0.1 }, 2, { t: 'ofrenda', rec: { comida: 200 } }, 'La primera cosecha (200 comida).', { talar: 3 }, 2),
  gulbo: P('Gulbo', 'el Gran Comensal', 'demonio', ['gran_banquete', 'festiva'], 'Un demonio sapo tan gordo que no cabe en su trono. Bendice a los que celebran y castiga a los aburridos.',
    { oro: 0.1, animo: 3 }, { animo: -8 }, 3, { t: 'fiesta', rec: { comida: 300, oro: 100 } }, 'Una fiesta en su honor (300 comida y 100 oro).', {}, 1),
  aviquel: P('Aviquel', 'Señora de los Mil Vuelos', 'angel', ['ave_sagrada', 'peregrina'], 'Mitad mujer, mitad ave del paraíso. Sus fieles caminan siguiendo a las bandadas.',
    { prod: 0.05, animo: 3 }, { prod: -0.06 }, 2, { t: 'objetos', items: { plumas: 3 } }, 'Tres plumas en su altar.', { cazar_ave: 20, cazar: 3 }, 3),
  vharzul: P('Vharzul', 'el Dragón Padre', 'lagarto', ['reptil_sagrado', 'domadora'], 'El primer dragón, que enseñó a los saurios a hablar. Sus escamas son de rubí y su aliento, de oro.',
    { ataque: 0.08 }, { ataque: -0.08 }, 3, { t: 'ofrenda', rec: { comida: 250 } }, 'Alimentar a los dragones sagrados (250 comida).', { cazar_reptil: 18 }, 3),
  ulkhan: P('Ulkhan', 'el Cazador Astado', 'animal', ['cazadora', 'tatuajes'], 'Un lobo gigante con astas de ciervo y tatuajes que brillan de azul. Solo respeta a quien caza.',
    { ataque: 0.06, comida: 0.05 }, { ataque: -0.06 }, 2, { t: 'caza', n: 3 }, 'Cazar 3 presas y ofrecerlas en su altar.', { paz: 8 }, 2),
  aurumna: P('Aurumna', 'la Dama Dorada', 'humano', ['joyas', 'diezmo'], 'Una dama de piel de oro cubierta de joyas. Cada moneda que le das vuelve multiplicada.',
    { oro: 0.15 }, { oro: -0.12 }, 2, { t: 'ofrenda', rec: { oro: 300 } }, 'El diezmo dorado (300 oro).', {}, 4),
  ennis: P('Ennis', 'la de las Manos Vacías', 'humano', ['sin_joyas', 'igualitaria', 'caridad'], 'Una monja hecha de barro que lo regaló todo, hasta sus ojos. Sus fieles se cuidan unos a otros.',
    { animo: 8 }, { animo: -8 }, 3, { t: 'ofrenda', rec: { comida: 150 } }, 'Dar de comer a los pobres (150 comida).', {}, 3),
  nhul: P('Nhul', 'el Velado', 'aberracion', ['amuletos', 'velo'], 'Nadie ha visto lo que hay bajo su velo púrpura. Solo sus ojos: demasiados. Protege a los que no se dejan ver.',
    { prod: 0.05, ataque: 0.04 }, { ataque: -0.06, animo: -3 }, 3, { t: 'objetos', items: { perla: 1 } }, 'Una perla, para que mire a través de ella.', { comerciar: 6 }, 5),
  kragmor: P('Kragmor', 'el Cuerno Rojo', 'demonio', ['militarista', 'color_rojo'], 'Un demonio rojo de cuernos retorcidos. Bebe del estruendo de las batallas.',
    { ataque: 0.12 }, { ataque: -0.1, animo: -3 }, 2, { t: 'batalla', n: 30 }, 'Abatir 30 enemigos en su nombre.', { paz: 12 }, 4),
  morvessa: P('Morvessa', 'la Dama de Luto', 'angel', ['color_negro', 'martir'], 'Un ángel caído de alas de cuervo. Recoge a los muertos con honor y los hace volver más fuertes.',
    { ataque: 0.06, consumo: -0.05 }, { animo: -6 }, 3, { t: 'sacrificio', comida: 30 }, 'Sacrificar una bestia de tu establo en su altar negro.', {}, 4),
  lumiel: P('Lumiel', 'la Blanca', 'angel', ['color_blanco', 'devota', 'oracion'], 'Un ángel de halo dorado y vestido blanco. Su luz cura y su silencio enseña.',
    { animo: 6, prod: 0.04 }, { animo: -6 }, 2, { t: 'ofrenda', rec: { oro: 120 } }, 'Encender cirios en su honor (120 oro).', { matar: 0.4 }, 2),
  sylvaran: P('Sylvaran', 'el Hombre Verde', 'espiritu', ['color_verde', 'ecologista'], 'Una cara de corteza entre el musgo. Cada árbol talado le arranca una hoja.',
    { comida: 0.08, animo: 3 }, { comida: -0.08 }, 2, { t: 'objetos', items: { hierba_curativa: 5 } }, 'Cinco hierbas curativas.', { talar: 6 }, 3),
  marenhor: P('Marenhor', 'Señor de las Mareas', 'aberracion', ['color_azul', 'universalista'], 'Un tritón con tentáculos de pulpo por barba. Une los puertos de todo el mundo.',
    { oro: 0.12 }, { oro: -0.1 }, 2, { t: 'objetos', items: { pescado: 3 } }, 'Tres pescados devueltos al mar.', { guerra: 15 }, 2),
  orvanthe: P('Orvanthe', 'el Rey Antiguo', 'humano', ['jerarquica', 'tradicionalista'], 'Un rey de piedra tan viejo como las montañas. Cada cosa en su sitio y cada sitio en su piedra.',
    { prod: 0.08 }, { prod: -0.08 }, 3, { t: 'ofrenda', rec: { piedra: 200 } }, 'Una piedra para su gran muro (200 piedra).', { construir_industria: 10 }, 4),
  ruka: P('Mama Ruka', 'la Reina Colmena', 'animal', ['comunal'], 'Una abeja reina del tamaño de una casa. Todos para la colmena, la colmena para todos.',
    { prod: 0.06, animo: 3 }, { prod: -0.06 }, 2, { t: 'objetos', items: { miel: 2 } }, 'Dos tarros de miel.', {}, 2),
  engranel: P('Engranel', 'el Corazón de Latón', 'automata', ['progresista', 'artesana'], 'Un autómata de latón con un corazón de vapor que late a mil por hora. Ama las máquinas.',
    { prod: 0.12 }, { prod: -0.1 }, 3, { t: 'ofrenda', rec: { hierro: 100 } }, 'Hierro para su corazón (100 hierro).', {}, 3),
  gorr: P('Gorr', 'la Tortuga-Montaña', 'animal', ['aislacionista'], 'Una tortuga que lleva una montaña en el caparazón. No sale nunca de casa y le va de maravilla.',
    { prod: 0.06, consumo: -0.05 }, { prod: -0.06 }, 3, { t: 'ofrenda', rec: { piedra: 150 } }, 'Piedras para su caparazón (150 piedra).', { comerciar: 10 }, 3),
  elune: P('Elunë', 'la del Ala Rota', 'angel', ['pacifista', 'sin_sangre'], 'Un ángel lavanda con un ala rota por una flecha. Nunca devolvió el golpe.',
    { animo: 8 }, { animo: -8 }, 2, { t: 'vigilia' }, 'Una vigilia: 1 hora sin matar a nadie (defender la ciudad no cuenta) y rezar en el templo.', { matar: 0.6, guerra: 20 }, 4),
  ozzyrion: P('Ozzyrion', 'el Ojo de las Estrellas', 'aberracion', ['astral'], 'Una cabeza hecha de nebulosa con siete ojos que miran siete cielos.',
    { prod: 0.06, oro: 0.05 }, { prod: -0.06 }, 3, { t: 'objetos', items: { seta_luminosa: 2 } }, 'Dos setas luminosas para sus ojos.', {}, 3),
  fossarum: P('Fossarum', 'el de los Huesos Antiguos', 'muerto', ['reliquias'], 'El cráneo de un saurio inmenso con una corona de ámbar. Recuerda todo lo que ya pasó.',
    { animo: 4, ataque: 0.05 }, { animo: -5 }, 3, { t: 'objetos', items: { fosil: 1 } }, 'Un fósil para su relicario.', {}, 2),
  // ---------------- mayores ----------------
  zarkhaal: M('Zarkhaal', 'el Dragón de la Guerra', 'lagarto', ['militarista', 'reptil_sagrado'], 'Un dragón negro de ojos de lava que nació de la primera guerra. Si no hay batalla, la busca.',
    { ataque: 0.18 }, { ataque: -0.12, animo: -4 }, 2, { t: 'batalla', n: 50 }, 'Abatir 50 enemigos en su nombre.', { paz: 15, cazar_reptil: 15 }),
  ursanna: M('Ursanna', 'la Osa Madre', 'animal', ['ecologista', 'protectora'], 'Una osa enorme con flores en el lomo. Protege el bosque y a todos sus hijos.',
    { comida: 0.15, animo: 5 }, { comida: -0.12 }, 3, { t: 'objetos', items: { miel: 2, baya_roja: 3 } }, 'Dos tarros de miel y tres bayas rojas.', { talar: 6, cazar: 8 }),
  astrolabia: M('Astrolabia', 'la Máquina de las Esferas', 'automata', ['astral', 'progresista'], 'Un autómata cósmico de anillos de latón que calcula el destino de los reyes.',
    { prod: 0.18 }, { prod: -0.12 }, 3, { t: 'ofrenda', rec: { eter: 80 } }, 'Éter para sus esferas (80 éter).', {}),
  necrovar: M('Necrovar', 'el Rey de los Huesos', 'muerto', ['color_negro', 'reliquias'], 'Un liche coronado con una llama verde en el pecho. Sus ejércitos no comen.',
    { ataque: 0.1, consumo: -0.08 }, { animo: -8 }, 3, { t: 'sacrificio', comida: 30 }, 'Sacrificar una bestia de tu establo en su altar de hueso.', {}),
  mammorr: M('Mammorr', 'el Insaciable', 'demonio', ['joyas', 'gran_banquete'], 'Un demonio cerdo de piel de oro que se come las monedas. Da mucho… y pide más.',
    { oro: 0.25 }, { oro: -0.18 }, 2, { t: 'ofrenda', rec: { oro: 500 } }, 'Alimentarlo de oro (500 oro).', {}),
  seraphel: M('Seraphel', 'el Serafín de Seis Alas', 'angel', ['pacifista', 'devota'], 'Seis alas blancas y una voz que calma a las fieras. Donde mira, no hay guerra.',
    { animo: 12 }, { animo: -10 }, 3, { t: 'vigilia', rec: { oro: 200 } }, 'Una vigilia: 1 hora sin matar a nadie (defender la ciudad no cuenta) y 200 oro en cirios.', { matar: 0.8, guerra: 25 }),
  ghultav: M("Ghul'Tav", 'el Hambre Santa', 'aberracion', ['ayuno', 'austera'], 'Un ser larguísimo de huesos y piel gris, con la boca cosida. Enseña a vivir con casi nada.',
    { consumo: -0.15 }, { consumo: 0.12 }, 3, { t: 'sacrificio', comida: 0 }, 'Sacrificar una bestia de tu establo SIN cebarla.', { carne: 8, dulce: 12, comer: 4 }),
  fenrakh: M('Fenrakh', 'el Lobo de Sangre', 'animal', ['cazadora', 'militarista'], 'Un lobo negro de fauces rojas que caza reyes. Si no le das presas, se busca una.',
    { ataque: 0.15 }, { ataque: -0.1, animo: -4 }, 2, { t: 'caza', n: 5 }, 'Cazar 5 presas para su manada.', { paz: 12 }),
  haldor: M('Haldor', 'el Caminante', 'humano', ['universalista', 'peregrina'], 'Un encapuchado con un farol que nunca se apaga. Ha recorrido todos los caminos del mundo.',
    { oro: 0.12, prod: 0.06 }, { oro: -0.08 }, 3, { t: 'ofrenda', rec: { comida: 150, oro: 150 } }, 'Provisiones para los peregrinos (150 comida y 150 oro).', {}),
  ythollo: M("Yth'Ollo", 'La Que Mira Desde Fuera', 'aberracion', ['velo', 'astral'], 'Un solo ojo enorme con tentáculos que flota más allá de las estrellas. Nadie sabe qué quiere. Pero lo pide.',
    { prod: 0.1, ataque: 0.08 }, { animo: -10 }, 3, { t: 'objetos', items: { perla: 1, seta_magica: 2 } }, 'Una perla y dos setas mágicas.', {}),
  jestreth: M('Jestreth', 'el Bufón Carmesí', 'demonio', ['color_rojo', 'festiva'], 'Un demonio arlequín de rojo y oro. Si la fiesta es buena, reparte suerte; si no, bromas crueles.',
    { oro: 0.15, animo: 6 }, { animo: -10 }, 2, { t: 'fiesta', rec: { comida: 200, oro: 200 } }, 'Una fiesta loca (200 comida y 200 oro).', {}),
  helior: M('Helior', 'el Sol de Tres Rostros', 'angel', ['devota', 'astral', 'reliquias'], 'Un sol con tres caras: la que fue, la que es y la que será. Solo baja si se le reza en las tres.',
    { prod: 0.08, oro: 0.08, comida: 0.08, ataque: 0.08, animo: 4 }, { animo: -8, prod: -0.06 }, 3, { t: 'ofrenda', rec: { oro: 300 } }, 'Trescientas monedas de oro al sol (300 oro).', { matar: 0.4 }),
} satisfies Record<string, DefDios>;
export type IdDios = keyof typeof DIOSES;
export const IDS_DIOSES = Object.keys(DIOSES) as IdDios[];
export const MAYORES = IDS_DIOSES.filter((i) => (DIOSES[i] as DefDios).invoca);
export const PATRONES = IDS_DIOSES.filter((i) => (DIOSES[i] as DefDios).dogmas);
/** Patrón de cada dogma. */
export function patronDe(d: Dogma): IdDios { return PATRONES.find((i) => (DIOSES[i] as DefDios).dogmas!.includes(d))!; }

/** Dioses de una combinación de dogmas (orden: mayores primero). `doble`: dos dogmas llamaron al mismo patrón. */
export function panteonDe(dogmas: Dogma[]): { id: IdDios; doble: boolean }[] {
  const ds = [...new Set(dogmas)];
  if (!ds.length) return [{ id: 'axion', doble: false }];
  const out: { id: IdDios; doble: boolean }[] = [], gastados = new Set<Dogma>();
  for (const m of MAYORES) { const inv = (DIOSES[m] as DefDios).invoca!; if (inv.every((d) => ds.includes(d))) { out.push({ id: m, doble: false }); inv.forEach((d) => gastados.add(d)); } }
  const cuenta = new Map<IdDios, number>();
  for (const d of ds) if (!gastados.has(d)) { const p = patronDe(d); cuenta.set(p, (cuenta.get(p) ?? 0) + 1); }
  for (const [id, n] of cuenta) out.push({ id, doble: n > 1 });
  return out;
}

// ---------------- estado del culto ----------------
export interface Culto { favor: number; /** tActivo del último ritual */ ultimo: number; /** cazas/abatidos/muertes al empezar el plazo */ caza0: number; abat0: number; /** bestia cebada para el sacrificio */ cebada?: number }
export interface Panteon { tActivo: number; cazas: number; abatidos: number; /** tActivo de la última muerte que causaste (vigilias) */ ultMuerte: number; dioses: Partial<Record<IdDios, Culto>>; firma: string }
export const nuevoPanteon = (): Panteon => ({ tActivo: 0, cazas: 0, abatidos: 0, ultMuerte: -1e9, dioses: {}, firma: '' });
export function normalizarPanteon(x?: Partial<Panteon>): Panteon {
  const b = nuevoPanteon(), dioses: Panteon['dioses'] = {};
  for (const [k, v] of Object.entries(x?.dioses ?? {})) if (k in DIOSES && v) dioses[k as IdDios] = { favor: Math.max(0, Math.min(100, +v.favor || 0)), ultimo: +v.ultimo || 0, caza0: +v.caza0 || 0, abat0: +v.abat0 || 0, ...(typeof v.cebada === 'number' ? { cebada: v.cebada } : {}) };
  return { ...b, tActivo: +(x?.tActivo ?? 0) || 0, cazas: +(x?.cazas ?? 0) || 0, abatidos: +(x?.abatidos ?? 0) || 0, ultMuerte: typeof x?.ultMuerte === 'number' ? x.ultMuerte : -1e9, dioses, firma: typeof x?.firma === 'string' ? x.firma : '' };
}
export const VIGILIA = 3600, FAVOR_INI = 60, FAVOR_DOBLE = 70, FAVOR_RITUAL = 35, BENDICE = 40, CASTIGA = 20, CAIDA_HORA = 15;
/** Pone al día los dioses según los dogmas de tu religión (null = sin religión: sin panteón). */
export function sincronizar(p: Panteon, dogmas: Dogma[] | null) {
  const f = dogmas ? [...dogmas].sort().join(',') : '-';
  if (f === p.firma) return; p.firma = f;
  const lista = dogmas ? panteonDe(dogmas) : [];
  for (const k of Object.keys(p.dioses) as IdDios[]) if (!lista.some((x) => x.id === k)) delete p.dioses[k];
  for (const x of lista) if (!p.dioses[x.id]) p.dioses[x.id] = { favor: x.doble ? FAVOR_DOBLE : FAVOR_INI, ultimo: p.tActivo, caza0: p.cazas, abat0: p.abatidos };
}
export const def = (id: IdDios) => DIOSES[id] as DefDios;
/** Segundos activos que faltan para el ritual (negativo = vencido). */
export const faltaRitual = (p: Panteon, id: IdDios) => (p.dioses[id]!.ultimo + def(id).cada * 3600) - p.tActivo;
/** Cada segundo de juego ACTIVO: el reloj de los rituales avanza y los vencidos pierden favor. */
export function tick(p: Panteon, dtActivo: number) {
  p.tActivo += dtActivo;
  for (const id of Object.keys(p.dioses) as IdDios[]) if (faltaRitual(p, id) < 0) { const c = p.dioses[id]!; c.favor = Math.max(0, c.favor - (CAIDA_HORA * dtActivo) / 3600); }
}
/** Un hecho (claves de dogmas.clavesHecho): quita favor según la fe de tu religión (cuenta entero con el 50 % convertido). Devuelve los dioses ofendidos. */
export function hecho(p: Panteon, claves: string[], fe: number): IdDios[] {
  const k = Math.min(1, fe * 2), quien: IdDios[] = [];
  if (claves.includes('matar')) p.ultMuerte = p.tActivo;
  if (claves.includes('cazar')) p.cazas++;
  for (const id of Object.keys(p.dioses) as IdDios[]) {
    const ira = claves.reduce((a, c) => a + (def(id).ira?.[c] ?? 0), 0) * k;
    if (ira > 0) { p.dioses[id]!.favor = Math.max(0, p.dioses[id]!.favor - ira); if (ira >= 1) quien.push(id); }
  }
  return quien;
}
export function abatir(p: Panteon, n: number) { p.abatidos += n; }

export interface CtxRitual { rec: Record<string, number>; items: Record<string, number>; enTemplo: boolean; bestias: { id: number; nombre: string }[] }
/** ¿Se puede celebrar ya el ritual? null = sí; si no, el motivo. */
export function motivoNoRitual(p: Panteon, id: IdDios, c: CtxRitual): string | null {
  const d = def(id), cu = p.dioses[id]; if (!cu) return 'Ese dios no está en tu panteón.';
  if (faltaRitual(p, id) > d.cada * 1800) return `Todavía no toca: faltan ${Math.ceil((faltaRitual(p, id) - d.cada * 1800) / 60)} min de juego para poder adelantarlo.`;
  if (!c.enTemplo) return 'El Rey tiene que estar en tu Templo.';
  const r = d.ritual, falta = (need: Record<string, number>, have: Record<string, number>) => Object.entries(need).filter(([k, v]) => (have[k] ?? 0) < v).map(([k, v]) => `${v - Math.floor(have[k] ?? 0)} × ${nombreDe(k)}`);
  switch (r.t) {
    case 'ofrenda': case 'fiesta': { const f = falta(r.rec, c.rec); return f.length ? `Te falta: ${f.join(', ')}.` : null; }
    case 'objetos': { const f = falta(r.items, c.items); return f.length ? `Te falta en la mochila: ${f.join(', ')}.` : null; }
    case 'caza': return p.cazas - cu.caza0 >= r.n ? null : `Llevas ${p.cazas - cu.caza0} de ${r.n} presas.`;
    case 'batalla': return p.abatidos - cu.abat0 >= r.n ? null : `Llevas ${p.abatidos - cu.abat0} de ${r.n} enemigos abatidos.`;
    case 'vigilia': { const sin = p.tActivo - p.ultMuerte; if (sin < VIGILIA) return `Vigilia: hace falta 1 hora de juego sin derramar sangre (llevas ${Math.floor(Math.max(0, sin) / 60)} min).`; const f = r.rec ? falta(r.rec, c.rec) : []; return f.length ? `Te falta: ${f.join(', ')}.` : null; }
    case 'sacrificio': {
      if (!c.bestias.length) return 'No tienes ninguna bestia en tu establo.';
      if (r.comida > 0 && (cu.cebada === undefined || !c.bestias.some((b) => b.id === cu.cebada))) return 'Primero ceba a una bestia.';
      return null;
    }
  }
}
/** Cebar una bestia para el sacrificio (cuesta comida). */
export function cebar(p: Panteon, id: IdDios, bestia: number, rec: Record<string, number>): { coste?: Record<string, number>; no?: string } {
  const r = def(id).ritual, cu = p.dioses[id]; if (!cu || r.t !== 'sacrificio' || r.comida <= 0) return { no: 'Este dios no pide cebar.' };
  if ((rec.comida ?? 0) < r.comida) return { no: `Hace falta ${r.comida} de comida para cebarla bien.` };
  cu.cebada = bestia; return { coste: { comida: r.comida } };
}
/** Celebrar el ritual: devuelve lo que cuesta (recursos, objetos y bestia sacrificada). */
export function celebrar(p: Panteon, id: IdDios, c: CtxRitual, bestia?: number): { no?: string; rec?: Record<string, number>; items?: Record<string, number>; bestia?: number } {
  const no = motivoNoRitual(p, id, c); if (no) return { no };
  const d = def(id), r = d.ritual, cu = p.dioses[id]!;
  const out: { rec?: Record<string, number>; items?: Record<string, number>; bestia?: number } = {};
  if (r.t === 'ofrenda' || r.t === 'fiesta') out.rec = { ...r.rec };
  if (r.t === 'vigilia' && r.rec) out.rec = { ...r.rec };
  if (r.t === 'objetos') out.items = { ...r.items };
  if (r.t === 'sacrificio') { const b = r.comida > 0 ? cu.cebada : bestia ?? c.bestias[0]?.id; if (b === undefined || !c.bestias.some((x) => x.id === b)) return { no: 'Elige una bestia de tu establo.' }; out.bestia = b; }
  cu.favor = Math.min(100, cu.favor + FAVOR_RITUAL); cu.ultimo = p.tActivo; cu.caza0 = p.cazas; cu.abat0 = p.abatidos; delete cu.cebada;
  return out;
}
export type Estado = 'bendice' | 'neutral' | 'castiga';
export const estadoDe = (favor: number): Estado => (favor >= BENDICE ? 'bendice' : favor < CASTIGA ? 'castiga' : 'neutral');
/** Suma de bendiciones y castigos de todo el panteón. `fe`: fracción convertida a tu religión. */
export function efectos(p: Panteon, fe: number): Required<Bendicion> {
  const t: Required<Bendicion> = { prod: 0, oro: 0, comida: 0, ataque: 0, animo: 0, consumo: 0 };
  for (const id of Object.keys(p.dioses) as IdDios[]) {
    const d = def(id), e = estadoDe(p.dioses[id]!.favor);
    const b = e === 'bendice' ? d.bendicion : e === 'castiga' ? d.castigo : {}, k = e === 'bendice' ? Math.max(0.3, fe) : Math.max(0.5, fe);
    for (const [key, v] of Object.entries(b)) t[key as keyof Bendicion] += (v ?? 0) * k;
    t.animo -= (d.adapta ?? 0) * (1 - fe); // la gente que aún no se ha convertido se queja
  }
  t.animo = Math.round(t.animo * 10) / 10; return t;
}
/** Texto corto de una bendición. */
export function textoBendicion(b: Bendicion): string {
  const pc = (v: number) => `${v > 0 ? '+' : ''}${Math.round(v * 100)} %`;
  return [b.prod && `producción ${pc(b.prod)}`, b.oro && `oro ${pc(b.oro)}`, b.comida && `comida ${pc(b.comida)}`, b.ataque && `ataque ${pc(b.ataque)}`, b.animo && `ánimo ${b.animo > 0 ? '+' : ''}${b.animo}`, b.consumo && `consumo ${pc(b.consumo)}`].filter(Boolean).join(', ');
}
/** Todas las combinaciones de 0 a 3 dogmas (para los tests). */
export function* combinaciones(): Generator<Dogma[]> {
  const n = IDS_DOGMAS.length; yield [];
  for (let a = 0; a < n; a++) { yield [IDS_DOGMAS[a]]; for (let b = a + 1; b < n; b++) { yield [IDS_DOGMAS[a], IDS_DOGMAS[b]]; for (let c = b + 1; c < n; c++) yield [IDS_DOGMAS[a], IDS_DOGMAS[b], IDS_DOGMAS[c]]; } }
}
