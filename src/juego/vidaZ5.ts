// v0.99.309 — LA VIDA DE LAS CUEVAS DE LA Z5: 60 animales, 40 monstruos y ~55 plantas, repartidos por los 20 biomas subterráneos
// (los nombres salen de BIOMAS_Z5, juego/z5.ts). Solo viven bajo tierra: su «terreno» es el suelo de su bioma (mundo.ts, SUELO_SUBT + i).
// Los monstruos son fieras de la fauna (acechan al Rey y muerden: v0.99.301-302). Lógica pura: los dibujos van en render/vidaZ5.ts.
import { SUELO_SUBT } from '../mundo/mundo';
import { BIOMAS_Z5 } from './z5';
import type { DefFauna, Categoria, Voz, Habitat } from './fauna';
import type { DefPlanta, Forma, IdItem } from './flora';

/** Silueta de un bicho de cueva (render/vidaZ5.ts la dibuja). */
export type Arq = 'roedor' | 'cuadrupedo' | 'lagarto' | 'rana' | 'murcielago' | 'pajaro' | 'pez' | 'anguila' | 'serpiente' | 'gusano' | 'ciempies' | 'escarabajo' | 'arana' | 'insecto' | 'mariposa'
  | 'escorpion' | 'caracol' | 'tortuga' | 'ojo' | 'humanoide' | 'golem' | 'esqueleto' | 'espectro' | 'elemental' | 'hongo' | 'planta' | 'dragon' | 'hidra' | 'kraken' | 'quimera' | 'jaguar' | 'oso';
const REGLAS: [RegExp, Arq][] = [
  [/dragón|wyrm/, 'dragon'], [/hidra/, 'hidra'], [/kraken/, 'kraken'], [/quimera/, 'quimera'], [/jaguar|gato|leon|león/, 'jaguar'], [/oso/, 'oso'],
  [/hongo andante|señor de las esporas/, 'hongo'], [/planta carnívora/, 'planta'], [/elemental|fénix|titán ígneo/, 'elemental'], [/espectro|sombra|hada|devorador del abismo/, 'espectro'],
  [/esqueleto|rey exánime|hueso/, 'esqueleto'], [/golem|coloso|centinela|autómata|trol|guardián|titán/, 'golem'], [/yeti/, 'humanoide'],
  [/murciélago/, 'murcielago'], [/cuervo|pájaro|lechuza|colibrí|garza|ave |carroñero|pingüino/, 'pajaro'], [/anguila/, 'anguila'], [/pez/, 'pez'],
  [/serpiente/, 'serpiente'], [/lombriz|gusano|larva|oruga/, 'gusano'], [/ciempiés/, 'ciempies'], [/escorpión/, 'escorpion'], [/araña/, 'arana'],
  [/escarabajo|avispón/, 'escarabajo'], [/mariposa|polilla|luciérnaga/, 'mariposa'], [/abeja|hormiga|mosca|reina de la colmena/, 'insecto'], [/caracol/, 'caracol'], [/tortuga|cangrejo/, 'tortuga'],
  [/rana/, 'rana'], [/lagart|salamandra/, 'lagarto'], [/ojo/, 'ojo'], [/rata|topo|musara|mono|zorro|cabra|ciervo|oso|gato/, 'roedor'],
];
export const arquetipoDe = (nombre: string): Arq => REGLAS.find(([r]) => r.test(nombre))?.[1] ?? 'cuadrupedo';
const meta = (a: Arq, monstruo: boolean): { cat: Categoria; voz: Voz; hab: Habitat; tam: number } => {
  const m = monstruo ? 1.8 : 0.9;
  switch (a) {
    case 'murcielago': case 'pajaro': case 'mariposa': return { cat: a === 'mariposa' ? 'insecto' : 'ave', voz: a === 'mariposa' ? 'zumbido' : monstruo ? 'chillido' : 'trino', hab: 'aire', tam: monstruo ? 1.6 : 0.5 };
    case 'pez': case 'anguila': case 'kraken': return { cat: 'marino', voz: 'chapoteo', hab: 'agua', tam: monstruo ? 2.4 : 0.5 };
    case 'serpiente': case 'lagarto': case 'rana': case 'tortuga': case 'dragon': case 'hidra': case 'gusano': return { cat: 'reptil', voz: monstruo ? 'rugido' : a === 'rana' ? 'croar' : 'siseo', hab: 'tierra', tam: monstruo ? 2.4 : 0.6 };
    case 'ciempies': case 'escarabajo': case 'arana': case 'insecto': case 'escorpion': case 'caracol': return { cat: 'insecto', voz: monstruo ? 'rugido' : 'zumbido', hab: 'tierra', tam: monstruo ? 2 : 0.4 };
    case 'humanoide': case 'golem': case 'esqueleto': case 'espectro': case 'elemental': case 'hongo': case 'planta': case 'quimera': case 'ojo': return { cat: 'mamifero', voz: 'rugido', hab: 'tierra', tam: monstruo ? 2.2 : 0.8 };
    default: return { cat: 'mamifero', voz: monstruo ? 'rugido' : 'chasquido', hab: 'tierra', tam: m };
  }
};
export const slug = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
const plural = (n: string) => { const [p, ...r] = n.split(' '); const pl = /[aeiou]$/.test(p) ? p + 's' : /z$/.test(p) ? p.slice(0, -1) + 'ces' : /[íú]$/.test(p) ? p + 'es' : p + 'es'; return [pl, ...r].join(' '); };
const may = (s: string) => s[0].toUpperCase() + s.slice(1);

export interface EntradaZ5 { id: string; nombre: string; bioma: number; monstruo: boolean; arq: Arq }
export const LISTA_Z5: EntradaZ5[] = BIOMAS_Z5.flatMap((b, i) => [
  ...b.animales.map((n) => ({ id: 'z5_' + slug(n), nombre: n, bioma: i, monstruo: false, arq: arquetipoDe(n) })),
  ...b.monstruos.map((n) => ({ id: 'z5_' + slug(n), nombre: n, bioma: i, monstruo: true, arq: arquetipoDe(n) })),
]);
const D = (e: EntradaZ5): DefFauna => {
  const b = BIOMAS_Z5[e.bioma], m = meta(e.arq, e.monstruo), t = SUELO_SUBT + e.bioma;
  return {
    nombre: may(e.nombre), plural: plural(e.nombre), cat: m.cat, voz: m.voz, hab: m.hab, terreno: [t], peso: e.monstruo ? 0.8 : 3, huye: !e.monstruo,
    caza: e.monstruo ? { comida: Math.round(60 * m.tam), oro: Math.round(40 + 25 * m.tam) } : { comida: Math.max(4, Math.round(m.tam * 22)), oro: Math.round(m.tam * 6) }, tam: m.tam,
    desc: e.monstruo ? `MONSTRUO de ${b.nombre}: acecha en la oscuridad y muerde.` : `Vive en ${b.nombre}.`,
  };
};
export const FAUNA_Z5: Record<string, DefFauna> = Object.fromEntries(LISTA_Z5.map((e) => [e.id, D(e)]));

// ---------------- plantas ----------------
const FORMA: [RegExp, Forma][] = [[/seta|hongo|espora|moho/, 'seta'], [/flor|orquídea/, 'flor'], [/caña|junco|raíz|tentáculo/, 'junco'], [/cristal|racimo|geoda/, 'cristal'], [/alga|nenúfar|coral/, 'acuatica'],
  [/árbol/, 'arbol'], [/arbusto|panal/, 'arbusto'], [/liquen|musgo|hiedra|sombra/, 'liquen'], [/helecho|liana|enredadera|sosa|cardo|barba/, 'hierba']];
const ITEMS_BIOMA: IdItem[][] = [
  ['cardo', 'seta_comestible'], ['seta_luminosa', 'seta_comestible'], ['loto', 'junco'], ['junco', 'cardo'], ['flor_fuego', 'cardo'], ['seta_venenosa', 'flor_blanca'], ['miel', 'flor_blanca'], ['seta_magica', 'liquen_aurora'], ['flor_hielo', 'seta_escarcha'], ['raiz_geiser', 'junco'],
  ['hierba_curativa', 'seta_comestible'], ['seta_luminosa', 'cardo'], ['flor_luna', 'liquen_aurora'], ['flor_luna', 'liquen_aurora'], ['flor_sol', 'flor_luna'],
  ['seta_venenosa', 'cardo'], ['flor_fuego', 'aloe'], ['seta_magica', 'liquen_aurora'], ['flor_fuego', 'seta_venenosa'], ['flor_fuego', 'orquidea'],
];
export const PLANTAS_Z5: Record<string, DefPlanta> = {};
BIOMAS_Z5.forEach((b, i) => b.vegetacion.forEach((n, k) => {
  const forma = FORMA.find(([r]) => r.test(n))?.[1] ?? 'hierba', t = SUELO_SUBT + i;
  PLANTAS_Z5['z5_' + slug(n)] = { nombre: may(n), forma, terreno: [t], peso: 3 - k * 0.6, da: [ITEMS_BIOMA[i][k % 2], 1], regrow: 8 + k * 4, c1: b.color, c2: aclarar(b.color, 0.55), desc: `Crece en ${b.nombre}.`, fantasia: true };
}));
/** Mezcla un color con blanco (k 0-1). */
function aclarar(hex: string, k: number) { return '#' + [1, 3, 5].map((o) => Math.round(parseInt(hex.slice(o, o + 2), 16) + (255 - parseInt(hex.slice(o, o + 2), 16)) * k).toString(16).padStart(2, '0')).join(''); }
export const IDS_Z5 = LISTA_Z5.map((e) => e.id);
