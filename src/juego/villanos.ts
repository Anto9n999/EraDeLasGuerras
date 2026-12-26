/** v0.99.141: VILLANOS EN PERSONA. En la batalla clave de cada historia (o, en la Legión, en un asalto a tu ciudad), en la ÚLTIMA oleada, el villano baja al campo:
 *  una unidad con nombre propio, mucho más dura, que hay que abatir para ganar (forma parte del campamento). Al aparecer
 *  y al caer dice su frase. Lógica pura. */
import type { IdHist } from './historias';
import { HISTORIAS } from './historias';
import type { TipoU } from './combate';

export interface Villano { cap: number; nombre: string; tipo: TipoU; /** fuerza sobre la del campamento */ fuerza: number; entra: string; cae: string; /** segundo villano de la misma historia (otro capítulo) */ sig?: Villano }

export const VILLANOS: Partial<Record<IdHist, Villano>> = {
  marfil: { cap: 4, nombre: 'Gorrak Colmillo Rojo', tipo: 'jefe', fuerza: 3, entra: '¡Corvan nos abrió la puerta! ¡Marfil es nuestra!', cae: 'El Colmillo Rojo… se rompe…' },
  escudo: { cap: 4, nombre: 'Barbanegra el Desollador', tipo: 'jefe', fuerza: 3, entra: '¡A ver qué tal resisten esos escudos azules!', cae: 'Malditos… caballeros…' },
  jade: { cap: 5, nombre: 'Sombra Verde, rey de los saqueadores', tipo: 'jefe', fuerza: 3, entra: '¡La cura vale su peso en oro! ¡Cogedla toda!', cae: 'Debí… quedarme en las montañas…' },
  sal: { cap: 4, nombre: 'Capitán Alquitrán', tipo: 'jefe', fuerza: 3, entra: '¡Si no hay brea, que haya sal! ¡Saquead Salinas!', cae: 'El mar… me reclama…' },
  vapor: { cap: 5, nombre: 'Kharn Máscara de Hollín', tipo: 'caudillo_ceniza', fuerza: 2.6, entra: '¡Ardan las calderas de la República!', cae: 'La ceniza… vuelve a la ceniza…' },
  ambar: { cap: 5, nombre: 'Rask, corsario de Mordaunt', tipo: 'jefe', fuerza: 3, entra: 'Mordaunt paga bien. Y yo cobro en sangre.', cae: 'Ni todo el oro… de la Liga…' },
  ceniza: { cap: 7, nombre: 'Gharr Tizón, el caudillo', tipo: 'jefe', fuerza: 3.4, entra: '¡¿Mi hija y un forastero?! ¡Os quemaré a los dos!', cae: 'Ashra… hija… eras más fuerte que yo…' },
  laton: { cap: 7, nombre: 'Capataz mayor Ferrus', tipo: 'engranero_laton', fuerza: 2.6, entra: '¡A los hornos con los rebeldes! ¡Que nadie salga!', cae: 'Las cadenas… se rompen…' },
  brea: { cap: 7, nombre: 'Barón Graso', tipo: 'bombardero_brea', fuerza: 2.6, entra: 'Umbra, querida… la Familia no perdona.', cae: 'Mis pozos… mi oro…' },
  eter: { cap: 7, nombre: 'Archimago Vesper', tipo: 'arcanista', fuerza: 3, entra: 'El grimorio pertenece al Cónclave. Y vosotros, al olvido.', cae: 'El velo… me llama…' },
  tormenta: { cap: 9, nombre: 'Vharos el Trueno', tipo: 'capitan_trueno', fuerza: 3, entra: '¡Kaela! ¡Esta vez te hundo con tu nuevo amo!', cae: 'El trueno… se apaga…' },
  draconis: { cap: 11, nombre: 'Emperador Ignaroth', tipo: 'jefe', fuerza: 4, entra: '¡Hija traidora! ¡Arderéis tú y tu reino de barro!', cae: 'Vaelis… el trono… es tuyo…' },
  legion: { cap: 5, nombre: 'Tribuno Varro', tipo: 'pretoriano_ceniza', fuerza: 2.5, entra: 'Pavesa Lanzagard. La diezma te esperaba. Hoy la cobro yo mismo.', cae: 'La Legión… no olvida… Pavesa…',
    sig: { cap: 9, nombre: 'Legado Magno Vexilo', tipo: 'pretoriano_ceniza', fuerza: 3.4, entra: 'Desertores. Os clavaré en vuestros propios arados.', cae: 'Nunca… ningún Legado… había caído…' } },
  corona: { cap: 7, nombre: 'General Engranaje, mano del Rey Relojero', tipo: 'guardia_reloj', fuerza: 3, entra: 'Su Majestad ha decidido que vuestro tiempo se acaba.', cae: 'Tic… tac… se acabó… la cuerda…' },
};

/** v0.99.495 (H020): los duelos del Rey solo. El rival es uno de la guardia, con nombre, frase y barra; aguanta más, no pega más. */
export interface Duelo extends Omit<Villano, 'cap' | 'fuerza' | 'sig'> { aguante: number }
export const DUELOS: Record<string, Duelo> = {
  'El gólem guardián': { nombre: 'Gólem guardián', tipo: 'golem_laton', aguante: 2.8, entra: 'INTRUSO. PUERTA CERRADA. APLASTAR.', cae: 'Caldera… a… cero…' },
  'Duelo con el caballero de vapor': { nombre: 'Caballero de vapor', tipo: 'caballero_vapor', aguante: 3, entra: 'Sin trucos ni soldados, forastero. Que gane el mejor.', cae: 'Bien… peleado…' },
  'Duelo con el campeón': { nombre: 'Campeón de Gharr', tipo: 'caudillo_ceniza', aguante: 2.2, entra: '¡Mi caudillo quiere tu cabeza en una pica!', cae: 'Gharr… no me creerá…' },
  'Cazador de magos': { nombre: 'Cazador de magos', tipo: 'arcanista', aguante: 5, entra: 'Aparta. Esa maga ya tiene dueño: el Cónclave.', cae: 'El Cónclave… mandará a otro…' },
};
/** los demás rivales del Rey solo (matones, capataces…): caían en segundos */
export const AGUANTE_SOLO = 1.8;
/** Quita al rival del duelo de la guardia (él sale aparte, como jefe). */
export const sinRival = <T extends string>(guardia: T[], d: Duelo): T[] => { const i = guardia.indexOf(d.tipo as unknown as T); return i < 0 ? guardia : guardia.filter((_, k) => k !== i); };
/** Todos los villanos de una historia (el principal y los siguientes). */
export const villanosDe = (id: IdHist): Villano[] => { const out: Villano[] = []; for (let v: Villano | undefined = VILLANOS[id]; v; v = v.sig) out.push(v); return out; };
/** Busca un villano por su nombre (para sus avisos y su retrato). */
export const villanoPorNombre = (id: IdHist, nombre: string): Pick<Villano, 'nombre' | 'entra' | 'cae'> | null => villanosDe(id).find((v) => v.nombre === nombre) ?? Object.values(DUELOS).find((v) => v.nombre === nombre) ?? null;
/** Villano que debe salir ahora en la batalla de la historia (sólo en su capítulo y en la última oleada). */
export function villanoAhora(id: IdHist | null, cap: number, ola: number): Villano | null {
  if (!id) return null;
  const v = villanosDe(id).find((x) => x.cap === cap); if (!v) return null;
  const o = HISTORIAS[id].caps[cap]?.obj;
  return o && (o.t === 'batalla' || o.t === 'asalto') && ola === o.oleadas - 1 ? v : null;
}
