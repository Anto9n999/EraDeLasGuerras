// VISTA 3D del juego: traduce el mundo de siempre (casillas, niveles, biomas, edificios) a trozos para el motor. Los menús, las reglas y
// los personajes son los mismos: main.ts dibuja cada personaje en 2D en su celda y aquí se coloca de pie dentro del mundo.
import * as M from '../mundo/mundo';
import * as MP from '../render/mapa';
import * as HU from '../juego/huella';
import { rectDeCastillo } from '../juego/escalas';
import * as PLT from '../juego/plataformas';
import { crearMotor, type Lamina, type Losa, type Motor, type Puesto, type Trozo, type V3 } from './motor';

import { LADO, enCasilla, relieve, type Relieve } from './relieve';
const T = M.T, U = 48, ESC = 52, RADIO = 2; // casilla, altura de un nivel, casillas por trozo y trozos alrededor del centro
interface Ed { id: number; tipo: string; x: number; y: number; nivel: number; obra: number; obraTotal: number; rot?: number }
interface Rincon { x: number; y: number; clase?: string; s: number }
/** sitio del mapa con modelo propio: k = clave, l = piezas (modelo, x, y, altura y giro), corte = altura hasta la que está hecho, t = sus tres colores, rad = casillas que deja lisas y sin plantas alrededor */
export interface Sitio { k: string; corte?: number; l: [m: string, dx: number, dy: number, dz?: number, r?: number][]; x: number; y: number; t: [string, string, string]; rad: number }
interface Castillo { x: number; y: number; nivel: number; tam?: number }
const VERDES = new Set<number>([T.PRADERA, T.BOSQUE, T.SELVA, T.COLINA, T.SABANA, T.CIENAGA, T.TAIGA, T.ESTEPA, T.MANGLAR, T.SECUOYAS, T.PRADO_MARINO, T.ISLA_ACANTILADO]), HIERBA = new Set<number>([T.PRADERA, T.BOSQUE, T.COLINA, T.SECUOYAS, T.PRADO_MARINO]);
/** clase de suelo de cada bioma (ver `detalle` en sombreado.ts) y formaciones que lo salpican (modelo y probabilidad por casilla) */
const SUELO: Record<number, number> = { [T.ARENA]: 2, [T.DESIERTO]: 2, [T.TIERRAS_ROJAS]: 3, [T.SABANA]: 9, [T.ESTEPA]: 9, [T.PRADERA]: 9, [T.COLINA]: 9, [T.CUMBRE]: 4, [T.GLACIAR]: 4, [T.TUNDRA]: 4, [T.CIENAGA]: 5, [T.MANGLAR]: 5, [T.VOLCAN]: 6, [T.MONTANA]: 7, [T.ALTA_MONTANA]: 7, [T.BOSQUE]: 8, [T.SELVA]: 8, [T.TAIGA]: 8, [T.SECUOYAS]: 8 };
const RAROS: Record<number, [string, number][]> = { [T.PRADERA]: [['f_menhir', 0.0008], ['p_penasco', 0.005], ['p_charca', 0.002]], [T.COLINA]: [['f_menhir', 0.003], ['p_penasco', 0.012]], [T.BOSQUE]: [['f_caido', 0.007]], [T.TAIGA]: [['f_caido', 0.007]], [T.SECUOYAS]: [['f_caido', 0.012]], [T.SELVA]: [['f_raices', 0.008], ['f_caido', 0.006]], [T.MONTANA]: [['f_aguja', 0.006]], [T.ALTA_MONTANA]: [['f_aguja', 0.008]], [T.DESIERTO]: [['f_arco', 0.0016], ['f_aguja', 0.004], ['p_hueso', 0.003]], [T.TIERRAS_ROJAS]: [['f_aguja', 0.01], ['f_arco', 0.003]], [T.SABANA]: [['f_termitero', 0.01]], [T.ESTEPA]: [['f_menhir', 0.0016]], [T.TUNDRA]: [['f_carambanos', 0.004], ['p_hueso', 0.002]], [T.GLACIAR]: [['f_carambanos', 0.016]], [T.CUMBRE]: [['f_carambanos', 0.008]], [T.VOLCAN]: [['f_fumarola', 0.01]], [T.CIENAGA]: [['f_raices', 0.01], ['f_caido', 0.005]], [T.MANGLAR]: [['f_raices', 0.007]] };
/** suelos sin hierba donde en invierno también nieva */
const HELADOS = new Set<number>([T.TUNDRA, T.CUMBRE, T.GLACIAR, T.MONTANA, T.ALTA_MONTANA]);
/** biomas de arbolado espeso: más brotes alrededor de cada árbol y matas en los claros (solo adorno) */
const ESPESOS = new Set<number>([T.BOSQUE, T.SELVA, T.TAIGA, T.SECUOYAS]);
const ESTRATOS = new Set<number>([T.DESIERTO, T.ARENA, T.SABANA, T.TIERRAS_ROJAS, T.CANON]), COLUMNAS = new Set<number>([T.VOLCAN, T.ISLA_VOLCANICA, T.GRIETA_DRAGONES]);

type Parte = [m: string, dx: number, dy: number, r?: number];
/** edificios de la Era Tribal con un solo modelo, que se llama como ellos; en la del Hierro es el mismo nombre con h_ */
const TRIBALES = ['pesqueria', 'ganaderia', 'despensa', 'mercado', 'cuartel', 'torre', 'trampa', 'foso', 'puesto', 'campo_tiro', 'establo', 'corral', 'criadero', 'domador', 'plaza', 'herbolario', 'oratorio', 'cementerio'];
const DEL_HIERRO = ['abadia', 'campanario', 'relicario', 'monasterio', 'leproseria', 'orfanato', 'mina', 'fuente', 'molino', 'biblioteca', 'taberna', 'parque', 'herreria', 'escuela', 'bomberos', 'vertedero', 'lavadero', 'cuerpo_guardia', 'incubadora', 'posada', 'templo', 'hospital', 'comisaria', 'muralla', 'puerta_ciudad', 'ballesta', 'aserradero', 'cantera', 'almacen', 'farola',
  'capilla', 'ermita', 'santuario', 'altar_piedra', 'escuela_sacerdotes', 'biblioteca_sagrada', 'scriptorium', 'enfermeria_monastica', 'banos_rituales', 'hospital_orden', 'capilla_militar', 'templo_guerra', 'cripta_heroes', 'estandarte_sagrado', 'altar_eter', 'templo_escamas', 'nido_sagrado', 'pozo_profecias', 'embajada', 'fundicion', 'academia', 'taller', 'ayuntamiento', 'arsenal', 'gremio', 'laboratorio', 'nido_dragones', 'trono', 'cochera', 'teatro', 'colonia', 'astillero', 'oficina_colonial', 'mina_yac', 'hospicio', 'dique', 'monumento', 'bodega', 'telar', 'joyeria', 'hipodromo', 'casa_fieras', 'sala_armas', 'camara_comercio', 'cartografo', 'censo', 'aduana', 'refugio', 'escuela_naval', 'calabozo', 'faro_costa', 'molino_coral', 'fosil', 'puerto', 'estatua', 'plataforma_secuoya', 'bloque_pisos', 'mansion'];
/** los nuevos de la Era del Vapor; en ella todos los anteriores son el mismo nombre con v_ */
const DEL_VAPOR = ['templo_engranajes', 'templo_sol', 'templo_luna', 'observatorio_sagrado', 'circulo_piedras', 'comedor_fe', 'casa_peregrinos', 'orden_caballeros', 'fortaleza_templaria', 'oraculo', 'templo_eclipse', 'mina_carbon', 'mina_cobre', 'latoneria', 'forja', 'gabinete', 'universidad', 'fabrica_automatas', 'caldera', 'tuberias', 'banos', 'estacion', 'tesla', 'coloso', 'canon', 'taller_zepelines', 'central_bomberos', 'jefatura', 'hospital_general'];
/** los nuevos de la Era Industrial (con i_, como todos los demás en esa era) */
const DEL_INDUSTRIAL = ['catedral', 'laberinto', 'fuente_bendita', 'torre_vigilia', 'altar_sacrificio', 'torre_estrellas', 'monolito', 'fabrica', 'aceria', 'laminadora', 'tablonera', 'ebanisteria', 'molino_vapor', 'conservera', 'hilanderia', 'sastreria', 'fabrica_maquinaria', 'pozo_mina', 'terminal_carga', 'taller_amuletos', 'taller_real', 'conserveria_imperial', 'fabrica_locomotoras', 'garaje', 'fabrica_bombas', 'fuerte_ladrillo', 'banco', 'galeria_comercial', 'observatorio'];
/** los nuevos de la Era del Éter (e_) */
const DEL_ETER = ['pozo_eter', 'destileria_eter', 'colegio_eter', 'jardin_flotante', 'hangar', 'faro', 'reloj', 'basilica', 'sala_reliquias', 'panteon_caidos', 'templo_dragon', 'jardin_sanacion', 'sanatorio'];
/** los de la Era Polar los abre un hallazgo, así que salen siempre igual, sea la era que sea */
const POLARES = ['bastion_nieve', 'invernadero_termal', 'banos_termales', 'aeropuerto', 'santuario_norte', 'pabellon_princesas', 'forja_ascenso'];
/** con qué empieza el nombre de los modelos en cada era */
const PRE = ['', '', 'h_', 'v_', 'i_', 'e_', 'n_'];
/** Modelo 3D de un edificio en cada era, en trozos colocados desde el centro de su huella; null = todavía sin modelo (sale con su dibujo 2D). */
export const MODELOS: Record<string, (era: number, id: number, nivel: number) => Parte[] | null> = {
  ...Object.fromEntries([TRIBALES, DEL_HIERRO, DEL_VAPOR, DEL_INDUSTRIAL, DEL_ETER].flatMap((l, i) => l.map((t) => [t, (era: number): Parte[] | null => (era > i && era < PRE.length ? [[PRE[era] + t, 0, 0]] : null)]))),
};
for (const [t, f] of Object.entries<(id: number, nivel: number, era: number) => Parte[]>({
  ...Object.fromEntries(POLARES.map((t) => [t, (): Parte[] => [['n_' + t, 0, 0]]])),
  casa: (id, nivel, era) => [[era > 1 ? `${PRE[era]}casa${id % 6}${nivel > 2 ? 2 : 1}` : id % 4 === 3 ? 'tienda' + (id % 3) : 'choza' + (id % 3), 0, 0]],
  granja: (id, _, era) => [[PRE[era] + 'granja' + (id % 2), 0, 0]],
})) MODELOS[t] = (era, id, nivel) => (era >= PRE.length ? null : f(id, nivel, era));
for (const [t, l] of Object.entries<Parte[]>({ aserradero: [['lenador', 0, 0]], cantera: [['cantera', 0, 0]], almacen: [['granero', -24, 0], ['fardos', 46, 0]], farola: [['antorcha', 0, 0]] })) { const hierro = MODELOS[t]; MODELOS[t] = (era, id, nivel) => (era > 1 ? hierro(era, id, nivel) : l); }
/** tramos de muralla: poste central, brazo hacia cada vecino, puerta y torreón; empalizada en la Tribal y piedra después */
export interface Tramo { x: number; y: number; puerta?: boolean; torreon?: boolean; /** vecinos con muro: 1 sur, 2 oeste, 4 norte, 8 este */ v: number }
export const CASTILLO: Record<number, Parte[]> = { 1: [['salon', 0, -24], ['antorcha', -100, 76], ['antorcha', 100, 76]], 2: [['salon', 0, -24], ['totem', -98, 74], ['totem', 98, 74], ['antorcha', -56, 84], ['antorcha', 56, 84]], 3: [['salon', 24, -30], ['tienda0', -96, -60], ['totem', -70, 80], ['totem', 118, 80], ['antorcha', -20, 92], ['antorcha', 68, 92]] };
export const partesDe = (tipo: string, era: number, id: number, nivel = 1): Parte[] | null => MODELOS[tipo]?.(era, id, nivel) ?? null;

/** altura del suelo de la plataforma de secuoya (h_plataforma_secuoya): lo que se construye encima sube eso */
const SOBRE_PLATAFORMA = 61;
export async function crearVista(lienzo: HTMLCanvasElement) {
  const motor: Motor = await crearMotor(lienzo, './mundo3d.bin'), hechos = new Map<string, { t: Trozo; f: string; cx: number; cy: number }>(), sucios = new Set<string>(), datos = new Uint8Array(128 * 128 * 4), nieb = new Uint8Array(128 * 128);
  const ocupado = new Map<string, number>(); let planta = '', O: [number, number] = [1e9, 1e9], tNieb = 0, estacion = '', subidos = new Set<number>(), marcas = new Map<number, number>(), zSuave = 0;
  MP.alCambiar.f = (x, y) => { for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) sucios.add(Math.floor((x + a) / LADO) + ',' + Math.floor((y + b) / LADO)); tNieb = -1; };
  const esRampa = (x: number, y: number) => M.tipoEn(x, y) === T.ESCALERA && M.escaleraEn(x, y) > 0;
  let calleEn: (x: number, y: number) => number = () => -1;
  /** rampa hecha por un jugador, o con una calle encima */
  const deObra = (x: number, y: number) => M.rampaHecha(x, y) || calleEn(x, y) >= 0;
  const relieves = new Map<string, Relieve>(); let libreAhora: (x: number, y: number) => boolean = () => true;
  const relieveDe = (cx: number, cy: number): Relieve => { const k = cx + ',' + cy; let r = relieves.get(k); if (!r) { if (relieves.size > 120) relieves.clear(); relieves.set(k, (r = relieve(cx * LADO, cy * LADO, libreAhora))); } return r; };
  /** altura del suelo en un punto (en las rampas, a media cuesta; en lo demás, la loma que haya) */
  function altura(x: number, y: number): number { const n = M.nivelEn(x, y); if (!esRampa(x, y)) { const i = Math.floor(x), j = Math.floor(y), a = Math.floor(i / LADO), b = Math.floor(j / LADO); return n * ESC + enCasilla(relieveDe(a, b), (j - b * LADO) * LADO + i - a * LADO, x - i, y - j); } const d = M.escaleraEn(x, y), u = x - Math.floor(x), v = y - Math.floor(y), f = d === 1 ? 1 - v : d === 3 ? v : d === 2 ? u : 1 - u; return (n - f) * ESC; }
  const local = (x: number, y: number): [number, number] => [(x - O[0]) * U, (y - O[1]) * U];
  const aPantalla = (x: number, y: number): [number, number] => { const [a, b] = local(x, y); return motor.aPantalla(a, b, altura(x, y)); };
  function aMundo(X: number, Y: number) { let q = { x: 0, y: 0 }; for (let n = 10; n >= 0; n--) { const [a, b] = motor.enPlano(X, Y, n * ESC); q = { x: a / U + O[0], y: b / U + O[1] }; const k = M.nivelEn(q.x, q.y); if (k !== n && !(k > n && n < 10)) continue; if (k === n) for (let v = 0; v < 6; v++) { const [c, d] = motor.enPlano(X, Y, altura(q.x, q.y)), s = { x: c / U + O[0], y: d / U + O[1] }; if (M.nivelEn(s.x, s.y) !== n) break; q = s; } return q; } return q; }

  /** qué casillas son calle: -1 no; si no, 1 norte + 2 este + 4 sur + 8 oeste (con qué se une) y 16 si es calzada */
  function calles(era: number, f: (x: number, y: number) => number) { calleEn = f; motor.tipoCalle(era); tNieb = -1; }
  function llenarMapa() { // qué suelo y qué altura tiene cada casilla de alrededor, para que la tarjeta pinte el terreno
    const R = 46; datos.fill(0); motor.vaciarFilas(); const est = String(MP.estacionMapa()), frio = est === 'invierno', nieve = frio ? motor.fila([214, 226, 242], false) : 0; estacion = est;
    for (let j = 64 - R; j < 64 + R; j++) for (let i = 64 - R; i < 64 + R; i++) { const x = O[0] - 64 + i, y = O[1] - 64 + j, t = M.tipoEn(x, y), o = (j * 128 + i) * 4, n = M.nivelEn(x, y);
      if (M.esAgua(t)) { datos[o] = t === T.COSTA || t === T.LAGO || t === T.RIO || t === T.CASCADA ? motor.C.agua : motor.fila(MP.colorAgua(t), true); datos[o + 1] = n | 128; continue; }
      let s = M.sueloEn(x, y); if (M.esAgua(s)) s = T.ARENA; const verano = est === 'verano' || est === 'primavera'; datos[o] = HIERBA.has(s) && verano ? motor.C.hierba : s === T.ARENA ? motor.C.arena : motor.fila(MP.rgbSuelo(s, ESTRATOS.has(s) ? 0 : n), false); datos[o + 1] = n; if (frio && VERDES.has(s)) { datos[o] = motor.C.hierba; datos[o + 2] = n >= 2 ? 11 : 10; datos[o + 3] = nieve; continue; } if (frio && HELADOS.has(s)) datos[o + 3] = nieve; datos[o + 2] = HIERBA.has(s) && est === 'primavera' ? 1 : SUELO[s] ?? 0; }
    for (let j = 64 - R; j < 64 + R; j++) for (let i = 64 - R; i < 64 + R; i++) { const x = O[0] - 64 + i, y = O[1] - 64 + j, c = calleEn(x, y), o = (j * 128 + i) * 4; if (datos[o + 1] > 127) continue; if (M.tipoEn(x, y) === T.ESCALERA) { if (VERDES.has(M.sueloEn(x, y)) && !deObra(x, y)) datos[o + 2] = 12; } else if (c >= 0) datos[o + 2] = 32 + c; }
    motor.ponerMapa(O, [-64, -64], datos); }

  function hacer(cx: number, cy: number, eds: Ed[], era: number, cast: Castillo | null, libre: (x: number, y: number) => boolean, rin: Rincon[], mur: Tramo[], sit: Sitio[], antes: Trozo | null): Trozo {
    const L: Puesto[] = [], S: Losa[] = [], F: Lamina[] = [], x0 = cx * LADO, y0 = cy * LADO, H = (LADO * U) / 2, R = relieve(x0, y0, libre), X = (x: number) => (x - x0) * U - H, Y = (y: number) => (y - y0) * U - H;
    relieves.set(cx + ',' + cy, R); const E = LADO + 1, dx = (i: number, j: number) => R.d[(j * E + i) * 2], dy = (i: number, j: number) => R.d[(j * E + i) * 2 + 1];
    // hacia dónde mira el suelo en una esquina: según lo que suben las casillas de alrededor
    const pend = (i: number, j: number, n: number): [number, number] => { let gx = 0, gy = 0, c = 0; for (const [a, b] of [[i - 1, j - 1], [i, j - 1], [i - 1, j], [i, j]]) { if (a < 0 || b < 0 || a >= LADO || b >= LADO || M.nivelEn(x0 + a, y0 + b) !== n) continue; const o = (b * LADO + a) * 4; gx += (R.z[o + 1] - R.z[o] + R.z[o + 3] - R.z[o + 2]) / 2; gy += (R.z[o + 2] - R.z[o] + R.z[o + 3] - R.z[o + 1]) / 2; c++; } if (!c) return [0, 0]; gx /= c * U; gy /= c * U; const l = Math.hypot(gx, gy, 1); return [-gx / l, -gy / l]; };
    const rocas = new Map<string, number>(), rocaT = (s: number, n: number) => { const k = s + ',' + n; let t = rocas.get(k); if (t === undefined) rocas.set(k, (t = motor.tinte(...MP.coloresRoca(s, n)))); return t; };
    for (let y = y0; y < y0 + LADO; y++) { let ini = x0; for (let x = x0; x < x0 + LADO; x++) { const n = M.nivelEn(x, y), z = n * ESC, a = X(x), b = Y(y), t = M.tipoEn(x, y), ram = esRampa(x, y), ci = x - x0, cj = y - y0, kk = cj * LADO + ci, llano = !!R.liso[kk], corta = !llano || x + 1 >= x0 + LADO || !R.liso[kk + 1] || M.nivelEn(x + 1, y) !== n || esRampa(x + 1, y);
      if (ram) { const d = M.escaleraEn(x, y), w = ESC; S.push(d === 3 ? { o: [a, b, z], u: [U, 0, 0], v: [0, U, -w], nivel: n } : d === 1 ? { o: [a, b, z - w], u: [U, 0, 0], v: [0, U, w], nivel: n } : d === 2 ? { o: [a, b, z], u: [U, 0, -w], v: [0, U, 0], nivel: n } : { o: [a, b, z - w], u: [U, 0, w], v: [0, U, 0], nivel: n }); ini = x + 1;
        const gi = [0, 2, 3, 0, 1][d], pz = { x: a + 24, y: b + 24, z: z - ESC, r: gi, t: rocaT(M.sueloEn(x, y), n) }; if (deObra(x, y)) L.push({ m: 'peldanos', ...pz }); // la que construye alguien: escalera de piedra con murete; la natural, ladera de tierra con peñascos
        for (const l of [-1, 1]) { const [ox, oy] = gi === 0 ? [l, 0] : gi === 1 ? [0, l] : gi === 2 ? [-l, 0] : [0, -l]; if (!(esRampa(x + ox, y + oy) && M.escaleraEn(x + ox, y + oy) === d)) { if (deObra(x, y)) L.push({ m: l < 0 ? 'murete0' : 'murete1', ...pz }); else for (const f of [0.12, 0.62]) { const q = f + M.azar(x + l, y, 91 + f * 10) * 0.2, lx = gi === 0 ? ox * 27 : gi === 2 ? ox * 27 : (gi === 1 ? -1 : 1) * (24 - q * 48), ly = gi === 0 ? 24 - q * 48 : gi === 2 ? q * 48 - 24 : oy * 27; L.push({ m: 'p_piedras' + (l > 0 === f < 0.5 ? 1 : 0), x: a + 24 + lx, y: b + 24 + ly, z: z - ESC + q * ESC - 3, r: (l + 1 + (f < 0.5 ? 1 : 0)) & 3, t: pz.t }); } } } }
      else if (!llano) { const q = (i: number, j: number): V3 => [a + i * U + dx(ci + i, cj + j), b + j * U + dy(ci + i, cj + j), z + R.z[kk * 4 + j * 2 + i]], p = q(0, 0), c = q(1, 0), d = q(0, 1), e = q(1, 1); S.push({ o: p, u: [c[0] - p[0], c[1] - p[1], c[2] - p[2]], v: [d[0] - p[0], d[1] - p[1], d[2] - p[2]], nivel: n, e: [e[0] - c[0] - d[0] + p[0], e[1] - c[1] - d[1] + p[1], e[2] - c[2] - d[2] + p[2]], nn: [...pend(ci, cj, n), ...pend(ci + 1, cj, n), ...pend(ci, cj + 1, n), ...pend(ci + 1, cj + 1, n)] }); ini = x + 1; }
      else if (corta) { S.push({ o: [X(ini), b, z], u: [(x + 1 - ini) * U, 0, 0], v: [0, U, 0], nivel: n }); ini = x + 1; }
      for (const [r, ddx, ddy, baja] of [[0, 0, 1, 3], [1, -1, 0, 4], [2, 0, -1, 1], [3, 1, 0, 2]]) { // paredes hacia lo que queda más bajo
        const k = M.nivelEn(x + ddx, y + ddy); let m = k; if (esRampa(x + ddx, y + ddy) && k >= n) { if (k > n || ram) continue; m = n - 1; } if (m >= n || (ram && M.escaleraEn(x, y) === baja && m >= n - 1)) continue; const s = M.sueloEn(x, y), g = ESTRATOS.has(s) ? 'e' : COLUMNAS.has(s) ? 'c' : 's', cae = t === T.CASCADA, tin = cae ? 0 : rocaT(s, n), P = { x: a + 24 + ddx * 24, y: b + 24 + ddy * 24, r };
        const [[ai, aj], [bi, bj]] = r === 0 ? [[0, 1], [1, 1]] : r === 1 ? [[0, 0], [0, 1]] : r === 2 ? [[1, 0], [0, 0]] : [[1, 1], [1, 0]], dobla: Puesto['dobla'] = [dx(ci + ai, cj + aj), dy(ci + ai, cj + aj), dx(ci + bi, cj + bj), dy(ci + bi, cj + bj)], pie = Math.max(m, n - 12);
        for (let q = pie; q < n; q++) L.push({ m: cae ? 'cascada' : `pared${g}${q === n - 1 ? 1 : 0}${Math.floor(M.azar(x * 3 + ddx, y * 3 + ddy, 60 + q) * 3)}`, ...P, z: q * ESC, t: tin, dobla });
        const moja = M.esAgua(M.tipoEn(x + ddx, y + ddy)); if (!cae && (moja || [-1, 0, 1].some((i) => [-1, 0, 1].some((j) => M.esAgua(M.tipoEn(x + ddx + i, y + ddy + j)))))) L.push({ m: 'faldon', ...P, z: pie * ESC, t: tin, dobla }); if (!cae && !esRampa(x + ddx, y + ddy) && libre(x + ddx, y + ddy) && M.azar(x * 5 + ddx, y * 5 + ddy, 64) < 0.34) L.push({ m: 'derrubio' + Math.floor(M.azar(x + ddx, y + ddy, 65) * 3), ...P, z: pie * ESC + (moja ? -8 : 2), t: tin }); }
      if (!libre(x, y)) continue; const c = MP.decoEn(x, y), h = M.azar(x, y, 78), h2 = M.azar(x, y, 83), fx = 0.5 + (h - 0.5) * 0.46, fy = 0.5 + (h2 - 0.5) * 0.46, px = a + fx * U, py = b + fy * U, pz = z + (ram ? 0 : enCasilla(R, kk, fx, fy)), giro = Math.floor(M.azar(x, y, 85) * 4), dado = M.azar(x, y, 84), suelto = { x: px, y: py, z: pz, r: giro };
      if (c) { if (c.t) { const t = motor.tinte(...c.t); L.push({ m: c.m + (dado < 0.5 ? 0 : 1), ...suelto, t }); if (c.m.startsWith('a_') && !ram) for (let q = 0, n = ESPESOS.has(M.sueloEn(x, y)) ? 3 : dado < 0.5 ? 1 : 0; q < n; q++) { const ux = q === 2 ? (fx < 0.5 ? 0.92 : 0.08) : 0.12 + 0.76 * M.azar(x, y, 90 + q), uy = q === 2 ? 0.5 : q ? (fy < 0.5 ? 0.9 : 0.1) : (fy < 0.5 ? 0.78 : 0.2); L.push({ m: c.m + '2', x: a + ux * U, y: b + uy * U, z: z + enCasilla(R, kk, ux, uy), r: (giro + q + 1) & 3, t }); } } else if (c.m) L.push({ m: c.m + Math.floor(dado * (c.m === 'secuoya' ? 3 : 4)), ...suelto }); else { const r = motor.lamina(c.s); if (r) { const w = Math.round(r[2] * c.e * 2), al = Math.round(r[3] * c.e * 2); F.push({ x: px, y: py, z: pz, r, ax: w / 2, ay: al > 40 ? 3 : al / 2, w, h: al }); } } continue; }
      if (ram || M.esAgua(t) || M.estaDespejado(x, y) || M.esUrbano(x, y)) continue; const s = M.sueloEn(x, y); let v = M.azar(x, y, 87), puesto = false;
      for (const [m, p] of RAROS[s] ?? []) { if (v < p && [-1, 0, 1].every((i) => [-1, 0, 1].every((j) => M.nivelEn(x + i, y + j) === n && libre(x + i, y + j) && !M.esAgua(M.tipoEn(x + i, y + j))))) { L.push({ m: m + (dado < 0.5 ? 0 : 1), ...suelto, z: pz - 2, t: rocaT(s, n) }); puesto = true; break; } v -= p; }
      if (!puesto && ESPESOS.has(s) && n < 7 && h2 < 0.55 && M.azar(x >> 2, y >> 2, 88) > 0.35) { L.push({ m: 'mata' + (giro & 3), ...suelto }); continue; }
      if (!puesto && VERDES.has(s) && dado < 0.2) { const c = MP.rgbSuelo(s, n).map((q) => Math.min(255, Math.round(q * 0.96 / 8) * 8)), k = '#' + c.map((q) => q.toString(16).padStart(2, '0')).join(''); L.push({ m: 'p_hierba' + (giro & 1), ...suelto, t: motor.tinte(k, k, k) }); } } }
    const pon = (l: Parte[], x: number, y: number, z: number, r: number, marca: number, extra: Partial<Puesto> = {}) => { for (const [m, dx, dy, rr] of l) { const [a, b] = r === 0 ? [dx, dy] : r === 1 ? [-dy, dx] : r === 2 ? [-dx, -dy] : [dy, -dx]; L.push({ m, x: X(x) + a, y: Y(y) + b, z, r: (r + (rr ?? 0)) & 3, marca, ...extra }); } };
    for (const b of eds) { const l = partesDe(b.tipo, era, b.id, b.nivel)!, [w, h] = HU.tam(b), marca = marcas.get(b.id) ?? 0, z = M.nivelEn(b.x, b.y) * ESC + (subidos.has(b.id) ? SOBRE_PLATAFORMA : 0), cxE = b.x + w / 2, cyE = b.y + h / 2, r = b.rot ?? 0; if (b.obra > 0 && b.nivel === 1) { const f = Math.floor(Math.max(0, 1 - b.obra / b.obraTotal) * 8) / 8, [w0, h0] = HU.tam(b, 0); pon([[`obra${w0}${h0}`, 0, 0]], cxE, cyE, z, r, marca); if (f > 0) pon(l, cxE, cyE, z, r, marca, { corte: z + f * Math.max(...l.map((q) => motor.alto(q[0]))) }); } else pon(l, cxE, cyE, z, r, marca); }
    for (const q of sit) { const z = altura(q.x, q.y) - (q.rad ? 0 : 1), t = motor.tinte(...q.t); for (const [m, a, b, h, r] of q.l) L.push({ m, x: X(q.x) + a, y: Y(q.y) + b, z: m === 's_huevo' ? z + 4 : z + (h ?? 0), r: r ?? 0, t, ...(q.corte === undefined || m === 'r_cimiento' ? {} : { corte: z + q.corte }) }); }
    for (const q of rin) L.push({ m: q.clase!, x: X(q.x) + 24, y: Y(q.y) + 24, z: M.nivelEn(q.x, q.y) * ESC, r: q.s & 3 });
    for (const q of mur) { const n = 'mura' + Math.max(1, Math.min(era, 6)), p = { x: X(q.x) + 24, y: Y(q.y) + 24, z: M.nivelEn(q.x, q.y) * ESC }; if (q.puerta && !q.torreon) { L.push({ m: n + 'p', ...p, r: (q.v & 5) && !(q.v & 10) ? 1 : 0 }); continue; } L.push({ m: n + (q.torreon ? 't' : 'c'), ...p, r: 0 }); for (let r = 0; r < 4; r++) if (q.v & (1 << r)) L.push({ m: n + 'b', ...p, r }); }
    if (cast) { const tam = cast.tam ?? cast.nivel, r = rectDeCastillo(cast.x, cast.y, tam); pon(CASTILLO[tam], r.x + r.w / 2, r.y + r.h / 2, M.nivelEn(cast.x, cast.y) * ESC, 0, 249); }
    return motor.hacerTrozo(antes, [0, 0, 0], S, L, F, (((cx * 3 + cy * 5) % 8) + 8) % 8 * 2000);
  }

  /** todo lo construido, pieza a pieza y en casillas del mapa (para las miniaturas de la vista de lejos) */
  function piezas(eds: Ed[], era: number, cast: Castillo | null, mur: Tramo[], sit: Sitio[]): import('./lejos').Pieza[] {
    const L: import('./lejos').Pieza[] = [], pon = (l: Parte[], x: number, y: number, r: number) => { for (const [m, dx, dy, rr] of l) { const [a, b] = r === 0 ? [dx, dy] : r === 1 ? [-dy, dx] : r === 2 ? [-dx, -dy] : [dy, -dx]; L.push({ m, x: x + a / U, y: y + b / U, z: 0, r: (r + (rr ?? 0)) & 3 }); } };
    for (const b of eds) { const l = partesDe(b.tipo, era, b.id, b.nivel); if (!l) continue; const [w, h] = HU.tam(b), [w0, h0] = HU.tam(b, 0); pon(b.obra > 0 && b.nivel === 1 ? [[`obra${w0}${h0}`, 0, 0]] : l, b.x + w / 2, b.y + h / 2, b.rot ?? 0); }
    for (const q of sit) for (const [m, a, b, h, r] of q.l) L.push({ m, x: q.x + a / U, y: q.y + b / U, z: h ?? 0, r: r ?? 0, t: q.t });
    for (const q of mur) { const n = 'mura' + Math.max(1, Math.min(era, 6)), p = { x: q.x + 0.5, y: q.y + 0.5, z: 0 }; if (q.puerta && !q.torreon) { L.push({ m: n + 'p', ...p, r: (q.v & 5) && !(q.v & 10) ? 1 : 0 }); continue; } L.push({ m: n + (q.torreon ? 't' : 'c'), ...p, r: 0 }); for (let r = 0; r < 4; r++) if (q.v & (1 << r)) L.push({ m: n + 'b', ...p, r }); }
    if (cast && castillo3D(cast)) { const tam = cast.tam ?? cast.nivel, r = rectDeCastillo(cast.x, cast.y, tam); pon(CASTILLO[tam], r.x + r.w / 2, r.y + r.h / 2, 0); }
    return L; }
  /** ¿el castillo tiene ya modelo 3D? */
  const castillo3D = (c: Castillo) => c.nivel <= 3 && (c.tam ?? c.nivel) <= 3;
  /** prepara lo que se ve alrededor de (x, y): rehace como mucho unos pocos trozos por fotograma. Devuelve cuántos faltan. */
  function preparar(x: number, y: number, eds: Ed[], era: number, cast: Castillo | null, libre: (x: number, y: number) => boolean, visto: (x: number, y: number) => boolean, dt: number, firmaCalles: string, patios: Rincon[], muros: Tramo[] = [], sitios: Sitio[] = []): number {
    motor.tejadosNevados(era < 6); // la Era Polar va sin nieve en los tejados (pedido del usuario)
    const cx = Math.floor(x / LADO), cy = Math.floor(y / LADO), nuevo: [number, number] = [cx * LADO + LADO / 2, cy * LADO + LADO / 2], ms = performance.now(); let salto = false;
    if (nuevo[0] !== O[0] || nuevo[1] !== O[1]) { salto = Math.hypot(nuevo[0] - O[0], nuevo[1] - O[1]) > 40; O = nuevo; tNieb = -1; }
    if (tNieb < 0 || String(MP.estacionMapa()) !== estacion) { if (estacion && String(MP.estacionMapa()) !== estacion) for (const k of hechos.keys()) sucios.add(k); llenarMapa(); tNieb = 0; }
    if (ms > tNieb) { tNieb = ms + 1000; for (let j = 0; j < 128; j++) for (let i = 0; i < 128; i++) nieb[j * 128 + i] = visto(O[0] - 64 + i, O[1] - 64 + j) ? 255 : 0; motor.ponerNiebla(nieb); }
    marcas = new Map(eds.map((b, n) => [b.id, 10 + (n % 238)])); subidos = new Set(eds.some((b) => b.tipo === PLT.TIPO_PLATAFORMA) ? eds.filter((b) => PLT.plataformaDe(eds, b, HU.tam(b))).map((b) => b.id) : []); const por = new Map<string, Ed[]>(); for (const b of eds) if (partesDe(b.tipo, era, b.id)) { const k = Math.floor((b.x + 1) / LADO) + ',' + Math.floor((b.y + 1) / LADO), l = por.get(k); if (l) l.push(b); else por.set(k, [b]); }
    const falta: { d: number; k: string; a: number; b: number; f: string; l: Ed[]; c: Castillo | null; p: Rincon[]; w: Tramo[]; s: Sitio[] }[] = [], rin = new Map<string, Rincon[]>(); for (const q of patios) if (q.clase) { const k = Math.floor(q.x / LADO) + ',' + Math.floor(q.y / LADO), l = rin.get(k); if (l) l.push(q); else rin.set(k, [q]); }
    libreAhora = libre; const todo = firmaCalles + '|' + patios.length + '|' + (cast ? `${cast.x},${cast.y},${cast.tam ?? cast.nivel}` : '') + eds.map((b) => b.id + ':' + b.x + ',' + b.y + ',' + (b.rot ?? 0)).join(';') + sitios.map((q) => (q.rad ? q.k : '')).join(''); if (todo !== planta) { planta = todo; ocupado.clear(); relieves.clear(); }
    /** qué casillas hay ocupadas en un trozo y alrededor: si cambian, su relieve también */
    const llenas = (a: number, b: number) => { const k = a + ',' + b; let v = ocupado.get(k); if (v === undefined) { v = 7; for (let j = -6; j < LADO + 6; j++) for (let i = -6; i < LADO + 6; i++) if (!libre(a * LADO + i, b * LADO + j)) v = (Math.imul(v, 31) + j * 40 + i) | 0; ocupado.set(k, v); } return v; };
    const mur = new Map<string, Tramo[]>(); for (const q of muros) { const k = Math.floor(q.x / LADO) + ',' + Math.floor(q.y / LADO), l = mur.get(k); if (l) l.push(q); else mur.set(k, [q]); }
    const sis = new Map<string, Sitio[]>(); for (const q of sitios) { const k = Math.floor(q.x / LADO) + ',' + Math.floor(q.y / LADO), l = sis.get(k); if (l) l.push(q); else sis.set(k, [q]); }
    const kc = cast && castillo3D(cast) ? Math.floor(cast.x / LADO) + ',' + Math.floor(cast.y / LADO) : '';
    for (let b = cy - RADIO; b <= cy + RADIO; b++) for (let a = cx - RADIO; a <= cx + RADIO; a++) { const k = a + ',' + b, l = por.get(k) ?? [], c = k === kc ? cast : null, p = rin.get(k) ?? [], w = mur.get(k) ?? [], s = sis.get(k) ?? [], f = l.map((q) => [q.id, q.x, q.y, q.rot ?? 0, (q.nivel > 2 ? 1 : 0) + (subidos.has(q.id) ? 2 : 0), q.obra > 0 && q.nivel === 1 ? Math.floor((1 - q.obra / q.obraTotal) * 8) : 'x', marcas.get(q.id)].join()).join(';') + '|' + era + '|' + (c ? (c.tam ?? c.nivel) : '') + '|' + llenas(a, b) + p.map((q) => q.x * 7 + q.y * 3).join() + '|' + w.map((q) => q.x + '.' + q.y + '.' + q.v + (q.puerta ? 'p' : '') + (q.torreon ? 't' : '')).join() + '|' + s.map((q) => q.k + q.l.length + q.l[0][0] + q.t[0] + q.t[2] + (q.corte ?? '')).join(), h = hechos.get(k); if (!h || h.f !== f || sucios.has(k)) falta.push({ d: (h ? 100 : 0) + Math.hypot((a + 0.5) * LADO - x, (b + 0.5) * LADO - y), k, a, b, f, l, c, p, w, s }); }
    falta.sort((p, q) => p.d - q.d); let n = 0; for (const q of falta) { if (n && performance.now() - ms > (salto ? 200 : 9)) break; n++; sucios.delete(q.k); hechos.set(q.k, { t: hacer(q.a, q.b, q.l, era, q.c, libre, q.p, q.w, q.s, hechos.get(q.k)?.t ?? null), f: q.f, cx: q.a, cy: q.b }); }
    for (const [k, h] of hechos) if (Math.abs(h.cx - cx) > RADIO + 1 || Math.abs(h.cy - cy) > RADIO + 1) { motor.quitarTrozo(h.t); hechos.delete(k); } else h.t.pos = [(h.cx * LADO + LADO / 2 - O[0]) * U, (h.cy * LADO + LADO / 2 - O[1]) * U, 0];
    const z = altura(x, y) + 14; zSuave = salto ? z : zSuave + (z - zSuave) * (1 - Math.exp(-dt * 6)); const [a, b] = local(x, y); motor.cam.foco = [a, b, zSuave]; return falta.length - n;
  }
  /** edificio (id), 'castillo' o null en ese punto de la pantalla */
  const edificioEn = (X: number, Y: number): number | 'castillo' | null => { const m = motor.marcaEn(X, Y); if (m === 249) return 'castillo'; for (const [id, k] of marcas) if (k === m) return id; return null; };
  /** enseña el edificio que se va a colocar, con sus casillas en verde o rojo */
  function fantasma(q: { tipo: string; x: number; y: number; rot: number; mal: boolean; era: number } | null) { if (!q) { motor.ponExtra([]); return; } const r = HU.rectDe(q), l = partesDe(q.tipo, q.era, 0) ?? [], z = M.nivelEn(q.x, q.y) * ESC, [cx, cy] = local(q.x + r.w / 2, q.y + r.h / 2), L: Puesto[] = l.map(([m, dx, dy]) => { const [a, b] = q.rot === 0 ? [dx, dy] : q.rot === 1 ? [-dy, dx] : q.rot === 2 ? [-dx, -dy] : [dy, -dx]; return { m, x: cx + a, y: cy + b, z: z + 1, r: q.rot }; });
    for (const [x, y] of HU.casillas(q)) { const [a, b] = local(x + 0.5, y + 0.5); L.push({ m: q.mal ? 'no' : 'si', x: a, y: b, z: altura(x + 0.5, y + 0.5) + 3, r: 0 }); } motor.ponExtra(L); }
  /** casillas en plano a la altura que toque (ampliar el castillo) */
  const marcar = (l: [x: number, y: number, alto: number, bien: boolean][]) => motor.ponExtra(l.map(([x, y, h, si]) => { const [a, b] = local(x + 0.5, y + 0.5); return { m: si ? 'si' : 'no', x: a, y: b, z: altura(x + 0.5, y + 0.5) + 4 + h, r: 0 }; }));
  /** punto del mundo que hay bajo la pantalla a una altura dada sobre el nivel n del terreno */
  const aAltura = (X: number, Y: number, n: number, h: number): [number, number] => { const [a, b] = motor.enPlano(X, Y, n * ESC + h); return [a / U + O[0], b / U + O[1]]; };
  const elegir = (s: number | 'castillo' | null) => motor.elegir(s === null ? 0 : s === 'castillo' ? 249 : marcas.get(s) ?? 0);
  const sitio = (x: number, y: number): V3 => [...local(x, y), altura(x, y)];
  const ponerCapa = (c: HTMLCanvasElement | null, x: number, y: number, w: number, h: number) => { const [a, b] = local(x, y); motor.ponerCapa(c, a, b, w * U, h * U); };
  return { motor, preparar, calles, piezas, tieneModelo: (tipo: string, era: number) => !!partesDe(tipo, era, 0), aPantalla, aMundo, altura, sitio, edificioEn, fantasma, marcar, aAltura, elegir, castillo3D, ponerCapa, medir: (W: number, H: number) => { if (lienzo.width !== W || lienzo.height !== H) { lienzo.width = W; lienzo.height = H; } } };
}
export type Vista = Awaited<ReturnType<typeof crearVista>>;
