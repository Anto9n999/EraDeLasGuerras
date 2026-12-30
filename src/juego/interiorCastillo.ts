/** v0.99.415: EL INTERIOR DE TU CASTILLO (pedido del usuario: «cuando te acercas al castillo y pulsas E… entrar y quedarte dentro, refugiando así al Rey;
 *  el interior también tiene que ir evolucionando con las eras y el espacio que dependa de lo grande que sea tu castillo»). Es un sitio de verdad, montado
 *  en el hueco del subsuelo como las mazmorras: un gran salón con el trono al fondo y salas a los lados, que se abren según crece.
 *  Rehecho a petición del usuario («se ve como una dungeon», «las cosas son demasiado grandes»): paredes claras con ventanas a un jardín, por las que entra
 *  la luz de la hora que sea, y muebles a la medida del Rey (tres/casaModelos.ts). Función pura. */
import type { Capa } from '../mundo/hueco';
import type { Lugar, Mueble } from './mazmorra3d';
import { SALIDA, SUELO } from './mazmorra3d';
import * as EC from './escenasCastillo';
import * as DCO from './decoracion';
import * as S3 from './salon3d';
import * as CC from './casaCastillo';

export type IdSala = 'alcoba' | 'cocina' | 'armeria' | 'tesoro' | 'biblioteca' | 'taller';
export const NOMBRE_SALA: Record<IdSala, string> = { alcoba: 'Alcoba real', cocina: 'Cocina', armeria: 'Armería', tesoro: 'Cámara del tesoro', biblioteca: 'Biblioteca', taller: 'Taller de los sabios' };
/** en qué orden se abren */
export const ORDEN_SALAS: IdSala[] = ['alcoba', 'cocina', 'armeria', 'tesoro', 'biblioteca', 'taller'];
export type AccionSala = 'trono' | 'descansar' | 'comer' | 'equipo' | 'saber';
export interface PuntoCastillo { x: number; y: number; r: number; id: AccionSala; texto: string }

/** suelo (clase: 21 losas, 24 tablones), paredes y colores de los muebles [madera, telas, metal] de cada era */
const ERAS: { bioma: number; piso: number; tinte: [string, string, string]; nombre: string; luz: 'brasero' | 'farol' | 'lampara'; casa: NonNullable<Capa['casa']> }[] = [
  { bioma: 0, piso: 24, tinte: ['#b07c46', '#a8402c', '#f0c860'], nombre: 'Gran choza', luz: 'brasero', casa: { suelo: '#c29a62', canto: '#a8794a', yeso: '#e8cfa0', zocalo: '#94622f', remate: '#b8844a', rustica: true } },
  { bioma: 3, piso: 21, tinte: ['#a06a3c', '#a82e34', '#f0c040'], nombre: 'Salón del castillo', luz: 'brasero', casa: { suelo: '#d0b088', canto: '#cbbd9e', yeso: '#f0e4c8', zocalo: '#a06c40', remate: '#d8c49a', rustica: true } },
  { bioma: 10, piso: 24, tinte: ['#a8703c', '#2f7a5e', '#f0b840'], nombre: 'Salón de latón', luz: 'farol', casa: { suelo: '#bc8650', canto: '#d8c6a0', yeso: '#f0e6cc', zocalo: '#8c5832', remate: '#d8a850', rustica: false } },
  { bioma: 11, piso: 24, tinte: ['#9a6844', '#35588c', '#ffd890'], nombre: 'Gran vestíbulo', luz: 'lampara', casa: { suelo: '#c6935e', canto: '#d6d0c4', yeso: '#f2ede2', zocalo: '#6e8098', remate: '#c8ccd0', rustica: false } },
  { bioma: 12, piso: 21, tinte: ['#b89ad0', '#6a3aa0', '#a8f4ff'], nombre: 'Salón del Éter', luz: 'lampara', casa: { suelo: '#e0d0dc', canto: '#e0d8ee', yeso: '#f6f0fc', zocalo: '#a48cd0', remate: '#f0d890', rustica: false } },
  { bioma: 4, piso: 24, tinte: ['#a87a50', '#2e5a86', '#e8f6ff'], nombre: 'Salón del norte', luz: 'lampara', casa: { suelo: '#cda272', canto: '#e2ecf2', yeso: '#f0f6fa', zocalo: '#6f94b8', remate: '#d8e8f2', rustica: false } },
];
/** De 1 a 8 según el nivel del castillo y los módulos que le hayas añadido. */
export const tamano = (nivel: number, modulos: number) => Math.max(1, Math.min(8, Math.round(nivel + modulos / 14)));
export const salasDe = (tam: number): IdSala[] => ORDEN_SALAS.slice(0, Math.max(1, Math.min(6, tam)));

/** La luz de dentro según la hora: cuánta entra por las ventanas (0 a 1), de qué color, qué dibujo hace en el suelo y el color de los cristales. */
export interface LuzCasa { fase: string; dia: number; amb: [number, number, number]; aura: [number, number, number]; vidrio: string; haz: '0' | '1' | '2' | null; color: string }
export function luzDeCasa(luz: number, hora: number): LuzCasa {
  const d = Math.round(Math.max(0, Math.min(1, luz)) * 5) / 5, ocaso = d < 0.9 && d > 0.15, noche = d <= 0.15, mez = (a: number, b: number) => a + (b - a) * d, haz = noche ? null : hora < 11 ? '0' : hora < 15 ? '1' : '2';
  return { fase: d + (haz ?? 'n'), dia: mez(0.5, 0.9), amb: [mez(0.84, 1.06), mez(0.76, 1.02), mez(0.98, 0.96)], aura: noche ? [0.3, 0.4, 0.75] : ocaso ? [0.85, 0.5, 0.3] : [0.5, 0.46, 0.36], vidrio: noche ? '#26346a' : ocaso ? '#ffb060' : '#d8f0ff', haz, color: ocaso ? '#ff9c40' : '#ffdcae' };
}
/** cuánto alumbra lo de dentro (velas y chimeneas): de día casi no se nota */
export const lamparas = (l: LuzCasa) => 1.05 - l.dia * 0.8;

export interface Cuarto { id: string; x: number; y: number; w: number; h: number; ox: number; oy: number }
export interface Interior extends Lugar { puntos: PuntoCastillo[]; salas: { id: IdSala; x: number; y: number; w: number; h: number }[]; /** casillas de muebles que cortan el paso (y * w + x) */ tapas: number[]; /** huecos de paso entre salas y la calle */ pasos: { x: number; y: number; ns: boolean }[]; /** v0.99.508: el salón del trono y sus alas */ zonas: S3.Zona[]; /** v0.99.513: salas con muebles del jugador; (ox, oy) es desde donde se cuentan sus casillas */ cuartos: Cuarto[]; /** claves de lo que ya no cabe donde estaba */ sobran: string[]; /** dónde se ponen las cunas y las esposas que están en casa */ cunas: { x: number; y: number }[]; damas: { x: number; y: number }[] }
/** los que no estorban: se pisan o van en la pared */
const PLANOS = new Set(['tira', 'alfombra', 'ventana', 'tapiz', 'cuadro', 'aplique', 'haz', 'arco', 'porton', 'silla', 'sillas', 'ad_cesped', 'ad_estanque', 'ad_bordillo', 'ad_alfombra_rica']);
const ALTOS = new Set(['armario', 'alacena', 'estante', 'armero', 'chimenea', 'fogon', 'trono', 'pizarra', 'estandarte', 'estatua', 'columna', 'maniqui']);
/** lo que es obra y no se mueve */
const FIJOS = new Set(['porton', 'arco', 'ventana', 'haz', 'trono', 'ad_cesped', 'ad_estanque', 'ad_bordillo']);
const ANCLA: [string, AccionSala][] = [['alcoba:cama:0', 'descansar'], ['cocina:mesaq:0', 'comer'], ['armeria:armero:1', 'equipo'], ['biblioteca:estante:2', 'saber']];
/** las seis cunas, donde siempre; si el jugador ha puesto algo ahí, en otro hueco de la alcoba */
function sitioCunas(q: { x: number; y: number; w: number; h: number }, tapa: (x: number, y: number) => boolean) {
  const l: { x: number; y: number }[] = [], libre = (x: number, y: number) => !tapa(x, y) && !l.some((p) => Math.hypot(p.x - x, p.y - y) < 0.9);
  for (let i = 0; i < 6; i++) { let p = { x: q.x + 1.7 + (i % 3) * 0.95, y: q.y + 2.75 + (i > 2 ? 0.95 : 0) }; if (!libre(p.x, p.y)) busca: for (let y = q.h - 1; y >= 0; y--) for (let x = 0; x < q.w; x++) if (libre(q.x + x + 0.5, q.y + y + 0.75)) { p = { x: q.x + x + 0.5, y: q.y + y + 0.75 }; break busca; } l.push(p); }
  return l;
}
/** jardín que se ve al otro lado de las ventanas */
const JARDIN = 10;
export function interior(era: number, nivel: number, modulos: number, ciudad: string, piezas: readonly DCO.Pieza[] = [], casa: CC.CasaDeco = CC.nueva()): Interior {
  const e = ERAS[Math.max(0, Math.min(5, era - 1))], tam = tamano(nivel, modulos), ids = salasDe(tam), filas = Math.ceil(ids.length / 2), AS = 5, HS = 4;
  const an = tam <= 2 ? 5 : tam <= 5 ? 7 : 9, al = Math.max(7, filas * (HS + 1) + 2), hueco = S3.mide(nivel), X0 = Math.max(JARDIN + 1 + AS + 1, JARDIN + 1 + hueco.lado - (an >> 1)), Y0 = JARDIN + 1 + hueco.alto + 1, w = X0 * 2 + an, h = Y0 + al + 1 + JARDIN, t = new Uint8Array(w * h), luz: Capa['luz'] = new Map(), muebles: Mueble[] = [], ocupa = new Set<number>(), tapas = new Set<number>(), pasos: Interior['pasos'] = [], alto = new Set<number>();
  const abre = (x: number, y: number, a: number, b: number) => { for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) t[(y + j) * w + x + i] = SUELO; };
  /** v0.99.513: `cuarto` es la sala que se está amueblando: sus muebles llevan clave y el jugador puede haberlos movido o recogido. Sin sala, es obra. */
  let cuarto = ''; const cuenta = new Map<string, number>(), fuera = new Set(casa.fuera), quitado = (k: string) => fuera.has(k) || !!casa.mov[k];
  const clave = (m: string) => { const b = `${cuarto}:${CC.comun(m)}`; if (m === 'tira') return b + ':0'; const n = cuenta.get(b) ?? 0; cuenta.set(b, n + 1); return `${b}:${n}`; };
  /** pone un mueble en su casilla (dx, dy: un poco corrido) si está libre. `ocupa` cuenta también lo que el jugador ha quitado: así los demás no cambian de sitio */
  const pon = (m: string, x: number, y: number, r = 0, dx = 0, dy = 0) => {
    const X = Math.floor(x), Y = Math.floor(y), k = Y * w + X, c = cuarto && !FIJOS.has(m) ? clave(m) : undefined, no = !!c && quitado(c);
    if (!PLANOS.has(m)) { if (t[k] !== SUELO || ocupa.has(k)) return false; ocupa.add(k); if (!no) tapas.add(k); if (ALTOS.has(m)) alto.add(k); }
    if (no) return true; muebles.push({ m, x: X + 0.5 + dx, y: Y + 0.5 + dy, r, ...(c ? { k: c } : {}) }); if (CC.LUZ[m]) alumbra(X, Y, CC.LUZ[m]); return true; };
  const alumbra = (x: number, y: number, v: number) => { const k = Math.floor(y) * w + Math.floor(x), q = luz.get(k) ?? [0, 0]; luz.set(k, era === 5 || era === 6 ? [Math.max(q[0], v * 0.8), Math.max(q[1], v * 0.2)] : [Math.max(q[0], v), q[1]]); }, fuego = (x: number, y: number) => { pon(e.luz, x, y); };
  abre(X0, Y0, an, al); const cx = X0 + (an >> 1), fin = Y0 + al, puntos: PuntoCastillo[] = [];
  // la puerta de la calle, al sur: una casilla, un poco más alta que el Rey
  t[fin * w + cx] = SALIDA; const salida = { x: cx + 0.5, y: fin + 0.4 }, ini = { x: cx + 0.5, y: fin - 1.2 }; pon('porton', cx, fin); alumbra(cx, fin - 1, 0.5);
  // al fondo, el salón del trono con sus alas (salon3d.ts): lo que es de obra sale del plano y encima van los adornos del jugador
  const pl = S3.planta(nivel), zs = S3.zonas(nivel, cx, Y0 - 1), en = (z: S3.Zona, x: number, y: number) => [x + z.dx, y + z.dy] as const, NORTE = new Map<number, number>();
  for (let i = -1; i <= 1; i++) { t[(Y0 - 1) * w + cx + i] = SUELO; ocupa.add((Y0 - 1) * w + cx + i); } cuarto = 'salon'; pon('tira', cx, Y0 - 1); cuarto = '';
  for (const z of zs) {
    for (let y = z.y0; y <= z.y1; y++) for (let x = z.x0; x <= z.x1; x++) { const [a, b] = en(z, x, y); t[b * w + a] = SUELO; }
    for (let x = z.x0; x <= z.x1; x++) { const [a, b] = en(z, x, z.y0); NORTE.set(b * w + a, S3.casilla(pl, x, z.y0 - 1)); }
  }
  for (const z of zs) if (z.id !== 'trono') { // los pasos: a la galería y al banquete, un arco; al jardín y al tesoro, un hueco en su muro
    const lado = z.id === 'galeria' || z.id === 'banquetes'; if (lado) { const x = z.id === 'galeria' ? z.x1 + 1 : z.x0 - 1, [a, b] = en(z, x, 8); t[b * w + a] = SUELO; pon('arco', a, b); pasos.push({ x: a + 0.5, y: b + 0.5, ns: false }); }
    else { const x = z.id === 'jardin' ? -7 : 31, [a, b] = en(z, x, z.y1 + 1); t[b * w + a] = SUELO; NORTE.delete((b + 1) * w + a); }
  }
  for (const z of zs) for (let y = z.y0; y <= z.y1; y++) for (let x = z.x0; x <= z.x1; x++) {
    cuarto = z.id === 'trono' ? '' : z.id; const c = S3.casilla(pl, x, y), [a, b] = en(z, x, y), v = (i: number, j: number) => S3.casilla(pl, x + i, y + j);
    if (c === EC.TRONO) { pon('trono', a, b); puntos.push({ x: a + 0.5, y: b + 1.7, r: 1.8, id: 'trono', texto: 'Decorar el salón del trono (E)' }); }
    else if (c === EC.ALFOMBRA) { const r = v(0, 1) === EC.ALFOMBRA || v(0, -1) === EC.ALFOMBRA || v(0, -1) === EC.TRONO ? 0 : 1; pon('tira', a, b, r); }
    else if (c === EC.COLUMNA) pon('columna', a, b); else if (c === EC.BRASERO) fuego(a, b); else if (c === EC.ESTANDARTE) pon('estandarte', a, b, 0, 0, -0.2);
    else if (c === EC.MESA) pon('mesa', a, b); else if (c === EC.BANCO) pon('sillas', a, b, v(0, 1) === EC.MESA ? 0 : 2, 0, v(0, 1) === EC.MESA ? 0.35 : -0.35);
    else if (c === EC.BARRIL) pon('barriles', a, b); else if (c === EC.ESTANTE) pon('estante', a, b); else if (c === EC.TESORO) pon('oro', a, b); else if (c === EC.VITRINA) pon('vitrina', a, b);
    else if (c === EC.ARRIATE) { pon('ad_arriate', a, b); const u = muebles[muebles.length - 1]; if (u?.m === 'ad_arriate' && !u.t) u.t = [(x + y) & 1 ? '#e8506a' : '#f2c81a', '#8a5a34', '#f0c040']; }
    else if (c === EC.ESTANQUE) { pon('ad_estanque', a, b); tapas.add(b * w + a); ocupa.add(b * w + a); [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([i, j], r) => { if (v(i, j) !== EC.ESTANQUE) muebles.push({ m: 'ad_bordillo', x: a + 0.5, y: b + 0.5, r }); }); }
    if (z.id === 'jardin' && c === EC.CESPED) pon('ad_cesped', a, b);
    if (y === z.y0 && v(0, -1) === EC.CHIMENEA && v(-1, -1) !== EC.CHIMENEA) { cuarto = ''; pon('chimenea', a, b, 0, 0.5, 0); tapas.add(b * w + a + 1); ocupa.add(b * w + a + 1); }
  }
  cuarto = '';
  for (const p of piezas) { const z = S3.zonaDe(zs, p); if (!z) continue; const kv = `v:${p.x},${p.y}`; const como = DCO.colocacion(p.id), [a, b] = en(z, p.x, p.y), q = S3.modelo(p.id);
    if (como === 'pared') { if (t[b * w + a] || t[(b + 1) * w + a] !== SUELO) continue; muebles.push({ m: q.m, x: a + 0.5, y: b + 1.02, r: 0, t: q.t, k: kv }); if (S3.daLuz(p.id)) alumbra(a, b + 1, 0.6); continue; }
    if (t[b * w + a] !== SUELO) continue; if (!pon(q.m, a, b, p.e ?? 0)) continue; const u = muebles[muebles.length - 1]; u.k = kv; if (q.t) u.t = q.t; if (como === 'suelo') { tapas.add(b * w + a); ocupa.add(b * w + a); } if (S3.daLuz(p.id)) alumbra(a, b, 0.8); }
  cuarto = 'salon'; for (let y = Y0 + 1; y < fin; y++) pon('tira', cx, y);
  // las salas, a izquierda y derecha, de atrás hacia la entrada
  const salas = ids.map((id, n) => {
    const izq = n % 2 === 0, f = n >> 1, x = izq ? X0 - 1 - AS : X0 + an + 1, y = Y0 + f * (HS + 1), pared = izq ? X0 - 1 : X0 + an; abre(x, y, AS, HS); t[(y + 2) * w + pared] = SUELO; pon('arco', pared, y + 2); pasos.push({ x: pared + 0.5, y: y + 2.5, ns: false });
    ocupa.add((y + 2) * w + (izq ? x + AS - 1 : x)); // delante de la puerta no se pone nada
    cuarto = id; const O = 3, E = 1; // lo que se apoya en la pared del oeste mira al este, y al revés
    void E; const oeste = (m: string, j: number) => (izq ? pon(m, x, y + j, O) : false);
    if (id === 'alcoba') { pon('mesilla', x, y); pon('cama', x + 1, y); pon('armario', x + 2, y); pon('chimenea', x + 3, y, 0, 0.2); pon('alfombra', x + 2, y + 2, 0, 0, 0.1); if (!oeste('baul', 2)) pon('baul', x + 4, y + 3, 2); pon('silla', x + 3, y + 1, 2, 0.2, 0.4); pon('planta', x, y + 3); puntos.push({ x: x + 1.5, y: y + 1.6, r: 1.6, id: 'descansar', texto: 'Descansar en tu cama: recuperas la vida (E)' }); }
    if (id === 'cocina') { pon('barriles', x, y); pon('fogon', x + 1, y); pon('alacena', x + 2, y); pon('alacena', x + 3, y); pon('planta', x + 4, y); pon('mesaq', x + 3, y + 2); pon('sillas', x + 3, y + 1, 0, 0, 0.62); pon('sillas', x + 3, y + 3, 2, 0, -0.62); pon('barriles', x, y + 3); puntos.push({ x: x + 3, y: y + 2.4, r: 1.7, id: 'comer', texto: 'Comer algo: recuperas parte de la vida (E)' }); }
    if (id === 'armeria') { pon('armero', x, y); pon('armero', x + 1, y); pon('maniqui', x + 2, y); pon('armero', x + 3, y); pon('maniqui', x + 4, y); pon('yunque', x + 2, y + 2); oeste('baul', 2); pon('barriles', x, y + 3); fuego(x + 4, y + 3); puntos.push({ x: x + 2.5, y: y + 1.4, r: 1.7, id: 'equipo', texto: 'Cambiarte de armas y armadura (E)' }); }
    if (id === 'tesoro') { pon('cofre', x, y); pon('cofre', x + 1, y); pon('estatua', x + 2, y); pon('cofre', x + 3, y); pon('oro', x + 4, y, 0, -0.05, 0.05); pon('vitrina', x + 2, y + 2); pon('alfombra', x + 2, y + 2); pon('oro', x + 4, y + 3, 0, -0.05, -0.05); fuego(x, y + 3); }
    if (id === 'biblioteca') { for (const b of [0, 1, 2, 3]) pon('estante', x + b, y); pon('globo', x + 4, y); pon('alfombra', x + 2, y + 2); pon('escritorio', x + 2, y + 2); pon('silla', x + 2, y + 1, 0, 0, 0.55); if (!oeste('estante', 2)) pon('estante', x + 4, y + 3, 2); pon('planta', x, y + 3); puntos.push({ x: x + 2.5, y: y + 1.5, r: 1.7, id: 'saber', texto: 'Consultar los libros: Árbol del Saber (E)' }); }
    if (id === 'taller') { pon('pizarra', x, y); pon('engranaje', x + 1, y); pon('estante', x + 2, y); pon(era >= 3 ? 'caldera' : 'altar', x + 4, y, 0, -0.1); pon('escritorio', x + 2, y + 2); pon('silla', x + 2, y + 3, 2, 0, -0.5); pon('telescopio', x + 4, y + 3); pon('globo', x, y + 3); }
    return { id, x, y, w: AS, h: HS };
  });
  cuarto = 'salon';
  // el salón: mesas con sus sillas a los lados de la alfombra y columnas entre ellas; delante de los arcos se deja libre
  const paso = new Set(pasos.map((p) => Math.floor(p.y))), lado = an >> 1;
  for (let y = Y0 + 2, k = 0; y < fin - 1; y++) for (const s of [-1, 1]) { const x = cx + s * (lado - (an > 7 ? 1 : 0)), libre = !paso.has(y); if (!libre) continue; if ((y - Y0) % 5 === 4) { fuego(cx + s * lado, y); continue; } if (an > 5 && (y - Y0) % 5 === 0 && y > Y0 + 1) { if (pon('mesa', x, y, 0)) { pon('sillas', x, y - 1, 0, 0, 0.62); pon('sillas', x, y + 1, 2, 0, -0.62); k++; } } }
  for (const s of [-1, 1]) if (an > 5) for (let y = Y0 + 3; y < fin - 1; y += 5) if (!paso.has(y)) pon('columna', cx + s * (an > 7 ? 2 : 2), y);
  // las paredes: ventanas donde da al jardín; tapices, cuadros y apliques en las de dentro. Nada detrás de un mueble alto
  const VEC: [number, number, number][] = [[0, -1, 0], [1, 0, 1], [0, 1, 2], [-1, 0, 3]]; // la pared que hay al norte mira a +y (0), la del este a -x (1)…
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const k = y * w + x; if (t[k] !== SUELO) continue;
    for (const [i, j, r] of VEC) {
      const n0 = r === 0 ? NORTE.get(k) : undefined; if (n0 !== undefined && n0 !== EC.VENTANA) continue; // ese muro es para los cuadros del jugador
      if (t[(y + j) * w + x + i] || alto.has(k) || (r === 0 && ocupa.has(k) && tapas.has(k) && muebles.some((q) => ALTOS.has(q.m) && Math.floor(q.x) === x && Math.floor(q.y) === y))) continue;
      const fuera = !t[(y + 2 * j) * w + x + 2 * i] && !t[(y + 3 * j) * w + x + 3 * i], n = n0 !== undefined ? 0 : r & 1 ? y : x, trono = zs.some((z) => z.id === 'trono' && x - z.dx >= z.x0 && x - z.dx <= z.x1 && y - z.dy >= z.y0 && y - z.dy <= z.y1),
        cara = (m: string, h2 = 0.02) => { const c = trono || !CC.DE_PARED.has(m) ? undefined : `muro:${m}:${x - cx},${y - Y0},${r}`; if (c && quitado(c)) return; muebles.push({ m, x: x + 0.5 + i * (0.5 - h2), y: y + 0.5 + j * (0.5 - h2), r, ...(c ? { k: c } : {}) }); };
      if (fuera ? n % 2 === 0 : false) { cara('ventana'); cara('haz'); const a = x - i, b = y - j, c = t[b * w + a] === SUELO ? b * w + a : k, q = luz.get(c) ?? [0, 0]; luz.set(c, [q[0], Math.max(q[1], 0.8)]); }
      else if (n % 2) cara(n % 4 === 1 ? 'tapiz' : fuera ? 'aplique' : 'cuadro'); } }
  // v0.99.513: lo que ha cambiado de sitio el jugador y los adornos que ha puesto en las salas
  const cuartos: Cuarto[] = [{ id: 'salon', x: X0, y: Y0, w: an, h: al, ox: cx, oy: Y0 }, ...salas.map((q) => ({ id: q.id, x: q.x, y: q.y, w: q.w, h: q.h, ox: q.x, oy: q.y })), ...zs.filter((z) => z.id !== 'trono').map((z) => ({ id: z.id, x: z.x0 + z.dx, y: z.y0 + z.dy, w: z.x1 - z.x0 + 1, h: z.y1 - z.y0 + 1, ox: z.dx, oy: z.dy }))], sobran: string[] = [];
  const deja = (s: CC.Sitio, m: string, tono: Mueble['t'], como: CC.Colocacion, c: string) => {
    const q = cuartos.find((o) => o.id === s.s); if (!q) return false; const X = q.ox + s.x, Y = q.oy + s.y, k = Y * w + X; if (X < q.x || Y < q.y || X >= q.x + q.w || Y >= q.y + q.h || t[k] !== SUELO) return false;
    const pega = (dx = 0, dy = 0) => { muebles.push({ m, x: X + 0.5 + dx, y: Y + 0.5 + dy, r: s.r, ...(tono ? { t: tono } : {}), k: c }); return true; }, hay = (f: (u: Mueble) => boolean) => muebles.some((u) => Math.floor(u.x) === X && Math.floor(u.y) === Y && f(u));
    if (como === 'pared') { const [i, j] = VEC[s.r]; if (t[(Y + j) * w + X + i] || hay((u) => u.r === s.r && (u.m === 'ventana' || CC.DE_PARED.has(u.m) || (Math.abs(u.x - X - 0.5) + Math.abs(u.y - Y - 0.5) > 0.4 && !!u.k)))) return false; if (CC.LUZ[m] || S3.daLuz(c.startsWith('p:') ? casa.piezas[+c.slice(2)].id : '')) alumbra(X, Y, 0.6); return pega(i * 0.48, j * 0.48); }
    if (como === 'plano') { if (hay((u) => !!u.k && (u.m === 'alfombra' || u.m === m))) return false; return pega(); }
    if (tapas.has(k)) return false; tapas.add(k); if (CC.LUZ[m]) alumbra(X, Y, CC.LUZ[m]); return pega(); };
  for (const [c, s] of Object.entries(casa.mov)) { const tp = CC.tipoDe(c), m = tp === 'luz' ? e.luz : tp === 'maquina' ? (era >= 3 ? 'caldera' : 'altar') : tp; if (!deja(s, m, tp === 'ad_arriate' ? ['#e8506a', '#8a5a34', '#f0c040'] : undefined, CC.comoVa(tp), c)) sobran.push(c); }
  casa.piezas.forEach((p, i) => { const q = S3.modelo(p.id); if (!deja(p, q.m, q.t, DCO.colocacion(p.id), 'p:' + i)) sobran.push('p:' + i); else if (DCO.colocacion(p.id) !== 'pared' && S3.daLuz(p.id)) { const u = muebles[muebles.length - 1]; alumbra(u.x, u.y, 0.8); } });
  // lo que se usa va con su mueble: si se ha movido, el punto va detrás; si está recogido, no se puede usar
  for (const [c, id] of ANCLA) { const n = puntos.findIndex((p) => p.id === id); if (n < 0 || !quitado(c)) continue; const u = muebles.find((q) => q.k === c); if (u) { puntos[n].x = u.x; puntos[n].y = u.y; puntos[n].r = 1.9; } else puntos.splice(n, 1); }
  // el jardín
  let sem = tam * 97 + era * 13; const az = () => (sem = (sem * 1103515245 + 12345) >>> 0) / 4294967296, dentro = (x: number, y: number) => { for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (t[(y + j) * w + x + i]) return true; return Math.abs(x - cx) < 2 && y > fin; };
  for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) { if (dentro(x, y)) continue; const v = az(); if (v < 0.045) muebles.push({ m: v < 0.02 ? '!arbol' + Math.floor(az() * 4) : '!pino' + Math.floor(az() * 4), x: x + 0.5, y: y + 0.5, r: Math.floor(az() * 4) }); else if (v < 0.13) muebles.push({ m: '!mata' + Math.floor(az() * 4), x: x + az(), y: y + az(), r: Math.floor(az() * 4) }); }
  return { clase: 'castillo', clave: 'castillo', nombre: `${e.nombre} de ${ciudad}`, capa: { w, h, t, bioma: e.bioma, obra: true, piso: e.piso, limpio: true, luz, casa: e.casa }, tinte: e.tinte, ini, salida, muebles, cofres: [], menas: [], llave: null, puertas: [], pinchos: [], fuentes: [], bichos: [], jefe: null, nivel, mult: 1, puntos, salas, tapas: [...tapas], pasos, zonas: zs, cuartos, sobran,
    cunas: sitioCunas(salas[0], (x, y) => tapas.has(Math.floor(y) * w + Math.floor(x))), damas: S3.SITIOS_DAMA.map((p) => ({ x: p.x + zs[0].dx, y: p.y + zs[0].dy })) };
}
