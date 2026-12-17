// v0.99.166 — PANTEONES DEL NORTE (pedido del usuario): un grupo de dioses INVENTADOS por cada reino del hielo, con un nombre
// genérico de grupo (como «los dioses olímpicos», pero propio del juego: nada de dioses reales). Se ven en un retrato de grupo.
// Regla «cada mecánica, su edificio»: se honran en el SANTUARIO DEL NORTE (edificio polar). Cada santuario honra a UN panteón de
// un reino que ya se te haya rendido y da su bendición mientras tenga ofrendas: cada ciclo gasta solo un poco de los materiales
// de ese reino. Si faltan, la bendición se pausa (no hay castigo: lo malo siempre se puede evitar). Lógica pura.
import type { IdHielo } from './reinosHielo';
import type { IdMat, Materiales } from './confin';

export interface Deidad { titulo: string; rasgo: string; /** colores de su figura en el retrato */ manto: string; adorno: string; forma: 'alto' | 'ancho' | 'bestia' | 'velado' }
export interface Efecto { consumo?: number; colonias?: number; prod?: number; ataque?: number }
export interface DefPanteon { nombre: string; lema: string; desc: string; fondo: [string, string]; miembros: Deidad[]; efecto: Efecto; textoEfecto: string; ofrenda: Materiales }
export const PANTEONES: Record<IdHielo, DefPanteon> = {
  escarcha: {
    nombre: 'Los Señores del Invierno', lema: 'Lo que el hielo guarda, no se pudre.',
    desc: 'Cuatro reyes de escarcha que nunca han visto el sol: la Reina Blanca que congela el tiempo, el Herrero del Granizo, la Dama de la Ventisca y el Guardián de los Glaciares.',
    fondo: ['#1e3a5a', '#4a7aa8'],
    miembros: [
      { titulo: 'La Reina Blanca', rasgo: 'detiene el tiempo con su aliento', manto: '#e8f4ff', adorno: '#9ad8ff', forma: 'alto' },
      { titulo: 'El Herrero del Granizo', rasgo: 'forja escudos de hielo', manto: '#6a8aa8', adorno: '#c8d4e0', forma: 'ancho' },
      { titulo: 'La Dama de la Ventisca', rasgo: 'esconde a los suyos en la nieve', manto: '#b8d8f0', adorno: '#ffffff', forma: 'velado' },
      { titulo: 'El Guardián de los Glaciares', rasgo: 'un oso de hielo que no duerme', manto: '#9ab8d0', adorno: '#5a7898', forma: 'bestia' },
    ],
    efecto: { consumo: -0.15 }, textoEfecto: 'tu pueblo come un 15 % menos (el frío lo conserva todo)', ofrenda: { escarcha: 1, sal_nieve: 1 },
  },
  mamut: {
    nombre: 'Los Padres de la Manada', lema: 'Ningún clan camina solo.',
    desc: 'Los antepasados de los clanes, convertidos en gigantes: el Gran Mamut de los colmillos de oro, la Madre de las Pieles, el Cazador Eterno y la Vieja del Fuego de Hueso.',
    fondo: ['#4a3420', '#8a6a3a'],
    miembros: [
      { titulo: 'El Gran Mamut', rasgo: 'sus pasos abren los caminos', manto: '#8a6a4a', adorno: '#f2c230', forma: 'bestia' },
      { titulo: 'La Madre de las Pieles', rasgo: 'abriga a todos los clanes', manto: '#c8a878', adorno: '#e8dcc0', forma: 'ancho' },
      { titulo: 'El Cazador Eterno', rasgo: 'nunca falla una jabalina', manto: '#6a4a30', adorno: '#e8dcc0', forma: 'alto' },
      { titulo: 'La Vieja del Fuego de Hueso', rasgo: 'guarda las brasas del clan', manto: '#5a3a2a', adorno: '#ff8a2a', forma: 'velado' },
    ],
    efecto: { colonias: 0.5 }, textoEfecto: 'tus colonias del norte producen un 50 % más', ofrenda: { marfil: 1, lana_mamut: 1 },
  },
  aurora: {
    nombre: 'El Coro de la Aurora', lema: 'Cantamos y el cielo se enciende.',
    desc: 'Luces vivas que bajan del cielo polar: la Voz Verde, el Tejedor de Luz, los Gemelos del Alba y el Ojo que todo lo lee en las estrellas.',
    fondo: ['#0e2a2a', '#2a6a5a'],
    miembros: [
      { titulo: 'La Voz Verde', rasgo: 'su canto enciende la aurora', manto: '#7affc8', adorno: '#e8fff4', forma: 'alto' },
      { titulo: 'El Tejedor de Luz', rasgo: 'teje el cielo como una tela', manto: '#5ad8a8', adorno: '#c8a0ff', forma: 'velado' },
      { titulo: 'Los Gemelos del Alba', rasgo: 'uno trae la luz y otro la guarda', manto: '#a0f0ff', adorno: '#ffd870', forma: 'ancho' },
      { titulo: 'El Ojo Estrellado', rasgo: 'lee el futuro en las estrellas', manto: '#3a8a7a', adorno: '#ffffff', forma: 'alto' },
    ],
    efecto: { prod: 0.12 }, textoEfecto: 'todo tu reino produce un 12 % más', ofrenda: { polvo_aurora: 1, cuarzo_boreal: 1 },
  },
  colmillo: {
    nombre: 'La Jauría Eterna', lema: 'La manada caza unida.',
    desc: 'Los lobos que corrieron antes que el mundo: el Alfa Gris, la Loba de la Luna Helada, el Cuervo de las Batallas y el Viejo Colmillo, que recuerda cada cacería.',
    fondo: ['#2a2a34', '#5a5a6a'],
    miembros: [
      { titulo: 'El Alfa Gris', rasgo: 'guía a la manada a la victoria', manto: '#c8d0d8', adorno: '#ff4a2a', forma: 'bestia' },
      { titulo: 'La Loba de la Luna Helada', rasgo: 'caza bajo la luna', manto: '#e8eef4', adorno: '#9ad8ff', forma: 'alto' },
      { titulo: 'El Cuervo de las Batallas', rasgo: 'vuela sobre todas las guerras', manto: '#2a2a34', adorno: '#c8902c', forma: 'velado' },
      { titulo: 'El Viejo Colmillo', rasgo: 'recuerda cada cacería', manto: '#8a8a94', adorno: '#e8dcc0', forma: 'ancho' },
    ],
    efecto: { ataque: 0.12 }, textoEfecto: 'tu ejército pega un 12 % más fuerte', ofrenda: { piel_lobo: 1, grasa_morsa: 1 },
  },
};
/** Cada cuánto (s) gasta el santuario su ofrenda. Una ofrenda mantiene la bendición todo el ciclo. */
export const CICLO_OFRENDA = 600;

export interface Santuario { panteon?: IdHielo; /** hasta cuándo (ms) dura la bendición pagada */ hasta?: number }
/** ¿Está bendiciendo ahora este santuario? */
export const bendice = (s: Santuario, ahora: number) => !!s.panteon && (s.hasta ?? 0) > ahora;
/** Intenta pagar la ofrenda del siguiente ciclo: devuelve el nuevo `hasta`, o null si no hay materiales (la bendición se pausa). */
export function renovar(s: Santuario, ahora: number, tiene: (m: Materiales) => boolean): number | null {
  if (!s.panteon || bendice(s, ahora)) return null;
  return tiene(PANTEONES[s.panteon].ofrenda) ? ahora + CICLO_OFRENDA * 1000 : null;
}
/** Bendiciones activas: un panteón honrado en dos santuarios no suma dos veces. */
export function efectos(santuarios: readonly Santuario[], ahora: number): Required<Efecto> {
  const ef = { consumo: 0, colonias: 0, prod: 0, ataque: 0 }, vistos = new Set<IdHielo>();
  for (const s of santuarios) {
    if (!bendice(s, ahora) || vistos.has(s.panteon!)) continue;
    vistos.add(s.panteon!);
    for (const [k, v] of Object.entries(PANTEONES[s.panteon!].efecto) as [keyof Efecto, number][]) ef[k] += v;
  }
  return ef;
}
export const materialesOfrenda = (id: IdHielo) => Object.keys(PANTEONES[id].ofrenda) as IdMat[];
