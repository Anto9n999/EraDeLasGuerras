// VECINOS: la gente del pueblo. Cada uno es su ficha de siempre (sprites.ts, `fichaVecino`) con la ropa de su oficio encima, y cuando
// trabaja se le ve hacerlo: de lado, con su herramienta en la mano y cuatro tiempos de verdad (alzar, bajar, golpe, recoger).
// Todo se modela con volumen (personas.ts) a la resolución exacta de la vista de cerca y se guarda la primera vez que se pide.
import { persona, type Obra, type Persona, type Util } from './personas';
import { fichaVecino, NUM_HABITANTES } from './sprites';
import { Modelo } from './cuerpos';
import { tono } from './criaturas';
import { encarga, recoge, espera } from './figuras/adelanto';
import type { Oficio } from '../juego/habitantes';

/** píxeles por casilla de dibujo: los mayores se ven a 0,85 de su tamaño y los niños a 0,66, así que en la vista de cerca (3 por casilla) salen casi 1 a 1 */
const Z_MAYOR = 2.5, Z_NINO = 2;
/** alto del dibujo de un vecino, en casillas: las 16 de siempre y cuatro de aire para el sombrero (16 de ancho, los pies en la penúltima fila) */
export const VECINO_H = 20;
export type Vestir = Oficio | 'obrero' | 'policia' | 'ladron' | 'porteador' | 'nada';
export type Tarea = Oficio | 'martillo' | 'hacha';

/** la ropa de trabajo; se queda la cara, el pelo y casi siempre el color de cada uno */
function vestido(q: Persona, o: Vestir): Persona {
  const ella = q.ella, sin = { capa: undefined, delantal: undefined, cuello: undefined, sombrero: undefined, tocado: undefined, tocado2: undefined }, pelo = q.peinado === 'calvo' && q.barba === 'perilla' ? 'corto' : q.peinado;
  switch (o) {
    case 'campo': return { ...q, sombrero: q.sombrero === 'panuelo' ? 'panuelo' : 'paja', tocado: q.sombrero === 'panuelo' ? q.tocado : '#e2c172', bota: '#5a4028' };
    case 'lena': return { ...q, ...sin, peinado: pelo, sombrero: 'gorra', tocado: '#4a6a3a', tocado2: '#33502a', ropa: '#a8402e', cinto: '#3a2418', hebilla: '#c8a040', camisa: ella ? undefined : '#e8dcc0' };
    case 'pico': return { ...q, ...sin, peinado: pelo, sombrero: 'casco', tocado: '#a8794a', tocado2: 'luz', ropa: '#6f6a64', cinto: '#3a2418' };
    case 'pesca': return { ...q, ...sin, peinado: pelo, sombrero: 'gorra', tocado: '#2f4f7a', tocado2: '#1f3658', ropa: '#5f8fb0', bota: '#c89a30' };
    case 'forja': return { ...q, ...sin, peinado: pelo, delantal: '#6a4326', ropa: q.ropa === '#c8901c' || q.ropa === '#e09a4c' ? '#8a8f98' : q.ropa };
    case 'tienda': return { ...q, capa: undefined, delantal: '#efe6d2' };
    case 'sabio': return { ...q, ...sin, peinado: pelo, vestido: true, ropa: '#43508e', cinto: '#d8b040', cuello: '#efe6d2', complemento: 'gafas' };
    case 'guardia': return { ...q, ...sin, peinado: pelo, sombrero: 'yelmo', tocado: '#b4bcc8', tocado2: '#747e8e', ropa: '#2f5aa0', cinto: '#4a3020', hebilla: '#f2c230', vestido: false };
    case 'cura': return { ...q, ...sin, peinado: pelo, vestido: true, ropa: '#e6e0d2', cinto: '#a8987a', cruz: true, sombrero: ella ? 'panuelo' : undefined, tocado: '#f4f0e6', tocado2: '#e0d8c8' };
    case 'ingeniero': return { ...q, ...sin, peinado: pelo, sombrero: 'gorra', tocado: '#7a5230', tocado2: '#5a3a20', complemento: 'gafas', ropa: '#c07a34', cinto: '#4a3020', hebilla: '#f2c230' };
    case 'domador': return { ...q, ...sin, peinado: pelo, sombrero: 'paja', tocado: '#7a5228', ropa: '#4f7a3e', cinto: '#4a2e1a', hebilla: '#d8b040', bota: '#5a3420' };
    case 'noble': return { ...q, ...sin, peinado: pelo, capa: '#7a2a8a', cuello: '#f4eee0', joyaCuello: '#f2c230', hebilla: '#f2c230', ropa: '#9a3a5a', sombrero: ella ? 'dama' : 'chistera', tocado: ella ? '#9a4aa8' : '#3a2440', tocado2: '#5a2a6a' };
    case 'obrero': return { ...q, ...sin, peinado: pelo, sombrero: 'casco', tocado: '#f2c230', cinto: '#6a4426', hebilla: '#c8ccd4', vestido: false };
    case 'policia': return { ...q, ...sin, peinado: pelo, sombrero: 'gorra', tocado: '#2a4a9a', tocado2: '#16244e', ropa: '#2a4a9a', cinto: '#16182a', hebilla: '#f2c230', vestido: false, camisa: undefined };
    case 'ladron': return { ...q, ...sin, peinado: pelo, sombrero: 'gorra', tocado: '#2e2e38', tocado2: '#1c1c24', ropa: '#4a4a58', antifaz: true };
    default: return q;
  }
}

// ---------------- herramientas y tiempos ----------------
const MAD = '#80552e', HIERRO = '#565e6c', ACERO = '#b4bcc8';
type P2 = [number, number];
/** golpe con las dos manos: al hombro, a media altura, abajo y recogiendo */
const GOLPE: { mano: P2; ang: number; incl: number; baja: number }[] = [{ mano: [-0.9, 5.6], ang: -0.75, incl: -0.5, baja: 0 }, { mano: [2.6, 6.4], ang: 0.7, incl: 0.4, baja: 0 }, { mano: [3.5, 10.2], ang: 1.95, incl: 1.2, baja: 0.5 }, { mano: [3.1, 8.6], ang: 1.15, incl: 0.6, baja: 0.2 }];
/** golpe corto con una mano (martillo, llave) */
const CORTO: typeof GOLPE = [{ mano: [1.9, 5.8], ang: -0.35, incl: -0.2, baja: 0 }, { mano: [2.8, 7.4], ang: 0.5, incl: 0.1, baja: 0 }, { mano: [3.1, 9.4], ang: 1.45, incl: 0.6, baja: 0.2 }, { mano: [2.9, 8.4], ang: 0.9, incl: 0.3, baja: 0 }];
function golpe(L: typeof GOLPE, f: number, dos: boolean, dib: (h: Util, da: boolean) => void): Obra {
  const g = L[f], q = dos ? -2 : 0, o: P2 = [g.mano[0] + Math.sin(g.ang) * q, g.mano[1] - Math.cos(g.ang) * q];
  return { ...g, otra: dos ? o : [2, 9.9], util: (h) => dib(h, f === 2) };
}
const palo = (h: Util, a: number, b: number, r = 0.42, c = MAD) => h.cap(h.en(a), r, h.en(b), r, c);
const chispas = (h: Util, x: number, y: number, c: string, c2: string) => { for (const [a, b, k] of [[-1.4, -1.2, 0], [0.4, -2.2, 1], [1.8, -1, 0], [2.4, -2.4, 1]] as const) h.px(x + a, y + b, k ? c2 : c, 0.42, 0.42); };
/** qué hace en cada uno de los cuatro tiempos (f) */
function obra(t: Tarea, f: number): Obra {
  const b = f === 1 || f === 2 ? 1 : 0;
  switch (t) {
    case 'campo': return golpe(GOLPE, f, true, (h, da) => { // azada en el surco
      palo(h, -3.4, 5.4); h.cap(h.en(5.2, -0.5), 0.55, h.en(5.2, 0.9), 0.5, HIERRO, 2.8); h.cap(h.en(5.1, 1), 0.42, h.en(4.2, 3), 0.42, ACERO, 2.7); h.cap(h.en(5.5, 1.2), 0.42, h.en(4.6, 3.2), 0.42, ACERO, 2.7); if (da) chispas(h, 8.4, 13.8, '#7a5230', '#6a9a3a'); });
    case 'lena': case 'hacha': return golpe(GOLPE, f, true, (h, da) => { // hacha (y el tocón)
      if (t === 'lena') { h.cap([9.2, 12.6], 1.5, [9.2, 13.6], 1.6, '#7a5230', -1); h.cap([9.2, 11.9], 1.35, [9.25, 11.9], 1.35, '#e0b47a', -0.6); }
      palo(h, -3.2, 5.6); h.tri(h.en(5.6, 0.2), h.en(3.8, 0.2), h.en(6.2, 2.5), ACERO); h.tri(h.en(3.8, 0.2), h.en(6.2, 2.5), h.en(3.2, 2.5), ACERO, 2.7, 0.7); h.cap(h.en(4.2, 0), 0.6, h.en(5.4, 0), 0.6, HIERRO, 2.8);
      if (da) chispas(h, 9, 11, '#f0cc90', '#e0b47a'); });
    case 'pico': return golpe(GOLPE, f, true, (h, da) => { // pico contra la roca
      h.cap([9.6, 13], 1.7, [10.6, 13.6], 1.5, '#8f8a86', -1); h.cap([8.4, 13.9], 0.9, [8.6, 13.9], 0.9, '#a49e98', -0.6);
      palo(h, -3.2, 5.2); h.curva([h.en(4.2, -3.2), h.en(6.4, 0), h.en(4, 3.4)], 0.4, 0.4, ACERO, 2.8); h.cap(h.en(5, 0), 0.65, h.en(5.4, 0), 0.65, HIERRO, 2.9); if (da) chispas(h, 9, 12, '#fff0b0', '#d6ccbc'); });
    case 'forja': return golpe(CORTO, f, false, (h, da) => { // martillo y yunque
      h.cap([7.4, 14], 0.9, [8.6, 14], 0.9, '#6a4a2c', -1.2); h.cap([7.9, 12.6], 0.8, [8, 13.4], 0.95, '#4a505c', -1); h.cap([6.6, 11.9], 0.75, [9.4, 11.9], 0.85, '#626a78', -0.8); h.cap([10, 11.8], 0.55, [11, 11.6], 0.25, '#626a78', -0.8); h.cap([6.8, 11.05], 0.4, [9, 11.05], 0.4, '#ff9a3a', -0.5);
      palo(h, -1, 3.4); h.cap(h.en(3.7, -1), 0.95, h.en(3.7, 1.1), 0.95, HIERRO, 2.8); if (da) chispas(h, 8, 10.6, '#ffd060', '#ff8a2a'); });
    case 'martillo': case 'otro': return golpe(CORTO, f, false, (h, da) => { palo(h, -1, 3.6); h.cap(h.en(3.9, -1), 0.95, h.en(3.9, 1.1), 0.95, HIERRO, 2.8); if (da) h.px(7.6, 9.4, '#fff0c0', 0.8, 0.4); });
    case 'ingeniero': { const g = [0.5, 1, 1.5, 1][f]; return { mano: [3, 8.4 + b * 0.5], otra: [2.2, 9.4], ang: g, incl: 0.4, util: (h) => { // llave inglesa en una válvula
      h.cap([9, 13.6], 0.8, [9, 9.6], 0.55, '#c8903a', -1); h.cap([8.2, 9.2], 0.9, [9.8, 9.2], 0.9, '#d8a848', -0.9); h.cap([8, 14.2], 0.6, [10, 14.2], 0.6, HIERRO, -1);
      palo(h, -1.2, 3.4, 0.5, ACERO); h.cap(h.en(4, -0.9), 0.5, h.en(5.3, -0.9), 0.42, ACERO, 2.8); h.cap(h.en(4, 0.9), 0.5, h.en(5.3, 0.9), 0.42, ACERO, 2.8); h.cap(h.en(3.6, -0.6), 0.6, h.en(3.6, 0.6), 0.6, ACERO, 2.8);
      if (f === 3) { h.px(10.6, 7.8, '#f4f4f0', 0.8, 0.8); h.px(11.4, 6.6, '#e0e4e8', 1.2, 0.8); } } }; }
    case 'pesca': return { mano: [2.8, 9 - b * 0.4], otra: [1.8, 10], ang: 0.72 - b * 0.08, incl: 0.1, util: (h) => { // caña, sedal y corcho
      h.cap(h.en(-1.8), 0.45, h.en(3), 0.36, '#b07a3e'); h.cap(h.en(3), 0.36, h.en(10.4), 0.24, '#c8985a'); h.cap(h.en(0.9, 0.7), 0.5, h.en(1, 0.7), 0.5, HIERRO, 2.8); const e = h.en(10.4), fin = 14 + (f === 2 ? 0.6 : 0);
      for (let y = e[1]; y < fin; y += 0.4) h.px(e[0], y, '#e8eef4', 0.4, 0.4); h.px(e[0] - 0.4, fin, '#e03a2e', 1.2, 0.6); h.px(e[0] - 0.4, fin + 0.6, '#ffffff', 1.2, 0.4); } };
    case 'tienda': { const y = [10, 9.4, 8.6, 9.4][f]; return { mano: [3.6, y], otra: [4.6, y + 0.2], ang: 0, incl: -0.2, util: (h) => { // caja de fruta
      h.tri([2.6, y - 2.6], [7.8, y - 2.6], [7.8, y + 0.8], '#b8864a', 2.2, 0.2); h.tri([2.6, y - 2.6], [2.6, y + 0.8], [7.8, y + 0.8], '#b8864a', 2.2, 0.2);
      for (const [x, c] of [[3.4, '#d8402e'], [4.7, '#e8a030'], [6, '#d8402e'], [7.1, '#7ab03a']] as const) h.cap([x, y - 2.9], 0.85, [x + 0.05, y - 2.9], 0.85, c, 1.6);
      h.px(2.6, y - 1, '#7a5228', 5.2, 0.4); h.px(2.6, y - 2.6, '#d8a868', 5.2, 0.4); } }; }
    case 'sabio': return { mano: [3.2, 9], otra: [4.4, 9.2], ang: 0, incl: 0.3, util: (h) => { // libro abierto, y pasa la página
      h.tri([2.4, 6.4], [5, 7.2], [5, 9.8], '#8a2a2a', 2.2, 0); h.tri([2.4, 6.4], [2.4, 9], [5, 9.8], '#8a2a2a', 2.2, 0); h.tri([7.6, 6.4], [5, 7.2], [5, 9.8], '#8a2a2a', 2.2, 0.3); h.tri([7.6, 6.4], [7.6, 9], [5, 9.8], '#8a2a2a', 2.2, 0.3);
      h.tri([2.8, 6.1], [5, 6.8], [5, 9.2], '#f0e6cc', 2.4, 0.2); h.tri([2.8, 6.1], [2.8, 8.4], [5, 9.2], '#f0e6cc', 2.4, 0.2); h.tri([7.2, 6.1], [5, 6.8], [5, 9.2], '#f0e6cc', 2.4, 0.5); h.tri([7.2, 6.1], [7.2, 8.4], [5, 9.2], '#f0e6cc', 2.4, 0.5);
      for (const y of [7.1, 7.9]) { h.px(3.2, y, '#a08a6a', 1.2, 0.4); h.px(5.6, y, '#a08a6a', 1.2, 0.4); } if (f === 2) h.tri([5, 6.8], [5.6, 4.6], [5, 9], '#fffaf0', 2.6, 0.6); } };
    case 'guardia': return { mano: [4, 9.2], ang: 0, incl: f >= 2 ? 0.1 : 0, baja: b * 0.4, util: (h) => { // lanza en guardia y escudo
      palo(h, -5.2, 9.4, 0.42); h.tri(h.en(9.2, -0.95), h.en(9.2, 0.95), h.en(12.4, 0), ACERO); h.cap(h.en(9, -0.2), 0.6, h.en(9, 0.2), 0.6, '#d8b040', 2.8); } };
    case 'cura': return { mano: [4.2, 8.2 - b * 0.5], otra: [2.4, 10.4], ang: 0, util: (h) => { // frasco en alto y maletín rojo con la cruz blanca
      h.cap(h.en(0.8), 0.95, h.en(1.3), 0.95, '#5ac8a0', 2.8); h.cap(h.en(2.3), 0.4, h.en(2.8), 0.4, '#d8f0f0', 2.8); h.cap(h.en(3.2), 0.45, h.en(3.3), 0.45, '#b07a44', 2.9);
      h.cap([1.4, 12.2], 1, [3.4, 12.2], 1, '#c8282c', 2.9); h.cap([1.8, 11], 0.3, [3, 11], 0.3, '#7a1a1c', 2.8); h.px(2.2, 11.6, '#ffffff', 0.4, 1.2); h.px(1.8, 12, '#ffffff', 1.2, 0.4); if (b) { h.px(5.8, 5, '#d8fff0', 0.4, 0.4); h.px(3.4, 3.6, '#d8fff0', 0.4, 0.4); } } };
    case 'domador': return { mano: [3, 7.4 - b * 0.4], otra: [2, 10], ang: 0.9, util: (h) => { // premio en la mano y una cría de lagarto que salta a por él
      const s = [0, 1.2, 1.6, 0.4][f], y = 13.4 - s, v = '#5aa040'; h.cap(h.en(1), 0.75, h.en(1.8), 0.6, '#d8705a', 2.8); h.cap([8.4, y], 1.35, [10.2, y + 0.1], 1.2, v, 1); h.cap([7.6, y - 1.5], 1.15, [6.9, y - 1.4], 0.8, v, 1.2); h.curva([[10.8, y], [12.6, y + 0.4], [13.8, y - 0.8]], 0.85, 0.25, v, 0.9);
      h.cap([8.6, y + 0.8], 0.5, [8.4, y + 1.5], 0.45, tono(v, -0.12), 1.3); h.cap([10.2, y + 0.8], 0.5, [10.4, y + 1.5], 0.45, tono(v, -0.12), 1.3); h.px(7.2, y - 2, '#20180f', 0.4, 0.8); h.px(7.6, y - 2, '#ffe070', 0.4, 0.4); for (const x of [8.4, 9.4, 10.4]) h.tri([x - 0.5, y - 1.1], [x + 0.5, y - 1.1], [x, y - 2], '#e8b040', 0.9); } };
    case 'noble': return { mano: [3.2, 8.6], otra: [4, 9.2], ang: 0, incl: -0.2, util: (h) => { // lee un decreto con su sello
      const y = b * 0.4; h.tri([3, 5.4 + y], [7, 5.4 + y], [7, 10.4 + y], '#f0e4c4', 2.3, 0.4); h.tri([3, 5.4 + y], [3, 10.4 + y], [7, 10.4 + y], '#f0e4c4', 2.3, 0.4); h.cap([3, 5.2 + y], 0.55, [7, 5.2 + y], 0.55, '#d8c494', 2.5); h.cap([3, 10.6 + y], 0.55, [7, 10.6 + y], 0.55, '#d8c494', 2.5);
      for (const k of [6.4, 7.2, 8]) h.px(3.8, k + y, '#9a8462', k > 7.5 ? 1.6 : 2.4, 0.4); h.cap([6.1, 9.2 + y], 0.65, [6.15, 9.2 + y], 0.65, '#c03030', 2.9); } };
  }
}

// ---------------- lo que se pide desde el juego ----------------
const guardados = new Map<string, HTMLCanvasElement>();
function guarda(k: string, f: () => HTMLCanvasElement) { let c = guardados.get(k); if (!c) { if (guardados.size > 2500) guardados.clear(); guardados.set(k, (c = f())); } return c; }
const num = (v: number) => ((v % NUM_HABITANTES) + NUM_HABITANTES) % NUM_HABITANTES, ORDEN = [0, 2, 1, 3], ORDEN_OTRA = [0, 4, 1, 2, 3];
/** De pie o andando (16×VECINO_H casillas). paso 0-3 = andando; -1 = quieto, y respira. */
export function vecino(v: number, dir: number, paso: number, ropa: Vestir = 'nada', nino = false): HTMLCanvasElement {
  v = num(v); const fr = paso < 0 ? ((performance.now() / 700 + v * 0.37) % 2 < 1 ? 0 : 4) : ORDEN[paso & 3];
  const p = `${v}|${ropa}|${dir}|${fr}|${nino ? 1 : 0}`; const q = `v${v}|${ropa}|${nino ? 1 : 0}`; if (!guardados.has(p) && espera(q, p)) for (const o of ORDEN_OTRA) { const c = guardados.get(`${v}|${ropa}|${dir}|${o}|${nino ? 1 : 0}`); if (c) return c; } // la pose está al llegar del otro hilo: mientras, la que tenía
  return guarda(p, () => { const c = recoge(q, p) ?? sacaVecino(p); encarga(q, vistasDe(v, ropa, nino, p), 0); return c; });
}
/** dibuja al vecino de esa ficha (también desde el hilo que adelanta las figuras) */
export function sacaVecino(p: string): HTMLCanvasElement { const [v, ropa, dir, fr, n] = p.split('|'); return persona(vestido(fichaVecino(+v), ropa as Vestir), +dir, +fr, n === '1' ? Z_NINO : Z_MAYOR, undefined, VECINO_H - 16); }
/** todas sus vistas menos la que ya se tiene: primero las del lado al que mira */
const vistasDe = (v: number, ropa: Vestir, nino: boolean, ya: string) => { const d0 = +ya.split('|')[2]; return [0, 1, 2, 3].sort((a, b) => +(b === d0) - +(a === d0)).flatMap((d) => [0, 1, 2, 3, 4].map((f) => `${v}|${ropa}|${d}|${f}|${nino ? 1 : 0}`)).filter((k) => k !== ya); };
/** los cuatro tiempos, con pausa arriba y abajo para que el golpe pese */
const TIEMPOS = [0, 0, 1, 2, 2, 3];
/** Trabajando (OBRA_W×OBRA_H casillas, centro en 17 y pies en la fila 25), mirando a la derecha o a la izquierda. `t` = milisegundos. */
export function trabajando(v: number, tarea: Tarea, t: number, izquierda: boolean, ropa: Vestir = 'nada'): HTMLCanvasElement { return fotoTrabajo(num(v), tarea, TIEMPOS[Math.floor(t / (tarea === 'guardia' || tarea === 'sabio' || tarea === 'noble' ? 420 : 150) + v) % 6], izquierda, ropa); }
export const fotoTrabajo = (v: number, tarea: Tarea, f: number, izquierda: boolean, ropa: Vestir) => guarda(`${v}|${ropa}|t${tarea}|${f}|${izquierda ? 1 : 0}`, () => persona(vestido(fichaVecino(v), ropa), izquierda ? 3 : 2, 0, Z_MAYOR, obra(tarea, f)));

// ---------------- lo que se lleva encima ----------------
/** Bultos (24×20 píxeles, para verse a 9,4×7,8 casillas): caja de tablas, saco atado, lingotes o frasco de éter, según lo que sea. */
export function bulto(clase: 'caja' | 'saco' | 'lingotes' | 'troncos', color: string): HTMLCanvasElement {
  return guarda(`b|${clase}|${color}`, () => {
    const m = new Modelo(10, 8, Z_NINO), li = { textura: 'liso' as const, suave: 0.3 }, det: [number, number, string, number, number][] = [], osc = tono(color, -0.3), cl = tono(color, 0.25);
    if (clase === 'caja') { m.tri([0.6, 0.8], [9.4, 0.8], [9.4, 7.4], color, 0, 0.3); m.tri([0.6, 0.8], [0.6, 7.4], [9.4, 7.4], color, 0, 0.3); det.push([0.6, 0.8, cl, 8.8, 0.4], [0.6, 2.8, osc, 8.8, 0.4], [0.6, 5, osc, 8.8, 0.4], [1.8, 0.8, osc, 0.4, 6.6], [7.8, 0.8, osc, 0.4, 6.6], [1.2, 0.8, cl, 0.6, 6.6], [8.2, 0.8, cl, 0.6, 6.6]); }
    else if (clase === 'saco') { m.cap(3.4, 5, 2.6, 6.6, 5, 2.6, color, li); m.cap(5, 2.2, 0.9, 5, 3.4, 1.7, color, li); m.cap(4.2, 0.8, 0.6, 5.8, 0.8, 0.6, color, { ...li, z: 0.5 }); m.cap(4.1, 1.8, 0.36, 5.9, 1.8, 0.36, '#6a4426', { ...li, z: 2 }); }
    else if (clase === 'lingotes') { for (const [x, y] of [[2.4, 6.4], [5, 6.4], [7.6, 6.4], [3.7, 4.2], [6.3, 4.2], [5, 2]]) { m.cap(x - 0.6, y, 0.95, x + 0.6, y, 0.95, color, { ...li, z: (7 - y) * 0.3 }); det.push([x - 0.8, y - 0.6, cl, 1.2, 0.4]); } }
    else for (const [x, y] of [[2.4, 5.8], [5, 5.8], [7.6, 5.8], [3.7, 3.4], [6.3, 3.4]]) { m.cap(x, y, 1.45, x + 0.05, y, 1.45, color, { ...li, z: (6 - y) * 0.4 }); det.push([x - 0.8, y - 0.8, '#e8c48a', 1.6, 1.6], [x - 0.2, y - 0.2, '#a87440', 0.4, 0.4]); }
    const { c, ctx } = m.pintar(); for (const [x, y, col, w, h] of det) { ctx.fillStyle = col; ctx.fillRect(Math.round((x + 1) * Z_NINO), Math.round((y + 1) * Z_NINO), Math.max(1, Math.round(w * Z_NINO)), Math.max(1, Math.round(h * Z_NINO))); } return c;
  });
}
/** Pancarta de los manifestantes: 10×16 casillas, el palo abajo en el centro. */
export function pancarta(n: number): HTMLCanvasElement {
  return guarda('p|' + (n % 3), () => {
    const m = new Modelo(8, 14, Z_MAYOR), li = { textura: 'liso' as const, suave: 0.3 }; m.cap(4, 2, 0.4, 4, 13.4, 0.4, MAD, { ...li, z: -1 }); m.tri([0.4, 0.4], [7.6, 0.4], [7.6, 6], '#f4ecd8', 0, 0.35); m.tri([0.4, 0.4], [0.4, 6], [7.6, 6], '#f4ecd8', 0, 0.35);
    const { c, ctx } = m.pintar(), p = (x: number, y: number, col: string, w: number, h: number) => { ctx.fillStyle = col; ctx.fillRect(Math.round((x + 1) * Z_MAYOR), Math.round((y + 1) * Z_MAYOR), Math.round(w * Z_MAYOR), Math.round(h * Z_MAYOR)); }, r = '#c8322e';
    if (n % 3 === 0) { p(3.6, 1.2, r, 0.8, 2.4); p(3.6, 4.4, r, 0.8, 0.8); } // !
    else if (n % 3 === 1) { p(1.6, 2, r, 4.8, 0.8); p(1.6, 3.6, r, 3.2, 0.8); } else for (let k = 0; k < 4; k++) { p(2.4 + k * 0.8, 1.6 + k * 0.8, r, 0.8, 0.8); p(4.8 - k * 0.8, 1.6 + k * 0.8, r, 0.8, 0.8); } // aspa
    return c;
  });
}
/** Sentado en el suelo y tapado con una manta de cuadros (los que duermen a la puerta del castillo). Del mismo tamaño que `vecino`. */
export function conManta(v: number, color: string): HTMLCanvasElement {
  v = num(v); return guarda(`m|${v}|${color}`, () => {
    const Z = Z_MAYOR, m = new Modelo(18, 18, Z), t = (x0: number, y0: number, r0: number, x1: number, y1: number, r1: number, c = color, z = 0) => m.cap(9 + x0, y0 + 1, r0, 9 + x1, y1 + 1, r1, c, { textura: 'liso', z, suave: 0.8 }), osc = tono(color, -0.3), cl = tono(color, 0.3);
    t(-1.4, 10.2, 2, 1.4, 10.2, 2); t(-2.6, 13, 2, 2.6, 13, 2); t(-3.4, 13.6, 1.3, 3.4, 13.6, 1.3); t(-0.6, 12.4, 2, 1.6, 12.6, 1.8, color, 0.6);
    const { c, ctx } = m.pintar(), d = ctx.getImageData(0, 0, c.width, c.height).data, p = (x: number, y: number, col: string) => { const X = Math.round(x * Z), Y = Math.round(y * Z), k = (Y * c.width + X) * 4; if (d[k + 3] && d[k] + d[k + 1] + d[k + 2] > 150) { ctx.fillStyle = col; ctx.fillRect(X, Y, 1, 1); } };
    for (let y = 9; y < 17.4; y += 1 / Z) for (const x of [6.4, 9.2, 12, 14.8]) p(x + (y - 13) * (x - 10) * 0.05, y, osc); for (let x = 3; x < 17; x += 1 / Z) for (const y of [12.4, 15]) p(x, y, y > 14 ? cl : osc);
    const o = document.createElement('canvas'), A = VECINO_H - 16; o.width = 16 * Z; o.height = VECINO_H * Z; const g = o.getContext('2d')!, q = persona(fichaVecino(v), 0, 0, Z, undefined, A), alto = Math.round((8.6 + A) * Z); g.drawImage(q, 0, 0, q.width, alto, 0, Math.round(2 * Z), q.width, alto); g.drawImage(c, -2 * Z, (A - 2) * Z); return o;
  });
}
