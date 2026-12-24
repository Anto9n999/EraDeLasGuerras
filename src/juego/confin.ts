// v0.99.15: MATERIALES E INGENIOS DEL CONFÍN. Las Tierras Reinadas dan materiales que no hay en ningún otro sitio:
// se consiguen saqueando las ciudades de los Reinos del Confín y venciendo a su fauna. Hacen falta para los tres
// últimos niveles del castillo (13, 14 y 15) y para los Ingenios del Confín: mejoras permanentes de la ciudad,
// el ejército y el Rey (un árbol propio, en la pestaña ⚙ de los Árboles).
import type { IdReino } from './reinos';
import type { TipoU } from './combate';

export type IdMat = 'laton' | 'eter' | 'brea' | 'cristal' | 'ascua' | 'sello' | 'marfil' | 'escarcha'
  // v0.99.152: los 20 materiales del norte (5 por reino del hielo; marfil y escarcha ya estaban)
  | 'plata_glacial' | 'zafiro_hielo' | 'sal_nieve' | 'lana_mamut' | 'ambar_fosil' | 'hueso_fosil' | 'polvo_aurora' | 'cuarzo_boreal' | 'eter_frio'
  | 'opalo_verde' | 'piel_lobo' | 'grasa_morsa' | 'hierro_meteorico' | 'barba_ballena' | 'petroleo' | 'antracita' | 'cobre_glacial' | 'gas_grieta'
  // v0.99.254: coral del Poniente y la pasta que une los materiales del Confín
  | 'coral' | 'pasta_coral';
export const MATERIALES: Record<IdMat, { nombre: string; icono: string; desc: string; de: string }> = {
  laton: { nombre: 'Latón templado', icono: '\uE120', desc: 'Aleación de las fundiciones de la Hegemonía. Engranajes que no se gastan.', de: 'Hegemonía de Latón · ratas de chatarra' },
  eter: { nombre: 'Esencia de éter', icono: '\uE100', desc: 'Éter destilado en válvulas de vidrio. Brilla en la oscuridad.', de: 'Cónclave del Éter Velado · polillas arcanas' },
  brea: { nombre: 'Brea destilada', icono: '\uE101', desc: 'Aceite negro refinado: arde días enteros.', de: 'Señorío de la Brea · cienos de brea' },
  cristal: { nombre: 'Cristal arcano', icono: '\uE121', desc: 'Cristal que guarda la magia. Afila, protege y calcula.', de: 'Cónclave y Corona · cangrejos de cristal' },
  ascua: { nombre: 'Ascua eterna', icono: '\uE122', desc: 'Brasa de la Legión que nunca se apaga.', de: 'Legión de Ceniza · salamandras de ceniza' },
  sello: { nombre: 'Sello de la Corona', icono: '\uE102', desc: 'El sello de un gobernador del Confín. Solo lo tienen las capitales.', de: 'Capitales de los cinco reinos' },
  // v0.99.254: del Mar del Poniente (Z2)
  coral: { nombre: 'Coral vivo', icono: '\uE103', desc: 'Coral rosado de los arrecifes del Poniente. Molido en el Molino de coral da la pasta que une los materiales del Confín.', de: 'Islas salvajes, santuarios y aldeas costeras del Poniente' },
  pasta_coral: { nombre: 'Pasta de coral', icono: '\uE104', desc: 'Argamasa de coral molido y cal: lo único que une el latón, el éter, la brea y el cristal del Confín sin que se rajen. Imprescindible para los Ingenios y los últimos niveles del castillo.', de: 'Molino de coral (con coral del Poniente)' },
  // v0.99.151: materiales del norte (Z4)
  marfil: { nombre: 'Marfil de mamut', icono: '\uE105', desc: 'Colmillo de mamut o de morsa: no se astilla con el frío. Para los puestos avanzados y la armadura de escarcha.', de: 'Mamuts, morsas y los Clanes del Mamut (Z4)' },
  escarcha: { nombre: 'Cristal de escarcha', icono: '\uE123', desc: 'Hielo que no se derrite nunca. Con él, la armadura climatizada aguanta las ventiscas.', de: 'Osos, lobos, el Trono de Escarcha y la Aurora (Z4)' },
  // v0.99.152: materiales de las colonias del norte (esenciales para la Z5)
  plata_glacial: { nombre: 'Plata glacial', icono: '\uE106', desc: 'Plata que no se ennegrece con el frío. Para la orfebrería y los espejos de señales.', de: 'Colonia del Trono de Escarcha (Z4)' },
  zafiro_hielo: { nombre: 'Zafiro de hielo', icono: '\uE107', desc: 'Piedra azul que guarda el frío dentro. Joyas y lentes.', de: 'Colonia del Trono de Escarcha (Z4)' },
  sal_nieve: { nombre: 'Sal de nieve', icono: '\uE108', desc: 'Sal fina que conserva la comida años. Provisiones para viajes largos.', de: 'Colonia del Trono de Escarcha (Z4)' },
  lana_mamut: { nombre: 'Lana de mamut', icono: '\uE109', desc: 'Lana larguísima y calentita. Abrigos, velas y mantas.', de: 'Colonia de los Clanes del Mamut (Z4)' },
  ambar_fosil: { nombre: 'Ámbar fósil', icono: '\uE10A', desc: 'Resina de árboles de otra era, a veces con un insecto dentro.', de: 'Colonia de los Clanes del Mamut (Z4)' },
  hueso_fosil: { nombre: 'Hueso fósil', icono: '\uE124', desc: 'Huesos de bestias antiguas convertidos en piedra: duros como el hierro.', de: 'Colonia de los Clanes del Mamut (Z4)' },
  polvo_aurora: { nombre: 'Polvo de aurora', icono: '\uE125', desc: 'Brilla en verde en la oscuridad. Los sacerdotes lo recogen cuando cae la aurora.', de: 'Colonia de la Teocracia de la Aurora (Z4)' },
  cuarzo_boreal: { nombre: 'Cuarzo boreal', icono: '\uE10B', desc: 'Cristal que vibra con la aurora. Para relojes y aparatos de precisión.', de: 'Colonia de la Teocracia de la Aurora (Z4)' },
  eter_frio: { nombre: 'Éter frío', icono: '\uE10C', desc: 'Niebla que pesa menos que el aire. Llena los globos sin quemarse.', de: 'Colonia de la Teocracia de la Aurora (Z4)' },
  opalo_verde: { nombre: 'Ópalo verde', icono: '\uE10D', desc: 'Piedra con la aurora atrapada dentro. Muy valiosa.', de: 'Colonia de la Teocracia de la Aurora (Z4)' },
  piel_lobo: { nombre: 'Piel de lobo blanco', icono: '\uE126', desc: 'Piel blanca que esconde en la nieve. Capas y uniformes de invierno.', de: 'Colonia de la Horda del Colmillo Blanco (Z4)' },
  grasa_morsa: { nombre: 'Grasa de morsa', icono: '\uE10E', desc: 'Grasa que no se congela: engrasa las máquinas con el frío.', de: 'Colonia de la Horda del Colmillo Blanco (Z4)' },
  hierro_meteorico: { nombre: 'Hierro meteórico', icono: '\uE127', desc: 'Hierro caído del cielo: el acero más duro del mundo.', de: 'Colonia de la Horda del Colmillo Blanco (Z4)' },
  barba_ballena: { nombre: 'Barba de ballena', icono: '\uE10F', desc: 'Láminas flexibles y fuertes: muelles, ballestas y corsés.', de: 'Colonia de la Horda del Colmillo Blanco (Z4)' },
  petroleo: { nombre: 'Petróleo de dinosaurio', icono: '\uE110', desc: 'Lo que quedó de los dinosaurios de otra era, guardado bajo el hielo junto a los huesos fósiles que excavan los Clanes del Mamut. El combustible de los vehículos de la Z4.', de: 'Colonia de los Clanes del Mamut (Z4)' },
  antracita: { nombre: 'Antracita azul', icono: '\uE111', desc: 'Carbón durísimo que arde muchísimo más caliente.', de: 'Colonia de la Horda del Colmillo Blanco (Z4)' },
  cobre_glacial: { nombre: 'Cobre glacial', icono: '\uE112', desc: 'Cobre puro que conduce la electricidad como ningún otro.', de: 'Colonia del Trono de Escarcha (Z4)' },
  gas_grieta: { nombre: 'Gas de las grietas', icono: '\uE113', desc: 'Gas que sale de las grietas del glaciar. Arde con llama azul.', de: 'Colonia de la Teocracia de la Aurora (Z4)' },
};
export const ORDEN_MAT = Object.keys(MATERIALES) as IdMat[];
export type Materiales = Partial<Record<IdMat, number>>;

export interface ConConfin { confin?: { mat: Materiales; ingenios: string[] } }
export function datos(e: ConConfin) { return (e.confin ??= { mat: {}, ingenios: [] }); }
export const cuantos = (e: ConConfin, m: IdMat) => e.confin?.mat[m] ?? 0;
export function dar(e: ConConfin, botin: Materiales) { const d = datos(e); for (const [m, n] of Object.entries(botin) as [IdMat, number][]) d.mat[m] = (d.mat[m] ?? 0) + n; }
export const tienePara = (e: ConConfin, coste: Materiales) => (Object.entries(coste) as [IdMat, number][]).every(([m, n]) => cuantos(e, m) >= n);
export function gastar(e: ConConfin, coste: Materiales) {
  if (!tienePara(e, coste)) return false;
  const d = datos(e);
  for (const [m, n] of Object.entries(coste) as [IdMat, number][]) d.mat[m] = (d.mat[m] ?? 0) - n;
  return true;
}
export const textoMat = (b: Materiales) => (Object.entries(b) as [IdMat, number][]).filter(([, n]) => n > 0).map(([m, n]) => `${n} ${MATERIALES[m].icono} ${MATERIALES[m].nombre.toLowerCase()}`).join(', ');

// ---------------- De dónde salen ----------------
const MAT_REINO: Record<IdReino, IdMat[]> = { laton: ['laton'], eter: ['eter', 'cristal'], brea: ['brea'], ceniza: ['ascua'], corona: ['cristal', 'laton', 'eter'] };
/** Materiales del saqueo de una ciudad: más en las grandes y en las del este; las capitales dan el sello. */
export function botinCiudad(reino: IdReino, rango: 'puesto' | 'ciudad' | 'capital', tier: number): Materiales {
  const base = { puesto: 2, ciudad: 5, capital: 12 }[rango] + (tier - 1) * 2, mats = MAT_REINO[reino], b: Materiales = {};
  mats.forEach((m, i) => { b[m] = Math.max(1, Math.round(base / (i + 1))); });
  if (rango === 'capital') b.sello = 1;
  return b;
}
const MAT_FAUNA: Partial<Record<TipoU, IdMat>> = { rata_chatarra: 'laton', polilla_arcana: 'eter', cieno_brea: 'brea', cangrejo_cristal: 'cristal', salamandra_ceniza: 'ascua' };
export function botinFauna(tipo: TipoU | undefined, tier: number): Materiales {
  const m = tipo && MAT_FAUNA[tipo];
  return m ? { [m]: tier } : {};
}

// ---------------- Castillo: los tres últimos niveles ----------------
export const CASTILLO_CONFIN: Record<number, Materiales> = {
  13: { laton: 12, brea: 8 },
  14: { eter: 12, cristal: 10, ascua: 8 },
  15: { laton: 20, eter: 20, cristal: 15, brea: 15, ascua: 15, sello: 1 },
};
// v0.99.254: sin pasta de coral no se pueden unir los materiales del Confín
export const PASTA_CASTILLO: Record<number, number> = { 13: 4, 14: 6, 15: 10 };
for (const [n, p] of Object.entries(PASTA_CASTILLO)) CASTILLO_CONFIN[+n].pasta_coral = p;
export const pideCastillo = (nivel: number): Materiales => CASTILLO_CONFIN[nivel] ?? {};

// ---------------- Ingenios del Confín (árbol) ----------------
export type RamaIng = 'laton' | 'eter' | 'brea' | 'ceniza' | 'corona';
export type IdIng = 'engranajes' | 'blindaje' | 'golems_obreros' | 'lentes' | 'rayo' | 'velo' | 'alumbrado' | 'calafate' | 'fuego_griego'
  | 'disciplina' | 'forja_ascuas' | 'estandarte' | 'relojero' | 'ingeniero_real' | 'corona';
export interface DefIng { nombre: string; icono: string; rama: RamaIng; fila: number; desc: string; coste: Materiales; requiere?: IdIng[] }
export const RAMAS_ING: { id: RamaIng; nombre: string; icono: string }[] = [
  { id: 'laton', nombre: 'Latón', icono: '\uE120' }, { id: 'eter', nombre: 'Éter', icono: '\uE100' }, { id: 'brea', nombre: 'Brea', icono: '\uE101' },
  { id: 'ceniza', nombre: 'Ceniza', icono: '🔥' }, { id: 'corona', nombre: 'Corona', icono: '\uE102' },
];
export const ING: Record<IdIng, DefIng> = {
  engranajes: { nombre: 'Engranajes de latón', icono: '⚙', rama: 'laton', fila: 0, desc: 'Las obras avanzan un 15 % más rápido.', coste: { laton: 6 } },
  golems_obreros: { nombre: 'Gólems obreros', icono: '🤖', rama: 'laton', fila: 1, desc: '+8 % de comida, madera, piedra y hierro.', coste: { laton: 12, brea: 4 }, requiere: ['engranajes'] },
  blindaje: { nombre: 'Blindaje de latón', icono: '🛡', rama: 'laton', fila: 2, desc: 'El Rey tiene +80 de vida.', coste: { laton: 20, cristal: 6 }, requiere: ['golems_obreros'] },
  lentes: { nombre: 'Lentes de éter', icono: '🔭', rama: 'eter', fila: 0, desc: 'Se investiga un 20 % más rápido.', coste: { eter: 6 } },
  velo: { nombre: 'Velo de éter', icono: '🌫', rama: 'eter', fila: 1, desc: 'El Rey camina un 10 % más rápido.', coste: { eter: 10, cristal: 4 }, requiere: ['lentes'] },
  rayo: { nombre: 'Rayo encauzado', icono: '⚡', rama: 'eter', fila: 2, desc: '+10 % de ataque de tus tropas.', coste: { eter: 18, cristal: 10 }, requiere: ['velo'] },
  alumbrado: { nombre: 'Alumbrado de brea', icono: '🏮', rama: 'brea', fila: 0, desc: '+4 de felicidad: calles con luz toda la noche.', coste: { brea: 6 } },
  calafate: { nombre: 'Calafate de brea', icono: '🪣', rama: 'brea', fila: 1, desc: '+10 % de impuestos (los mercaderes confían en tu puerto).', coste: { brea: 12, laton: 4 }, requiere: ['alumbrado'] },
  fuego_griego: { nombre: 'Fuego de brea', icono: '🔥', rama: 'brea', fila: 2, desc: 'El Rey pega +8.', coste: { brea: 18, ascua: 8 }, requiere: ['calafate'] },
  disciplina: { nombre: 'Disciplina de la Legión', icono: '🎖', rama: 'ceniza', fila: 0, desc: '+6 % de ataque de tus tropas.', coste: { ascua: 6 } },
  estandarte: { nombre: 'Estandarte de ceniza', icono: '🚩', rama: 'ceniza', fila: 1, desc: '+3 de felicidad y +5 % de impuestos.', coste: { ascua: 10, brea: 4 }, requiere: ['disciplina'] },
  forja_ascuas: { nombre: 'Forja de ascuas', icono: '⚒', rama: 'ceniza', fila: 2, desc: 'El Rey tiene +50 de vida y pega +5.', coste: { ascua: 18, laton: 8 }, requiere: ['estandarte'] },
  relojero: { nombre: 'Escuela del Relojero', icono: '🕰', rama: 'corona', fila: 0, desc: 'Las obras un 10 % y la investigación un 10 % más rápidas.', coste: { cristal: 8, laton: 8, eter: 8 } },
  ingeniero_real: { nombre: 'Ingeniero real', icono: '📐', rama: 'corona', fila: 1, desc: '+6 % de todos los recursos.', coste: { cristal: 14, brea: 10, ascua: 10 }, requiere: ['relojero'] },
  corona: { nombre: 'Corona del Confín', icono: '♛', rama: 'corona', fila: 2, desc: 'La cima: +10 % de ataque de tus tropas, +100 de vida del Rey y +5 de felicidad.', coste: { sello: 3, cristal: 20, eter: 20 }, requiere: ['ingeniero_real', 'blindaje', 'rayo', 'fuego_griego', 'forja_ascuas'] },
};
export const ORDEN_ING = Object.keys(ING) as IdIng[];
// v0.99.254: cada Ingenio del Confín necesita pasta de coral para unir sus materiales (más en las filas altas)
export const pastaIng = (fila: number) => 2 + 2 * fila;
for (const d of Object.values(ING)) d.coste.pasta_coral = pastaIng(d.fila);
/** Molino de coral: cada tanto convierte coral + piedra en pasta. */
export const MOLINO = { coral: 2, piedra: 40, cada: 45 };
export const tiene = (e: ConConfin, id: IdIng) => !!e.confin?.ingenios.includes(id);
export function motivoNo(e: ConConfin, id: IdIng): string | null {
  const d = ING[id];
  if (tiene(e, id)) return 'Ya lo tienes.';
  const falta = (d.requiere ?? []).filter((r) => !tiene(e, r));
  if (falta.length) return `Antes: ${falta.map((r) => ING[r].nombre).join(', ')}.`;
  if (!tienePara(e, d.coste)) return `Faltan materiales: ${textoMat(d.coste)}.`;
  return null;
}
export function construir(e: ConConfin, id: IdIng) {
  if (motivoNo(e, id)) return false;
  gastar(e, ING[id].coste);
  datos(e).ingenios.push(id);
  return true;
}
// Efectos (los suman tecnologia.ts, economia.ts y main.ts, como las habilidades del Rey)
const si = (e: ConConfin, id: IdIng, v: number) => (tiene(e, id) ? v : 0);
export const obras = (e: ConConfin) => 1 + si(e, 'engranajes', 0.15) + si(e, 'relojero', 0.1);
export const investigacion = (e: ConConfin) => 1 + si(e, 'lentes', 0.2) + si(e, 'relojero', 0.1);
export const recurso = (e: ConConfin, r: string) => (['comida', 'madera', 'piedra', 'hierro'].includes(r) ? si(e, 'golems_obreros', 0.08) : 0) + si(e, 'ingeniero_real', 0.06);
export const ataqueTropas = (e: ConConfin) => si(e, 'rayo', 0.1) + si(e, 'disciplina', 0.06) + si(e, 'corona', 0.1);
export const impuestos = (e: ConConfin) => si(e, 'calafate', 0.1) + si(e, 'estandarte', 0.05);
export const felicidad = (e: ConConfin) => si(e, 'alumbrado', 4) + si(e, 'estandarte', 3) + si(e, 'corona', 5);
export const velocidad = (e: ConConfin) => 1 + si(e, 'velo', 0.1);
export const reyExtra = (e: ConConfin) => ({ vida: si(e, 'blindaje', 80) + si(e, 'forja_ascuas', 50) + si(e, 'corona', 100), ataque: si(e, 'fuego_griego', 8) + si(e, 'forja_ascuas', 5) });
