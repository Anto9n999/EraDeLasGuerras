// v0.99.62 — BARCOS ENEMIGOS por zonas (idea del usuario):
//   Z1 = el continente donde se funda la capital (piratas saurios de siempre).
//   Z2 = el Mar del Poniente, la zona de solo islas: 50 barcos piratas (10 clases × 5 hermandades).
//   Z3 = las Tierras Reinadas, la zona final de las ciudades enemigas: 10 navíos de guerra (escolta e insignia de cada reino).
// Cada barco es una unidad (combate.ts DEFU) con su dibujo propio (render/barcosEnemigos.ts). Lógica pura.
import type { DefU, TipoU } from './combate';
import type { IdReino } from './reinos';

// ---------------- Z2: piratas del Poniente ----------------
export type IdClaseZ2 = 'balandra' | 'goleta' | 'brulote' | 'bergantin' | 'galera' | 'cuter' | 'carraca' | 'fragata' | 'navio' | 'fantasma';
export type IdHermandad = 'sal' | 'coral' | 'kraken' | 'negra' | 'eter';
export type TipoZ2 = `z2_${IdClaseZ2}_${IdHermandad}`;

/** Forma del dibujo: largo y alto del sprite, palos, tipo de vela, chimeneas, bandas de cañones y detalles. */
export interface Forma { w: number; h: number; palos: number; vela: 'latina' | 'cuadrada' | 'ninguna'; chimeneas: number; bandas: number; castillos?: boolean; remos?: boolean; llamas?: boolean; fantasma?: boolean; hierro?: boolean }
export interface ClaseZ2 { nombre: string; tier: number; vida: number; ataque: number; alcance: number; vel: number; cd: number; desc: string; forma: Forma }
export const CLASES_Z2: Record<IdClaseZ2, ClaseZ2> = {
  balandra: { nombre: 'Balandra', tier: 1, vida: 180, ataque: 9, alcance: 5, vel: 4.8, cd: 1.6, desc: 'Velera y rápida: hostiga y huye.', forma: { w: 24, h: 20, palos: 1, vela: 'latina', chimeneas: 0, bandas: 0 } },
  goleta: { nombre: 'Goleta', tier: 1, vida: 260, ataque: 12, alcance: 5.5, vel: 4.5, cd: 1.7, desc: 'Dos palos y cuatro cañones ligeros.', forma: { w: 28, h: 22, palos: 2, vela: 'latina', chimeneas: 0, bandas: 1 } },
  brulote: { nombre: 'Brulote', tier: 1, vida: 220, ataque: 34, alcance: 1.6, vel: 5.2, cd: 2.4, desc: 'Barco en llamas que se lanza contra tu flota.', forma: { w: 24, h: 20, palos: 1, vela: 'cuadrada', chimeneas: 0, bandas: 0, llamas: true } },
  bergantin: { nombre: 'Bergantín', tier: 2, vida: 420, ataque: 17, alcance: 6, vel: 4.1, cd: 1.9, desc: 'Velas cuadradas y una batería entera.', forma: { w: 32, h: 26, palos: 2, vela: 'cuadrada', chimeneas: 0, bandas: 1 } },
  galera: { nombre: 'Galera', tier: 2, vida: 480, ataque: 15, alcance: 4.5, vel: 4.9, cd: 1.5, desc: 'A remo, no la para el viento: aborda.', forma: { w: 34, h: 22, palos: 1, vela: 'latina', chimeneas: 0, bandas: 0, remos: true } },
  cuter: { nombre: 'Cúter de vapor', tier: 2, vida: 380, ataque: 19, alcance: 6.5, vel: 5.4, cd: 1.8, desc: 'Caldera robada y cañón de proa: el más rápido.', forma: { w: 28, h: 20, palos: 1, vela: 'ninguna', chimeneas: 1, bandas: 0, hierro: true } },
  carraca: { nombre: 'Carraca', tier: 3, vida: 780, ataque: 23, alcance: 6, vel: 3.4, cd: 2, desc: 'Castillos altos a proa y popa: muy dura.', forma: { w: 36, h: 32, palos: 3, vela: 'cuadrada', chimeneas: 0, bandas: 1, castillos: true } },
  fragata: { nombre: 'Fragata', tier: 3, vida: 980, ataque: 30, alcance: 7, vel: 3.8, cd: 2.1, desc: 'Tres palos y dos baterías.', forma: { w: 40, h: 32, palos: 3, vela: 'cuadrada', chimeneas: 0, bandas: 2 } },
  navio: { nombre: 'Navío de línea', tier: 4, vida: 1500, ataque: 42, alcance: 7.5, vel: 3.2, cd: 2.3, desc: 'Tres puentes de cañones: el terror del Poniente.', forma: { w: 46, h: 36, palos: 3, vela: 'cuadrada', chimeneas: 1, bandas: 3, castillos: true } },
  fantasma: { nombre: 'Buque fantasma', tier: 4, vida: 1250, ataque: 38, alcance: 7, vel: 4.3, cd: 2, desc: 'Tripulado por ahogados: brilla verde en la niebla.', forma: { w: 40, h: 32, palos: 3, vela: 'cuadrada', chimeneas: 0, bandas: 2, fantasma: true } },
};
export interface Hermandad { nombre: string; de: string; tier: number; vida: number; ataque: number; vel: number; alcance: number; vela: string; casco: string; bandera: string; adorno: string; desc: string }
export const HERMANDADES: Record<IdHermandad, Hermandad> = {
  sal: { nombre: 'Hermandad de la Sal', de: 'de la Sal', tier: 1, vida: 1, ataque: 1, vel: 1, alcance: 0, vela: '#e8e0c8', casco: '#7a4a24', bandera: '#1a1a1a', adorno: '#f0f0e8', desc: 'contrabandistas de las primeras islas' },
  coral: { nombre: 'Calaveras de Coral', de: 'de Coral', tier: 1, vida: 1.3, ataque: 1, vel: 0.95, alcance: 0, vela: '#e89880', casco: '#8a5a3a', bandera: '#c83a3a', adorno: '#ff7a8a', desc: 'cascos forrados de coral: aguantan más' },
  kraken: { nombre: 'Garra del Kraken', de: 'del Kraken', tier: 2, vida: 1.1, ataque: 1.3, vel: 1, alcance: 0, vela: '#5a7a6a', casco: '#3a4a3a', bandera: '#2a6a5a', adorno: '#8a4aa0', desc: 'mascarón de tentáculos: pegan más' },
  negra: { nombre: 'Velas Negras', de: 'de Velas Negras', tier: 3, vida: 1.15, ataque: 1.15, vel: 1.2, alcance: 0, vela: '#2a2a30', casco: '#2a1e18', bandera: '#e8e0c8', adorno: '#c8902c', desc: 'los más rápidos del mar bravo' },
  eter: { nombre: 'Bucaneros del Éter', de: 'del Éter', tier: 4, vida: 1.3, ataque: 1.3, vel: 1.05, alcance: 1.5, vela: '#7fd8f8', casco: '#4a3a5a', bandera: '#5fc8f0', adorno: '#c8f4ff', desc: 'cañones de éter de largo alcance' },
};
export const ORDEN_CLASES_Z2 = Object.keys(CLASES_Z2) as IdClaseZ2[];
export const ORDEN_HERM = Object.keys(HERMANDADES) as IdHermandad[];
export const TIPOS_Z2: TipoZ2[] = ORDEN_CLASES_Z2.flatMap((c) => ORDEN_HERM.map((h) => `z2_${c}_${h}` as TipoZ2));
export const partesZ2 = (t: TipoZ2) => { const [, c, h] = t.split('_') as [string, IdClaseZ2, IdHermandad]; return { c, h, clase: CLASES_Z2[c], herm: HERMANDADES[h] }; };
/** Peligro de un barco del Poniente: el mayor entre su clase y su hermandad (1-4). */
export const tierZ2 = (t: TipoZ2) => { const { clase, herm } = partesZ2(t); return Math.max(clase.tier, herm.tier); };

// ---------------- Z3: armadas de los reinos ----------------
export type RangoZ3 = 'escolta' | 'insignia';
export type TipoZ3 = `z3_${IdReino}_${RangoZ3}`;
export interface EstiloZ3 { nombre: Record<RangoZ3, string>; desc: string; casco: string; luz: string; detalle: string; vida: number; ataque: number; alcance: number; vel: number }
export const ARMADAS_Z3: Record<IdReino, EstiloZ3> = {
  laton: { nombre: { escolta: 'Monitor de latón', insignia: 'Acorazado Fundición' }, desc: 'Blindaje de latón remachado: lo que más aguanta.', casco: '#8a6420', luz: '#f2c230', detalle: '#4a4e58', vida: 1.25, ataque: 1, alcance: 0, vel: 0.9 },
  eter: { nombre: { escolta: 'Corbeta de éter velado', insignia: 'Nave-faro del Cónclave' }, desc: 'Cañones de éter: disparan desde muy lejos.', casco: '#3a2a6a', luz: '#8a6aff', detalle: '#5fc8f0', vida: 1, ataque: 1.05, alcance: 2, vel: 1 },
  brea: { nombre: { escolta: 'Lanzabrea', insignia: 'Galeón de la Brea Hirviente' }, desc: 'Escupen brea ardiendo: el que más daño hace.', casco: '#1a1614', luz: '#3a3230', detalle: '#ff8a30', vida: 1, ataque: 1.25, alcance: 0, vel: 0.95 },
  ceniza: { nombre: { escolta: 'Rompeolas de ceniza', insignia: 'Ariete volcánico' }, desc: 'Calderas de lava: rápidos y embisten.', casco: '#4a4040', luz: '#7a6a62', detalle: '#ff5a20', vida: 1.05, ataque: 1.1, alcance: 0, vel: 1.25 },
  corona: { nombre: { escolta: 'Guardacostas de la Corona', insignia: 'Leviatán de la Corona' }, desc: 'La armada del último reino: lo mejor de todos.', casco: '#4a1a4a', luz: '#9a3a9a', detalle: '#f2c230', vida: 1.3, ataque: 1.3, alcance: 1, vel: 1.05 },
};
export const ORDEN_REINOS_Z3 = Object.keys(ARMADAS_Z3) as IdReino[];
export const TIPOS_Z3: TipoZ3[] = ORDEN_REINOS_Z3.flatMap((r) => (['escolta', 'insignia'] as RangoZ3[]).map((g) => `z3_${r}_${g}` as TipoZ3));
export const partesZ3 = (t: TipoZ3) => { const [, r, g] = t.split('_') as [string, IdReino, RangoZ3]; return { r, g, est: ARMADAS_Z3[r] }; };
const BASE_Z3: Record<RangoZ3, { vida: number; ataque: number; alcance: number; vel: number; cd: number }> = {
  escolta: { vida: 2400, ataque: 44, alcance: 8, vel: 3.8, cd: 2 },
  insignia: { vida: 5600, ataque: 86, alcance: 9.5, vel: 3, cd: 2.4 },
};

// ---------------- v0.99.64: JEFES DE MAR (únicos) ----------------
/** Un pirata legendario por hermandad (Z2) y un almirante por reino (Z3). Aparecen a veces al frente de una flota,
 *  si el peligro de la zona llega a su nivel. Al hundirlos: botín grande y su PIEZA ÚNICA del arsenal del Rey (arsenalRey.ts). */
export type TipoJefeMar = `jefe_z2_${IdHermandad}` | `jefe_z3_${IdReino}`;
export interface DefJefeMar { nombre: string; barco: string; desc: string; zona: 2 | 3; clave: string; tier: number }
export const JEFES_MAR: Record<TipoJefeMar, DefJefeMar> = {
  jefe_z2_sal: { nombre: 'La Reina de la Sal', barco: 'La Salmuera', desc: 'Contrabandista de las primeras islas: nunca ha perdido un cargamento.', zona: 2, clave: 'sal', tier: 1 },
  jefe_z2_coral: { nombre: 'Capitana Escarlata', barco: 'El Arrecife Sangriento', desc: 'Su casco es un arrecife vivo que se cierra solo.', zona: 2, clave: 'coral', tier: 2 },
  jefe_z2_kraken: { nombre: 'Barbaventosa', barco: 'La Garra del Abismo', desc: 'Dicen que tiene un kraken amaestrado bajo la quilla.', zona: 2, clave: 'kraken', tier: 3 },
  jefe_z2_negra: { nombre: 'Capitán Sinsombra', barco: 'El Sudario', desc: 'Velas negras que no reflejan la luna: llega sin que nadie lo vea.', zona: 2, clave: 'negra', tier: 3 },
  jefe_z2_eter: { nombre: 'Capitán Tormenta', barco: 'El Rayo del Poniente', desc: 'Cañones de éter que parten mástiles a media legua.', zona: 2, clave: 'eter', tier: 4 },
  jefe_z3_laton: { nombre: 'Almirante Fundición', barco: 'El Yunque Flotante', desc: 'La flota de latón de la Hegemonía.', zona: 3, clave: 'z3_laton', tier: 1 },
  jefe_z3_eter: { nombre: 'Archimaga Válvula', barco: 'La Linterna del Cónclave', desc: 'Dispara rayos de éter desde muy lejos.', zona: 3, clave: 'z3_eter', tier: 2 },
  jefe_z3_brea: { nombre: 'Almirante Hervor', barco: 'El Caldero Negro', desc: 'Baña el mar de brea ardiendo.', zona: 3, clave: 'z3_brea', tier: 2 },
  jefe_z3_ceniza: { nombre: 'Almiranta Ascua', barco: 'El Volcán Errante', desc: 'Embiste con un espolón al rojo.', zona: 3, clave: 'z3_ceniza', tier: 3 },
  jefe_z3_corona: { nombre: 'Gran Almirante de la Corona', barco: 'El Trono de las Olas', desc: 'El buque más grande de todos los mares.', zona: 3, clave: 'z3_corona', tier: 4 },
};
export const TIPOS_JEFE_MAR = Object.keys(JEFES_MAR) as TipoJefeMar[];
export const esJefeMar = (t: string): t is TipoJefeMar => t in JEFES_MAR;
/** Probabilidad de que una flota venga capitaneada por un jefe (si hay uno disponible para el peligro de la zona). */
export const PROB_JEFE = 0.18;
/** Tras hundirlo, tarda en volver (ms); la pieza única solo se gana la primera vez, luego da oro y materiales. */
export const VUELVE_JEFE = 3 * 60 * 60 * 1000;
export function jefeParaZ2(tier: number, vencidos: Record<string, number>, ahora: number, azar: () => number = Math.random): TipoJefeMar | null {
  const l = TIPOS_JEFE_MAR.filter((t) => JEFES_MAR[t].zona === 2 && JEFES_MAR[t].tier <= tier && (vencidos[t] ?? 0) <= ahora);
  return l.length && azar() < PROB_JEFE ? l[Math.floor(azar() * l.length)] : null;
}
export function jefeParaZ3(reino: IdReino, tier: number, vencidos: Record<string, number>, ahora: number, azar: () => number = Math.random): TipoJefeMar | null {
  const t = `jefe_z3_${reino}` as TipoJefeMar;
  return JEFES_MAR[t].tier <= tier && (vencidos[t] ?? 0) <= ahora && azar() < PROB_JEFE ? t : null;
}
export const botinJefe = (t: TipoJefeMar) => { const j = JEFES_MAR[t]; return j.zona === 2 ? { oro: 1500 * j.tier, hierro: 200 * j.tier } : { oro: 3000 * j.tier, hierro: 400 * j.tier, acero: 120 * j.tier }; };

/** v0.99.376: barcos de la saga «La Gaviota Negra» (sagasDatos.ts): los Enterradores y la escuadra de Amaro Lastre. */
export type TipoSaga = 'saga_sepulturero' | 'saga_epitafio' | 'saga_perro' | 'saga_cadena' | 'saga_juramento';
export const BARCOS_SAGA: Record<TipoSaga, { nombre: string; desc: string; vida: number; ataque: number; alcance: number; vel: number; cd: number }> = {
  saga_sepulturero: { nombre: 'Sepulturero', desc: 'Balandra negra de los Enterradores. Lleva una lápida en blanco, por si acaso.', vida: 420, ataque: 18, alcance: 5.5, vel: 4.6, cd: 1.7 },
  saga_epitafio: { nombre: 'El Epitafio', desc: 'Velas grises con nombres escritos. Todos los que preguntaron demasiado.', vida: 1500, ataque: 34, alcance: 6.5, vel: 3.6, cd: 2 },
  saga_perro: { nombre: 'El Perro de Lastre', desc: 'Una cabeza de mastín de bronce en la proa. Ladra de verdad: es un silbato de vapor.', vida: 1300, ataque: 38, alcance: 5, vel: 4.9, cd: 1.5 },
  saga_cadena: { nombre: 'La Cadena', desc: 'Barco de hierro envuelto en cadenas. Lento, pero lo que agarra no lo suelta.', vida: 2600, ataque: 46, alcance: 6, vel: 2.7, cd: 2.4 },
  saga_juramento: { nombre: 'El Juramento', desc: 'El navío de Amaro Lastre, con la bandera en blanco y una mano de oro en la proa. Lo construyó para alcanzar a la Gaviota Negra.', vida: 6800, ataque: 72, alcance: 8, vel: 3.4, cd: 2 },
};
export const TIPOS_SAGA = Object.keys(BARCOS_SAGA) as TipoSaga[];
export const esBarcoSaga = (t: string): t is TipoSaga => t in BARCOS_SAGA;

export type TipoBarcoEnemigo = TipoZ2 | TipoZ3 | TipoJefeMar | TipoSaga;
export const esBarcoEnemigo = (t: string): t is TipoBarcoEnemigo => t.startsWith('z2_') || t.startsWith('z3_') || t.startsWith('jefe_z') || esBarcoSaga(t);
export const nombreBarco = (t: TipoBarcoEnemigo) => {
  if (esBarcoSaga(t)) return BARCOS_SAGA[t].nombre;
  if (esJefeMar(t)) return `${JEFES_MAR[t].barco} (${JEFES_MAR[t].nombre})`;
  if (t.startsWith('z2_')) { const { clase, herm } = partesZ2(t as TipoZ2); return `${clase.nombre} ${herm.de}`; }
  const { est, g } = partesZ3(t as TipoZ3); return est.nombre[g];
};

/** Las 60 unidades nuevas para DEFU (todas navegan: «vuela» las deja ir por el agua; main.ts las saca si tocan tierra). */
export function defusEnemigos(): Record<TipoBarcoEnemigo, DefU> {
  const out = {} as Record<TipoBarcoEnemigo, DefU>;
  for (const t of TIPOS_Z2) {
    const { clase: c, herm: h } = partesZ2(t);
    out[t] = { nombre: nombreBarco(t), desc: `${c.desc} ${h.nombre}: ${h.desc}.`, vida: Math.round(c.vida * h.vida), ataque: Math.round(c.ataque * h.ataque), alcance: c.alcance + h.alcance, vel: +(c.vel * h.vel).toFixed(2), cd: c.cd, distancia: c.alcance > 2, vuela: true };
  }
  for (const t of TIPOS_Z3) {
    const { est, g } = partesZ3(t), b = BASE_Z3[g];
    out[t] = { nombre: est.nombre[g], desc: est.desc, vida: Math.round(b.vida * est.vida), ataque: Math.round(b.ataque * est.ataque), alcance: b.alcance + est.alcance, vel: +(b.vel * est.vel).toFixed(2), cd: b.cd, distancia: true, vuela: true };
  }
  for (const t of TIPOS_JEFE_MAR) { // jefes: el navío de su hermandad (o el insignia de su reino), mucho más fuertes
    const j = JEFES_MAR[t], base = j.zona === 2 ? out[`z2_navio_${j.clave as IdHermandad}`] : out[`z3_${j.clave.slice(3) as IdReino}_insignia`];
    const k = j.zona === 2 ? { v: 2.6 + 0.3 * j.tier, a: 1.5 + 0.1 * j.tier } : { v: 2 + 0.2 * j.tier, a: 1.35 + 0.08 * j.tier };
    out[t] = { ...base, nombre: `${j.barco} (${j.nombre})`, desc: j.desc, vida: Math.round(base.vida * k.v), ataque: Math.round(base.ataque * k.a), alcance: base.alcance + 1, vel: base.vel * 0.95 };
  }
  for (const t of TIPOS_SAGA) { const b = BARCOS_SAGA[t]; out[t] = { ...b, distancia: true, vuela: true }; }
  return out;
}

/** Tier del Poniente por la distancia al oeste (1-4), como islas.ts. */
export const tierPoniente = (x: number) => Math.max(1, Math.min(4, 1 + Math.floor(-x / 4096)));
/** Flota pirata de la Z2: un buque insignia del peligro de la zona y escoltas de un peligro menos. */
export function flotaZ2(tier: number, azar: () => number = Math.random): TipoZ2[] {
  const de = (n: number) => TIPOS_Z2.filter((t) => tierZ2(t) === n);
  const pick = (l: TipoZ2[]) => l[Math.floor(azar() * l.length)];
  const out: TipoZ2[] = [pick(de(tier))];
  for (let i = 0; i < 1 + tier; i++) out.push(pick(de(Math.max(1, tier - (azar() < 0.6 ? 1 : 0)))));
  return out;
}
/** Armada de un reino en la Z3: escoltas y, desde el tier 2, su buque insignia. */
export function flotaZ3(reino: IdReino, tier: number): TipoZ3[] {
  const out: TipoZ3[] = Array(1 + tier).fill(`z3_${reino}_escolta`);
  if (tier >= 2) out.unshift(`z3_${reino}_insignia`);
  if (tier >= 4) out.unshift(`z3_${reino}_insignia`);
  return out;
}
export const ESPERA_Z3 = 40;
export const botinZ3 = (tier: number) => ({ oro: 400 * tier, hierro: 80 * tier });
export type { TipoU };
