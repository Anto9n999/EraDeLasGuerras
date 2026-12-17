/** v0.99.135: tres interiores más para el modo historia (usan el motor de escenas del castillo).
 *  - TIENDA DE CAMPAÑA: antes de una batalla, el Rey planea el ataque con sus capitanes. Cada pista del plan
 *    (informe del explorador, mapa del terreno, prisionero) quita un 5 % de fuerza al enemigo (hasta un 15 %).
 *  - ALMACÉN DEL PUERTO / LONJA DEL MERCADO: en los capítulos de «entregar», el intendente recibe el cargamento en
 *    persona (es lo MISMO que el botón del panel) y, por cada pista encontrada, la relación sube un poco más.
 *  - TEMPLO: en los capítulos de «relación», una ofrenda en el templo del reino sube la relación (una vez por capítulo).
 *    Fuera de la historia, el templo de cualquier ciudad se puede visitar (ofrenda de 20 de oro, +1 de relación).
 *  Si no entras, la historia sigue igual: estas escenas sólo ayudan. */
import type { IdHist } from './historias';
import type { Actor, Escena, Paso } from './escenasCastillo';

const vacio = { a: [] as Paso[], b: [] as Paso[] };
const pct = (v: number) => `${Math.round(v * 100)} %`;

// ---------------- tienda de campaña ----------------
export interface DatosBatalla { nombre: string; reino: string; oleadas: number; tropas: string[]; solo: boolean }
export function tiendaDe(id: IdHist, cap: number, b: DatosBatalla, plan: number): Escena {
  const tropas = b.tropas.length ? [...new Set(b.tropas)].slice(0, 3).join(', ') : 'de todo un poco';
  const act: Actor[] = [{ id: 'capitan', nombre: 'Tu capitán de campaña', retrato: '🎖️', aspecto: 'guardia', en: 'mapas' },
    { id: 'explorador', nombre: 'Explorador', retrato: '🏹', aspecto: 'criado', en: 'izq2' },
    { id: 'centinela', nombre: 'Centinela', retrato: '💂', aspecto: 'guardia', en: 'g2' }];
  return { id, cap, lugar: 'tienda', sala: 'Tienda de campaña', sinDama: true, actores: act,
    guion: [{ t: 'dice', q: 'narr', x: `Tu tienda de campaña, frente a «${b.nombre}» (${b.reino}). Huele a cuero, a cera y a nervios.` },
      { t: 'dice', q: 'centinela', x: '¡Majestad en la tienda! El capitán os espera en la mesa de guerra.' },
      { t: 'habla', q: 'capitan', x: 'Ve a la mesa de guerra y habla con tu capitán.' },
      { t: 'dice', q: 'capitan', x: `Ahí delante tienen ${b.oleadas > 1 ? `${b.oleadas} líneas de defensa` : 'una sola línea, pero bien plantada'}: ${tropas}.${b.solo ? ' Y vais a ir solo, Majestad. No me gusta nada.' : ''}` },
      { t: 'dice', q: 'capitan', x: `Cuanto más sepamos, menos sangre. El explorador ha vuelto; hay un mapa del terreno en el rincón y un prisionero junto a las armas. Cada cosa que averigüéis les quita un ${pct(0.05)} de fuerza (hasta un ${pct(0.15)}).${plan > 0 ? ` Ya tenemos un plan que les quita un ${pct(plan)}.` : ''}` },
      { t: 'habla', q: 'explorador', x: 'Habla con el explorador.' },
      { t: 'dice', q: 'explorador', x: 'He dado la vuelta entera, Majestad. Tienen la retaguardia floja y los centinelas se duermen antes del alba.' },
      { t: 'ir', a: 'pie_trono', x: 'Cuando tengas lo que quieras, vuelve a la mesa de guerra para fijar el plan.' },
      { t: 'dice', q: 'rey', x: 'Atacaremos por donde no miran. Que cada capitán sepa dónde tiene que estar.' },
      { t: 'dice', q: 'capitan', x: 'A la orden. Cuando salgáis de la tienda, el plan está en marcha.' },
      { t: 'cumple' }],
    tras: vacio,
    pistas: [{ en: 'biblio', nombre: 'Mapa del terreno', x: `Un mapa a carboncillo: hay una cañada que llega hasta «${b.nombre}» sin que se vea desde las torres. (−5 % de fuerza enemiga)` },
      { en: 'armeria', nombre: 'Prisionero', x: `Un soldado de ${b.reino}, atado y asustado: «Nuestro jefe no ha dormido en tres días. Si cae él, los demás corren.» (−5 % de fuerza enemiga)` },
      { en: 'capilla', nombre: 'Informe de víveres', x: 'Las cuentas del enemigo, robadas a un aguador: les queda agua para dos días. Están cansados. (−5 % de fuerza enemiga)' }] };
}

// ---------------- almacén del puerto / lonja ----------------
/** Relación extra por cada pista encontrada en el almacén. */
export const REL_ALMACEN = 1, REL_ENTREGA = 2;
export function almacenDe(id: IdHist, cap: number, reino: string, carga: string, falta: string | null, puerto: boolean): Escena {
  const sala = puerto ? 'Almacén del puerto' : 'Lonja del mercado';
  return { id, cap, lugar: 'almacen', sala, sinDama: true,
    actores: [{ id: 'intendente', nombre: `Intendente de ${reino}`, retrato: '📒', aspecto: 'consejero', en: 'trono' },
      { id: 'estibador', nombre: 'Estibador', retrato: '📦', aspecto: 'criado', en: 'izq2' }],
    guion: [{ t: 'dice', q: 'narr', x: `${sala} de ${reino}: pilas de cajas, sacos, cuerdas y gente que grita números.` },
      { t: 'dice', q: 'estibador', x: puerto ? '¡Cuidado con la cabeza! Si vienes a entregar, el intendente está al fondo, en el mostrador.' : '¡Paso, paso! Si traes mercancía, el intendente está al fondo.' },
      { t: 'habla', q: 'intendente', x: 'Ve al mostrador del fondo y habla con el intendente.' },
      { t: 'dice', q: 'intendente', x: `Ah, el cargamento prometido: ${carga}. Lo apunto en el libro y mis mozos lo descargan.` },
      falta ? { t: 'dice', q: 'intendente', x: `Pero aquí no cuadra: te falta ${falta}. Vuelve cuando lo tengas y lo cerramos.` }
        : { t: 'dice', q: 'intendente', x: 'Mientras cuento, echa un vistazo: los papeles del almacén dicen mucho de un reino. Cada cosa que veas, mejor quedarás con ellos.' },
      { t: 'ir', a: 'pie_trono', x: 'Cuando quieras, vuelve al mostrador para cerrar la entrega.' },
      { t: 'dice', q: 'rey', x: falta ? 'Volveré con lo que falta.' : 'Todo vuestro. Que se sepa en la corte quién lo ha traído.' },
      { t: 'cumple' }],
    tras: vacio,
    pistas: [{ en: 'biblio', nombre: 'Libro de cuentas', x: `Las cuentas de ${reino}: llevan meses comprando grano fuera. Tu entrega llega justo a tiempo. (+${REL_ALMACEN} de relación)` },
      { en: 'mapas', nombre: 'Carta de un mercader', x: 'Un mercader se queja de que le roban en los caminos. Si le escoltas algún día, te lo agradecerá. (+1 de relación)' },
      { en: 'capilla', nombre: 'Sello de la corte', x: `Cajas con el sello real de ${reino}: esto va directo al palacio. Que vean que lo pagas tú. (+1 de relación)` }] };
}

// ---------------- templo ----------------
export const REL_OFRENDA_PISTA = 1, ORO_OFRENDA = 20;
const SACERDOTE: Actor = { id: 'sacerdote', nombre: 'Sumo sacerdote', retrato: '🕯', aspecto: 'consejero', en: 'trono' };
/** Ofrenda en un capítulo de «relación» de la historia. */
export function temploDe(id: IdHist, cap: number, reino: string, rel: number, meta: number, sube: number): Escena {
  return { id, cap, lugar: 'templo', sala: `Templo mayor de ${reino}`, sinDama: true,
    actores: [SACERDOTE, { id: 'novicia', nombre: 'Novicia', retrato: '📿', aspecto: 'criado', en: 'izq2' }],
    guion: [{ t: 'dice', q: 'narr', x: `El templo mayor de ${reino}. Velas, incienso y un silencio que hasta el Rey respeta.` },
      { t: 'dice', q: 'novicia', x: 'Bienvenido, peregrino. El sumo sacerdote recibe las ofrendas junto al altar.' },
      { t: 'ir', a: 'pie_trono', x: 'Recorre la nave y acércate al altar.' },
      { t: 'dice', q: 'sacerdote', x: `Un rey extranjero que se arrodilla en nuestra casa… Eso se cuenta en la corte. (Relación ahora: ${Math.round(rel)} de ${meta})` },
      { t: 'dice', q: 'sacerdote', x: `Haz tu ofrenda y ${reino} lo sabrá: +${sube} de relación. Lee también lo que hay en el templo: quien conoce nuestras historias, nos entiende mejor.` },
      { t: 'ir', a: 'alfombra', x: 'Cuando quieras, vuelve ante el altar para hacer la ofrenda.' },
      { t: 'dice', q: 'rey', x: `Por la paz entre mi casa y ${reino}.` },
      { t: 'efecto', e: 'luz' },
      { t: 'cumple' }],
    tras: vacio,
    pistas: [{ en: 'armeria', nombre: 'Libro de los fieles', x: `Nombres de familias nobles de ${reino} que rezan aquí cada semana. Ya sabes a quién saludar. (+${REL_OFRENDA_PISTA} de relación)` },
      { en: 'capilla', nombre: 'Ofrendas de la gente', x: 'Flores, pan y monedas pequeñas. La gente sencilla quiere paz, no guerras. (+1 de relación)' },
      { en: 'biblio', nombre: 'Mural antiguo', x: 'Un mural de dragones y reyes que firman la paz sobre un río. Hubo un tiempo en que todos eran amigos. (+1 de relación)' }] };
}
/** Visita libre a un templo de cualquier ciudad conocida (fuera de la historia). */
export function temploLibre(id: IdHist, sala: string, reino: string, puede: boolean, lore: string[]): Escena {
  const l = [...lore, ...LORE_TEMPLO].slice(0, 3);
  return { id, cap: -1, lugar: 'templo', sala, sinDama: true,
    actores: [SACERDOTE, { id: 'peregrino', nombre: 'Peregrino', retrato: '🧳', aspecto: 'criado', en: 'izq2' }],
    guion: [{ t: 'dice', q: 'narr', x: `${sala}. Velas, incienso y piedra vieja.` },
      { t: 'ir', a: 'pie_trono', x: 'Recorre la nave y acércate al altar.' },
      { t: 'dice', q: 'sacerdote', x: puede ? `Una ofrenda de ${ORO_OFRENDA} de oro y ${reino} sabrá que respetas su fe.` : 'Ya hiciste tu ofrenda hace poco. Vuelve otro día, rey; los dioses no tienen prisa.' },
      { t: 'habla', q: 'peregrino', x: 'Habla con el peregrino.' },
      { t: 'dice', q: 'peregrino', x: l[0] },
      { t: 'ir', a: 'alfombra', x: 'Vuelve ante el altar cuando quieras irte.' },
      { t: 'cumple' }],
    tras: vacio,
    pistas: [{ en: 'biblio', nombre: 'Mural antiguo', x: l[1] }, { en: 'capilla', nombre: 'Inscripción', x: l[2] }] };
}
export const LORE_TEMPLO = [
  'Dicen que el primer dragón nació de una tormenta y que por eso los truenos suenan como rugidos.',
  'Antes de las guerras, los reinos firmaban la paz con sangre de dragón… o eso pone en la piedra.',
  'Aquí se reza al Sol de Bronce, que según los viejos se apagará el día que no quede ni un rey honrado.',
  'Los sacerdotes guardan un libro con todas las guerras. Las últimas páginas están en blanco.',
];
