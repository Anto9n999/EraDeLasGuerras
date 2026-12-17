// v0.99.153 — LOS VEHÍCULOS DE LA Z4 (premios de los reinos del hielo, por orden de rendición: RH.RECOMPENSAS).
//  · 1.er reino rendido → TRANSPORTES DE VAPOR PARA LA NIEVE (Garaje de blindados): no se hunden en la nieve ni rompen
//    el hielo. Trineo de vapor (explorador rapidísimo), Oruga de vapor (transporte acorazado: la infantería que va a su
//    lado viaja subida en ella y la nieve no la frena), Rompenieves (tanque con pala: abre sendas como la trompapala) y
//    Obús de orugas (artillería de largo alcance).
//  · 3.er reino rendido → BARCOS DE LA Z4 (Astillero): el NUEVO TIER MÁXIMO del juego (regla del usuario), todos
//    rompehielos y mejores que cualquier barco de antes (el rompehielos del plano de los Antiguos sigue siendo aparte): Corbeta rompehielos,
//    Destructor «Espectro de latón» (casco furtivo en cuña, como los destructores modernos pero steampunk), Crucero de
//    batalla rápido (algo menos armado pero muy veloz: la flota entera navega más deprisa) y Carguero rompehielos
//    (lleva tropas y máquinas y trae solo lo que sacan tus colonias del norte).
//  Todos queman PETRÓLEO DE DINOSAURIO (material de las colonias del norte). Lógica pura.
import type { DefU, TipoU } from './combate';
import type { Materiales } from './confin';

export type TipoVehZ4 = 'trineo_vapor' | 'oruga_vapor' | 'rompenieves' | 'obus_orugas';
export type TipoBarcoZ4 = 'corbeta_polar' | 'destructor_polar' | 'crucero_rapido' | 'carguero_polar';
export type TipoZ4 = TipoVehZ4 | TipoBarcoZ4;

const NIEVE = ' No se hunde en la nieve ni rompe el hielo.';
export const DEF_VEH_Z4: Record<TipoVehZ4, DefU> = {
  trineo_vapor: { nombre: 'Trineo de vapor', desc: 'Patines de acero, una caldera pequeña y una ametralladora: el explorador más rápido del norte.' + NIEVE, vida: 380, ataque: 22, alcance: 5, vel: 7.5, cd: 0.7, coste: { hierro: 300, acero: 120, carbon: 120, oro: 500 }, entreno: 26, era: 5, en: 'garaje', distancia: true, fuerte: ['arquero_escarcha', 'jabalinero_mamut', 'vidente_aurora', 'ballestero_colmillo'] },
  oruga_vapor: { nombre: 'Oruga de vapor', desc: 'Transporte acorazado de orugas anchas: la infantería que va a su lado viaja subida y la nieve no la frena (ni rompe el hielo).' + NIEVE, vida: 1100, ataque: 24, alcance: 4.5, vel: 4.4, cd: 1.4, coste: { hierro: 500, acero: 250, carbon: 200, oro: 700 }, entreno: 34, era: 5, en: 'garaje', distancia: true },
  rompenieves: { nombre: 'Tanque rompenieves', desc: 'Tanque pesado con una pala enorme delante: aparta la nieve y deja una senda (20 min) por la que pasa todo tu ejército.' + NIEVE, vida: 1500, ataque: 46, alcance: 6, vel: 3.4, cd: 2.4, coste: { hierro: 600, acero: 400, laton: 150, carbon: 250, oro: 900 }, entreno: 44, era: 5, en: 'garaje', distancia: true, asedio: 2.5, fuerte: ['golem_hielo', 'jinete_oso', 'mamut_lanudo'] },
  obus_orugas: { nombre: 'Obús de orugas', desc: 'Cañón de asedio sobre orugas de vapor: dispara muy lejos y revienta las murallas de hielo.' + NIEVE, vida: 650, ataque: 70, alcance: 11, vel: 3, cd: 3.2, coste: { hierro: 500, acero: 300, carbon: 300, oro: 900 }, entreno: 40, era: 5, en: 'garaje', distancia: true, asedio: 3 },
};
const ROMPE = ' Rompehielos: abre un canal más ancho y navega más rápido por la banquisa.';
export const DEF_BARCO_Z4: Record<TipoBarcoZ4, DefU> = {
  corbeta_polar: { nombre: 'Corbeta rompehielos', desc: 'Tier 4 (el máximo) · Corbeta. Proa reforzada con hierro meteórico y dos baterías de vapor: la más barata de la Z4 y aun así mejor que cualquier barco de antes. Lleva 6 soldados.' + ROMPE, vida: 7900, ataque: 160, alcance: 11.5, vel: 6, cd: 1.6, coste: { hierro: 1500, acero: 800, carbon: 500, oro: 3000 }, entreno: 80, era: 5, en: 'astillero', distancia: true, vuela: true, asedio: 3, pvp: 3, fuerte: ['leviatan', 'kraken', 'fragata_pirata'] },
  destructor_polar: { nombre: 'Destructor «Espectro de latón»', desc: 'Tier 4 (el máximo) · Destructor. Casco furtivo en cuña que corta el hielo, superestructura angulosa de latón ennegrecido, cañón de vapor de larguísimo alcance y lanzacohetes. El buque de guerra más temible del mundo. Lleva 8 soldados.' + ROMPE, vida: 11000, ataque: 230, alcance: 14, vel: 5, cd: 2.2, coste: { acero: 2200, laton: 900, carbon: 800, oro: 6000 }, entreno: 130, era: 5, en: 'astillero', distancia: true, vuela: true, asedio: 4, pvp: 3.5, fuerte: ['leviatan', 'kraken', 'dragon_marino', 'dragon_ancestral', 'sierpe_escarcha'] },
  crucero_rapido: { nombre: 'Crucero de batalla rápido', desc: 'Tier 4 (el máximo) · Crucero de batalla. Algo menos armado que el destructor pero rapidísimo: con él, toda tu flota navega más deprisa. Lleva 6 soldados.' + ROMPE, vida: 8600, ataque: 195, alcance: 12.5, vel: 7.5, cd: 1.8, coste: { acero: 1800, laton: 600, carbon: 700, oro: 4800 }, entreno: 110, era: 5, en: 'astillero', distancia: true, vuela: true, asedio: 3, pvp: 3, fuerte: ['fragata_pirata', 'dragon_marino', 'leviatan'] },
  carguero_polar: { nombre: 'Carguero rompehielos', desc: 'Tier 4 (el máximo) · Mercancías. Bodegas enormes y grúas: lleva 22 soldados y máquinas, y cada pocos minutos trae solo a tu capital lo que sacan tus colonias del norte. Apenas pelea.' + ROMPE, vida: 9000, ataque: 24, alcance: 6, vel: 4.4, cd: 2, coste: { hierro: 1800, acero: 600, madera: 800, oro: 3500 }, entreno: 90, era: 5, en: 'astillero', distancia: true, vuela: true },
};
export const DEF_Z4: Record<TipoZ4, DefU> = { ...DEF_VEH_Z4, ...DEF_BARCO_Z4 };
export const ORDEN_VEH_Z4 = Object.keys(DEF_VEH_Z4) as TipoVehZ4[];
export const ORDEN_BARCO_Z4 = Object.keys(DEF_BARCO_Z4) as TipoBarcoZ4[];
export const ORDEN_Z4 = [...ORDEN_VEH_Z4, ...ORDEN_BARCO_Z4];
export const esZ4 = (t: string): t is TipoZ4 => t in DEF_Z4;
export const esVehZ4 = (t: string): t is TipoVehZ4 => t in DEF_VEH_Z4;
export const esBarcoZ4 = (t: string): t is TipoBarcoZ4 => t in DEF_BARCO_Z4;

/** Qué premio (orden de rendición de los reinos del hielo) los desbloquea. */
export const PREMIO: Record<TipoZ4, number> = {
  trineo_vapor: 1, oruga_vapor: 1, rompenieves: 1, obus_orugas: 1,
  corbeta_polar: 3, destructor_polar: 3, crucero_rapido: 3, carguero_polar: 3,
};
/** Materiales del norte que gastan (sobre todo, petróleo de dinosaurio). */
export const MAT_Z4: Record<TipoZ4, Materiales> = {
  trineo_vapor: { petroleo: 2 },
  oruga_vapor: { petroleo: 3, grasa_morsa: 1 },
  rompenieves: { petroleo: 4, hierro_meteorico: 2 },
  obus_orugas: { petroleo: 3, antracita: 2 },
  corbeta_polar: { petroleo: 6, hierro_meteorico: 3 },
  destructor_polar: { petroleo: 10, hierro_meteorico: 6, cobre_glacial: 4 },
  crucero_rapido: { petroleo: 8, antracita: 4, barba_ballena: 2 },
  carguero_polar: { petroleo: 5, lana_mamut: 3 },
};
/** ¿Abierto? `rendidos` = reinos del hielo que se te han rendido. */
export function motivoZ4(t: TipoZ4, rendidos: number): string | null {
  const n = PREMIO[t];
  return rendidos >= n ? null : `${DEF_Z4[t].nombre}: es el premio del ${n}.º reino del hielo que se te rinda (llevas ${rendidos}).`;
}

// ---------------- efectos ----------------
/** Radio en que la infantería va subida a una oruga de vapor (la nieve no la frena). */
export const RADIO_ORUGA = 4;
/** Multiplicador de la velocidad del barco del Rey según la flota que navega con él. */
export function velFlota(flota: readonly string[], enHielo: boolean): number {
  let k = 1;
  if (flota.includes('crucero_rapido')) k *= 1.3;
  if (enHielo && flota.some(esBarcoZ4)) k *= 1.25;
  return k;
}
/** Radio del canal que abre la flota en la banquisa (1 = 3×3; con un barco de la Z4, 5×5). */
export const radioCanal = (flota: readonly string[]) => (flota.some(esBarcoZ4) ? 2 : 1);
/** Cada cuánto trae el carguero lo de las colonias (s). */
export const CICLO_CARGUERO = 600;
export type { TipoU };
