// v0.99.4 «Hordas con clanes»: 100 enemigos nuevos de horda = 10 CLANES × 10 PAPELES. Cada clan tiene su color, su
// era y una HABILIDAD que cambia cómo hay que defenderse (los del Barro se curan solos, los de Ceniza queman casas,
// los de Hueso aguantan golpes, los del Engranaje paran flechas y balas…). Cada horda la trae UN clan, con un
// caudillo con nombre al frente, y el juego avisa de antemano qué tropas les hacen daño: defender es elegir bien.
// Lógica pura. Los dibujos reutilizan los de los saurios base, teñidos y con adornos del clan (main.ts).
import type { TipoU } from './combate';

export type Habilidad = 'regenera' | 'veneno' | 'incendia' | 'helada' | 'cura' | 'acorazado' | 'veloz' | 'escudo' | 'explota' | 'furia';
export interface Clan {
  id: string; nombre: string; era: number; color: string; adorno: string; hab: Habilidad;
  /** qué tropas tuyas les vienen bien (para el aviso) */
  contra: string; texto: string;
}
export const CLANES: Clan[] = [
  { id: 'barro', nombre: 'del Barro', era: 1, color: '#7a6a3a', adorno: '#4a3a1a', hab: 'regenera', contra: 'muchos lanceros a la vez (acaba con ellos rápido)', texto: 'se curan solos si no los rematas' },
  { id: 'colmillo', nombre: 'Colmillo Rojo', era: 1, color: '#a83a2a', adorno: '#f0e0c0', hab: 'veneno', contra: 'honderos y arqueros (que no se acerquen)', texto: 'muerden con veneno: pegan un 30 % más' },
  { id: 'ceniza', nombre: 'de la Ceniza', era: 2, color: '#4a4a52', adorno: '#ff7a2a', hab: 'incendia', contra: 'murallas y torres (que no lleguen a las casas)', texto: 'si llegan a la ciudad, prenden fuego a un edificio' },
  { id: 'escarcha', nombre: 'de la Escarcha', era: 2, color: '#7ab0d8', adorno: '#e8f6ff', hab: 'helada', contra: 'tropas a distancia', texto: 'sus golpes congelan: tus soldados van más lentos' },
  { id: 'pantano', nombre: 'del Pantano', era: 2, color: '#3a6a4a', adorno: '#b8d870', hab: 'cura', contra: 'ir primero a por sus chamanes', texto: 'se curan unos a otros' },
  { id: 'hueso', nombre: 'del Hueso', era: 3, color: '#d8ccb0', adorno: '#5a4a3a', hab: 'acorazado', contra: 'catapultas, granaderos y espadachines', texto: 'armadura de hueso: reciben un 35 % menos de daño' },
  { id: 'tormenta', nombre: 'de la Tormenta', era: 3, color: '#5a4a8a', adorno: '#f2e05a', hab: 'veloz', contra: 'torres y muralla (llegan antes que tus tropas)', texto: 'corren un 40 % más' },
  { id: 'engranaje', nombre: 'del Engranaje', era: 4, color: '#b8863a', adorno: '#4a3020', hab: 'escudo', contra: 'cuerpo a cuerpo: espadachines, autómatas, mechas', texto: 'escudos de latón: los disparos les hacen la mitad' },
  { id: 'humo', nombre: 'del Humo', era: 4, color: '#3a3a3a', adorno: '#c03028', hab: 'explota', contra: 'tropas a distancia (no los mates de cerca)', texto: 'al morir revientan y dañan a los que tienen al lado' },
  { id: 'eter', nombre: 'del Éter', era: 5, color: '#8a3ab8', adorno: '#7af0ff', hab: 'furia', contra: 'mucho daño de golpe (que no los dejes a medias)', texto: 'heridos se enfurecen: pegan un 60 % más' },
];
export interface Papel { id: string; nombre: string; base: TipoU; vida: number; ataque: number; vel: number; escala: number; peso: number }
/** El papel decide el dibujo base, la vida y el ataque; `peso` = lo a menudo que sale en una horda. */
export const PAPELES: Papel[] = [
  { id: 'saqueador', nombre: 'Saqueador', base: 'saqueador', vida: 1, ataque: 1, vel: 1, escala: 1, peso: 5 },
  { id: 'lanzador', nombre: 'Lanzador', base: 'lanzador', vida: 1, ataque: 1, vel: 1, escala: 1, peso: 3 },
  { id: 'jinete', nombre: 'Jinete', base: 'raptor', vida: 1.1, ataque: 1, vel: 1, escala: 1, peso: 2 },
  { id: 'escudero', nombre: 'Escudero', base: 'saqueador', vida: 1.8, ataque: 0.8, vel: 0.85, escala: 1.08, peso: 2 },
  { id: 'berserker', nombre: 'Berserker', base: 'bruto', vida: 0.9, ataque: 1.35, vel: 1.15, escala: 1, peso: 2 },
  { id: 'chaman', nombre: 'Chamán', base: 'chaman', vida: 1, ataque: 1, vel: 1, escala: 1, peso: 1.5 },
  { id: 'rastreador', nombre: 'Rastreador', base: 'raptor', vida: 0.7, ataque: 0.9, vel: 1.3, escala: 0.85, peso: 1.5 },
  { id: 'tirador', nombre: 'Tirador', base: 'lanzador', vida: 0.8, ataque: 1.4, vel: 1, escala: 1, peso: 1.5 },
  { id: 'coloso', nombre: 'Coloso', base: 'bruto', vida: 2.4, ataque: 1.3, vel: 0.8, escala: 1.35, peso: 0.7 },
  { id: 'caudillo', nombre: 'Caudillo', base: 'jefe', vida: 1.6, ataque: 1.2, vel: 1, escala: 1.2, peso: 0 },
];
export interface Variante { i: number; clan: Clan; papel: Papel; nombre: string; era: number }
/** Los 100 enemigos de horda. */
export const VARIANTES: Variante[] = CLANES.flatMap((clan, ci) => PAPELES.map((papel, pi) => ({
  i: ci * PAPELES.length + pi, clan, papel, nombre: `${papel.nombre} ${clan.nombre}`,
  era: Math.min(5, clan.era + (papel.id === 'coloso' ? 1 : 0)),
})));
export const variante = (i: number | undefined): Variante | null => (i === undefined ? null : VARIANTES[i] ?? null);

const NOMBRES_CAUDILLO = ['Grath', 'Ssirak', 'Mordaz', 'Kesh', 'Ulgor', 'Vrass', 'Tzak', 'Oskra', 'Zhul', 'Brakka', 'Iksa', 'Gorm'];
const TITULOS = ['el Devorador', 'Rompeescudos', 'la Sombra', 'Cola de Hierro', 'el Implacable', 'Lengua Negra', 'el Rojo', 'Tres Garras'];

export interface PlanHorda { clan: Clan; variantes: number[]; caudillo: string }
/**
 * Elige el clan (uno de los que tu era ya permite; los nuevos salen más) y los enemigos de la horda.
 * `r` es un azar en [0,1). La 1.ª posición es el caudillo a partir de la 3.ª oleada.
 */
/** v0.99.246: `pesos` = multiplicadores por papel según lo que la horda ha aprendido de ti (ia.ts pesosPapel). */
export function planHorda(oleada: number, era: number, n: number, r: () => number, fijo?: string, pesos?: Record<string, number>): PlanHorda {
  const elegido = CLANES.find((c) => c.id === fijo && c.era <= era && !caidos.has(c.id));
  const sig = elegido ? '' : siguienteClan(era, r);
  const clan = elegido ?? CLANES.find((c) => c.id === sig)!;
  const ci = CLANES.indexOf(clan);
  const papeles = PAPELES.filter((p) => p.peso > 0 && (p.id !== 'coloso' || era > clan.era || oleada >= 8));
  const peso = (p: Papel) => p.peso * (pesos?.[p.id] ?? 1);
  const total = papeles.reduce((a, p) => a + peso(p), 0);
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    if (i === 0 && oleada >= 3) { out.push(ci * PAPELES.length + PAPELES.findIndex((p) => p.id === 'caudillo')); continue; }
    let y = r() * total, pp = papeles[0];
    for (const p of papeles) { y -= peso(p); if (y <= 0) { pp = p; break; } }
    out.push(ci * PAPELES.length + PAPELES.indexOf(pp));
  }
  const caudillo = `${NOMBRES_CAUDILLO[Math.floor(r() * NOMBRES_CAUDILLO.length)]} ${TITULOS[Math.floor(r() * TITULOS.length)]}`;
  return { clan, variantes: out, caudillo };
}
/** «4 saqueadores, 2 lanzadores y 1 coloso» */
export function resumen(p: PlanHorda): string {
  const cuenta = new Map<string, number>();
  for (const i of p.variantes) { const v = VARIANTES[i]; if (v.papel.id !== 'caudillo') cuenta.set(v.papel.nombre.toLowerCase(), (cuenta.get(v.papel.nombre.toLowerCase()) ?? 0) + 1); }
  const partes = [...cuenta.entries()].sort((a, b) => b[1] - a[1]).map(([nom, n]) => `${n} ${n > 1 ? plural(nom) : nom}`);
  return partes.length > 1 ? `${partes.slice(0, -1).join(', ')} y ${partes[partes.length - 1]}` : partes[0] ?? '';
}
/** nombres que van pegados a otro y no cambian: «murciélagos vampiro», «buques fantasma» */
const PEGADOS = new Set(['titán', 'fantasma', 'vigía', 'arpón', 'linterna', 'caldera', 'reina', 'topo', 'tesla', 'vampiro', 'jinete', 'seta', 'alfa', 'fundición']);
const LLANA: Record<string, string> = { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u' };
const palabraPlural = (p: string) => (p === 'gran' ? 'grandes' : /[áéíóú][ns]$/.test(p) ? p.slice(0, -2) + LLANA[p.at(-2)!] + p.slice(-1) + 'es' : p.length > 4 && /[sx»]$/.test(p) ? p : /[aeiouáé]$/.test(p) ? p + 's' : p.endsWith('z') ? p.slice(0, -1) + 'ces' : p + 'es');
/** «saurio saqueador» → «saurios saqueadores», «arquero de Jade» → «arqueros de Jade». */
export const plural = (s: string): string => {
  let fin = false;
  return s.split(' ').map((p, k) => { fin ||= k > 0 && /^(de|del|con|a|al|sin|la|\()/.test(p) && p.length < 4; return fin || (k > 0 && PEGADOS.has(p)) ? p : palabraPlural(p); }).join(' ');
};

/** Elige el clan de la próxima horda (los de tu era salen el doble). */
/** v0.99.28: clanes cuya fortaleza ya cayó: no vuelven a mandar hordas (lo pone main.ts). */
let caidos = new Set<string>();
export const ponerCaidos = (ids: string[]) => { caidos = new Set(ids); };
export const clanCaido = (id: string) => caidos.has(id);
export function siguienteClan(era: number, r: () => number): string {
  let posibles = CLANES.filter((c) => c.era <= era && !caidos.has(c.id));
  if (!posibles.length) { const resto = CLANES.filter((c) => !caidos.has(c.id)), m = Math.min(...resto.map((c) => c.era)); posibles = resto.filter((c) => c.era === m); } // los de la era siguiente adelantan su llegada
  if (!posibles.length) posibles = CLANES.filter((c) => c.era <= era); // ya no queda ninguno: vienen los restos dispersos
  const pesos = posibles.map((c) => (c.era === Math.min(era, 5) ? 2 : 1));
  let x = r() * pesos.reduce((a, b) => a + b, 0);
  for (let k = 0; k < posibles.length; k++) { x -= pesos[k]; if (x <= 0) return posibles[k].id; }
  return posibles[posibles.length - 1].id;
}
// ---- efectos de las habilidades (los usa combate.ts) ----
/** Daño que recibe: `distancia` = el golpe viene de un disparo. */
export function factorDanoRecibido(v: Variante | null, distancia: boolean): number {
  if (!v) return 1;
  if (v.clan.hab === 'acorazado') return 0.65;
  if (v.clan.hab === 'escudo' && distancia) return 0.5;
  return 1;
}
/** Daño que hace (`fraccionVida` = vida que le queda, 0..1). */
export function factorAtaque(v: Variante | null, fraccionVida: number): number {
  if (!v) return 1;
  const base = v.papel.ataque;
  if (v.clan.hab === 'veneno') return base * 1.3;
  if (v.clan.hab === 'furia' && fraccionVida < 0.5) return base * 1.6;
  return base;
}
export const factorVel = (v: Variante | null) => (v ? v.papel.vel * (v.clan.hab === 'veloz' ? 1.4 : 1) : 1);
/** Vida que se cura por segundo (regenera: él mismo). */
export const regeneracion = (v: Variante | null, vidaMax: number) => (v?.clan.hab === 'regenera' ? vidaMax * 0.02 : 0);
/** Cura a los aliados cercanos (solo los chamanes y el caudillo del Pantano; el resto del clan, menos). */
export const curaAliados = (v: Variante | null) => (v?.clan.hab === 'cura' ? (v.papel.id === 'chaman' || v.papel.id === 'caudillo' ? 6 : 1.5) : 0);
/** Daño de la explosión al morir (clan del Humo). */
export const explosion = (v: Variante | null, era: number) => (v?.clan.hab === 'explota' ? 18 + 8 * era * (v.papel.id === 'coloso' ? 2 : 1) : 0);
/** Segundos que deja congelado a quien golpea (Escarcha). */
export const helada = (v: Variante | null) => (v?.clan.hab === 'helada' ? 2.5 : 0);

// ---- crónica de las hordas: bestiario de los 100 enemigos y racha de defensas perfectas ----
export interface Cronica { vencidos: Record<number, number>; racha: number; mejor: number; repelidas: number }
export const nuevaCronica = (): Cronica => ({ vencidos: {}, racha: 0, mejor: 0, repelidas: 0 });
export const normalizarCronica = (x: Partial<Cronica> | null | undefined): Cronica => ({ ...nuevaCronica(), ...(x ?? {}), vencidos: { ...(x?.vencidos ?? {}) } });
/** Anota un enemigo vencido. true si es la primera vez (entra en el bestiario). */
export function anotar(cr: Cronica, vi: number): boolean { const nuevo = !cr.vencidos[vi]; cr.vencidos[vi] = (cr.vencidos[vi] ?? 0) + 1; return nuevo; }
/** El clan que está atacando ahora mismo (el que más guerreros tiene en pie), o null si quien ataca no es un clan. */
export function clanQueAtaca(us: readonly { horda?: boolean; var?: number; vida: number }[]): Clan | null {
  const n = new Map<Clan, number>();
  for (const u of us) { const c = u.horda && u.vida > 0 ? variante(u.var)?.clan : null; if (c) n.set(c, (n.get(c) ?? 0) + 1); }
  return [...n].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}
export const conocidos = (cr: Cronica) => Object.keys(cr.vencidos).length;
/** Clanes de los que ya has vencido a sus 10 tipos. */
export const clanesCompletos = (cr: Cronica) => CLANES.filter((_, ci) => PAPELES.every((_, pi) => cr.vencidos[ci * PAPELES.length + pi])).length;
/** v0.99.529: hasta qué número de horda crece lo que se paga por rechazarla, por era. La horda deja de crecer con la ciudad, pero el pago seguía subiendo para siempre (la número 100 pagaba 5.670 de oro). */
export const hordaPaga = (oleada: number, era: number) => Math.max(1, Math.min(oleada, 4 + 5 * Math.max(1, era)));
/** Oro que sueltan los caídos de una horda rechazada (D005). */
export const oroCaidos = (oleada: number, era: number) => 20 + 10 * hordaPaga(oleada, era);
/** Fin de una horda. Devuelve el premio en oro de la defensa (0 si te saquearon) y actualiza la racha. */
export function finHorda(cr: Cronica, saqueada: boolean, oleada: number, era: number): number {
  if (saqueada) { cr.racha = 0; return 0; }
  cr.racha++; cr.repelidas++; cr.mejor = Math.max(cr.mejor, cr.racha);
  return Math.round((30 + 6 * hordaPaga(oleada, era)) * era * (1 + 0.25 * Math.min(8, cr.racha - 1)));
}
/** Rareza del cofre que suelta un caudillo (0 común … 3 legendario). */
export const rarezaCaudillo = (oleada: number, racha: number) => Math.min(3, (oleada >= 12 ? 2 : oleada >= 6 ? 1 : 0) + (racha >= 4 ? 1 : 0));
