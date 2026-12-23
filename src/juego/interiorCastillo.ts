/** v0.99.415: EL INTERIOR DE TU CASTILLO (pedido del usuario: «cuando te acercas al castillo y pulsas E… entrar y quedarte dentro, refugiando así al Rey;
 *  el interior también tiene que ir evolucionando con las eras y el espacio que dependa de lo grande que sea tu castillo»). Es un sitio de verdad, montado
 *  en el hueco del subsuelo como las mazmorras: un gran salón con el trono al fondo y salas a los lados, que se abren según crece. Función pura. */
import type { Capa } from '../mundo/hueco';
import type { Lugar, Mueble } from './mazmorra3d';
import { casillasDe, SALIDA, SUELO } from './mazmorra3d';

export type IdSala = 'alcoba' | 'cocina' | 'armeria' | 'tesoro' | 'biblioteca' | 'taller';
export const NOMBRE_SALA: Record<IdSala, string> = { alcoba: 'Alcoba real', cocina: 'Cocina', armeria: 'Armería', tesoro: 'Cámara del tesoro', biblioteca: 'Biblioteca', taller: 'Taller de los sabios' };
/** en qué orden se abren */
export const ORDEN_SALAS: IdSala[] = ['alcoba', 'cocina', 'armeria', 'tesoro', 'biblioteca', 'taller'];
export type AccionSala = 'trono' | 'descansar' | 'comer' | 'equipo' | 'saber';
export interface PuntoCastillo { x: number; y: number; r: number; id: AccionSala; texto: string }

/** roca y luz (bioma de la Z5), pavimento (21 losas, 24 tablones, 25 chapas) y colores de los muebles de cada era */
const ERAS: { bioma: number; piso: number; tinte: [string, string, string]; nombre: string; luz: 'brasero' | 'farol' | 'lampara' }[] = [
  { bioma: 0, piso: 24, tinte: ['#a87a48', '#8e3a28', '#f0d8a0'], nombre: 'Gran choza', luz: 'brasero' },
  { bioma: 3, piso: 21, tinte: ['#a8a090', '#9a2a2e', '#e8c040'], nombre: 'Salón del castillo', luz: 'brasero' },
  { bioma: 10, piso: 24, tinte: ['#b08a5a', '#2f6a5a', '#f0b840'], nombre: 'Salón de latón', luz: 'farol' },
  { bioma: 11, piso: 25, tinte: ['#9a9a94', '#2e4a7a', '#ffd890'], nombre: 'Gran vestíbulo', luz: 'lampara' },
  { bioma: 12, piso: 21, tinte: ['#8a84b8', '#5a2a8a', '#8af0ff'], nombre: 'Salón del Éter', luz: 'lampara' },
  { bioma: 4, piso: 21, tinte: ['#7a90a8', '#24405e', '#dff4ff'], nombre: 'Salón del norte', luz: 'lampara' },
];
/** De 1 a 8 según el nivel del castillo y los módulos que le hayas añadido. */
export const tamano = (nivel: number, modulos: number) => Math.max(1, Math.min(8, Math.round(nivel + modulos / 14)));
export const salasDe = (tam: number): IdSala[] => ORDEN_SALAS.slice(0, Math.max(1, Math.min(6, tam)));

export function interior(era: number, nivel: number, modulos: number, ciudad: string): Lugar & { puntos: PuntoCastillo[]; salas: { id: IdSala; x: number; y: number; w: number; h: number }[] } {
  const e = ERAS[Math.max(0, Math.min(5, era - 1))], tam = tamano(nivel, modulos), ids = salasDe(tam), filas = Math.ceil(ids.length / 2), AS = 8, HS = 7, MURO = 2;
  const an = 9 + 2 * Math.min(3, Math.floor(tam / 2)), al = Math.max(10 + tam * 2, filas * (HS + MURO) + 3), X0 = MURO + AS + MURO + 2, Y0 = 5, w = X0 * 2 + an, h = Y0 + al + 7, t = new Uint8Array(w * h), luz: Capa['luz'] = new Map(), muebles: Mueble[] = [], ocupa = new Set<number>();
  const abre = (x: number, y: number, a: number, b: number) => { for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) t[(y + j) * w + x + i] = SUELO; };
  const pon = (m: string, x: number, y: number, r = 0) => { const q = { m, x, y, r }; for (const [i, j] of casillasDe(q)) { if (t[j * w + i] !== SUELO || ocupa.has(j * w + i)) return false; } for (const [i, j] of casillasDe(q)) ocupa.add(j * w + i); muebles.push(q); return true; };
  const alumbra = (x: number, y: number, v: number) => luz.set(Math.floor(y) * w + Math.floor(x), era === 5 || era === 6 ? [v * 0.35, v * 0.8] : [v, 0]), fuego = (x: number, y: number) => { if (pon(e.luz, x, y)) alumbra(x, y, 0.95); };
  abre(X0, Y0, an, al); const cx = X0 + an / 2, fin = Y0 + al, puntos: PuntoCastillo[] = [];
  // la entrada: un portón de dos casillas al sur
  const px = Math.floor(cx) - 1; for (let i = 0; i < 3; i++) t[fin * w + px + i] = SALIDA; const salida = { x: px + 1.5, y: fin + 0.4 }, ini = { x: px + 1.5, y: fin - 2 }; muebles.push({ m: 'porton', x: px + 1.5, y: fin + 0.5, r: 2 }); alumbra(px + 1, fin - 1, 0.6);
  // el trono al fondo, con su alfombra y sus estandartes
  pon('trono', Math.round(cx), Y0 + 1, 0); puntos.push({ x: cx, y: Y0 + 2.6, r: 2.2, id: 'trono', texto: 'Audiencia y adornos del salón (E)' }); for (const s of [-1, 1]) { pon('estandarte', cx + s * 2.5, Y0 + 0.5); fuego(cx + s * (an / 2 - 0.5), Y0 + 0.5); }
  for (let y = Y0 + 3.5; y < fin - 1; y += 1) muebles.push({ m: 'alfombra', x: px + 1.5, y, r: 0 });
  // columnas y mesas a los lados de la alfombra
  const lado = an / 2 - 1.5; for (let y = Y0 + 4.5, k = 0; y < fin - 2; y += 2.5, k++) for (const s of [-1, 1]) { const x = cx + s * (lado - (an > 11 ? 1 : 0)), yy = Math.floor(y) + 0.5; if (k % 2 === 0) { if (an > 9) pon('columna', Math.floor(x) + 0.5, yy); else fuego(cx + s * (an / 2 - 0.5), yy); } else if (an > 11) { fuego(cx + s * (an / 2 - 0.5), yy); pon('mesa', Math.round(x), Math.round(yy), 1); } }
  // las salas, a izquierda y derecha, de atrás hacia la entrada
  const salas = ids.map((id, n) => {
    const izq = n % 2 === 0, f = n >> 1, x = izq ? X0 - MURO - AS : X0 + an + MURO, y = Y0 + 1 + f * (HS + MURO); abre(x, y, AS, HS); abre(izq ? X0 - MURO : X0 + an, y + 2, MURO, 3);
    const E = (a: number) => (izq ? x + a : x + AS - a), my = y + HS / 2; // a = distancia a la pared del fondo
    if (id === 'alcoba') { pon('cama', Math.round(E(2)), y + 2, 0); pon('chimenea', E(5) - (izq ? 0 : 1) + 0.5, y + 0.5); alumbra(E(5), y + 1, 0.8); pon('cofre', E(0.5), y + 5.5, 1); muebles.push({ m: 'alfombra', x: Math.round(E(4)) + 0.5, y: y + 4.5, r: 1 }); puntos.push({ x: E(2), y: y + 3.6, r: 2.4, id: 'descansar', texto: 'Descansar en tu cama: recuperas la vida (E)' }); }
    if (id === 'cocina') { pon('mesa', Math.round(E(4)), Math.round(my), 0); pon('chimenea', E(2) + (izq ? 0.5 : -0.5), y + 0.5); alumbra(E(2), y + 1, 0.9); pon('barriles', E(0.5), y + 5.5); pon('barriles', E(0.5), y + 3.5); puntos.push({ x: E(4), y: my, r: 2.4, id: 'comer', texto: 'Comer algo: recuperas parte de la vida (E)' }); }
    if (id === 'armeria') { for (const b of [1.5, 3.5, 5.5]) pon('armero', E(b), y + 0.5); pon('yunque', E(2.5), y + 4.5); fuego(E(0.5), y + 6.5); puntos.push({ x: E(3.5), y: y + 1.5, r: 2.4, id: 'equipo', texto: 'Cambiarte de armas y armadura (E)' }); }
    if (id === 'tesoro') { pon('oro', Math.round(E(2)), y + 2); pon('cofre', E(4.5), y + 0.5); pon('cofre', E(5.5), y + 0.5); pon('estatua', E(0.5), y + 5.5); fuego(E(3.5), y + 6.5); }
    if (id === 'biblioteca') { for (const b of [0.5, 2.5, 4.5, 6.5]) pon('estante', E(b), y + 0.5); pon('mesa', Math.round(E(3)), y + 4, 0); pon('velas', E(5.5), y + 5.5); alumbra(E(5.5), y + 5.5, 0.7); alumbra(E(3), y + 3, 0.4); puntos.push({ x: E(3), y: y + 2, r: 2.6, id: 'saber', texto: 'Consultar los libros: Árbol del Saber (E)' }); }
    if (id === 'taller') { pon(era >= 3 ? 'engranaje' : 'altar', E(1.5), y + 1.5); pon(era >= 3 ? 'caldera' : 'estatua', era >= 3 ? Math.round(E(5)) : E(4.5), era >= 3 ? y + 1 : y + 1.5); pon('mesa', Math.round(E(3)), y + 5, 0); fuego(E(0.5), y + 6.5); }
    alumbra(x + AS / 2, my, 0.35); return { id, x, y, w: AS, h: HS };
  });
  return { clase: 'castillo', clave: 'castillo', nombre: `${e.nombre} de ${ciudad}`, capa: { w, h, t, bioma: e.bioma, obra: true, piso: e.piso, limpio: true, luz }, tinte: e.tinte, ini, salida, muebles, cofres: [], menas: [], llave: null, puertas: [], pinchos: [], fuentes: [], bichos: [], jefe: null, nivel, mult: 1, puntos, salas };
}
