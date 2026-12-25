// v0.99.124 — CIUDADES DE LOS REINOS NPC con edificios propios. Cada imperio y cada reino del Confín tiene su estilo
// (materiales, colores, forma de los tejados y un edificio emblemático) y sus ciudades se trazan solas: castillo o torre
// del señor, muralla con torres y puerta, plaza, taberna, mercado, casas y puerto si están en la costa. Son decorado: no
// bloquean el paso (las batallas y guarniciones de historia ocurren fuera de las murallas). Lógica pura (dibujo: render/).

export type Tejado = 'pico' | 'cupula' | 'plano' | 'pagoda' | 'tienda' | 'espinas' | 'chimenea' | 'engranaje' | 'cristal';
export type Firma = 'nido' | 'hoguera' | 'pararrayos' | 'torre_blanca' | 'capilla' | 'lonja' | 'fabrica' | 'faro' | 'pagoda'
  | 'engranaje' | 'aguja' | 'pozo_brea' | 'aguila' | 'reloj'
  | 'trono_hielo' | 'colmillos' | 'circulo_aurora' | 'totem_lobo' // v0.99.150: reinos del hielo
  | 'hormiguero'; // v0.99.327: Gran Imperio Topo (Z5, bajo tierra)
export interface Estilo {
  /** paredes (y su luz), tejado (y su luz), madera/puertas, adorno (estandartes, ribetes) */
  muro: string; muroL: string; techo: string; techoL: string; madera: string; adorno: string;
  tejado: Tejado; firma: Firma; nombreFirma: string;
  /** muralla de piedra o empalizada de troncos */
  empalizada?: boolean;
  /** clave de su ciudad propia en 3D (src/tres/ciudades.ts): casas, torres, castillo, muralla y firma, todo con forma suya (`tejado` y `empalizada` son ya solo del dibujo en 2D) */
  propio: string;
  /** color del tejado en 3D, si la mezcla de `techo` y `techoL` no da un color limpio */
  techo3?: string;
  /** igual con el adorno (el oro claro sale limón en superficies grandes) */
  adorno3?: string;
}
export const ESTILOS: Record<string, Estilo> = {
  draconis: { muro: '#4a2a26', muroL: '#6a3a32', techo: '#2a1414', techoL: '#8a2a1e', madera: '#2a1410', adorno: '#b8322e', tejado: 'espinas', firma: 'nido', nombreFirma: 'Nido del Dragón', propio: 'draconis' },
  ceniza: { muro: '#3a2e26', muroL: '#5a4a3e', techo: '#2a2420', techoL: '#6a5a4a', madera: '#3a2418', adorno: '#ff6a2a', tejado: 'tienda', firma: 'hoguera', nombreFirma: 'Hoguera del Clan', empalizada: true, propio: 'clanes' },
  tormenta: { muro: '#3a4252', muroL: '#5a667a', techo: '#1e2a4a', techoL: '#3a5a8a', madera: '#2a2422', adorno: '#f2e040', tejado: 'pico', firma: 'pararrayos', nombreFirma: 'Torre Pararrayos', propio: 'tormenta' },
  marfil: { muro: '#e8e4d8', muroL: '#ffffff', techo: '#c8a040', techoL: '#f2d070', madera: '#8a6a3a', adorno: '#c8a040', tejado: 'cupula', firma: 'torre_blanca', nombreFirma: 'La Torre Blanca', propio: 'marfil', techo3: '#c49a50', adorno3: '#b98a3c' },
  escudo: { muro: '#7a8292', muroL: '#a8b0c0', techo: '#2a4a8a', techoL: '#4a6ab0', madera: '#4a3a2a', adorno: '#3a5aa8', tejado: 'pico', firma: 'capilla', nombreFirma: 'Capilla del Juramento', propio: 'escudo' },
  ambar: { muro: '#d8b880', muroL: '#f0d8a8', techo: '#a8402a', techoL: '#d0603a', madera: '#6a3a1a', adorno: '#f2c230', tejado: 'pico', firma: 'lonja', nombreFirma: 'Lonja del Ámbar', propio: 'ambar', adorno3: '#cf9038' },
  vapor: { muro: '#8a3a2a', muroL: '#b05a3e', techo: '#3a3a42', techoL: '#5a5a62', madera: '#3a2a22', adorno: '#c8963a', tejado: 'chimenea', firma: 'fabrica', nombreFirma: 'Gran Fábrica', propio: 'vapor' },
  sal: { muro: '#eef4f4', muroL: '#ffffff', techo: '#c8d8dc', techoL: '#e8f0f0', madera: '#3a6a8a', adorno: '#3a6a8a', tejado: 'plano', firma: 'faro', nombreFirma: 'Faro de la Sal', propio: 'sal' },
  jade: { muro: '#e8d8b0', muroL: '#f8ecc8', techo: '#2a6a4a', techoL: '#4a9a6a', madera: '#a8302a', adorno: '#7ae8a8', tejado: 'pagoda', firma: 'pagoda', nombreFirma: 'Pagoda de Jade', propio: 'jade' },
  'reino:laton': { muro: '#6a5a42', muroL: '#8a765a', techo: '#a87a2a', techoL: '#e8b850', madera: '#3a2a1a', adorno: '#c8963a', tejado: 'engranaje', firma: 'engranaje', nombreFirma: 'El Gran Engranaje', propio: 'laton' },
  'reino:eter': { muro: '#3a2e5a', muroL: '#5a4a8a', techo: '#6a4aa8', techoL: '#bfa8ff', madera: '#2a1e3a', adorno: '#bfa8ff', tejado: 'cristal', firma: 'aguja', nombreFirma: 'Aguja del Velo', propio: 'eter' },
  'reino:brea': { muro: '#3a3a30', muroL: '#5a5a48', techo: '#1a1a14', techoL: '#3a3a2a', madera: '#2a2218', adorno: '#ff9a3c', tejado: 'plano', firma: 'pozo_brea', nombreFirma: 'Torre de Perforación', propio: 'brea' },
  'reino:ceniza': { muro: '#5a524a', muroL: '#7a7068', techo: '#6a2a1e', techoL: '#b8452e', madera: '#3a2a22', adorno: '#b8452e', tejado: 'plano', firma: 'aguila', nombreFirma: 'Estandarte de la Legión', empalizada: true, propio: 'ceniza' },
  'reino:corona': { muro: '#e8e0d0', muroL: '#ffffff', techo: '#6a4a8a', techoL: '#e8d080', madera: '#4a3a5a', adorno: '#e8d080', tejado: 'cupula', firma: 'reloj', nombreFirma: 'El Gran Reloj', propio: 'corona', techo3: '#7a52a6', adorno3: '#d0a040' },
  // v0.99.150: reinos del hielo (Z4)
  'hielo:escarcha': { muro: '#d8e8f4', muroL: '#ffffff', techo: '#5a8ab0', techoL: '#9ad8ff', madera: '#3a4a5a', adorno: '#9ad8ff', tejado: 'cristal', firma: 'trono_hielo', nombreFirma: 'Trono de Hielo', propio: 'escarcha' },
  'hielo:mamut': { muro: '#6a4a2a', muroL: '#8a6a4a', techo: '#e8dcc0', techoL: '#ffffff', madera: '#4a3220', adorno: '#c8a878', tejado: 'tienda', firma: 'colmillos', nombreFirma: 'Arco de Colmillos', empalizada: true, propio: 'mamut' },
  'hielo:aurora': { muro: '#e8f0f0', muroL: '#ffffff', techo: '#2a6a5a', techoL: '#7affc8', madera: '#1a3a4a', adorno: '#7affc8', tejado: 'cupula', firma: 'circulo_aurora', nombreFirma: 'Círculo de la Aurora', propio: 'aurora' },
  // v0.99.327: Gran Imperio Topo: muros de tierra apisonada, cúpulas de hormiguero y adornos de ámbar
  topo: { muro: '#6a4a32', muroL: '#8a6446', techo: '#4a3022', techoL: '#a8743e', madera: '#2a1c14', adorno: '#e8a23a', tejado: 'cupula', firma: 'hormiguero', nombreFirma: 'Gran Hormiguero del Emperador', propio: 'topo', techo3: '#a04a38' },
  'hielo:colmillo': { muro: '#5a626a', muroL: '#7a828a', techo: '#c8d0d8', techoL: '#ffffff', madera: '#3a3a3a', adorno: '#c8d0d8', tejado: 'espinas', firma: 'totem_lobo', nombreFirma: 'Tótem del Lobo', empalizada: true, propio: 'colmillo' }
};
export const estiloDe = (f: string): Estilo => ESTILOS[f] ?? ESTILOS.escudo;

export type TipoPieza = 'castillo' | 'torreon' | 'torre' | 'muralla' | 'puerta' | 'casa' | 'plaza' | 'taberna' | 'mercado' | 'firma' | 'puerto' | 'barco' | 'arbol' | 'pozo' | 'molino' | 'almiar' | 'templo';
/** Una pieza: posición (casillas, desde la casilla central de la ciudad) del pie de su dibujo, y variante.
 *  `v` en murallas (v0.99.131): máscara de vecinos — bits 1/2/4/8 muralla al N/E/S/O, 16/32/64/128 fuera de la ciudad al N/E/S/O,
 *  256/512/1024/2048 muralla en diagonal NE/SE/SO/NO (sin vecino recto entre medias). En casas, el modelo (0-4). */
export interface Pieza { t: TipoPieza; x: number; y: number; v: number }
export type Rango = 'capital' | 'ciudad' | 'aldea' | 'puesto';
/** v0.99.127: radio de la muralla según el rango (más grandes que antes; las batallas de historia ocurren fuera). */
export const RADIO: Record<Rango, number> = { capital: 15, ciudad: 11, aldea: 8, puesto: 0 };
/** Suelo pintado bajo los edificios: calles, plaza, muelles, canales, huertos y campos. */
export type Suelo = 'calle' | 'plaza' | 'muelle' | 'canal' | 'puente' | 'huerto' | 'campo' | 'camino' | 'patio' | 'foso';
/** `v` en campos (v0.99.131): 0 trigo, 1 verde, 2 arado, 3 viña, 4 flores */
export interface Baldosa { x: number; y: number; s: Suelo; v?: number }
/** v0.99.131: hasta dónde llegan los campos de una ciudad, contado desde su muralla (zona protegida). */
export const ALREDEDOR = 13;
/** Radio de la zona de una ciudad NPC (muralla + arrabales + campos): ahí no se funda ni se construye. */
export const zona = (rango: Rango) => (rango === 'puesto' ? 6 : RADIO[rango] + ALREDEDOR);
export interface Ciudad { R: number; piezas: Pieza[]; suelo: Baldosa[]; traza: Traza; forma: Forma; costa: boolean;
  /** v0.99.129: guardias de las puertas (posición del pie) */
  guardias: { x: number; y: number }[] }
/** Trazado de las calles: rejilla romana, calles orgánicas, anillos y radios, canales o rejilla industrial. */
export type Traza = 'romano' | 'organico' | 'radial' | 'canales' | 'industrial';
/** Forma de la muralla. */
export type Forma = 'circulo' | 'octogono' | 'irregular' | 'rect' | 'estrella';
export const TRAZAS: Record<string, [Traza, Forma]> = {
  draconis: ['organico', 'irregular'], ceniza: ['organico', 'irregular'], tormenta: ['organico', 'octogono'], marfil: ['romano', 'octogono'],
  escudo: ['romano', 'rect'], ambar: ['canales', 'irregular'], vapor: ['industrial', 'estrella'], sal: ['canales', 'circulo'], jade: ['radial', 'circulo'],
  'reino:laton': ['industrial', 'rect'], 'reino:eter': ['radial', 'estrella'], 'reino:brea': ['organico', 'irregular'], 'reino:ceniza': ['romano', 'rect'], 'reino:corona': ['radial', 'octogono'], topo: ['radial', 'circulo'],
  'hielo:escarcha': ['radial', 'estrella'], 'hielo:mamut': ['organico', 'circulo'], 'hielo:aurora': ['radial', 'circulo'], 'hielo:colmillo': ['organico', 'irregular'], // v0.99.150
};
/** Qué hay en cada casilla alrededor de la ciudad (coordenadas relativas a su casilla central). */
export type Terreno = (x: number, y: number) => 'tierra' | 'agua' | 'roca';

function azar(semilla: number) { let a = semilla >>> 0 || 1; return () => { a ^= a << 13; a ^= a >>> 17; a ^= a << 5; return ((a >>> 0) % 10000) / 10000; }; }

/** Genera una ciudad entera: muralla que sigue el terreno, calles según su trazado, edificios a lo largo de las calles,
 *  puertas, puerto con muelles si toca el agua, y campos fuera. */
/** v0.99.194: `radio` cambia el tamaño (las ciudades de los reinos del hielo son el doble de grandes); más torres, calles y campos en proporción. */
export function ciudad(rango: Rango, semilla: number, f: string, terreno: Terreno = () => 'tierra', radio?: number): Ciudad {
  const r = azar(semilla), piezas: Pieza[] = [], suelo: Baldosa[] = [];
  let [traza, forma] = TRAZAS[f] ?? ['organico', 'irregular'];
  if (rango === 'aldea') { if (traza !== 'romano' && traza !== 'radial') traza = 'organico'; if (r() < 0.6) forma = r() < 0.5 ? 'irregular' : 'circulo'; }
  else if (r() < 0.25) forma = (['irregular', 'octogono', 'circulo'] as Forma[])[Math.floor(r() * 3)];
  if (rango === 'puesto') {
    piezas.push({ t: 'torre', x: 0.5, y: 1, v: 0 }, { t: 'casa', x: -1.5, y: 2.5, v: 0 }, { t: 'casa', x: 2.5, y: 2.2, v: 1 });
    for (let k = -3; k <= 3; k++) suelo.push({ x: k, y: 3, s: 'camino' });
    return { R: 0, piezas, suelo, traza, forma, costa: false, guardias: [] };
  }
  const R = radio ?? RADIO[rango], ESC = R / RADIO[rango], N = R + 9, W = 2 * N + 1, id = (x: number, y: number) => (y + N) * W + (x + N);
  const en = (x: number, y: number) => x >= -N && x <= N && y >= -N && y <= N;
  // forma de la muralla
  const armon = [r() * 6.28, r() * 6.28, r() * 6.28];
  const rho = (a: number) => {
    switch (forma) {
      case 'circulo': return R;
      case 'octogono': { const s = Math.PI / 8, m = ((a % (Math.PI / 4)) + Math.PI / 4) % (Math.PI / 4); return R * Math.cos(s) / Math.cos(m - s); }
      case 'rect': return Math.min(R / Math.max(Math.abs(Math.cos(a)), 1e-6) * 0.92, R * 0.8 / Math.max(Math.abs(Math.sin(a)), 1e-6));
      case 'estrella': return R * (0.86 + 0.12 * Math.cos(5 * a + armon[0]));
      default: return R * (0.84 + 0.1 * Math.sin(2 * a + armon[0]) + 0.06 * Math.sin(3 * a + armon[1]) + 0.04 * Math.sin(5 * a + armon[2]));
    }
  };
  const T = new Array<string>(W * W);
  for (let y = -N; y <= N; y++) for (let x = -N; x <= N; x++) T[id(x, y)] = terreno(x, y);
  const tierra = (x: number, y: number) => en(x, y) && T[id(x, y)] === 'tierra';
  // dentro: casillas de tierra dentro de la forma, conectadas con el centro
  const dentro = new Uint8Array(W * W);
  { const cand = (x: number, y: number) => en(x, y) && Math.hypot(x, y) <= rho(Math.atan2(y, x)) && (tierra(x, y) || (x === 0 && y === 0));
    const pila = [[0, 0]];
    while (pila.length) { const [x, y] = pila.pop()!; if (!cand(x, y) || dentro[id(x, y)]) continue; dentro[id(x, y)] = 1; pila.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); } }
  const esDentro = (x: number, y: number) => en(x, y) && dentro[id(x, y)] === 1;
  const muro = new Uint8Array(W * W);
  for (let y = -N; y <= N; y++) for (let x = -N; x <= N; x++) if (esDentro(x, y) && (!esDentro(x + 1, y) || !esDentro(x - 1, y) || !esDentro(x, y + 1) || !esDentro(x, y - 1))) muro[id(x, y)] = 1;
  const interior = (x: number, y: number) => esDentro(x, y) && !muro[id(x, y)];
  // zonas reservadas: castillo (al norte del centro) y plaza
  const grande = rango === 'capital', occ = new Uint8Array(W * W), calle = new Uint8Array(W * W); // calle: 1 calle, 2 plaza, 3 canal, 4 puente
  const reservar = (x0: number, y0: number, x1: number, y1: number) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (en(x, y)) occ[id(x, y)] = 1; };
  if (grande) reservar(-3, -5, 3, 0); else reservar(-1, -3, 1, 0);
  piezas.push({ t: grande ? 'castillo' : 'torreon', x: 0.5, y: 1, v: 0 });
  for (let y = 1; y <= 3; y++) for (let x = -2; x <= 2; x++) if (interior(x, y)) { calle[id(x, y)] = 2; occ[id(x, y)] = 1; }
  piezas.push({ t: 'plaza', x: 0.5, y: 3.4, v: 0 });
  const pon = (x: number, y: number, v = 1) => { if (interior(x, y) && !occ[id(x, y)] && !calle[id(x, y)]) calle[id(x, y)] = v; };
  // puertas (ángulos) y calles según el trazado
  const puertas: number[] = [];
  const linea = (x0: number, y0: number, x1: number, y1: number, v = 1, ancho = 0) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let k = 0; k <= n; k++) { const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n); pon(x, y, v); if (ancho) { pon(x + 1, y, v); pon(x, y + 1, v); } } };
  const hastaMuro = (a: number) => { let x = 0, y = 0; for (let d = 0; d < N; d += 0.5) { const qx = Math.round(Math.cos(a) * d), qy = Math.round(Math.sin(a) * d); if (!esDentro(qx, qy)) break; x = qx; y = qy; } return [x, y]; };
  const meandro = (x0: number, y0: number, x1: number, y1: number) => {
    let x = x0, y = y0;
    for (let k = 0; k < 4 * N && (x !== x1 || y !== y1); k++) {
      pon(x, y);
      const dx = Math.sign(x1 - x), dy = Math.sign(y1 - y);
      if (r() < 0.25) { if (r() < 0.5 && dx) x += dx; else if (dy) y += dy; else x += dx; }
      else if (Math.abs(x1 - x) > Math.abs(y1 - y) ? r() < 0.75 : r() < 0.25) x += dx || (r() < 0.5 ? 1 : -1); else y += dy || 0;
      if (r() < 0.12) { const s = r() < 0.5 ? 1 : -1; if (Math.abs(x1 - x) > Math.abs(y1 - y)) y += s; else x += s; }
    }
    pon(x1, y1);
  };
  if (traza === 'romano' || traza === 'canales' || traza === 'industrial') {
    puertas.push(Math.PI / 2, -Math.PI / 2, 0, Math.PI);
    const paso = traza === 'romano' ? 5 : traza === 'canales' ? 5 : 0;
    const cols: number[] = [], filas: number[] = [];
    if (traza === 'industrial') { for (let x = 3 + Math.floor(r() * 2); x <= N; x += 4 + Math.floor(r() * 3)) cols.push(x, -x - Math.floor(r() * 2)); for (let y = 5 + Math.floor(r() * 2); y <= N; y += 4 + Math.floor(r() * 3)) filas.push(y, -y - 2); }
    else { for (let x = paso; x <= N; x += paso) cols.push(x, -x); for (let y = 4 + paso; y <= N; y += paso) filas.push(y); for (let y = -6; y >= -N; y -= paso) filas.push(y); }
    for (let x = -N; x <= N; x++) { pon(x, 4); if (traza !== 'canales') pon(x, 5); } // decumano (doble)
    for (let y = -N; y <= N; y++) { pon(0, y); pon(1, y); } // cardo (doble)
    for (const c of cols) for (let y = -N; y <= N; y++) pon(c, y);
    filas.forEach((fy, k) => { for (let x = -N; x <= N; x++) { if (traza === 'canales' && k % 2 === 0) { if (interior(x, fy) && !occ[id(x, fy)]) calle[id(x, fy)] = calle[id(x, fy)] === 1 ? 4 : calle[id(x, fy)] || 3; } else pon(x, fy); } });
    if (traza === 'canales') for (const c of cols) for (const [k, fy] of filas.entries()) if (k % 2 === 0 && interior(c, fy)) calle[id(c, fy)] = 4;
  } else if (traza === 'radial') {
    const rayos = grande ? 8 : 6, a0 = Math.PI / 2;
    for (let k = 0; k < rayos; k++) { const a = a0 + k * Math.PI * 2 / rayos, [x1, y1] = hastaMuro(a); linea(0, 2, x1, y1, 1, k % 2 ? 0 : 1); if (k % 2 === 0) puertas.push(a); }
    for (const fr of [0.45, 0.75]) for (let y = -N; y <= N; y++) for (let x = -N; x <= N; x++) { const d = Math.hypot(x, y - 1); if (Math.abs(d - fr * rho(Math.atan2(y, x))) < 0.55) pon(x, y); }
  } else {
    const n = grande ? 4 : 3, base = Math.PI / 2 + (r() - 0.5) * 0.6;
    for (let k = 0; k < n; k++) puertas.push(base + k * Math.PI * 2 / n + (r() - 0.5) * 0.5);
    for (const a of puertas) { const [x1, y1] = hastaMuro(a); meandro(0, 3, x1, y1); }
    for (let k = 0; k < Math.round((grande ? 7 : 4) * ESC); k++) { const a = r() * 6.28, d = R * (0.3 + r() * 0.5), [x1, y1] = [Math.round(Math.cos(a) * d), Math.round(Math.sin(a) * d)]; if (interior(x1, y1)) meandro(x1, y1, Math.round(x1 * 0.4), Math.round(y1 * 0.4) + 2); }
  }
  // puertas: hueco en la muralla y camino hacia fuera
  const huecos: { x: number; y: number; h: boolean }[] = [], caminoFuera: [number, number, number][] = [], guardias: { x: number; y: number }[] = [];
  for (const a0 of puertas) {
    let gx = 0, gy = 0, ok = false, a = a0;
    // v0.99.131: la puerta se abre a tierra firme (si da al agua o a la roca, se corre un poco por la muralla o no se abre)
    for (const da of [0, 0.25, -0.25, 0.5, -0.5]) {
      a = a0 + da; ok = false;
      for (let d = 0; d < N; d += 0.5) { const qx = Math.round(Math.cos(a) * d), qy = Math.round(Math.sin(a) * d); if (en(qx, qy) && muro[id(qx, qy)]) { gx = qx; gy = qy; ok = true; break; } if (!esDentro(qx, qy)) break; }
      if (ok) for (let d = 1; d <= 3 && ok; d++) { const x = Math.round(gx + Math.cos(a) * d), y = Math.round(gy + Math.sin(a) * d); if (!esDentro(x, y) && !tierra(x, y)) ok = false; }
      if (ok) break;
    }
    if (!ok || huecos.some((h) => Math.hypot(h.x - gx, h.y - gy) < 4)) continue;
    const h = Math.abs(Math.sin(a)) > 0.7;
    for (let k = -1; k <= 1; k++) { const x = gx + (h ? k : 0), y = gy + (h ? 0 : k); if (en(x, y)) { muro[id(x, y)] = 0; if (esDentro(x, y)) calle[id(x, y)] = calle[id(x, y)] || 1; } }
    huecos.push({ x: gx, y: gy, h });
    const largo = rango === 'aldea' ? 5 : 9;
    for (let d = 1; d <= largo; d++) { const x = Math.round(gx + Math.cos(a) * d), y = Math.round(gy + Math.sin(a) * d); if (!tierra(x, y) || esDentro(x, y)) break; suelo.push({ x, y, s: 'camino' }); caminoFuera.push([x, y, a]); }
    const o = h ? [1.5, 0] : [0, 1.5]; guardias.push({ x: gx + 0.5 + Math.cos(a) * 1.4 + o[0], y: gy + 1 + Math.sin(a) * 1.4 + o[1] }, { x: gx + 0.5 + Math.cos(a) * 1.4 - o[0], y: gy + 1 + Math.sin(a) * 1.4 - o[1] });
  }
  // puerto: tramo de muralla junto al agua
  let costa = false;
  { let mejor: { x: number; y: number; dx: number; dy: number; n: number; a0: number; agua: number } | null = null;
    for (let y = -N; y <= N; y++) for (let x = -N; x <= N; x++) {
      if (!muro[id(x, y)]) continue;
      for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
        let a0 = 0; for (let k = 1; k <= 5; k++) { if (!en(x + dx * k, y + dy * k)) break; const t = T[id(x + dx * k, y + dy * k)]; if (t === 'agua') { a0 = k; break; } if (t === 'roca' || esDentro(x + dx * k, y + dy * k)) break; }
        if (!a0) continue;
        let n = 0; for (let k = a0; k < a0 + 6; k++) if (en(x + dx * k, y + dy * k) && T[id(x + dx * k, y + dy * k)] === 'agua') n++; else break;
        const nota = n * 2 - a0;
        if (n >= 3 && (!mejor || nota > mejor.n)) mejor = { x, y, dx, dy, n: nota, a0, agua: n };
      }
    }
    if (mejor) {
      costa = true; const { x, y, dx, dy, a0, agua } = mejor, px = -dy, py = dx, n = a0 - 1 + agua; // perpendicular
      for (let k = -1; k <= 1; k++) if (en(x + px * k, y + py * k)) { muro[id(x + px * k, y + py * k)] = 0; if (esDentro(x + px * k, y + py * k)) calle[id(x + px * k, y + py * k)] = 1; }
      const largo = Math.min(n, a0 + 5);
      for (let k = 1; k <= largo; k++) suelo.push({ x: x + dx * k, y: y + dy * k, s: k < a0 ? 'camino' : 'muelle' });
      const fx = x + dx * largo, fy = y + dy * largo;
      for (const s of [-2, -1, 1, 2]) if (en(fx + px * s, fy + py * s) && T[id(fx + px * s, fy + py * s)] === 'agua') suelo.push({ x: fx + px * s, y: fy + py * s, s: 'muelle' });
      for (const s of [-2, 2]) { const bx = x + dx * (a0 + 2) + px * s, by = y + dy * (a0 + 2) + py * s; if (en(bx, by) && T[id(bx, by)] === 'agua') piezas.push({ t: 'barco', x: bx + 0.5, y: by + 1, v: s > 0 ? 1 : 0 }); }
      // almacén con grúa, por dentro, junto al hueco
      const ax = x - dx * 3, ay = y - dy * 3;
      if (interior(ax, ay)) { for (let yy = ay - 1; yy <= ay; yy++) for (let xx = ax - 1; xx <= ax + 2; xx++) if (en(xx, yy)) occ[id(xx, yy)] = 1; piezas.push({ t: 'puerto', x: ax + 1, y: ay + 1, v: 0 }); }
      meandro(x - dx, y - dy, 0, 4);
    }
  }
  // la muralla: tramos y torres
  const muros: [number, number][] = [];
  for (let y = -N; y <= N; y++) for (let x = -N; x <= N; x++) if (muro[id(x, y)]) muros.push([x, y]);
  const nTorres = Math.round((grande ? 12 : rango === 'ciudad' ? 9 : 6) * ESC), torresEn = new Set<string>();
  for (let k = 0; k < nTorres; k++) { const a = k * Math.PI * 2 / nTorres + armon[0] * 0.1; let best: [number, number] | null = null, bd = 9; for (const [x, y] of muros) { const d = Math.abs(((Math.atan2(y, x) - a + 9.42) % 6.283) - 3.14); if (d < bd) { bd = d; best = [x, y]; } } if (best && bd < 0.5) torresEn.add(best.join(',')); }
  for (const h of huecos) if (!h.h) { torresEn.add(`${h.x},${h.y - 2}`); torresEn.add(`${h.x},${h.y + 2}`); }
  for (const [x, y] of muros) {
    if (torresEn.has(`${x},${y}`)) { piezas.push({ t: 'torre', x: x + 0.5, y: y + 1, v: grande ? 0 : 1 }); continue; }
    const m = (dx: number, dy: number) => en(x + dx, y + dy) && muro[id(x + dx, y + dy)] === 1, fu = (dx: number, dy: number) => !esDentro(x + dx, y + dy);
    let v = (m(0, -1) ? 1 : 0) | (m(1, 0) ? 2 : 0) | (m(0, 1) ? 4 : 0) | (m(-1, 0) ? 8 : 0) | (fu(0, -1) ? 16 : 0) | (fu(1, 0) ? 32 : 0) | (fu(0, 1) ? 64 : 0) | (fu(-1, 0) ? 128 : 0);
    if (m(1, -1) && !m(0, -1) && !m(1, 0)) v |= 256; if (m(1, 1) && !m(0, 1) && !m(1, 0)) v |= 512;
    if (m(-1, 1) && !m(0, 1) && !m(-1, 0)) v |= 1024; if (m(-1, -1) && !m(0, -1) && !m(-1, 0)) v |= 2048;
    piezas.push({ t: 'muralla', x: x + 0.5, y: y + 1, v });
  }
  for (const h of huecos) if (h.h) piezas.push({ t: 'puerta', x: h.x + 0.5, y: h.y + 1, v: 0 });
  // v0.99.131: foso alrededor de la muralla de las capitales (y de algunas ciudades), cortado por los caminos de las puertas
  const fuera = new Set<string>(suelo.map((b) => `${b.x},${b.y}`));
  if (grande || (rango === 'ciudad' && r() < 0.5)) for (let y = -N; y <= N; y++) for (let x = -N; x <= N; x++) {
    if (esDentro(x, y) || !tierra(x, y) || fuera.has(`${x},${y}`)) continue;
    if (!([[1, 0], [-1, 0], [0, 1], [0, -1]] as const).some(([dx, dy]) => en(x + dx, y + dy) && muro[id(x + dx, y + dy)])) continue;
    if (huecos.some((h) => Math.abs(h.x - x) <= 2 && Math.abs(h.y - y) <= 2)) continue;
    fuera.add(`${x},${y}`); suelo.push({ x, y, s: 'foso' });
  }
  // edificios: primero los especiales junto a la plaza, luego casas a lo largo de las calles
  const libre = (x0: number, y0: number, w: number, hh: number) => { for (let y = y0; y < y0 + hh; y++) for (let x = x0; x < x0 + w; x++) if (!interior(x, y) || occ[id(x, y)] || calle[id(x, y)]) return false; return true; };
  const ocupar = (x0: number, y0: number, w: number, hh: number) => { for (let y = y0; y < y0 + hh; y++) for (let x = x0; x < x0 + w; x++) occ[id(x, y)] = 1; };
  const junto = (x0: number, y0: number, w: number, hh: number) => { for (let x = x0; x < x0 + w; x++) { if (en(x, y0 + hh) && calle[id(x, y0 + hh)]) return 2; if (en(x, y0 - 1) && calle[id(x, y0 - 1)]) return 1; } for (let y = y0; y < y0 + hh; y++) if ((en(x0 - 1, y) && calle[id(x0 - 1, y)]) || (en(x0 + w, y) && calle[id(x0 + w, y)])) return 1; return 0; };
  const especial = (t: TipoPieza, w: number, hh: number, cerca: [number, number]) => {
    let mejor: [number, number] | null = null, md = 1e9;
    const clave = ['taberna', 'mercado', 'templo'].includes(t) && !piezas.some((q) => q.t === t); // las que usan las historias
    // v0.99.408: en las aldeas apretadas no cabía y la historia se quedaba sin taberna: se conforma con menos sitio y, si no hay calle, con cualquier hueco
    for (const [an, al, calleja] of [[w, hh, true], [2, 2, true], [w, hh, false], [2, 2, false], [1, 1, false]] as const) {
    if (mejor || (!clave && !(an === w && al === hh && calleja))) break; w = an; hh = al;
    for (let y = -N; y <= N; y++) for (let x = -N; x <= N; x++) { if (!libre(x, y, w, hh) || (calleja && !junto(x, y, w, hh))) continue; const d = Math.hypot(x + w / 2 - cerca[0], y + hh - cerca[1]); if (d < md) { md = d; mejor = [x, y]; } }
    }
    if (!mejor && clave) { piezas.push({ t, x: cerca[0] < 0 ? -1.5 : 2.5, y: 3, v: 0 }); return; } // ni un hueco: a un lado de la plaza
    if (mejor) { ocupar(mejor[0], mejor[1], w, hh); piezas.push({ t, x: mejor[0] + w / 2, y: mejor[1] + hh, v: 0 }); }
  };
  especial('taberna', 3, 2, [-4, 4]);
  if (rango !== 'aldea') especial('mercado', 3, 2, [4, 4]);
  if (grande) especial('firma', 3, 3, [r() < 0.5 ? -6 : 6, -3]);
  if (rango !== 'aldea') especial('templo', 3, 3, [0, -8]); // v0.99.135: se puede entrar (ofrendas)
  if (ESC >= 1.6) { // v0.99.194: ciudades dobles: torreones de guardia en los barrios, más tabernas, mercados y templos
    const q = (f: number) => Math.round(R * f);
    especial('torreon', 3, 4, [q(0.55), -q(0.25)]); especial('torreon', 3, 4, [-q(0.55), -q(0.25)]);
    especial('taberna', 3, 2, [q(0.45), q(0.5)]); especial('mercado', 3, 2, [-q(0.45), q(0.5)]); especial('templo', 3, 3, [0, q(0.6)]);
  }
  /** Barrios: casas grandes (dos plantas) junto al castillo, humildes junto a la muralla. */
  const modelo = (x: number, y: number) => { const d = Math.hypot(x, y) / R; return d < 0.45 ? (r() < 0.65 ? 3 : 1) : d > 0.72 ? (r() < 0.5 ? 0 : 2) : Math.floor(r() * 4); };
  const anclas: [number, number][] = [];
  for (let y = -N; y <= N; y++) for (let x = -N; x <= N; x++) if (interior(x, y)) anclas.push([x, y]);
  for (let k = anclas.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [anclas[k], anclas[j]] = [anclas[j], anclas[k]]; }
  for (const pasada of [2, 1, 0]) for (const [x, y] of anclas) {
    if (!libre(x, y, 2, 2)) continue;
    const j = junto(x, y, 2, 2);
    if (pasada === 2 ? j !== 2 : pasada === 1 ? j !== 1 : j !== 0) continue;
    if (pasada === 0 && (rango === 'aldea' || r() < 0.25)) { for (let yy = y; yy < y + 2; yy++) for (let xx = x; xx < x + 2; xx++) { occ[id(xx, yy)] = 1; suelo.push({ x: xx, y: yy, s: 'huerto' }); } continue; }
    ocupar(x, y, 2, 2); piezas.push({ t: 'casa', x: x + 1, y: y + 2, v: modelo(x + 1, y + 1) });
  }
  // casas estrechas (una casilla de ancho) en los huecos que quedan junto a las calles
  if (rango !== 'aldea') for (const [x, y] of anclas) if (libre(x, y, 1, 2) && junto(x, y, 1, 2)) { ocupar(x, y, 1, 2); piezas.push({ t: 'casa', x: x + 0.5, y: y + 2, v: 4 }); }
  // arrabales: casas humildes fuera de la muralla, a los lados de los caminos que salen de las puertas
  for (const b of suelo) fuera.add(`${b.x},${b.y}`);
  for (const [cx, cy, a] of caminoFuera) {
    if (Math.hypot(cx, cy) < rho(a) + 3 || r() < (rango === 'aldea' ? 0.6 : 0.2)) continue;
    for (const lado of [-1, 1]) for (const lejos of [2, 4]) { // v0.99.131: dos hileras de casas a cada lado del camino
      if (lejos === 4 && (rango !== 'capital' || r() < 0.5)) continue;
      const px = Math.round(cx + Math.cos(a + Math.PI / 2) * lejos * lado), py = Math.round(cy + Math.sin(a + Math.PI / 2) * lejos * lado);
      let ok = true; for (let yy = py - 1; yy <= py; yy++) for (let xx = px - 1; xx <= px; xx++) if (!tierra(xx, yy) || esDentro(xx, yy) || fuera.has(`${xx},${yy}`)) ok = false;
      if (!ok || r() < 0.25) continue;
      for (let yy = py - 1; yy <= py; yy++) for (let xx = px - 1; xx <= px; xx++) { fuera.add(`${xx},${yy}`); suelo.push({ x: xx, y: yy, s: 'patio' }); }
      piezas.push({ t: 'casa', x: px, y: py + 1, v: r() < 0.5 ? 0 : 2 });
    }
  }
  // árboles en los patios (parques) y pozos junto a las calles
  for (const [x, y] of anclas) {
    if (!interior(x, y) || occ[id(x, y)] || calle[id(x, y)]) continue;
    const jc = junto(x, y, 1, 1);
    if (!jc && r() < 0.22) { occ[id(x, y)] = 1; piezas.push({ t: 'arbol', x: x + 0.5, y: y + 1, v: Math.floor(r() * 3) }); }
    else if (jc && r() < 0.035) { occ[id(x, y)] = 1; piezas.push({ t: 'pozo', x: x + 0.5, y: y + 1, v: 0 }); }
  }
  // patios: el resto del interior (tierra pisada, gravilla), para que se lea como ciudad y no como prado
  const conSuelo = new Set(suelo.map((b) => `${b.x},${b.y}`));
  for (let y = -N; y <= N; y++) for (let x = -N; x <= N; x++) if (esDentro(x, y) && !calle[id(x, y)] && !conSuelo.has(`${x},${y}`)) suelo.push({ x, y, s: 'patio' });
  // suelo de calles, plaza y canales
  for (let y = -N; y <= N; y++) for (let x = -N; x <= N; x++) { const c = calle[id(x, y)]; if (c) suelo.push({ x, y, s: c === 2 ? 'plaza' : c === 3 ? 'canal' : c === 4 ? 'puente' : 'calle' }); }
  // v0.99.131: campiña: parcelas de cultivo de varias clases alrededor de la muralla, molinos, almiares y granjas
  const usado = new Set(suelo.map((b) => `${b.x},${b.y}`));
  for (const pz of piezas) if (!esDentro(Math.floor(pz.x), Math.floor(pz.y) - 1)) usado.add(`${Math.floor(pz.x)},${Math.floor(pz.y) - 1}`);
  const M2 = R + ALREDEDOR, intentos = Math.round((grande ? 70 : rango === 'ciudad' ? 45 : 26) * ESC * ESC);
  let molinos = 0;
  for (let k = 0; k < intentos; k++) {
    const a = r() * 6.28, d = rho(a) + 3 + r() * (ALREDEDOR - 5), cx = Math.round(Math.cos(a) * d), cy = Math.round(Math.sin(a) * d), w = 3 + Math.floor(r() * 4), hh = 2 + Math.floor(r() * 3);
    if (Math.hypot(cx + w / 2, cy + hh / 2) > M2) continue;
    let ok = true;
    for (let y = cy - 1; y <= cy + hh && ok; y++) for (let x = cx - 1; x <= cx + w; x++) { const borde = y === cy - 1 || y === cy + hh || x === cx - 1 || x === cx + w; if (!borde && (!tierra(x, y) || esDentro(x, y))) { ok = false; break; } if (usado.has(`${x},${y}`) || (borde && esDentro(x, y))) { ok = false; break; } }
    if (!ok) continue;
    const v = rango === 'aldea' ? (r() < 0.5 ? 0 : 1 + Math.floor(r() * 2)) : Math.floor(r() * 5);
    for (let y = cy; y < cy + hh; y++) for (let x = cx; x < cx + w; x++) { usado.add(`${x},${y}`); suelo.push({ x, y, s: 'campo', v }); }
    if (v === 0 && w >= 4 && r() < 0.6) piezas.push({ t: 'almiar', x: cx + 1.5 + Math.floor(r() * (w - 2)), y: cy + 1 + Math.floor(r() * hh), v: 0 });
    // borde de la parcela: un molino o una granja de vez en cuando
    const bx = cx + w, by = cy + hh - 1;
    if (tierra(bx, by) && tierra(bx, by - 1) && !esDentro(bx, by) && !usado.has(`${bx},${by}`) && !usado.has(`${bx},${by - 1}`)) {
      if (molinos < Math.round((grande ? 3 : 1 + (rango === 'ciudad' ? 1 : 0)) * ESC) && v === 0) { molinos++; usado.add(`${bx},${by}`); usado.add(`${bx},${by - 1}`); piezas.push({ t: 'molino', x: bx + 0.5, y: by + 1, v: 0 }); }
      else if (r() < 0.3 && tierra(bx + 1, by) && !usado.has(`${bx + 1},${by}`) && !usado.has(`${bx + 1},${by - 1}`)) { for (const [xx, yy] of [[bx, by], [bx + 1, by], [bx, by - 1], [bx + 1, by - 1]]) usado.add(`${xx},${yy}`); piezas.push({ t: 'casa', x: bx + 1, y: by + 1, v: 0 }); }
    }
  }
  return { R, piezas, suelo, traza, forma, costa, guardias };
}
/** Semilla estable de una ciudad a partir de su posición. */
export const semillaDe = (x: number, y: number) => (Math.floor(x) * 73856093) ^ (Math.floor(y) * 19349663);
