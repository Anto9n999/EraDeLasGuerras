// v1.3 — FLORA, OBJETOS, COMIDA Y POCIONES. Plantas, flores, setas, arbustos y árboles frutales repartidos por el mapa (fijos
// por semilla, como la fauna). Cada uno da algo con sentido: se recoge con E, va a la mochila y sirve para cocinar platos y
// preparar pociones que usa el Rey (curar, correr, golpear más fuerte…) o mejoras de comida para toda la ciudad.
// La fauna también da objetos (caza y granja). Funciones puras (sin DOM): el dibujo está en render/flora.ts.
import { azar, T, ampliarTerreno, heredarDensidad, SUELO_SUBT } from '../mundo/mundo';
import { FAUNA, type IdFauna } from './fauna';
import type { Estacion } from './clima';
import { rarezaDe } from './descubrimiento';
import { plural } from './hordas';
import { PLANTAS_NORTE } from './vidaPolar';
import { PLANTAS_Z5 } from './vidaZ5';
import { PLANTAS_ZONAS } from './vegetacionZonas';
import { SETAS_REALES, SETAS_FANTASIA, FLORES_PRIMAVERA, FLORES_VERANO } from './plantasEstacion';

// ---------------- Objetos ----------------
export type TipoItem = 'ingrediente' | 'comida' | 'pocion' | 'mejora';
export interface DefItem { nombre: string; icono: string; tipo: TipoItem; desc: string }
const I = (nombre: string, icono: string, tipo: TipoItem, desc: string): DefItem => ({ nombre, icono, tipo, desc });

export const ITEMS = {
  // ---- de plantas ----
  hierba_curativa: I('Hierba curativa', '🌿', 'ingrediente', 'Base de casi todas las pociones de vida.'),
  flor_blanca: I('Margarita', '🌼', 'ingrediente', 'Suaviza las mezclas: base de infusiones.'),
  amapola: I('Amapola', '🌺', 'ingrediente', 'Da vigor: pociones de regeneración.'),
  lavanda: I('Lavanda', '💜', 'ingrediente', 'Calma y fortalece: piel de piedra.'),
  flor_sol: I('Girasol', '🌻', 'ingrediente', 'Energía solar: celeridad y fuerza.'),
  flor_luna: I('Flor de luna', '🌙', 'ingrediente', 'Rara: pociones mayores.'),
  flor_fuego: I('Flor de fuego', '🔥', 'ingrediente', 'Nace en volcanes y desiertos: fuerza.'),
  flor_hielo: I('Flor de hielo', '❄', 'ingrediente', 'Nace en la nieve: piel de piedra.'),
  orquidea: I('Orquídea', '🪷', 'ingrediente', 'Rara: pociones mayores y banquetes.'),
  loto: I('Loto', '🪷', 'ingrediente', 'Crece en lagos: calma y vida.'),
  seta_roja: I('Seta roja', '🍄', 'ingrediente', 'Fuerza… y cuidado con el sabor.'),
  seta_luminosa: I('Seta luminosa', '✨', 'ingrediente', 'Brilla de noche: celeridad.'),
  baya_azul: I('Bayas azules', '🫐', 'ingrediente', 'Dulces: pasteles y celeridad.'),
  baya_roja: I('Bayas rojas', '🍓', 'ingrediente', 'Dulces: pasteles y pociones de vida.'),
  ginseng: I('Raíz de vigor', '🥕', 'ingrediente', 'Crece en la montaña: pociones fuertes.'),
  aloe: I('Aloe', '🪴', 'ingrediente', 'Cura quemaduras: vida y piel de piedra.'),
  cardo: I('Cardo', '🌾', 'ingrediente', 'Espinoso: piel de piedra.'),
  junco: I('Juncos', '🎋', 'ingrediente', 'Fibra para cestas y mezclas.'),
  trigo: I('Trigo silvestre', '🌾', 'ingrediente', 'Harina para pasteles y abono.'),
  calabaza: I('Calabaza', '🎃', 'ingrediente', 'Guisos y abono.'),
  manzana: I('Manzanas', '🍎', 'ingrediente', 'Fruta del manzano: pasteles y guisos.'),
  naranja: I('Naranjas', '🍊', 'ingrediente', 'Fruta cítrica: celeridad y banquetes.'),
  aceituna: I('Aceitunas', '🫒', 'ingrediente', 'Aceite para guisos.'),
  castana: I('Castañas', '🌰', 'ingrediente', 'Alimentan mucho: guisos y abono.'),
  coco: I('Cocos', '🥥', 'ingrediente', 'Leche y pulpa: banquetes.'),
  platano: I('Plátanos', '🍌', 'ingrediente', 'Energía rápida: celeridad.'),
  uva: I('Uvas', '🍇', 'ingrediente', 'Vino y pasteles.'),
  miel: I('Miel', '🍯', 'ingrediente', 'Endulza y cura: la usan muchas recetas.'),
  // ---- v1.9: setas de otoño ----
  seta_comestible: I('Seta comestible', '🍄', 'ingrediente', 'De bosque y prado: guisos de setas.'),
  trufa: I('Trufa', '🟤', 'ingrediente', 'Rara y sabrosa: da distinción a los guisos.'),
  seta_venenosa: I('Seta venenosa', '☠', 'ingrediente', 'Peligrosa: en manos de un alquimista, útil.'),
  seta_magica: I('Seta mágica', '🔮', 'ingrediente', 'De fantasía: brilla y vibra con magia.'),
  // ---- de animales ----
  carne: I('Carne', '🍖', 'ingrediente', 'Para guisos y brochetas.'),
  huevo: I('Huevos', '🥚', 'ingrediente', 'Para tortillas y pasteles.'),
  leche: I('Leche', '🥛', 'ingrediente', 'Para pasteles y sopas.'),
  lana: I('Lana', '🧶', 'ingrediente', 'Abrigo: piel de piedra.'),
  cuero: I('Cuero', '🟫', 'ingrediente', 'Curtido: piel de piedra.'),
  plumas: I('Plumas', '🪶', 'ingrediente', 'Ligeras: celeridad.'),
  pescado: I('Pescado', '🐟', 'ingrediente', 'Para sopas y brochetas.'),
  colmillo: I('Colmillo', '🦷', 'ingrediente', 'Fuerza: pociones de ataque.'),
  cuerno: I('Cuerno', '🦌', 'ingrediente', 'Polvo de cuerno: vida mayor.'),
  escama: I('Escama', '🐉', 'ingrediente', 'Dura: piel de piedra.'),
  // v0.52: trofeos de las bestias grandes
  ambar: I('Ámbar', '🟠', 'ingrediente', 'Resina fósil con brillo de miel. Lo sueltan a veces dragones y bestias míticas: amuletos.'),
  fosil: I('Fósil', '🦴', 'ingrediente', 'Hueso petrificado de dinosaurio antiguo: corazas muy duras.'),
  perla: I('Perla', '⚪', 'ingrediente', 'Rara: pociones mayores.'),
  grasa: I('Grasa', '🧈', 'ingrediente', 'Para guisos y abono.'),
  // v0.99.190: del continente helado
  seta_escarcha: I('Seta de escarcha', '🍄', 'ingrediente', 'Fresca y medicinal: crece en el bosque de escarcha.'),
  raiz_geiser: I('Raíz de géiser', '🫚', 'ingrediente', 'Picante: calienta el cuerpo entero.'),
  flor_turbera: I('Rocío de la turbera', '🌺', 'ingrediente', 'Gotas brillantes de una planta carnívora del norte.'),
  liquen_aurora: I('Liquen de la aurora', '🌌', 'ingrediente', 'Brilla con los colores de la aurora: pociones del norte.'),
  baya_glaciar: I('Baya del glaciar', '🫐', 'ingrediente', 'Cruje como hielo picado.'),
  // ---- platos ----
  estofado: I('Estofado', '🍲', 'comida', 'Cura un 30 % y regenera 40 s.'),
  tortilla: I('Tortilla', '🍳', 'comida', 'Cura un 25 %.'),
  pastel: I('Pastel de bayas', '🥧', 'comida', 'Cura un 15 % y da celeridad 60 s.'),
  brocheta: I('Brocheta', '🍢', 'comida', 'Fuerza 60 s.'),
  sopa: I('Sopa de pescado', '🍜', 'comida', 'Cura un 20 % y piel de piedra 60 s.'),
  banquete: I('Banquete real', '🍽', 'comida', 'Cura del todo y +20 % de comida en la ciudad durante 10 min.'),
  caldo_norte: I('Caldo del norte', '🥣', 'comida', 'Cura un 40 % y regenera 60 s. Quita el frío del cuerpo.'),
  guiso_setas: I('Guiso de setas', '🍲', 'comida', 'Cura un 35 % y regenera 40 s. Plato de otoño.'),
  // ---- pociones ----
  pocion_vida: I('Poción de vida', '🧪', 'pocion', 'Cura un 60 % de la vida del Rey.'),
  pocion_vida_mayor: I('Poción de vida mayor', '⚗', 'pocion', 'Cura toda la vida del Rey.'),
  pocion_vigor: I('Poción de vigor', '💚', 'pocion', 'Regenera vida durante 60 s.'),
  pocion_celeridad: I('Poción de celeridad', '💨', 'pocion', 'El Rey corre un 40 % más 90 s.'),
  pocion_fuerza: I('Poción de fuerza', '💪', 'pocion', '+35 % de ataque 90 s.'),
  pocion_piedra: I('Piel de piedra', '🛡', 'pocion', 'Recibes un 40 % menos de daño 90 s.'),
  pocion_calma: I('Poción de calma', '🪷', 'pocion', 'Cura un 40 % y regenera 30 s.'),
  pocion_cazador: I('Poción de cazador', '🎯', 'pocion', 'Caza a más distancia y con doble botín 5 min.'),
  // v0.52: con trofeos de bestias
  elixir_ambar: I('Elixir de ámbar', '🟠', 'pocion', 'Corres más y te curas solo durante 3 min.'),
  polvo_fosil: I('Polvo de fósil', '🦴', 'pocion', 'Piel de piedra durante 4 min (recibes menos daño).'),
  elixir_aurora: I('Elixir de la aurora', '🌌', 'pocion', 'Corres más y recibes menos daño durante 2 min.'),
  pocion_setas: I('Elixir de setas', '🍶', 'pocion', '+35 % de ataque y celeridad 60 s. Sabe fatal.'),
  // v0.99.221: consumibles del modo RPG (resistencia) y remedios de campo que se hacen desde la mochila
  venda: I('Venda de hierbas', '🩹', 'pocion', 'Remedio de campo: cura un 15 %.'),
  infusion: I('Infusión de amapola', '🍵', 'pocion', 'Remedio de campo: devuelve la mitad de la resistencia.'),
  tonico_vigor: I('Tónico de vigor', '⚗', 'pocion', 'Llena la resistencia y la recupera casi el doble de rápido 20 s.'),
  elixir_eter: I('Elixir de éter', '🧪', 'pocion', 'Llena el maná del Rey (lo gastan las varas de éter).'),
  antidoto: I('Antídoto', '🧪', 'pocion', 'Quita el veneno y cura un 10 %.'),
  cecina: I('Cecina', '🥩', 'comida', 'Carne curada: devuelve un 60 % de resistencia y cura un 10 %.'),
  // ---- mejoras de comida para la ciudad ----
  abono: I('Abono', '💩', 'mejora', '+30 % de comida en la ciudad durante 10 min.'),
  conserva: I('Conserva', '🫙', 'mejora', '+15 % de comida en la ciudad durante 30 min.'),
} as const satisfies Record<string, DefItem>;
export type IdItem = keyof typeof ITEMS;
export const IDS_ITEMS = Object.keys(ITEMS) as IdItem[];
export type Mochila = Partial<Record<IdItem, number>>;
export const cuantos = (m: Mochila, id: IdItem) => m[id] ?? 0;
export function dar(m: Mochila, id: IdItem, n = 1) { m[id] = cuantos(m, id) + n; }
export function quitar(m: Mochila, id: IdItem, n = 1): boolean {
  if (cuantos(m, id) < n) return false;
  m[id] = cuantos(m, id) - n;
  if (m[id] === 0) delete m[id];
  return true;
}

// ---------------- Efectos (lo que dura tras usar algo) ----------------
export type IdEfecto = 'aliento' | 'regeneracion' | 'celeridad' | 'fuerza' | 'piedra' | 'cazador' | 'banquete' | 'abono' | 'conserva';
export const NOMBRE_EFECTO: Record<IdEfecto, string> = { aliento: 'Aliento', regeneracion: '💚 Regeneración', celeridad: '💨 Celeridad', fuerza: '💪 Fuerza', piedra: '🛡 Piel de piedra', cazador: '🎯 Cazador', banquete: '🍽 Banquete', abono: '🌱 Abono', conserva: '🫙 Conserva' };
export type Efectos = Partial<Record<IdEfecto, number>>; // hasta cuándo (ms)
export const activo = (e: Efectos, id: IdEfecto, ahora: number) => (e[id] ?? 0) > ahora;
/** Lo que hace usar cada objeto: curar una fracción de la vida y/o dar efectos con duración (segundos). */
/** `vigor`: fracción de la resistencia del Rey que devuelve al momento (v0.99.221) */
export const USO: Partial<Record<IdItem, { cura?: number; vigor?: number; /** v0.99.225: fracción de maná */ mana?: number; efectos?: Partial<Record<IdEfecto, number>>; /** v0.99.222: estados alterados que quita */ limpia?: ('quemadura' | 'veneno' | 'sangrado' | 'congelar')[] }>> = {
  venda: { cura: 0.15, limpia: ['sangrado'] },
  antidoto: { cura: 0.1, limpia: ['veneno'] },
  elixir_eter: { mana: 1 },
  infusion: { vigor: 0.5 },
  tonico_vigor: { vigor: 1, efectos: { aliento: 20 } },
  cecina: { vigor: 0.6, cura: 0.1 },
  estofado: { cura: 0.3, efectos: { regeneracion: 40 } },
  tortilla: { cura: 0.25 },
  pastel: { cura: 0.15, efectos: { celeridad: 60 } },
  brocheta: { efectos: { fuerza: 60 } },
  sopa: { cura: 0.2, efectos: { piedra: 60 } },
  banquete: { cura: 1, efectos: { banquete: 600 } },
  guiso_setas: { cura: 0.35, efectos: { regeneracion: 40 } },
  caldo_norte: { cura: 0.4, efectos: { regeneracion: 60 } },
  elixir_aurora: { efectos: { celeridad: 120, piedra: 120 } },
  pocion_setas: { efectos: { fuerza: 60, celeridad: 60 } },
  pocion_vida: { cura: 0.6 },
  pocion_vida_mayor: { cura: 1 },
  pocion_vigor: { efectos: { regeneracion: 60 } },
  pocion_celeridad: { efectos: { celeridad: 90 } },
  pocion_fuerza: { efectos: { fuerza: 90 } },
  pocion_piedra: { efectos: { piedra: 90 } },
  pocion_calma: { cura: 0.4, efectos: { regeneracion: 30 } },
  pocion_cazador: { efectos: { cazador: 300 } },
  elixir_ambar: { efectos: { celeridad: 180, regeneracion: 180 } },
  polvo_fosil: { efectos: { piedra: 240 } },
  abono: { efectos: { abono: 600 } },
  conserva: { efectos: { conserva: 1800 } },
};
export const MULT = { aliento: 1.8, celeridad: 1.4, fuerza: 1.35, piedra: 0.6, regeneracionPorSeg: 0.02, banquete: 1.2, abono: 1.3, conserva: 1.15, cazadorDist: 1.6 };
/** Multiplicador de producción de comida de la ciudad según los efectos activos (el mayor, sin sumarlos). */
export const bonoComida = (e: Efectos, ahora: number) => Math.max(activo(e, 'abono', ahora) ? MULT.abono : 1, activo(e, 'banquete', ahora) ? MULT.banquete : 1, activo(e, 'conserva', ahora) ? MULT.conserva : 1);
/** Usa un objeto: devuelve lo que cura (fracción) y aplica efectos. null si no se puede usar. */
export function usar(m: Mochila, e: Efectos, id: IdItem, ahora: number, duracion = 1): { cura: number; vigor: number; mana: number } | null {
  const u = USO[id];
  if (!u || cuantos(m, id) < 1) return null;
  quitar(m, id);
  for (const [k, seg] of Object.entries(u.efectos ?? {}) as [IdEfecto, number][]) e[k] = Math.max(e[k] ?? 0, ahora) + seg * 1000 * duracion;
  return { cura: u.cura ?? 0, vigor: u.vigor ?? 0, mana: u.mana ?? 0 };
}

// ---------------- Recetas ----------------
/** v0.99.221: 'campo' = remedio sencillo que el Rey hace desde la mochila en cualquier sitio; los demás piden su edificio */
export interface Receta { id: IdItem; ingredientes: Mochila; oro?: number; lugar: 'campo' | 'cocina' | 'alquimia' | 'granja' }
const R = (id: IdItem, ingredientes: Mochila, oro = 0, lugar: Receta['lugar'] = 'alquimia'): Receta => ({ id, ingredientes, oro, lugar });
export const RECETAS: Receta[] = [
  R('estofado', { carne: 1, calabaza: 1, castana: 1 }, 0, 'cocina'),
  R('tortilla', { huevo: 2, aceituna: 1 }, 0, 'campo'),
  R('venda', { hierba_curativa: 1, flor_blanca: 1 }, 0, 'campo'),
  R('infusion', { amapola: 1, flor_blanca: 1 }, 0, 'campo'),
  R('cecina', { carne: 2 }, 0, 'cocina'),
  R('elixir_eter', { flor_luna: 1, seta_luminosa: 2 }, 20),
  R('antidoto', { hierba_curativa: 1, loto: 1 }, 10),
  R('tonico_vigor', { amapola: 2, flor_sol: 1, miel: 1 }, 15),
  R('pastel', { baya_azul: 2, huevo: 1, trigo: 1, miel: 1 }, 0, 'cocina'),
  R('brocheta', { carne: 2, seta_roja: 1 }, 0, 'campo'),
  R('sopa', { pescado: 2, junco: 1, leche: 1 }, 0, 'cocina'),
  R('banquete', { carne: 2, manzana: 2, uva: 1, coco: 1, miel: 1 }, 60, 'cocina'),
  R('guiso_setas', { seta_comestible: 2, trufa: 1 }, 0, 'cocina'),
  R('caldo_norte', { raiz_geiser: 1, carne: 1, seta_escarcha: 1 }, 0, 'cocina'), // v0.99.190
  R('elixir_aurora', { liquen_aurora: 1, baya_glaciar: 1, flor_turbera: 1 }, 40), // v0.99.190
  R('pocion_setas', { seta_magica: 2, seta_venenosa: 1 }, 25),
  R('pocion_vida', { hierba_curativa: 2, baya_roja: 1, miel: 1 }, 20),
  R('pocion_vida_mayor', { hierba_curativa: 3, flor_luna: 1, cuerno: 1, miel: 1 }, 80),
  R('pocion_vigor', { amapola: 2, aloe: 1, flor_blanca: 1 }, 15),
  R('pocion_celeridad', { flor_sol: 1, plumas: 1, platano: 1, seta_luminosa: 1 }, 15),
  R('pocion_fuerza', { flor_fuego: 1, colmillo: 1, ginseng: 1, escama: 1 }, 30),
  R('pocion_piedra', { lavanda: 1, cardo: 1, cuero: 1, lana: 1, flor_hielo: 1 }, 30),
  R('pocion_calma', { loto: 2, lavanda: 1, miel: 1 }, 20),
  R('pocion_cazador', { orquidea: 1, plumas: 2, naranja: 1, perla: 1 }, 50),
  R('elixir_ambar', { ambar: 1, miel: 1, flor_sol: 1 }, 30),
  R('polvo_fosil', { fosil: 1, lavanda: 1 }, 30),
  R('abono', { calabaza: 1, trigo: 1, grasa: 1 }, 0, 'granja'),
  R('conserva', { manzana: 2, miel: 1, aceituna: 1 }, 10, 'granja'),
];
export const NOMBRE_LUGAR: Record<Receta['lugar'], string> = { campo: 'Mochila (en cualquier sitio)', cocina: 'Cocina de la Taberna', alquimia: 'Laboratorio alquímico', granja: 'Granja' };
/** edificio que hace falta para cada lugar (v0.99.221; null = en cualquier sitio) */
export const ED_LUGAR: Record<Receta['lugar'], 'taberna' | 'laboratorio' | 'granja' | null> = { campo: null, cocina: 'taberna', alquimia: 'laboratorio', granja: 'granja' };
/** Mejor objeto de la mochila para curar (`cura`) o para la resistencia (`vigor`), o null. */
export function mejorPara(m: Mochila, que: 'cura' | 'vigor'): IdItem | null {
  return (Object.entries(USO) as [IdItem, { cura?: number; vigor?: number }][]).filter(([id, u]) => (u[que] ?? 0) > 0 && cuantos(m, id) > 0).sort((a, b) => (b[1][que] ?? 0) - (a[1][que] ?? 0))[0]?.[0] ?? null;
}
/** Cuántos objetos de la mochila sirven para eso. */
export const cuantosPara = (m: Mochila, que: 'cura' | 'vigor') => (Object.entries(USO) as [IdItem, { cura?: number; vigor?: number }][]).filter(([, u]) => (u[que] ?? 0) > 0).reduce((a, [id]) => a + cuantos(m, id), 0);
export function puedeHacer(m: Mochila, oro: number, r: Receta): string | null {
  for (const [k, n] of Object.entries(r.ingredientes) as [IdItem, number][]) if (cuantos(m, k) < n) return `Falta ${ITEMS[k].nombre.toLowerCase()} (${cuantos(m, k)}/${n})`;
  if (oro < (r.oro ?? 0)) return `Faltan ${(r.oro ?? 0) - Math.floor(oro)} de oro`;
  return null;
}
export function hacer(m: Mochila, oro: number, r: Receta): boolean {
  if (puedeHacer(m, oro, r)) return false;
  for (const [k, n] of Object.entries(r.ingredientes) as [IdItem, number][]) quitar(m, k, n);
  dar(m, r.id);
  return true;
}

// ---------------- Plantas del mapa ----------------
export type Forma = 'flor' | 'hierba' | 'seta' | 'arbusto' | 'arbol' | 'cactus' | 'acuatica' | 'cultivo' | 'palmera' | 'junco' | 'cristal' | 'liquen'; // v0.99.190: cristal y liquen (norte)
export interface DefPlanta {
  nombre: string; forma: Forma; terreno: number[]; peso: number; da: [IdItem, number]; extra?: [IdItem, number, number]; // [item, cantidad, prob]
  regrow: number; // minutos
  c1: string; c2: string; // colores del dibujo (hojas/flor/fruto)
  desc: string;
  /** v1.9: solo existe en estas estaciones; `rar` = peso para la rareza (si no, `peso`); `fantasia` = especie imaginaria. */
  est?: readonly Estacion[]; rar?: number; fantasia?: boolean;
  /** v0.99.190: solo crece en el continente helado (y < 0). */ soloNorte?: boolean;
}
const { PRADERA: PR, BOSQUE: BO, SELVA: SE, COLINA: CO, MONTANA: MO, CUMBRE: CU, DESIERTO: DE, SABANA: SA, TUNDRA: TU, CIENAGA: CI, VOLCAN: VO, ARENA: AR, LAGO: LA, RIO: RI } = T;
const P = (nombre: string, forma: Forma, terreno: number[], peso: number, da: [IdItem, number], regrow: number, c1: string, c2: string, desc: string, extra?: DefPlanta['extra']): DefPlanta =>
  ({ nombre, forma, terreno: ampliarTerreno(terreno), peso, da, regrow, c1, c2, desc, extra });

export const PLANTAS: Record<string, DefPlanta> = {
  ...PLANTAS_ZONAS, // v0.99.347: 60 plantas propias del Poniente y las Reinadas (vegetacionZonas.ts)
  ...PLANTAS_Z5, // v0.99.309: plantas de las cuevas de la Z5 (vidaZ5.ts)
  ...PLANTAS_NORTE, // v0.99.190: 50 plantas del continente helado (vidaPolar.ts)
  // v1.4: plantas propias de los biomas nuevos
  liquen_taiga: P('Líquen de taiga', 'hierba', [T.TAIGA], 7, ['cardo', 1], 8, '#9ab88a', '#d8e8c8', 'Cubre los troncos fríos.'),
  baya_escarcha: P('Baya de escarcha', 'arbusto', [T.TAIGA], 3, ['flor_hielo', 1], 14, '#4a6ab8', '#e8f0ff', 'Dulce y helada: pociones de hielo.'),
  pasto_estepa: P('Pasto dorado', 'hierba', [T.ESTEPA], 8, ['trigo', 1], 8, '#c8b860', '#e8d890', 'Grano silvestre de la estepa.'),
  tulipan_salvaje: P('Tulipán salvaje', 'flor', [T.ESTEPA], 3, ['amapola', 1], 10, '#e8422e', '#f8d040', 'Tiñe de rojo la estepa en primavera.'),
  raiz_manglar: P('Raíz de manglar', 'junco', [T.MANGLAR], 8, ['junco', 2], 7, '#7a5a3a', '#4a7a4a', 'Raíces que beben del mar.'),
  nenufar_rojo: P('Nenúfar rojo', 'acuatica', [T.MANGLAR], 2.5, ['loto', 1], 14, '#d8322e', '#3a8a5a', 'Calma y vida en aguas salobres.'),
  cactus_rojo: P('Cacto escarlata', 'cactus', [T.TIERRAS_ROJAS], 5, ['aloe', 1], 10, '#c8503a', '#f8a070', 'Jugoso: cura quemaduras.'),
  flor_ocre: P('Flor de ocre', 'flor', [T.TIERRAS_ROJAS], 2, ['flor_fuego', 1], 16, '#e8a030', '#8a3e22', 'Rara: resiste el calor de la roca.'),
  margarita: P('Margarita', 'flor', [PR, BO, CO], 10, ['flor_blanca', 1], 5, '#ffffff', '#f2c230', 'Flor común: base de infusiones.'),
  amapola: P('Amapola', 'flor', [PR, SA, CO], 8, ['amapola', 1], 6, '#d8322e', '#3a2a2a', 'Da vigor.'),
  lavanda: P('Lavanda', 'flor', [CO, PR, MO], 7, ['lavanda', 1], 6, '#9a6ad8', '#6a8a4a', 'Calma y fortalece.'),
  girasol: P('Girasol', 'flor', [PR, SA], 6, ['flor_sol', 1], 8, '#f2c230', '#5a3a1a', 'Energía del sol.', ['trigo', 1, 0.3]),
  flor_luna: P('Flor de luna', 'flor', [BO, TU, CU], 1.4, ['flor_luna', 1], 20, '#cfe4ff', '#7a9ad8', 'Rara: pociones mayores.'),
  flor_fuego: P('Flor de fuego', 'flor', [VO, DE], 3, ['flor_fuego', 1], 12, '#ff7a2a', '#ffd23a', 'Nace donde hace calor.'),
  flor_hielo: P('Flor de hielo', 'flor', [TU, CU, MO], 3, ['flor_hielo', 1], 12, '#bfeaff', '#e8f6ff', 'Nace en la nieve.'),
  orquidea: P('Orquídea', 'flor', [SE], 2, ['orquidea', 1], 18, '#e86ad8', '#ffe8f8', 'Rara y hermosa.'),
  loto: P('Loto', 'acuatica', [LA, CI], 5, ['loto', 1], 8, '#f4a8d8', '#3a8a5a', 'Flota en lagos y ciénagas.'),
  junco: P('Juncos', 'junco', [RI, LA, CI], 8, ['junco', 2], 6, '#7aa84a', '#c8b060', 'Fibra para cestas.'),
  hierba_curativa: P('Hierba curativa', 'hierba', [PR, BO, CO, SE], 12, ['hierba_curativa', 1], 5, '#4aa84a', '#8ad87a', 'La base de las pociones de vida.'),
  aloe: P('Aloe', 'hierba', [DE, SA, AR, VO], 6, ['aloe', 1], 8, '#5ab86a', '#a8e8a8', 'Cura quemaduras.'),
  cardo: P('Cardo', 'hierba', [SA, CO, PR, TU], 6, ['cardo', 1], 6, '#7a8a5a', '#a84ad8', 'Espinoso: piel de piedra.'),
  trigo: P('Trigo silvestre', 'cultivo', [PR, SA], 9, ['trigo', 2], 7, '#d8b84a', '#a88a2a', 'Harina para pasteles.'),
  calabaza: P('Calabaza', 'cultivo', [PR, BO, SA], 5, ['calabaza', 1], 10, '#e8802a', '#3a7a2a', 'Guisos y abono.'),
  seta_roja: P('Seta roja', 'seta', [BO, SE, CI], 7, ['seta_roja', 1], 8, '#d8322e', '#f4efe0', 'Da fuerza (y mala fama).'),
  seta_luminosa: P('Seta luminosa', 'seta', [CI, SE, BO], 3, ['seta_luminosa', 1], 12, '#5ae8d8', '#c8fff4', 'Brilla en la oscuridad.'),
  zarza_azul: P('Zarza de bayas azules', 'arbusto', [BO, CO, TU], 7, ['baya_azul', 2], 8, '#3a8a4a', '#3a5ad8', 'Bayas dulces.'),
  zarza_roja: P('Arbusto de bayas rojas', 'arbusto', [PR, BO, SE], 7, ['baya_roja', 2], 8, '#3a8a4a', '#d8322e', 'Bayas dulces.'),
  ginseng: P('Raíz de vigor', 'hierba', [MO, CO, TU], 3, ['ginseng', 1], 14, '#6a8a4a', '#c89a5a', 'Crece entre las rocas.'),
  cactus: P('Cactus', 'cactus', [DE, AR, SA], 7, ['aloe', 1], 10, '#4a9a5a', '#f2a8d8', 'Guarda agua y pulpa.', ['flor_fuego', 1, 0.1]),
  manzano: P('Manzano', 'arbol', [PR, BO, CO], 6, ['manzana', 3], 12, '#3a8a3a', '#d8322e', 'Frutal de los prados.'),
  naranjo: P('Naranjo', 'arbol', [SA, PR, CO], 4, ['naranja', 3], 12, '#3a8a3a', '#f2a02a', 'Fruta cítrica.'),
  olivo: P('Olivo', 'arbol', [CO, SA, DE], 4, ['aceituna', 3], 12, '#8aa86a', '#3a4a2a', 'Aceitunas para el aceite.'),
  castano: P('Castaño', 'arbol', [BO, CO, MO], 5, ['castana', 3], 12, '#4a7a3a', '#8a5a2a', 'Castañas muy nutritivas.'),
  vid: P('Vid', 'arbusto', [CO, SA, PR], 4, ['uva', 3], 12, '#5a9a3a', '#8a3aa8', 'Uvas para banquetes.'),
  palmera_coco: P('Cocotero', 'palmera', [AR, SE, SA], 6, ['coco', 2], 12, '#3a9a4a', '#8a5a2a', 'Cocos en la playa.'),
  platanero: P('Platanero', 'palmera', [SE, CI], 5, ['platano', 3], 12, '#4aa84a', '#f2d23a', 'Energía rápida.'),
  colmena: P('Árbol con colmena', 'arbol', [BO, SE, PR], 3, ['miel', 2], 16, '#3a7a3a', '#f2c230', 'Las abejas guardan miel.'),
  ...SETAS_REALES, ...SETAS_FANTASIA, ...FLORES_PRIMAVERA, ...FLORES_VERANO,
};
export type IdPlanta = string;
/** Peso que decide la rareza (las plantas de temporada tienen un peso de aparición bajo aparte). */
export const rarezaPlanta = (id: string) => rarezaDe(PLANTAS[id].rar ?? PLANTAS[id].peso);
/** Plantas que existen en una estación (las de temporada solo en la suya). */
export const enEstacion = (id: string, est?: Estacion) => { const e = PLANTAS[id].est; return !e || (!!est && e.includes(est)); };
export const IDS_PLANTAS = Object.keys(PLANTAS) as IdPlanta[];

export const CELDA_FLORA = 6;
export interface PlantaMapa { clave: string; id: IdPlanta; x: number; y: number }
const DENSIDAD: Record<number, number> = { [PR]: 0.5, [BO]: 0.5, [SE]: 0.55, [CO]: 0.4, [MO]: 0.22, [CU]: 0.08, [DE]: 0.22, [SA]: 0.45, [TU]: 0.22, [CI]: 0.5, [VO]: 0.12, [AR]: 0.2, [LA]: 0.35, [RI]: 0.3 };
heredarDensidad(DENSIDAD);
for (let i = 0; i < 20; i++) DENSIDAD[SUELO_SUBT + i] = 0.5; // v0.99.309: cuevas de la Z5
DENSIDAD[52] = 0.3; // v0.99.316: desierto nevado del sur (T.DESIERTO_NEVADO)
DENSIDAD[T.GEISERES] = 0.45; DENSIDAD[T.TURBERA_HELADA] = 0.4; DENSIDAD[T.BOSQUE_ESCARCHA] = 0.35; DENSIDAD[T.ESTEPA_MAMUT] = 0.3; DENSIDAD[T.AGUJAS_HIELO] = 0.18; // v0.99.190
export function plantaEn(tipo: number, r: number, est?: Estacion, norte = false): IdPlanta | null {
  const c = IDS_PLANTAS.filter((id) => (PLANTAS[id].terreno as number[]).includes(tipo) && enEstacion(id, est) && (norte || !PLANTAS[id].soloNorte));
  const total = c.reduce((a, id) => a + PLANTAS[id].peso, 0);
  if (!total) return null;
  let u = r * total;
  for (const id of c) { u -= PLANTAS[id].peso; if (u <= 0) return id; }
  return c[c.length - 1];
}
/** Plantas de una zona: una posible por celda de 6×6 casillas, siempre las mismas. `cogidas` = claves recogidas y hasta cuándo rebrotan. */
export function plantasEn(x0: number, y0: number, x1: number, y1: number, tipoEn: (x: number, y: number) => number, cogidas?: { get(clave: string): number | undefined }, ahora = 0, est?: Estacion): PlantaMapa[] {
  const out: PlantaMapa[] = [];
  for (let j = Math.floor(y0 / CELDA_FLORA); j <= Math.floor(y1 / CELDA_FLORA); j++)
    for (let i = Math.floor(x0 / CELDA_FLORA); i <= Math.floor(x1 / CELDA_FLORA); i++) {
      const x = i * CELDA_FLORA + 0.5 + azar(i, j, 9201) * (CELDA_FLORA - 1), y = j * CELDA_FLORA + 0.5 + azar(i, j, 9202) * (CELDA_FLORA - 1);
      const t = tipoEn(Math.floor(x), Math.floor(y));
      if (azar(i, j, 9203) > (DENSIDAD[t] ?? 0) * 0.5) continue;
      const id = plantaEn(t, azar(i, j, 9204), est, y < 0);
      if (!id) continue;
      const clave = `p${i},${j}`;
      if (cogidas && (cogidas.get(clave) ?? 0) > ahora) continue;
      out.push({ clave, id, x, y });
    }
  return out;
}
export const DIST_RECOGER = 2.2;
/** Lo que da una planta al recogerla (con la parte aleatoria ya resuelta). */
export function recoger(id: IdPlanta, azarNum = Math.random()): [IdItem, number][] {
  const d = PLANTAS[id];
  const r: [IdItem, number][] = [[d.da[0], d.da[1]]];
  if (d.extra && azarNum < d.extra[2]) r.push([d.extra[0], d.extra[1]]);
  return r;
}

// ---------------- Objetos de los animales ----------------
/** Lo que deja un animal cazado. */
export function botinFauna(id: IdFauna, doble = false): [IdItem, number][] {
  const d = FAUNA[id], k = doble ? 2 : 1;
  const out: [IdItem, number][] = [];
  const raros: Partial<Record<IdFauna, [IdItem, number]>> = {
    ciervo: ['cuerno', 1], reno: ['cuerno', 1], cabra_montes: ['cuerno', 1], lobo: ['colmillo', 1], jabali: ['colmillo', 1], oso: ['grasa', 1], oso_polar: ['grasa', 1], mamut: ['colmillo', 2],
    elefante: ['colmillo', 2], leon: ['colmillo', 1], hiena: ['colmillo', 1], cocodrilo: ['escama', 2], serpiente: ['escama', 1], lagartija: ['escama', 1], tortuga: ['escama', 1],
    salamandra: ['escama', 1], ballena: ['grasa', 3], tiburon: ['colmillo', 1], delfin: ['perla', 1], medusa: ['perla', 1], cangrejo: ['perla', 1], foca: ['grasa', 1],
    mariposa: ['flor_blanca', 1], libelula: ['flor_blanca', 1],
  } as Record<IdFauna, [IdItem, number]>;
  if (d.cat === 'ave') { out.push(['carne', 1 * k], ['plumas', 1 * k]); if (d.terreno.length && azar(id.length, 7, 9301) > 0.7) out.push(['huevo', 1]); }
  else if (d.cat === 'marino') out.push(['pescado', 2 * k]);
  else if (d.cat === 'insecto') out.push(['miel', 1]);
  else if (d.cat === 'reptil') out.push(['carne', 1 * k]);
  else out.push(['carne', (d.tam >= 1.3 ? 2 : 1) * k], ['cuero', 1 * k]);
  const r = raros[id];
  if (r) out.push([r[0], r[1] * k]);
  return out;
}
/** Objetos que dan los animales de granja cada minuto (según su especie). */
export const PRODUCE_ITEM_GRANJA: Partial<Record<IdFauna, [IdItem, number]>> = {
  gallina: ['huevo', 0.9], pato: ['huevo', 0.5], gallo: ['plumas', 0.15], ganso: ['plumas', 0.25], oveja: ['lana', 0.4], cabra: ['leche', 0.4], vaca: ['leche', 0.6], cerdo: ['grasa', 0.2], caballo: ['cuero', 0.05],
};
/** Objetos por minuto de una lista de animales de granja (fracciones: se acumulan fuera). */
export function produccionGranja(animales: IdFauna[]): Partial<Record<IdItem, number>> {
  const o: Partial<Record<IdItem, number>> = {};
  for (const a of animales) { const p = PRODUCE_ITEM_GRANJA[a]; if (p) o[p[0]] = (o[p[0]] ?? 0) + p[1]; }
  return o;
}

/** Lo que se pesa o se vierte no lleva plural: «+3 carne», «+2 miel». */
const SIN_PLURAL = /^(miel|carne|leche|lana|cuero|pescado|ámbar|grasa|trigo|polvo|rocío|cecina|abono)\b/;
/** Para los premios: «1 poción de vida», «2 pociones de vida», «3 huevos». */
export function conCantidad(id: IdItem, n: number): string {
  const nom = ITEMS[id].nombre.toLowerCase();
  return `${n} ${n === 1 || nom.split(' ')[0].endsWith('s') || SIN_PLURAL.test(nom) ? nom : plural(nom).replace(/^liquenes/, 'líquenes')}`;
}
