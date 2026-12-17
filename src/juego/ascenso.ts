// v0.99.150 — Z4 fase 2: VUELO POLAR y FORJA DEL ASCENSO (lógica pura).
//  · Vuelo polar: lo da que se rindan los cuatro reinos del hielo. NO hace volar a nada solo: deja (1) acondicionar con
//    estabilizadores los voladores que ya tienes y (2) entrenar tropas polares, que nacen preparadas para las turbulencias.
//  · Forja del Ascenso: un edificio que se descubre en la Z4 (unas ruinas en el continente helado). Reconvierte una tropa
//    ya hecha en otra de tier más alto DE SU MISMA NATURALEZA: un humano sigue siendo humano, un jinete sigue siendo
//    jinete sobre su bestia, una bestia sigue siendo bestia, una máquina sigue siendo máquina, y lo que vuela sigue volando.
import type { DefU, TipoU } from './combate';

// ---------------- tropas polares ----------------
export type TipoPolar = 'jinete_buho' | 'rompevientos';
export const DEF_POLAR: Record<TipoPolar, DefU & { polar: true }> = {
  jinete_buho: { nombre: 'Jinete de búho nival', desc: 'Un jinete con pieles sobre un búho gigante de las nieves: vuela entre las turbulencias del norte como si nada.', vida: 260, ataque: 22, alcance: 1.3, vel: 7.5, cd: 0.9, coste: { comida: 180, laton: 60, oro: 180 }, entreno: 22, era: 4, vuela: true, montura: true, polar: true, fuerte: ['ballestero', 'arquero', 'mosquetero'] },
  rompevientos: { nombre: 'Rompevientos', desc: 'Dirigible blindado con quillas de acero y calderas selladas: corta las turbulencias polares. Bombardea desde arriba.', vida: 900, ataque: 40, alcance: 4.5, vel: 3.6, cd: 1.8, coste: { hierro: 300, acero: 220, carbon: 120, oro: 900 }, entreno: 40, era: 5, en: 'hangar', vuela: true, distancia: true, polar: true },
};
export const ORDEN_POLAR = Object.keys(DEF_POLAR) as TipoPolar[];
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
