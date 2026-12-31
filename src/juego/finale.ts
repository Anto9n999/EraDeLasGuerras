// v0.99.41: el final de la partida. CORONACIÓN: con el castillo al nivel máximo, una maravilla y tres clanes caídos el
// soberano se corona Emperador. Eso despierta al REY SAURIO, que marcha contra la ciudad con todas sus tribus en un
// ASEDIO FINAL de 3 fases (vanguardia de todos los clanes → colosos y bestias de guerra → el propio Rey Saurio con
// su guardia). Si el Rey Saurio llega a la ciudad, el asedio fracasa y se puede reintentar. Si cae: VICTORIA, con
// pantalla de estadísticas. Después se puede seguir jugando. Lógica pura (sin DOM).
import { DEFU, type TipoU } from './combate';

export const NIVEL_FINAL = 15, CLANES_FINAL = 3, MARAVILLAS_FINAL = 1, ERA_FINAL = 5;
export const MARAVILLAS = ['fosil', 'coloso', 'reloj', 'faro'] as const;

/** v0.99.533: ¿ha caído la última maravilla? (`caidos`: lo derribado; `enPie`: las que quedan) */
export const sinMaravilla = (caidos: readonly string[], enPie: number) => enPie < MARAVILLAS_FINAL && caidos.some((t) => (MARAVILLAS as readonly string[]).includes(t));
export interface FotoFinal { era: number; nivelCastillo: number; maravillas: number; clanesCaidos: number }
export interface Requisito { texto: string; hecho: boolean; prog: string }
export function requisitos(f: FotoFinal): Requisito[] {
  return [
    { texto: 'Llega a la Era del Éter', hecho: f.era >= ERA_FINAL, prog: `era ${f.era}/${ERA_FINAL}` },
    { texto: `Castillo al nivel máximo (${NIVEL_FINAL})`, hecho: f.nivelCastillo >= NIVEL_FINAL, prog: `nivel ${f.nivelCastillo}/${NIVEL_FINAL}` },
    { texto: 'Construye una maravilla en tu ciudad', hecho: f.maravillas >= MARAVILLAS_FINAL, prog: `${f.maravillas}/${MARAVILLAS_FINAL}` },
    { texto: `Arrasa las fortalezas de ${CLANES_FINAL} clanes`, hecho: f.clanesCaidos >= CLANES_FINAL, prog: `${f.clanesCaidos}/${CLANES_FINAL}` },
  ];
}
export const puedeCoronarse = (f: FotoFinal) => requisitos(f).every((r) => r.hecho);

/** Una tropa del asedio. papel = índice en HO.PAPELES (se combina con un clan para tener su variante). */
export interface Tropa { tipo: TipoU; n: number; mult: number; /** más vida sin pegar más fuerte */ aguante?: number; papel?: number; rey?: boolean }
export interface Fase { nombre: string; texto: string; tropas: Tropa[] }
export const FASES: Fase[] = [
  { nombre: 'La vanguardia de las tribus', texto: 'Guerreros de todos los clanes a la vez, con sus escaladores.',
    tropas: [{ tipo: 'saqueador', n: 10, mult: 3, papel: 0 }, { tipo: 'lanzador', n: 6, mult: 3, papel: 1 }, { tipo: 'raptor', n: 5, mult: 3, papel: 2 }, { tipo: 'saqueador', n: 4, mult: 3, papel: 3 }, { tipo: 'bruto', n: 4, mult: 3, papel: 4 }, { tipo: 'chaman', n: 3, mult: 3, papel: 5 }] },
  // v0.99.496 (H029): eran 7 voladores de 17 y se perdía solo por ellos; ahora todos juntos no llegan al tope de saqueos
  { nombre: 'Los colosos', texto: 'Bestias de guerra y colosos que derriban murallas.',
    tropas: [{ tipo: 'bruto', n: 5, mult: 2.8, papel: 8 }, { tipo: 'triceratops', n: 4, mult: 2.8 }, { tipo: 'trex', n: 3, mult: 2.3 }, { tipo: 'wyvern', n: 2, mult: 2.5 }, { tipo: 'pterodactilo', n: 2, mult: 2.5 }] },
  { nombre: 'El Rey Saurio', texto: 'El propio Rey Saurio, con su guardia de caudillos y un dragón ancestral.',
    // v0.99.496: pegaba tres veces más y mataba al Rey de un golpe: casi la misma vida, menos daño
    tropas: [{ tipo: 'jefe', n: 1, mult: 15, aguante: 2.7, rey: true }, { tipo: 'jefe', n: 4, mult: 3, papel: 9 }, { tipo: 'dragon_ancestral', n: 1, mult: 0.8, aguante: 1.4 }, { tipo: 'chaman', n: 4, mult: 2.5, papel: 5 }] },
];
/** Pausa entre fases (s): para recolocar tropas y reparar. v0.99.496 (H033): eran 25, y solo 8 para la primera. */
export const PAUSA_S = 35, PREPARA_S = 45, PAUSA_CARGA_S = 20;
export const totalTropas = (f: number) => FASES[f]?.tropas.reduce((a, t) => a + t.n, 0) ?? 0;
/** Los que vuelan en una fase: pasan por encima de murallas y fosos (H029). */
export const voladores = (f: number) => FASES[f]?.tropas.reduce((a, t) => a + (DEFU[t.tipo].vuela ? t.n : 0), 0) ?? 0;
/** Lo que se dice antes de que lleguen, o nada si no vuela ninguno. */
export const avisoVuelo = (f: number): string => { const n = voladores(f); return !n ? '' : n === 1 ? 'Uno vuela y se salta la muralla: lo paran las torres, los cañones y las tropas que disparan.' : `${n} vuelan y se saltan la muralla: los paran las torres, los cañones y las tropas que disparan.`; };

export interface EstadoFinal {
  coronado: number | null;
  /** tropas: las que tenías al empezar; caidas: veces que cayó el Rey; saqueos: los que han saqueado y se han ido en esta fase; repetida: cuántas veces se ha repetido */
  asedio: { fase: number; espera: number; lanzada: boolean; tropas?: number; caidas?: number; caido?: boolean; saqueos?: number; /** de esos, los que volaban */ vuelan?: number; repetida?: number; /** por dónde llega la fase: se decide en la pausa, para poder avisar (H033) */ punto?: { x: number; y: number } } | null;
  victoria: number | null; /** segundos jugados al ganar */ jugado?: number;
  intentos: number;
  /** cómo acabó el último intento perdido (para explicarlo) */
  ultimo?: Perdido;
}
export interface Perdido { /** se perdió por los saqueos, no por el jefe */ saqueo?: number; /** cuántos saquearon y cuántos de ellos volaban */ salidos?: number; vuelan?: number; fase: number; /** vida que le quedaba al Rey Saurio (0–1) */ jefe: number; caidas: number; tropas: number; quedan: number }
export const nuevo = (): EstadoFinal => ({ coronado: null, asedio: null, victoria: null, intentos: 0 });
export const normalizar = (e?: Partial<EstadoFinal>): EstadoFinal => {
  const r = { ...nuevo(), ...(e ?? {}) };
  if (r.asedio && !(r.asedio.fase >= 0 && r.asedio.fase < FASES.length)) r.asedio = null;
  return r;
};

export function coronar(e: EstadoFinal, f: FotoFinal, ahora: number): boolean {
  if (e.coronado || !puedeCoronarse(f)) return false;
  e.coronado = ahora; return true;
}
export function motivoNoAsedio(e: EstadoFinal): string | null {
  if (!e.coronado) return 'Primero tienes que coronarte';
  if (e.asedio) return 'El asedio ya ha empezado';
  return null;
}
/** Empieza el asedio: la fase 0 sale enseguida. */
export function empezar(e: EstadoFinal, tropas = 0): boolean {
  if (motivoNoAsedio(e)) return false;
  e.asedio = { fase: 0, espera: 0, lanzada: false, tropas, caidas: 0 }; e.intentos++; return true;
}
export type Suceso = { t: 'fase'; fase: number } | { t: 'victoria' } | { t: 'repite' } | { t: 'fracaso' } | null;
/** Más de este trozo de la fase saqueando la ciudad = no la has defendido (C007): se repite una vez y, si vuelve a pasar, el asedio fracasa. */
export const SAQUEO_MAX = 0.3;
/** Con cuántos saqueos se pierde la fase (el «5» de «Saqueos 3 de 5»). */
export const topeSaqueos = (f: number) => Math.floor(totalTropas(f) * SAQUEO_MAX) + 1;
export const saqueada = (a: { fase: number; saqueos?: number } | null): boolean => !!a && (a.saqueos ?? 0) >= topeSaqueos(a.fase);
/** salidos = los que han saqueado y se han ido desde la última vez. vivos = enemigos del asedio que quedan en el campo. Al recibir 'fase', main saca las tropas y llama a lanzar(). */
export function tick(e: EstadoFinal, vivos: number, dt: number, ahora: number, salidos = 0, x: { /** de los que se van, los que vuelan */ vuelan?: number; /** tropas tuyas en pie */ tropas?: number } = {}): Suceso {
  const a = e.asedio; if (!a) return null;
  if (!a.lanzada) { a.espera -= dt; if (a.espera <= 0) return { t: 'fase', fase: a.fase }; return null; }
  a.saqueos = (a.saqueos ?? 0) + salidos; a.vuelan = (a.vuelan ?? 0) + (x.vuelan ?? 0);
  if (saqueada(a) && a.repetida) { const { saqueos, vuelan } = a; fracasar(e, 1, x.tropas ?? 0); Object.assign(e.ultimo!, { saqueo: 1, salidos: saqueos, vuelan }); return { t: 'fracaso' }; } // en el momento, no al matar al último (H029)
  if (vivos > 0) return null;
  if (saqueada(a)) {
    a.repetida = 1; a.saqueos = 0; a.espera = PAUSA_S; a.lanzada = false; a.punto = undefined; return { t: 'repite' };
  }
  if (a.fase >= FASES.length - 1) { e.asedio = null; if (!e.victoria) e.victoria = ahora; return { t: 'victoria' }; }
  a.fase++; a.repetida = 0; a.espera = PAUSA_S; a.lanzada = false; a.punto = undefined; return null;
}
export function lanzar(e: EstadoFinal): void { if (e.asedio) { e.asedio.lanzada = true; e.asedio.saqueos = 0; e.asedio.vuelan = 0; } }
/** «Empezar ya»: la fase que se espera sale enseguida. */
export function yaMismo(e: EstadoFinal): boolean { const a = e.asedio; if (!a || a.lanzada || a.espera <= 0) return false; a.espera = 0; return true; }
/** El Rey Saurio llegó a la ciudad: el asedio fracasa. */
export function fracasar(e: EstadoFinal, jefe = 1, quedan = 0): void {
  const a = e.asedio; if (a) e.ultimo = { fase: a.fase, jefe: Math.max(0, Math.min(1, jefe)), caidas: a.caidas ?? 0, tropas: Math.max(a.tropas ?? 0, quedan), quedan };
  e.asedio = null;
}
/** Cada vez que el Rey cae durante el asedio se cuenta una sola vez. */
export function anotarCaida(e: EstadoFinal, caido: boolean): void { const a = e.asedio; if (!a) return; if (caido && !a.caido) a.caidas = (a.caidas ?? 0) + 1; a.caido = caido; }
/** Por qué se perdió y qué mejorar antes de volver a intentarlo. */
export function explicar(u: Perdido): { causa: string; consejos: string[] } {
  const pct = Math.max(1, Math.round(u.jefe * 100)), perdidas = u.tropas - u.quedan, l: string[] = [];
  if (u.caidas) l.push(`Tu Rey cayó ${u.caidas === 1 ? 'una vez' : `${u.caidas} veces`} y perdió experiencia: lleva pociones de vida y la mejor armadura.`);
  if (u.tropas < 20) l.push(`Empezaste con ${u.tropas ? `solo ${u.tropas} ${u.tropas === 1 ? 'tropa' : 'tropas'}` : 'la ciudad sin tropas'}: entrena más antes de desafiarle.`);
  else if (perdidas > u.tropas / 2) l.push(`Perdiste ${perdidas} de ${u.tropas} tropas: mejora sus armas y armaduras en el cuartel.`);
  if (u.jefe > 0.5) l.push('Al Rey Saurio le quedaba más de la mitad de la vida: pon más torres y cañones junto al castillo.');
  else l.push('Estuviste cerca: con unas pocas torres o tropas más, cae.');
  if (u.saqueo) {
    const n = u.salidos ?? 0, v = u.vuelan ?? 0, aire = v > 0 && v * 2 >= n; // quién ha saqueado manda en el consejo (H029)
    return { causa: `${n ? `${n} enemigos` : 'Demasiados enemigos'} entraron a saquear${v ? ` (${v} volando)` : ''}, y era la segunda vez en la misma fase.`,
      consejos: [...(aire ? ['Los que vuelan se saltan murallas y fosos: pon torres y cañones junto al castillo y lleva tropas que disparen.'] : ['Cierra la ciudad con murallas, fosos y torres junto al castillo.', ...(v ? ['Contra los que vuelan, torres y tropas que disparen.'] : [])]), ...l.filter((q) => !q.includes('Rey Saurio') && !q.startsWith('Estuviste cerca'))] };
  }
  l.push(`Entre fase y fase tienes ${PAUSA_S} segundos: repara las murallas y junta a las tropas.`);
  return { causa: `El Rey Saurio llegó al castillo con el ${pct} % de su vida.`, consejos: l };
}
const RUMBOS = ['al este', 'al sureste', 'al sur', 'al suroeste', 'al oeste', 'al noroeste', 'al norte', 'al noreste'];
/** «Quedan 3 enemigos, al oeste»: hacia dónde está la mayoría, visto desde el castillo. */
export function quedan(l: { x: number; y: number }[], ci: { x: number; y: number }): string {
  if (!l.length) return 'No queda ninguno';
  const v = RUMBOS.map(() => 0); let cerca = 0;
  for (const u of l) { const dx = u.x - ci.x, dy = u.y - ci.y; if (Math.hypot(dx, dy) < 12) cerca++; else v[((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8]++; }
  const m = Math.max(...v);
  return `${l.length === 1 ? 'Queda 1 enemigo' : `Quedan ${l.length} enemigos`}, ${cerca >= m ? 'junto al castillo' : RUMBOS[v.indexOf(m)]}`;
}

export const PREMIO_VICTORIA = { oro: 20000, esquirlas: 10 };
// v0.99.496 (H032): ganar se nota: un premio que dura, hordas más espaciadas y la siguiente meta
/** La Paz del Emperador: para siempre desde la victoria. entreHordas = cada cuánto vienen (×). */
export const PAZ = { oro: 0.1, animo: 5, entreHordas: 1.5 };
export const paz = (e: EstadoFinal): typeof PAZ => (e.victoria ? PAZ : { oro: 0, animo: 0, entreHordas: 1 });
export const TEXTO_PAZ = `La Paz del Emperador, para siempre: +${Math.round(PAZ.oro * 100)} % de impuestos, +${PAZ.animo} de ánimo y un 50 % más de tiempo entre una horda y la siguiente.`;
export interface Meta { id: string; titulo: string; texto: string; boton: 'guerras' | 'diario' }
/** Lo que queda por hacer tras vencer, lo primero delante: la aventura empezada, los clanes en pie y las tierras lejanas. */
export function metas(f: { clanes: number; sagas: { id: string; titulo: string; zona: string; como: string; estado: 'nueva' | 'curso' | 'fin'; paso?: string }[] }): Meta[] {
  const de = (s: (typeof f.sagas)[number]): Meta => ({ id: s.id, boton: 'diario', titulo: s.titulo, texto: s.estado === 'curso' ? `Sigue la aventura${s.paso ? `: ${s.paso}` : ''}.` : `${s.zona}: te espera una aventura. ${s.como}` });
  return [...f.sagas.filter((s) => s.estado === 'curso').map(de),
    ...(f.clanes > 0 ? [{ id: 'clanes', boton: 'guerras' as const, titulo: f.clanes === 1 ? 'Acaba con el último clan' : `Acaba con los ${f.clanes} clanes que quedan`, texto: 'Las hordas que aún llegan son restos del ejército del Rey Saurio. Arrasa sus fortalezas y ese clan no volverá.' }] : []),
    ...f.sagas.filter((s) => s.estado === 'nueva').map(de)];
}
/** v0.99.496 (H509): las tres cuentas grandes que quedan tras la victoria; las acabadas no salen. */
export function cuentas(f: { trozos: number; trozosTotal: number; trono: boolean; clanesCaidos: number; clanes: number; sagas: number; sagasTotal: number }): { texto: string; n: number; de: number }[] {
  const l = f.trono ? [] : [f.trozos < f.trozosTotal ? { texto: 'Mapa del Primer Rey', n: f.trozos, de: f.trozosTotal } : { texto: 'Vence al Primer Rey en su trono', n: 0, de: 1 }];
  return [...l, { texto: 'Clanes arrasados', n: f.clanesCaidos, de: f.clanes }, { texto: 'Aventuras terminadas', n: f.sagas, de: f.sagasTotal }].filter((q) => q.n < q.de);
}
export function duracion(ms: number): string {
  const min = Math.max(0, Math.floor(ms / 60000)), h = Math.floor(min / 60), m = min % 60;
  return h ? `${h} h ${m} min` : `${m} min`;
}
