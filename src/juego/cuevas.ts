/** v1.5: cuevas. Entradas repartidas por el mapa, escena propia (mapa de casillas), 50 criaturas y recursos de cueva. Solo lógica (sin pantalla). */
import { fuera } from '../mundo/despejado';
import { azar, T, ALTO } from '../mundo/mundo';
import * as MI from './minerales';

// ---------------- entradas en el mapa ----------------
export const CELDA_CUEVA = 56;
export interface Cueva { clave: string; x: number; y: number; prof: number; semilla: number }
const TERRENO_CUEVA: number[] = [T.COLINA, T.MONTANA, T.ALTA_MONTANA, T.CUMBRE, T.VOLCAN, T.TAIGA, T.ESTEPA, T.TIERRAS_ROJAS, T.DESIERTO, T.TUNDRA, T.GLACIAR, T.PILAR, T.ISLA_ACANTILADO, T.ISLA_VOLCANICA, T.CANON, T.MONTANA_HIELO, T.GRIETA_DRAGONES];
export const claveCueva = (ci: number, cj: number) => `c:${ci}:${cj}`;
/** Profundidad 1-5 según la distancia al centro (más lejos, más profunda y más peligrosa). */
export function cuevaDe(ci: number, cj: number, tipoEn: (x: number, y: number) => number, centro = 8192): Cueva | null {
  if (azar(ci, cj, 8101) > 0.42) return null;
  const x = ci * CELDA_CUEVA + Math.floor(azar(ci, cj, 8102) * (CELDA_CUEVA - 4)) + 2, y = cj * CELDA_CUEVA + Math.floor(azar(ci, cj, 8103) * (CELDA_CUEVA - 4)) + 2;
  if (!TERRENO_CUEVA.includes(tipoEn(x, y))) return null;
  const d = Math.hypot(x - centro, y - centro);
  const prof = Math.max(1, Math.min(5, 1 + Math.floor(d / 1500 + azar(ci, cj, 8104) * 1.6)));
  return { clave: claveCueva(ci, cj), x, y, prof, semilla: Math.floor(azar(ci, cj, 8105) * 1e9) };
}
export const cuevasEn = (...a: Parameters<typeof cuevasEn0>) => fuera(cuevasEn0(...a));
function cuevasEn0(x0: number, y0: number, x1: number, y1: number, tipoEn: (x: number, y: number) => number, centro = 8192): Cueva[] {
  y1 = Math.min(y1, ALTO - 1); if (y0 > y1) return []; // v0.99.306: el desierto nevado (Z5) no hereda esto del mundo de arriba
  const out: Cueva[] = [];
  for (let cj = Math.floor(y0 / CELDA_CUEVA); cj <= Math.floor(y1 / CELDA_CUEVA); cj++)
    for (let ci = Math.floor(x0 / CELDA_CUEVA); ci <= Math.floor(x1 / CELDA_CUEVA); ci++) {
      const c = cuevaDe(ci, cj, tipoEn, centro);
      if (c && c.x >= x0 && c.x <= x1 && c.y >= y0 && c.y <= y1) out.push(c);
    }
  return out;
}
export const cuevaPorClave = (clave: string, tipoEn: (x: number, y: number) => number, centro = 8192) => { const [, a, b] = clave.split(':'); return cuevaDe(+a, +b, tipoEn, centro); };

// ---------------- 50 criaturas ----------------
export type Clase = 'animal' | 'monstruo' | 'fantasia';
export type Forma = 'murcielago' | 'arana' | 'gusano' | 'bicho' | 'bestia' | 'golem' | 'fantasma' | 'ojo' | 'seta' | 'serpiente' | 'humanoide' | 'cristal' | 'blob' | 'dragon';
export type Conducta = 'acecha' | 'embosca' | 'vuela' | 'explota' | 'escupe' | 'pasiva' | 'enjambre' | 'guardian';
export interface Criatura { id: string; nombre: string; clase: Clase; forma: Forma; conducta: Conducta; vida: number; dano: number; vel: number; minProf: number; color: string; peso: number; botin?: string; desc: string }
// id|nombre|clase|forma|conducta|vida|daño|vel|profMin|color|desc
const RAW = `
murcielago_cueva|Murciélago de cueva|animal|murcielago|vuela|8|3|3.2|1|#5a4a5a|Chilla en la oscuridad.
rata_gigante|Rata gigante|animal|bicho|acecha|14|4|2.4|1|#7a6a5a|Roe lo que encuentra.
arana_palida|Araña pálida|animal|arana|embosca|18|6|2.6|1|#d8d4c8|Cae del techo.
lagarto_ciego|Lagarto ciego|animal|bicho|acecha|22|5|1.8|1|#8aa07a|Huele tus pasos.
cangrejo_roca|Cangrejo de roca|animal|bicho|acecha|30|6|1.5|1|#9a6a4a|Caparazón de piedra.
gusano_cueva|Gusano de cueva|animal|gusano|embosca|26|7|1.4|1|#c8b48a|Sale del suelo.
salamandra_gris|Salamandra gris|animal|bicho|acecha|20|5|2.0|1|#7a7a8a|Resbaladiza y rápida.
grillo_cavernicola|Grillo cavernícola|animal|bicho|enjambre|6|2|3.4|1|#8a7a3a|Siempre en grupo.
oso_cavernario|Oso cavernario|animal|bestia|acecha|90|14|1.9|2|#6a4a3a|Despierta de mal humor.
lobo_sombrio|Lobo sombrío|animal|bestia|acecha|45|10|3.0|2|#3a3a4a|Caza en manada.
serpiente_ciega|Serpiente ciega|animal|serpiente|embosca|34|11|2.2|2|#6a8a5a|Veneno lento.
escarabajo_acero|Escarabajo de acero|animal|bicho|acecha|55|9|1.7|2|#6a7a8a|Su coraza no se raya.
ciempies_gigante|Ciempiés gigante|animal|serpiente|acecha|48|10|2.5|2|#a85a3a|Cien patas, cien mordiscos.
murcielago_vampiro|Murciélago vampiro|animal|murcielago|vuela|24|8|3.4|2|#7a2a3a|Te chupa la vida.
tejon_minero|Tejón minero|animal|bestia|acecha|40|9|2.2|2|#4a4a4a|Cava sus propios túneles.
anguila_electrica|Anguila eléctrica|animal|serpiente|escupe|30|12|2.0|3|#4aa8c8|Descarga a distancia.
tarantula_cripta|Tarántula de cripta|animal|arana|embosca|60|13|2.6|3|#3a2a2a|Peluda y letal.
pulpo_abisal|Pulpo abisal|animal|blob|embosca|70|12|1.6|3|#6a3a8a|Vive en lagos subterráneos.
murcielago_gigante|Murciélago gigante|animal|murcielago|vuela|55|13|3.0|3|#4a3a6a|Alas como mantas.
gusano_de_roca|Gusano de roca|monstruo|gusano|embosca|110|16|1.4|3|#8a6a4a|Mastica el granito.
slime_acido|Cieno ácido|monstruo|blob|acecha|50|9|1.5|1|#8ac83a|Corroe el pico.
esqueleto_minero|Esqueleto minero|monstruo|humanoide|acecha|40|9|1.9|1|#e0dcc8|Un minero que no salió.
zombi_derrumbe|Zombi del derrumbe|monstruo|humanoide|acecha|65|11|1.3|2|#6a8a6a|Enterrado hace siglos.
golem_de_barro|Gólem de barro|monstruo|golem|acecha|120|15|1.2|2|#8a5a3a|Lento pero pesado.
gas_viviente|Gas viviente|monstruo|fantasma|explota|20|20|1.6|2|#aac86a|Estalla al tocarte.
ojo_de_oscuridad|Ojo de la oscuridad|monstruo|ojo|escupe|45|11|1.0|3|#c83a5a|Mira y quema.
hongo_explosivo|Hongo explosivo|monstruo|seta|explota|25|22|1.0|2|#c8782a|Esporas ardientes.
troll_cavernario|Troll cavernario|monstruo|humanoide|acecha|200|24|1.6|3|#5a7a4a|Regenera la piel.
gargola_pedrera|Gárgola pedrera|monstruo|golem|vuela|90|17|2.6|3|#7a7a8a|Despierta de la pared.
mimico_cofre|Mímico de cofre|monstruo|bicho|embosca|85|20|1.8|3|#c8a83a|Parece un tesoro.
devorador_de_luz|Devorador de luz|monstruo|fantasma|acecha|75|16|2.1|4|#1a1a2a|Apaga las antorchas.
minotauro_laberinto|Minotauro del laberinto|monstruo|bestia|acecha|260|30|2.0|4|#8a3a2a|Guarda los túneles hondos.
gusano_colosal|Gusano colosal|monstruo|gusano|embosca|340|34|1.5|5|#a8886a|Traga carretas enteras.
horror_de_las_profundidades|Horror de las profundidades|monstruo|ojo|escupe|300|32|1.3|5|#4a1a6a|No debería existir.
duende_de_cristal|Duende de cristal|fantasia|cristal|pasiva|30|0|2.4|1|#9ad8f0|Deja polvo brillante.
hada_de_las_setas|Hada de las setas|fantasia|fantasma|pasiva|25|0|2.8|1|#e89ae8|Cura a quien la respeta.
espiritu_minero|Espíritu minero|fantasia|fantasma|acecha|60|12|2.0|2|#a8c8f0|Defiende «su» veta.
elemental_de_piedra|Elemental de piedra|fantasia|golem|guardian|150|18|1.3|3|#9a9a8a|Custodia minerales.
elemental_de_fuego|Elemental de fuego|fantasia|fantasma|escupe|90|19|1.9|3|#f06a2a|Cerca de la lava.
elemental_de_hielo|Elemental de hielo|fantasia|cristal|escupe|90|17|1.7|3|#8ad8f0|Congela los pies.
gnomo_del_abismo|Gnomo del abismo|fantasia|humanoide|acecha|50|10|2.2|2|#b87a5a|Mal genio con pico.
kobold_tunelero|Kobold tunelero|fantasia|humanoide|enjambre|28|7|2.6|1|#c85a3a|Muy numerosos.
banshee_de_la_mina|Banshee de la mina|fantasia|fantasma|vuela|70|15|2.4|3|#d8e0f0|Su grito aturde.
guardian_runico|Guardián rúnico|fantasia|golem|guardian|240|26|1.1|4|#4aa8d8|Obedece a runas antiguas.
basilisco|Basilisco|fantasia|serpiente|escupe|130|22|1.8|4|#5a8a3a|Su mirada petrifica.
quimera_subterranea|Quimera subterránea|fantasia|bestia|acecha|220|28|2.3|4|#8a5a6a|Tres cabezas.
dragon_de_las_gemas|Dragón de las gemas|fantasia|dragon|escupe|420|36|1.8|5|#d83a8a|Duerme sobre un tesoro.
wyrm_de_lava|Wyrm de lava|fantasia|dragon|escupe|380|34|2.0|5|#f0502a|Nada en lava.
titan_de_obsidiana|Titán de obsidiana|fantasia|golem|guardian|520|40|1.0|5|#2a2a3a|Dormido desde la Edad Primera.
reina_de_las_aranas|Reina de las arañas|fantasia|arana|embosca|360|30|2.4|5|#5a1a3a|Su nido llena la sala.
`.trim().split('\n');
export const CRIATURAS: Record<string, Criatura> = {};
export const IDS_CRIATURAS: string[] = [];
for (const l of RAW) {
  const [id, nombre, clase, forma, conducta, vida, dano, vel, minProf, color, desc] = l.split('|');
  CRIATURAS[id] = { id, nombre, clase: clase as Clase, forma: forma as Forma, conducta: conducta as Conducta, vida: +vida, dano: +dano, vel: +vel, minProf: +minProf, color, peso: Math.max(0.3, 6 - +minProf * 0.6), desc };
  IDS_CRIATURAS.push(id);
}

// ---------------- peligros y recursos de cueva (casillas) ----------------
export const Suelo = 0, Pared = 1, Mena = 2, Lava = 3, Agua = 4, Gas = 5, Salida = 6, Cristal = 7, Seta = 8, Trampa = 9;
export const NOMBRE_CASILLA: Record<number, string> = { 0: 'suelo', 1: 'roca', 2: 'veta', 3: 'lava', 4: 'agua', 5: 'gas', 6: 'salida', 7: 'cristal luminoso', 8: 'hongo comestible', 9: 'trampa de piedras' };
export interface Casilla { t: number; mineral?: string }
export interface Bicho { id: number; tipo: string; x: number; y: number; vida: number; recarga: number; estado: 'dormido' | 'activo'; /** v0.99.24: vida máxima si no es la normal (mazmorras) */ max?: number }
export interface MapaCueva { clave: string; prof: number; w: number; h: number; t: Uint8Array; mena: Record<number, string>; ini: { x: number; y: number }; bichos: Bicho[]; tesoros: number[]; superficie?: boolean }

function rng(sem: number) { let a = sem >>> 0 || 1; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const elige = <A>(r: () => number, a: A[], pesos: number[]): A => { const tot = pesos.reduce((s, p) => s + p, 0); let u = r() * tot; for (let i = 0; i < a.length; i++) { u -= pesos[i]; if (u <= 0) return a[i]; } return a[a.length - 1]; };

/** v0.99.533 (H112): la cueva más cercana a (x,y) de esa profundidad o más; null si no hay ninguna a 9.000 casillas. Mirar el terreno es lo caro: se mira solo donde el
 *  azar pone una cueva así de honda, y de cerca a lejos.
 *  Va a trozos (cada `yield`): de una vez paraba el juego la primera vez que se abría el castillo. Si a la más cercana no se llega por tierra, la siguiente a la que sí. */
export function* buscarCercana(x: number, y: number, prof: number, tipoEn: (x: number, y: number) => number, centro = 8192, esAgua: (t: number) => boolean = () => false): Generator<undefined, Cercana | null> {
  let hecho = 0, primera: Cueva | null = null, vistas = 0;
  for (const R of [400, 1200, 3000, 6000, 9000]) {
    const l: { q: number; ci: number; cj: number }[] = [], c0 = (v: number) => Math.floor(v / CELDA_CUEVA);
    for (let cj = c0(y - R); cj <= c0(y + R); cj++) {
      for (let ci = c0(x - R); ci <= c0(x + R); ci++) { const c = cuevaDe(ci, cj, () => TERRENO_CUEVA[0], centro); if (!c || c.prof < prof) continue; const q = Math.hypot(c.x - x, c.y - y); if (q > hecho && q <= R) l.push({ q, ci, cj }); }
      yield;
    }
    for (const o of l.sort((a, b) => a.q - b.q)) {
      const c = cuevaDe(o.ci, o.cj, tipoEn, centro); yield; if (!c || !fuera([c]).length) continue; primera ??= c;
      // ¿se va por tierra? En línea recta, un trecho de agua más ancho que un río
      let seguida = 0, mar = false; for (let d = 0; d < o.q && !mar; d += PASO_AGUA) { seguida = esAgua(tipoEn(x + ((c.x - x) * d) / o.q, y + ((c.y - y) * d) / o.q)) ? seguida + PASO_AGUA : 0; mar = seguida >= ANCHO_MAR; yield; }
      if (!mar) return { ...c, mar: false }; if (++vistas >= 6) return { ...primera, mar: true };
    }
    hecho = R;
  }
  return primera && { ...primera, mar: true };
}
/** `mar`: hay agua por medio */
export type Cercana = Cueva & { mar: boolean };
const PASO_AGUA = 12, ANCHO_MAR = 48;
/** de una vez (pruebas) */
export function masCercana(...a: Parameters<typeof buscarCercana>): Cercana | null { const g = buscarCercana(...a); for (;;) { const q = g.next(); if (q.done) return q.value; } }
/** Minerales que pueden salir en una cueva de esa profundidad (niveles 2..9: los 7-9 solo aquí). */
export function mineralesDeCueva(prof: number, zona = 1): string[] {
  const tmax = Math.min(9, prof + 4), tmin = Math.max(0, prof - 1);
  // v0.99.345: en cada zona salen sus exclusivos (de cualquier nivel hasta tmax+1) y los compartidos hasta el nivel máximo de la zona
  return MI.IDS_MINERALES.filter((i) => { const m = MI.MINERALES[i]; return m.zona ? m.zona === zona && m.tier >= tmin && m.tier <= tmax + 1 : m.tier >= tmin && m.tier <= Math.min(tmax, MI.TIER_MAX_ZONA[zona] ?? 9); });
}
export function criaturasDeCueva(prof: number): Criatura[] { return IDS_CRIATURAS.map((i) => CRIATURAS[i]).filter((c) => c.minProf <= prof && c.minProf >= prof - 3); }

/** Genera el mapa de una cueva (siempre igual para la misma semilla). */
export function generar(cu: Cueva, faltan: string[] = []): MapaCueva {
  let m = generarUno(cu, cu.semilla);
  for (let k = 1; k < 14 && m.t.filter((v) => v === Suelo).length < m.w * m.h * 0.28; k++) m = generarUno(cu, cu.semilla + k * 7919);
  asegurar(m, faltan); return m;
}
/** v0.99.462 (P011): la cueva lleva al menos `VETAS_OFRENDA` vetas de cada mineral que pide el siguiente castillo, si puede salir a esa profundidad. Cambia de mineral vetas repetidas, no de sitio. */
export const VETAS_OFRENDA = 3;
export function asegurar(m: MapaCueva, faltan: string[]) {
  const pide = faltan.filter((id) => MI.MINERALES[id] && MI.MINERALES[id].tier <= m.prof + 4), cuenta = (id: string) => Object.values(m.mena).filter((x) => x === id).length;
  for (const id of pide) for (let n = cuenta(id); n < VETAS_OFRENDA; n++) {
    const veces = new Map<string, number>(); for (const x of Object.values(m.mena)) if (!pide.includes(x)) veces.set(x, (veces.get(x) ?? 0) + 1);
    const mas = [...veces].sort((a, b) => b[1] - a[1])[0]; if (!mas) return;
    const sitios = Object.keys(m.mena).filter((k) => m.mena[+k] === mas[0]), k = sitios[Math.floor((sitios.length * (n + 1)) / (VETAS_OFRENDA + 1))]; m.mena[+k] = id;
  }
}
function generarUno(cu: Cueva, semilla: number): MapaCueva {
  const r = rng(semilla), w = 60 + cu.prof * 6, h = 44 + cu.prof * 4, n = w * h, t = new Uint8Array(n);
  for (let i = 0; i < n; i++) t[i] = r() < 0.46 ? Pared : Suelo;
  for (let x = 0; x < w; x++) { t[x] = Pared; t[(h - 1) * w + x] = Pared; }
  for (let y = 0; y < h; y++) { t[y * w] = Pared; t[y * w + w - 1] = Pared; }
  for (let it = 0; it < 4; it++) {
    const c = t.slice();
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      let p = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (t[(y + dy) * w + x + dx] === Pared) p++;
      c[y * w + x] = p >= 5 ? Pared : Suelo;
    }
    t.set(c);
  }
  // entrada: casilla de suelo cerca del borde izquierdo-centro, con la sala conectada
  const ini = { x: 3, y: Math.floor(h / 2) };
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) t[(ini.y + dy) * w + ini.x + dx] = Suelo;
  // quedarnos solo con la región conectada a la entrada
  const vis = new Uint8Array(n), cola = [ini.y * w + ini.x]; vis[cola[0]] = 1;
  while (cola.length) { const k = cola.pop()!, x = k % w, y = (k / w) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const j = (y + dy) * w + x + dx; if (x + dx > 0 && y + dy > 0 && x + dx < w - 1 && y + dy < h - 1 && !vis[j] && t[j] !== Pared) { vis[j] = 1; cola.push(j); } } }
  for (let i = 0; i < n; i++) if (!vis[i]) t[i] = Pared;
  t[ini.y * w + ini.x - 1] = Salida;
  const suelos: number[] = []; for (let i = 0; i < n; i++) if (t[i] === Suelo && (i % w) > 7) suelos.push(i);
  const mena: Record<number, string> = {};
  // vetas: paredes junto al suelo
  const bordes: number[] = []; for (let i = 0; i < n; i++) if (t[i] === Pared) { const x = i % w, y = (i / w) | 0; if (x > 0 && y > 0 && x < w - 1 && y < h - 1 && (t[i - 1] === Suelo || t[i + 1] === Suelo || t[i - w] === Suelo || t[i + w] === Suelo)) bordes.push(i); }
  const mins = mineralesDeCueva(cu.prof, MI.zonaMin(cu.x, cu.y)), pesos = mins.map((m) => MI.MINERALES[m].peso * (MI.MINERALES[m].tier >= 7 ? 0.5 + cu.prof * 0.3 : 1) * (MI.MINERALES[m].zona ? 1.6 : 1));
  const nVetas = Math.floor(bordes.length * 0.1);
  for (let k = 0; k < nVetas; k++) { const i = bordes[Math.floor(r() * bordes.length)]; if (t[i] !== Pared) continue; t[i] = Mena; const m = elige(r, mins, pesos); mena[i] = m; if (r() < 0.5) for (const j of [i + 1, i - 1, i + w, i - w]) if (t[j] === Pared && r() < 0.4) { t[j] = Mena; mena[j] = m; } }
  // peligros: lava, agua, gas, cristales, setas, trampas
  const pon = (tipo: number, cuanto: number, grupo: number) => { for (let k = 0; k < cuanto; k++) { const c = suelos[Math.floor(r() * suelos.length)]; for (let g = 0; g < grupo; g++) { const j = c + Math.floor(r() * 5) - 2 + (Math.floor(r() * 5) - 2) * w; if (j > 0 && j < n && t[j] === Suelo && Math.abs((j % w) - ini.x) > 6) t[j] = tipo; } } };
  pon(Lava, 2 + cu.prof, 8); pon(Agua, 3, 10); pon(Gas, 2 + cu.prof, 5); pon(Cristal, 6, 1); pon(Seta, 5, 2); pon(Trampa, 3 + cu.prof, 1);
  // tesoros = vetas raras en el suelo (cofres de mineral)
  const tesoros: number[] = []; for (let k = 0; k < 2 + cu.prof; k++) { const c = suelos[Math.floor(r() * suelos.length)]; if (t[c] === Suelo) { t[c] = Mena; mena[c] = elige(r, mins, pesos.map((p, i) => p * (1 + MI.MINERALES[mins[i]].tier))); tesoros.push(c); } }
  // criaturas
  const cs = criaturasDeCueva(cu.prof), bichos: Bicho[] = [], cnt = 10 + cu.prof * 4;
  for (let k = 0; k < cnt && suelos.length; k++) { const c = suelos[Math.floor(r() * suelos.length)]; if (t[c] !== Suelo) continue; const tp = elige(r, cs, cs.map((q) => q.peso)); const x = c % w, y = (c / w) | 0; if (Math.hypot(x - ini.x, y - ini.y) < 10) continue; bichos.push({ id: k, tipo: tp.id, x: x + 0.5, y: y + 0.5, vida: tp.vida * (1 + cu.prof * 0.1), recarga: 0, estado: tp.conducta === 'embosca' || tp.conducta === 'guardian' ? 'dormido' : 'activo' }); }
  return { clave: cu.clave, prof: cu.prof, w, h, t, mena, ini: { x: ini.x + 0.5, y: ini.y + 0.5 }, bichos, tesoros };
}
export const solido = (m: MapaCueva, x: number, y: number) => { const i = Math.floor(y) * m.w + Math.floor(x); if (x < 0 || y < 0 || x >= m.w || y >= m.h) return true; const t = m.t[i]; return t === Pared || t === Mena || t === 12 || t === 14; /* 12 puerta y 14 antorcha de mazmorra */ };

// ---------------- choque mina-cueva ----------------
/** Probabilidad por minuto de que una mina se abra a una cueva. Las mejoras (0-3) la reducen. */
export function probChoque(nivelMina: number, prof: number, mejoras: number): number { return 0.0025 * (1 + nivelMina * 0.25) * (1 + prof * 0.1) * Math.max(0.1, 1 - mejoras * 0.28); }
export interface Amenaza { tipo: string; n: number }
/** Qué sale de la cueva: grupo de criaturas adecuado a la profundidad. */
export function amenazaDe(prof: number, r: () => number, mejoras = 0): Amenaza[] {
  const cs = criaturasDeCueva(Math.min(5, prof)), out: Amenaza[] = [], n = Math.max(2, Math.round(2 + prof * 1.5 - mejoras * 0.8));
  for (let i = 0; i < n; i++) { const c = elige(r, cs, cs.map((q) => q.peso)); const e = out.find((o) => o.tipo === c.id); if (e) e.n++; else out.push({ tipo: c.id, n: 1 }); }
  return out;
}
export const poderAmenaza = (a: Amenaza[]) => a.reduce((s, x) => s + (CRIATURAS[x.tipo].vida / 10 + CRIATURAS[x.tipo].dano) * x.n, 0);
/** Resultado automático si la mina tiene guardias: ganan si su poder supera el de la amenaza; si no, hay bajas. */
export function resolverAuto(guardias: number, nivelGuardia: number, a: Amenaza[], r: () => number): { gana: boolean; bajasMineros: number; bajasGuardias: number } {
  const mi = guardias * (4 + nivelGuardia * 2) * (0.8 + r() * 0.4), ell = poderAmenaza(a);
  if (mi >= ell) return { gana: true, bajasMineros: 0, bajasGuardias: Math.min(guardias, Math.floor((ell / Math.max(1, mi)) * guardias * 0.35)) };
  return { gana: false, bajasMineros: 1 + Math.floor(r() * 3), bajasGuardias: Math.min(guardias, Math.ceil(guardias * 0.6)) };
}

/** Arena a cielo abierto (la boca de la mina) para defenderla de lo que sale de la cueva. */
export function arena(a: Amenaza[], prof: number, semilla: number): MapaCueva {
  const r = rng(semilla), w = 34, h = 22, t = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) t[y * w + x] = x === 0 || y === 0 || x === w - 1 || y === h - 1 ? Pared : Suelo;
  for (let k = 0; k < 14; k++) { const x = 8 + Math.floor(r() * 24), y = 2 + Math.floor(r() * 18); t[y * w + x] = Pared; }
  for (let y = 9; y <= 12; y++) t[y * w + 1] = Salida;
  const bichos: Bicho[] = []; let id = 0;
  for (const am of a) for (let i = 0; i < am.n; i++) { const cr = CRIATURAS[am.tipo]; bichos.push({ id: id++, tipo: am.tipo, x: 24 + r() * 8, y: 3 + r() * 16, vida: cr.vida * (1 + prof * 0.1), recarga: 0, estado: 'activo' }); }
  for (const b of bichos) { while (t[Math.floor(b.y) * w + Math.floor(b.x)] !== Suelo) { b.x = 24 + r() * 8; b.y = 3 + r() * 16; } }
  return { clave: 'defensa', prof, w, h, t, mena: {}, ini: { x: 4.5, y: 11 }, bichos, tesoros: [], superficie: true };
}
