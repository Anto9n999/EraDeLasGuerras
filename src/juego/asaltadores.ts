// v0.99.348 — ASALTADORES DE CAMINOS (idea del usuario: «añade más enemigos en la Z1 y Z3 que sean asaltadores; los de la
// Z3, más peligrosos»). Cuando el Rey sale de su ciudad por la Z1 (tierras de los saurios) o por la Z3 (Tierras Reinadas),
// de vez en cuando le sale al paso una banda de salteadores que va A POR ÉL (lo ven desde lejos). Si la vence, se queda su
// botín: oro, recursos y minerales exclusivos de esa zona. En la Z1 son cuadrillas de salteadores; en la Z3, desertores de
// los reinos caídos, jinetes de la grieta y señores de la guerra, mucho más duros. Lógica pura (dibujo: render/unidades.ts,
// con el mismo saurio armado de las hordas y su propia paleta).
import type { DefU, TipoU } from './combate';
import type { ArmaHorda } from './hordaNueva';
import type { Recurso } from './economia';
import * as MI from './minerales';

export type TipoAsaltador = 'salteador_cuchillo' | 'salteador_arquero' | 'salteador_jinete' | 'salteador_trampero' | 'salteador_maton' | 'salteador_cabecilla'
  | 'desertor_reino' | 'saqueador_ceniza' | 'jinete_grieta' | 'brujo_cristal' | 'chatarrero_vapor' | 'bombardero_alquitran' | 'rompemuros_canon' | 'senor_guerra';
export interface DefAsaltador extends DefU { zonaA: 1 | 3; pal: { o: string; G: string; g: string; e: string; L: string }; arma: ArmaHorda }
type Extra = { distancia?: boolean; vuela?: boolean; fuerte?: string[] };
const D = (zonaA: 1 | 3, nombre: string, desc: string, vida: number, ataque: number, alcance: number, vel: number, cd: number, arma: ArmaHorda, pal: DefAsaltador['pal'], extra: Extra = {}): DefAsaltador =>
  ({ zonaA, nombre, desc, vida, ataque, alcance, vel, cd, arma, pal, ...extra, fuerte: extra.fuerte as TipoU[] | undefined });

export const ASALTADORES: Record<TipoAsaltador, DefAsaltador> = {
  salteador_cuchillo: D(1, 'Salteador del cuchillo', 'Asalta a los viajeros en los caminos: rápido y con mucho filo.', 60, 9, 1.2, 4.4, 1, 'hacha', { o: '#1c140e', G: '#8a6a4a', g: '#5e4630', e: '#ff4a2a', L: '#c8a878' }),
  salteador_arquero: D(1, 'Salteador arquero', 'Tira desde los matorrales antes de que lo veas.', 42, 8, 6, 4, 1.6, 'ballesta', { o: '#16180e', G: '#6a7a3a', g: '#48562a', e: '#f2c230', L: '#a8b878' }, { distancia: true }),
  salteador_jinete: D(1, 'Jinete salteador', 'Monta un raptor robado: llega el primero y golpea fuerte.', 85, 10, 1.3, 5.8, 1.1, 'maza', { o: '#1a1210', G: '#9a5a3a', g: '#6a3a24', e: '#ffd040', L: '#d8a070' }),
  salteador_trampero: D(1, 'Trampero de caminos', 'Dardos untados en veneno de sapo: ENVENENA.', 48, 7, 5, 4.2, 1.3, 'dardos', { o: '#10180c', G: '#5a7a3a', g: '#3a5626', e: '#c0ff40', L: '#98c070' }, { distancia: true }),
  salteador_maton: D(1, 'Matón de la cuadrilla', 'Escudo de tablones: para a tus soldados mientras los otros roban.', 170, 9, 1.2, 3.2, 1.4, 'escudo', { o: '#1a1410', G: '#7a5a3a', g: '#523c26', e: '#ff8a2a', L: '#b08a5a' }, { fuerte: ['arquero', 'hondero'] }),
  salteador_cabecilla: D(1, 'Cabecilla salteador', 'Manda la cuadrilla: maza con clavos y mucha vida. Si cae, cae la banda.', 280, 15, 1.3, 3.8, 1.2, 'maza', { o: '#200c0c', G: '#8a2a2a', g: '#5a1a1a', e: '#ffe040', L: '#d86a5a' }),
  desertor_reino: D(3, 'Desertor de los reinos caídos', 'Soldado de un reino vencido que ahora vive del pillaje: mosquete que perfora.', 270, 26, 7, 3.6, 1.9, 'mosquete', { o: '#14121a', G: '#4a4a6a', g: '#30304a', e: '#f2c230', L: '#9898c0' }, { distancia: true }),
  saqueador_ceniza: D(3, 'Saqueador de la ceniza', 'Sale de los campos de ceniza con antorcha de brasa: QUEMA.', 320, 28, 1.4, 4.4, 1.1, 'antorcha', { o: '#1e0c08', G: '#6a4a3a', g: '#4a3026', e: '#ffb040', L: '#c89070' }),
  jinete_grieta: D(3, 'Jinete de la grieta', 'Cabalga un draco de la Grieta de los Dragones: vuela y cae sobre el Rey.', 390, 32, 1.8, 6.8, 1.2, 'alas', { o: '#1a0a12', G: '#6a3a5a', g: '#4a2440', e: '#ff6ad0', L: '#c88ab0' }, { vuela: true, fuerte: ['tanque', 'automata'] }),
  brujo_cristal: D(3, 'Brujo ladrón de cristal', 'Roba cristales arcanos y los dispara en rayos de éter.', 250, 34, 6.5, 3.6, 1.6, 'baculo', { o: '#0e0a22', G: '#5a5ab8', g: '#3a3a88', e: '#9affff', L: '#b8c0ff' }, { distancia: true }),
  chatarrero_vapor: D(3, 'Chatarrero de vapor', 'Mochila de chatarra y fuego del Chatarral: QUEMA de cerca.', 430, 30, 2.2, 3.4, 1.2, 'lanzallamas', { o: '#1a140a', G: '#8a6a3a', g: '#5e4626', e: '#ffe040', L: '#d0a860' }, { fuerte: ['lancero', 'espadachin'] }),
  bombardero_alquitran: D(3, 'Bombardero de brea', 'Ollas de brea hirviendo desde lejos: ENVENENA.', 290, 27, 5, 3.4, 1.6, 'brea', { o: '#0a0a06', G: '#2e2a1e', g: '#1e1c14', e: '#c0ff40', L: '#6a604a' }, { distancia: true }),
  rompemuros_canon: D(3, 'Rompemuros del cañón', 'Coraza de placas del Cañón: aplasta escudos y aguanta muchísimo.', 660, 30, 1.4, 2.8, 1.6, 'coraza', { o: '#121418', G: '#6a5a4e', g: '#4a3e34', e: '#ff4a2a', L: '#b0a090' }, { fuerte: ['tanque', 'mecha'] }),
  senor_guerra: D(3, 'Señor de la guerra caído', 'Antiguo general de un reino derrotado, cubierto de cristal: el más peligroso de los caminos.', 1150, 42, 1.6, 3.4, 1.3, 'cristal', { o: '#1a0a0a', G: '#a83a3a', g: '#7a2222', e: '#ffffff', L: '#ffb0a0' }, { fuerte: ['tanque', 'automata', 'mecha'] }),
};
export const ORDEN_ASALTADORES = Object.keys(ASALTADORES) as TipoAsaltador[];
export const defusAsaltadores = () => ASALTADORES as Record<TipoAsaltador, DefU>;

export interface Banda { id: string; nombre: string; zona: 1 | 3; era: number; tropa: [TipoAsaltador, number][]; mult: number; oro: number; rec: Partial<Record<Recurso, number>>; minerales: number }
const B = (id: string, zona: 1 | 3, nombre: string, era: number, tropa: [TipoAsaltador, number][], mult: number, oro: number, rec: Banda['rec'], minerales: number): Banda => ({ id, zona, nombre, era, tropa, mult, oro, rec, minerales });
export const BANDAS: Banda[] = [
  B('cuadrilla', 1, 'Cuadrilla del camino', 1, [['salteador_cuchillo', 3], ['salteador_arquero', 2]], 0.85, 70, { comida: 40, madera: 30 }, 1),
  B('tramperos', 1, 'Tramperos del bosque', 1, [['salteador_trampero', 3], ['salteador_cuchillo', 2]], 0.85, 80, { comida: 30, piedra: 30 }, 1),
  B('jinetes', 1, 'Jinetes salteadores', 2, [['salteador_jinete', 4], ['salteador_arquero', 1]], 1.1, 120, { hierro: 15, madera: 40 }, 1),
  B('cabecilla', 1, 'Banda del cabecilla', 2, [['salteador_cabecilla', 1], ['salteador_maton', 2], ['salteador_cuchillo', 2], ['salteador_arquero', 2]], 1.15, 200, { hierro: 25, comida: 60 }, 2),
  B('desertores', 3, 'Desertores de los reinos', 1, [['desertor_reino', 3], ['rompemuros_canon', 1]], 0.5, 380, { hierro: 60, piedra: 60 }, 2),
  B('ceniza', 3, 'Hijos de la ceniza', 1, [['saqueador_ceniza', 3], ['bombardero_alquitran', 2]], 0.5, 420, { hierro: 50, madera: 80 }, 2),
  B('grieta', 3, 'Jinetes de la grieta', 1, [['jinete_grieta', 3], ['brujo_cristal', 1]], 0.45, 520, { hierro: 70 }, 3),
  B('chatarrera', 3, 'Caravana chatarrera', 1, [['chatarrero_vapor', 2], ['bombardero_alquitran', 1], ['desertor_reino', 2]], 0.42, 560, { hierro: 90, piedra: 40 }, 3),
  B('hueste', 3, 'Hueste del señor caído', 5, [['senor_guerra', 1], ['rompemuros_canon', 2], ['brujo_cristal', 2], ['jinete_grieta', 2], ['desertor_reino', 2]], 0.35, 1100, { hierro: 160, piedra: 120 }, 4),
];
export const BANDA: Record<string, Banda> = Object.fromEntries(BANDAS.map((b) => [b.id, b]));

/** Zona de asalto donde está el Rey: 1 (Z1), 3 (Z3) o 0 (en otras no salen). */
export const zonaAsalto = (x: number, y: number): 0 | 1 | 3 => { const z = MI.zonaMin(x, y); return z === 1 ? 1 : z === 3 ? 3 : 0; };
/** Segundos fuera de la ciudad hasta la siguiente banda (en la Z3 asaltan más a menudo). */
export const espera = (zona: 1 | 3, r: number) => (zona === 3 ? 180 + r * 180 : 300 + r * 240);
/** Bandas que pueden salir en esta zona y era. */
export const bandasDe = (zona: 1 | 3, era: number) => BANDAS.filter((b) => b.zona === zona && b.era <= era);
/** Elige una banda (las grandes, menos a menudo). */
export function elegir(zona: 1 | 3, era: number, r: number): Banda {
  const l = bandasDe(zona, era), pesos = l.map((b) => 1 / b.tropa.reduce((a, [, n]) => a + n, 0)), tot = pesos.reduce((a, p) => a + p, 0);
  let x = r * tot; for (let i = 0; i < l.length; i++) { x -= pesos[i]; if (x <= 0) return l[i]; } return l[l.length - 1];
}
/** Fuerza por era: la misma banda es más dura en eras altas. */
/** C019: en la Z3 la fuerza no sube recta: medida contra una escolta normal de cada era (objetivo: que gane el 60-80 % de las veces o más). */
const FUERZA_Z3 = [0.8, 1.1, 1.7, 2.3, 2.3];
export const multEra = (b: Banda, era: number) => b.mult * (b.zona === 3 ? FUERZA_Z3[Math.max(1, Math.min(5, era)) - 1] : 1 + 0.15 * (Math.max(1, era) - 1));
/** Lista de tropas (con repeticiones) de una banda. */
export const tropas = (b: Banda): TipoAsaltador[] => b.tropa.flatMap(([t, n]) => Array<TipoAsaltador>(n).fill(t));
/** Botín al vencerla: oro y recursos según la era y minerales exclusivos de su zona (los de tier alto, solo en la Z3). */
export function botin(b: Banda, era: number, r: number): { oro: number; rec: Partial<Record<Recurso, number>>; mineral: string; n: number } {
  const k = 1 + 0.35 * (Math.max(1, era) - 1), rec: Partial<Record<Recurso, number>> = {};
  for (const [q, v] of Object.entries(b.rec) as [Recurso, number][]) rec[q] = Math.round(v * k);
  const l = MI.exclusivosDe(b.zona).filter((i) => MI.MINERALES[i].tier <= (b.zona === 3 ? 9 : 3));
  return { oro: Math.round(b.oro * k), rec, mineral: l[Math.floor(r * l.length) % l.length], n: b.minerales };
}
/** Fuerza total de una banda (vida × ataque), para comparar zonas. */
export const fuerza = (b: Banda, era = 1) => tropas(b).reduce((a, t) => a + ASALTADORES[t].vida * ASALTADORES[t].ataque, 0) * multEra(b, era) ** 2;
