// v0.99.470 (regla del usuario, 25-12-2026): SI EL REY MUERE SIN ESPOSA NI HIJOS, SE ACABA LA PARTIDA. Sin plazos de gracia.
// Como al principio no hay respaldo, el comienzo es más blando y hay un último aliento para huir; y después de heredar, el nuevo Rey
// vuelve a estar solo mientras la Reina guarda luto, así que siempre merece la pena sobrevivir. Lógica pura (sin DOM).
import { esBebe, heredero, type EstadoHijos, type Hijo } from './hijos';

/** ¿Quién seguiría la dinastía? Una esposa que no esté de luto o cualquier hijo, aunque sea un bebé. */
export const hayRespaldo = (consortes: readonly { luto: number }[], hijos: EstadoHijos) => consortes.some((c) => c.luto <= 0) || hijos.lista.length > 0;
/** El hijo que salva la corona: el mayor sin destino; si no hay y tampoco hay esposa libre, cualquiera (reina por él un regente). */
export function sucesor(consortes: readonly { luto: number }[], hijos: EstadoHijos): { hijo: Hijo | null; regencia: boolean } {
  const h = heredero(hijos); if (h) return { hijo: h, regencia: false };
  if (consortes.some((c) => c.luto <= 0)) return { hijo: null, regencia: false };
  const l = hijos.lista, otro = l.find((x) => !x.mujer && !esBebe(x)) ?? l.find((x) => !esBebe(x)) ?? l[0] ?? null;
  return { hijo: otro, regencia: !!otro };
}
/** v0.99.500 (H064): «Lo mató un estegosaurio, al este de la ciudad». */
export function causaMuerte(por: { que: string; quien?: string; hembra?: boolean } | undefined, dx: number, dy: number, lugar = ''): string {
  const d = Math.hypot(dx, dy), donde = lugar || (d < 14 ? 'en su propia ciudad' : `${['al este', 'al sureste', 'al sur', 'al suroeste', 'al oeste', 'al noroeste', 'al norte', 'al noreste'][((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8]} de la ciudad${d > 200 ? ', muy lejos' : ''}`); // lugar: bajo tierra o en una mazmorra no hay rumbo que valga
  return por ? `Lo mató ${por.quien ? `${por.hembra ? 'una' : 'un'} ${por.que.toLowerCase()}` : por.que}, ${donde}.` : `Cayó ${donde}.`;
}
/** Quién hereda, dicho con lo que hay de verdad: sin hijos nacidos, un hermano del Rey; nunca un hijo que no existe. */
export const textoSucesor = (o: { nuevo: string; hijo?: string; madre?: string; regencia: boolean; espera?: string }) =>
  o.regencia ? `La sangre de ${o.hijo} salva la dinastía: ${o.nuevo} toma la corona en su nombre.`
    : o.hijo ? `Su hijo${o.madre ? `, nacido de ${o.madre},` : ''} toma la corona.`
      : `No tenía hijos crecidos: su hermano menor toma la corona.${o.espera ? ` ${o.espera} aún espera un hijo del Rey caído, que podrá heredar.` : ''}`;
export type Final = 'hereda' | 'fin' | 'recupera';
/** Qué pasa al morir. Solo se recupera sin más en el tutorial y en la dificultad que promete que la partida nunca se acaba. */
export const alMorir = (respaldo: boolean, conFin: boolean, tutorial: boolean): Final => (respaldo ? 'hereda' : tutorial || !conFin ? 'recupera' : 'fin');

/** Con pocos vecinos y sin respaldo, al Rey le hacen la mitad de daño; sube poco a poco hasta el daño entero. `popMax`: récord de vecinos (perder gente no lo ablanda). */
export const POP_BLANDO = 25, POP_ENTERO = 55, DANO_INICIAL = 0.5;
export const multDano = (popMax: number, respaldo: boolean) => (respaldo ? 1 : Math.min(1, DANO_INICIAL + (1 - DANO_INICIAL) * Math.max(0, (popMax - POP_BLANDO) / (POP_ENTERO - POP_BLANDO))));

/** El daño baja al momento, pero solo sube la mitad cada diez minutos: casarse no lo hace de golpe un 60 % más frágil. */
export const SUBE_S = 1200;
export const seguirDano = (ahora: number | undefined, meta: number, dt: number) => (ahora === undefined || meta < ahora ? meta : Math.min(meta, ahora + dt / SUBE_S));
/** Sin familia y con el jugador mirando la ciudad (no lleva al Rey), si está malherido junto a casa se mete solo en el castillo. */
export const VIDA_CUBIERTO = 0.4;
export const seGuarece = (o: { llevaRey: boolean; respaldo: boolean; vida: number; dist: number; radio: number }) => !o.llevaRey && !o.respaldo && o.vida > 0 && o.vida < VIDA_CUBIERTO && o.dist <= o.radio + 8;
/** Sin familia, las bestias grandes que viven cerca de casa van de una en una. */
export const CERCA_CASA = 60, BESTIA_GRANDE = 200;

/** Último aliento: sin respaldo, el golpe mortal lo deja en pie con un cuarto de la vida. Una vez cada diez minutos de reinado. */
export const ALIENTO_CADA = 600, ALIENTO_VIDA = 0.25, ALIENTO_INVUL = 2.5;
export const hayAliento = (reloj: number, ultimo: number | undefined, respaldo: boolean) => !respaldo && (ultimo === undefined || reloj - ultimo >= ALIENTO_CADA);
/** v0.99.502 (H078): dónde empieza el heredero. Con la ciudad atacada, dentro del castillo y no en medio de la horda que mató al anterior: en el salón si el jugador lo lleva, a cubierto si mira la ciudad. */
export const dondeEmpieza = (ataque: boolean, llevaRey: boolean): 'puerta' | 'salon' | 'cubierto' => (!ataque ? 'puerta' : llevaRey ? 'salon' : 'cubierto');
export const textoEmpieza = (ataque: boolean) => (ataque ? 'Empieza a cubierto, dentro de tu castillo: sal cuando quieras, pero no dejes que lo derriben.' : 'Empieza en la puerta de tu castillo.');
/** Por debajo de esta parte de la vida, sin respaldo, se avisa de lo que se juega. */
export const VIDA_AVISO = 0.4;

/** v0.99.494 (H016): mientras una escena a pantalla completa tapa el juego, nada le quita vida al Rey ni a su barco, venga de donde venga (golpes, fieras, frío, veneno…).
 *  Se llama en cada fotograma, antes y después de mover el mundo; `g` recuerda lo que tenían. Curarse sí se puede. */
export interface Resguardo { vida: number | null; casco: number | null }
export function resguardar(g: Resguardo, leyendo: boolean, m: { rey: { vida: number; muerto: number }; casco?: { vida: number } | null }, vidaMax: number) {
  if (!leyendo || m.rey.muerto > 0) { g.vida = g.casco = null; return; }
  if (g.vida !== null) m.rey.vida = Math.min(vidaMax, Math.max(m.rey.vida, g.vida)); g.vida = m.rey.vida;
  if (!m.casco) { g.casco = null; return; }
  if (g.casco !== null) m.casco.vida = Math.max(m.casco.vida, g.casco); g.casco = m.casco.vida;
}
/** segundos sin recibir daño al cerrar la escena, para volver a mirar el campo */
export const GRACIA_ESCENA = 2;
