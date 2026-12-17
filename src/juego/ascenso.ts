// v0.99.150 — Z4 fase 2: VUELO POLAR y FORJA DEL ASCENSO (lógica pura).
//  · Vuelo polar: lo da que se rindan los cuatro reinos del hielo. NO hace volar a nada solo: deja (1) acondicionar con
//    estabilizadores los voladores que ya tienes y (2) entrenar tropas polares, que nacen preparadas para las turbulencias.
//  · Forja del Ascenso: un edificio que se descubre en la Z4 (unas ruinas en el continente helado). Reconvierte una tropa
//    ya hecha en otra de tier más alto DE SU MISMA NATURALEZA: un humano sigue siendo humano, un jinete sigue siendo
//    jinete sobre su bestia, una bestia sigue siendo bestia, una máquina sigue siendo máquina, y lo que vuela sigue volando.
import type { DefU, TipoU } from './combate';

// ---------------- tropas polares ----------------
export type TipoPolar = 'jinete_buho' | 'rompevientos' | 'halcon_escarcha' | 'autogiro_ventisca' | 'ciudadela_boreal' | 'crucero_carga' | 'crucero_artillado'; // v0.99.157: + 3 voladores polares y los dos cruceros del 4.º reino
export const DEF_POLAR: Record<TipoPolar, DefU & { polar: true }> = {
  jinete_buho: { nombre: 'Jinete de búho nival', desc: 'Un jinete con pieles sobre un búho gigante de las nieves: vuela entre las turbulencias del norte como si nada.', vida: 260, ataque: 22, alcance: 1.3, vel: 7.5, cd: 0.9, coste: { comida: 180, laton: 60, oro: 180 }, entreno: 22, era: 4, vuela: true, montura: true, polar: true, fuerte: ['ballestero', 'arquero', 'mosquetero'] },
  rompevientos: { nombre: 'Rompevientos', desc: 'Dirigible acorazado de placas de acero con cuchilla rompevientos, aletas estabilizadoras, calderas selladas y dos baterías: corta las turbulencias polares y bombardea desde arriba.', vida: 1400, ataque: 48, alcance: 5.5, vel: 3.8, cd: 1.8, coste: { hierro: 400, acero: 300, carbon: 160, oro: 1200 }, entreno: 44, era: 5, en: 'hangar', vuela: true, distancia: true, polar: true, fuerte: ['wyvern', 'tanque', 'dirigible_guerra'] },
  halcon_escarcha: { nombre: 'Halcón de escarcha', desc: 'Ornitóptero polar de alas de acero plateado y caldera sellada: el volador más rápido del mundo. Cae en picado sobre los tiradores.', vida: 420, ataque: 30, alcance: 1.6, vel: 10, cd: 0.8, coste: { hierro: 160, acero: 90, carbon: 50, oro: 320 }, entreno: 20, era: 5, en: 'hangar', vuela: true, polar: true, fuerte: ['arquero', 'ballestero', 'mosquetero', 'fusilero', 'artilleria'] },
  autogiro_ventisca: { nombre: 'Autogiro de ventisca', desc: 'Girocóptero blindado de rotor triple con ametralladoras de vapor: caza a todo lo que vuela, aunque haya ventisca.', vida: 620, ataque: 34, alcance: 5.5, vel: 7, cd: 1, coste: { hierro: 220, acero: 140, carbon: 80, oro: 520 }, entreno: 28, era: 5, en: 'hangar', vuela: true, distancia: true, polar: true, fuerte: ['wyvern', 'ornitoptero', 'dirigible_guerra', 'zepelin_cazador', 'dragon', 'jinete_wyvern'] },
  crucero_carga: { nombre: 'Crucero de carga boreal', desc: 'Dirigible crucero de mercancías: larguísimo, pesado y blindado, con una barquilla-almacén de contenedores y grúas. Lleva convoyes de mercancías por el aire desde el norte hasta tu capital. Por su tamaño necesita aeropuerto con pista larga para despegar y aterrizar.', vida: 2200, ataque: 10, alcance: 4, vel: 3.2, cd: 2, coste: { hierro: 800, acero: 500, carbon: 300, oro: 2400 }, entreno: 60, era: 5, en: 'aeropuerto', vuela: true, distancia: true, polar: true },
  crucero_artillado: { nombre: 'Crucero artillado boreal', desc: 'El hermano de guerra del crucero de carga: el mismo casco gigante, pero la barquilla es una batería de cuatro torretas y cohetes. Escolta los convoyes aéreos. Necesita aeropuerto con pista larga.', vida: 2600, ataque: 64, alcance: 7, vel: 3.2, cd: 2.2, coste: { hierro: 900, acero: 650, carbon: 300, oro: 3000 }, entreno: 64, era: 5, en: 'aeropuerto', vuela: true, distancia: true, polar: true, fuerte: ['wyvern', 'dirigible_guerra', 'zepelin_cazador', 'dragon', 'jinete_wyvern', 'acorazado_celeste'] },
  ciudadela_boreal: { nombre: 'Ciudadela boreal', desc: 'Una ciudad fortificada de acero que vuela sobre tres envolturas acorazadas: torres con cañones, calderas que rugen y una cuchilla de proa que parte la ventisca. Lo más grande que ha surcado el cielo. Cuenta el triple al asaltar.', vida: 2800, ataque: 72, alcance: 7.5, vel: 2, cd: 2.6, coste: { hierro: 900, acero: 700, laton: 400, carbon: 300, oro: 3200 }, entreno: 70, era: 5, en: 'hangar', distancia: true, vuela: true, polar: true, asedio: 3, pvp: 3, fuerte: ['wyvern', 'jefe', 'tanque', 'dragon', 'tanque_pesado', 'acorazado_celeste'] },
};
/** v0.99.158 (pedido del usuario): el caza (halcón de escarcha) y el helicóptero (autogiro) quedan guardados, sin usar de momento. */
export const POLAR_EN_RESERVA = new Set<TipoPolar>(['halcon_escarcha', 'autogiro_ventisca']);
export const ORDEN_POLAR = (Object.keys(DEF_POLAR) as TipoPolar[]).filter((t) => !POLAR_EN_RESERVA.has(t));
export const esPolar = (t: string): t is TipoPolar => t in DEF_POLAR;
/** ¿Esta unidad cruza las turbulencias del norte? (lo que no vuela no las nota) */
export const cruzaTurbulencias = (d: Pick<DefU, 'vuela'> & { polar?: boolean }, u: { polar?: boolean }) => !d.vuela || !!d.polar || !!u.polar;
/** Estabilizadores polares para un volador que ya tienes (por unidad). */
export const COSTE_ACONDICIONAR = { oro: 200, carbon: 40, hierro: 40 } as const;

// ---------------- Forja del Ascenso ----------------
export type Naturaleza = 'humano' | 'jinete' | 'bestia' | 'maquina';
export const NOMBRE_NAT: Record<Naturaleza, string> = { humano: 'humano', jinete: 'jinete sobre bestia', bestia: 'bestia de guerra', maquina: 'máquina' };
/** Cada tropa, a cuál asciende (un solo paso) y de qué naturaleza es la línea. Revisado una a una para que tenga sentido. */
export const ASCENSO: Partial<Record<TipoU, { a: TipoU; nat: Naturaleza }>> = {
  // infantería: sigue siendo gente a pie
  lancero: { a: 'alabardero', nat: 'humano' },
  alabardero: { a: 'espadachin', nat: 'humano' },
  rodelero: { a: 'espadachin', nat: 'humano' },
  espadachin: { a: 'guardia_real', nat: 'humano' },
  duelista: { a: 'asaltador', nat: 'humano' },
  rompesaurios: { a: 'matagigantes', nat: 'humano' },
  cazabestias: { a: 'matagigantes', nat: 'humano' },
  cazasombras: { a: 'exorcista', nat: 'humano' },
  guardabosques: { a: 'cazador_nieve', nat: 'humano' },
  ingeniero: { a: 'zapador', nat: 'humano' },
  infante_marina: { a: 'abordador', nat: 'humano' },
  arponero: { a: 'artillero_naval', nat: 'humano' },
  // tiradores: de la honda al fusil
  hondero: { a: 'arquero', nat: 'humano' },
  arquero: { a: 'ballestero', nat: 'humano' },
  ballestero: { a: 'arcabucero', nat: 'humano' },
  arcabucero: { a: 'mosquetero', nat: 'humano' },
  mosquetero: { a: 'fusilero', nat: 'humano' },
  // jinetes: el jinete sigue montado (la montura crece con él)
  jinete: { a: 'caballeria_raptor', nat: 'jinete' },
  jinete_dunas: { a: 'flanqueador', nat: 'jinete' },
  caballeria_raptor: { a: 'flanqueador', nat: 'jinete' },
  flanqueador: { a: 'guardia_alosaurio', nat: 'jinete' },
  montaraz_pantano: { a: 'desgarrador_rio', nat: 'jinete' },
  // jinetes que vuelan: siguen volando (el último paso, al búho nival, ya cruza las turbulencias)
  orden_cielo: { a: 'jinete_wyvern', nat: 'jinete' },
  jinete_wyvern: { a: 'jinete_buho', nat: 'jinete' },
  // bestias de guerra
  triceratops_carga: { a: 'anquilosaurio', nat: 'bestia' },
  anquilosaurio: { a: 'rompedor', nat: 'bestia' },
  // máquinas de tierra
  automata: { a: 'mecha', nat: 'maquina' },
  catapulta: { a: 'artilleria', nat: 'maquina' },
  coche_blindado: { a: 'tanque_pesado', nat: 'maquina' },
  tanque_ligero: { a: 'tanque_pesado', nat: 'maquina' },
  tanque: { a: 'tanque_pesado', nat: 'maquina' },
  lanzallamas_vapor: { a: 'tanque_pesado', nat: 'maquina' },
  // máquinas que vuelan
  globo_bombas: { a: 'zepelin_cazador', nat: 'maquina' },
  zepelin_cazador: { a: 'zepelin_bombardero', nat: 'maquina' },
  zepelin_bombardero: { a: 'acorazado_celeste', nat: 'maquina' },
  ornitoptero: { a: 'dragon', nat: 'maquina' },
  dirigible: { a: 'rompevientos', nat: 'maquina' },
  acorazado_celeste: { a: 'ciudadela_boreal', nat: 'maquina' }, // v0.99.157
  fortaleza: { a: 'ciudadela_boreal', nat: 'maquina' },
};
/** Lo que cuesta ascender: el 60 % de lo que cuesta la tropa nueva (la vieja se aprovecha). */
export function costeAscenso(destino: Pick<DefU, 'coste'>): Partial<Record<string, number>> {
  const out: Partial<Record<string, number>> = {};
  for (const [k, v] of Object.entries(destino.coste ?? {})) if (v) out[k] = Math.ceil((v as number) * 0.6);
  return out;
}
/** Por qué no se puede ascender esta tropa (null = se puede). `abierto(t)`: ¿tu reino ya sabe hacer esa tropa? */
export function motivoAscenso(t: TipoU, abierto: (t: TipoU) => string | null): string | null {
  const s = ASCENSO[t];
  if (!s) return 'Esta tropa ya está en lo más alto de su línea.';
  return abierto(s.a);
}
/** Al ascender, la tropa conserva lo que ha vivido (nombre, veteranía) y sale de la forja con la vida llena. */
export function ascender<U extends { tipo: TipoU; vida: number }>(u: U, vidaMax: (u: U) => number): TipoU | null {
  const s = ASCENSO[u.tipo];
  if (!s) return null;
  u.tipo = s.a;
  u.vida = vidaMax(u);
  return s.a;
}
