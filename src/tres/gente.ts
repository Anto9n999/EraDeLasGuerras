// JUEGO 3D: qué hace cada vecino en cada momento (trabajar, levantar obras, pasear, dormir) y cómo anda hasta allí.
import type { Figura } from './motor';
import * as P from './partida';
import { LADO, W, arbolesEn, casillaDe, cosasDe, esArbol, nivel, penasco, roca, azar } from './mapa';

export interface Persona extends Figura { id: number; ruta: [number, number][]; fin: [number, number] | null; dentro: boolean; espera: number; fase: number; vel: number; tarea: string; meta: string; oculto: boolean; turno: number }
const PASO = [2, 1, 3, 1], ELLA = [1, 3, 5, 7];
const DE_EL = ['Aruk', 'Bogo', 'Drogan', 'Garok', 'Hurn', 'Kano', 'Orm', 'Rauk', 'Tarok', 'Ulmo', 'Varg', 'Zeko'], DE_ELLA = ['Aiya', 'Brisa', 'Dara', 'Enna', 'Hena', 'Isha', 'Luma', 'Mirka', 'Nara', 'Oda', 'Saya', 'Teka'], APODO = ['Pie Ligero', 'Mano Firme', 'Ojo de Iguana', 'Piel de Lagarto', 'Voz de Trueno', 'Diente de Hueso', 'Cola Larga', 'Paso Lento', 'Fuego Manso', 'Pluma Roja'];
export const nombre = (id: number) => { const L = ELLA.includes(id % 8) ? DE_ELLA : DE_EL; return `${L[Math.floor(azar(id, 1, 3) * L.length)]} ${APODO[Math.floor(azar(id, 2, 3) * APODO.length)]}`; };
const med = (i: number, j: number, s = 0): [number, number] => [W(i) + 24 + (Math.random() - 0.5) * s, W(j) + 24 + (Math.random() - 0.5) * s];

export function crearGente() {
  const gente = new Map<number, Persona>(); let suelo: P.Suelo | null = null, clave = '';
  const olvidar = () => { suelo = null; for (const g of gente.values()) if (!g.oculto) { g.ruta = []; g.fin = null; g.meta = ''; g.espera = Math.random(); } };
  const nace = (id: number, c: [number, number]): Persona => { const [x, y] = med(...c, 20), g: Persona = { id, x, y, dir: 0, fr: 0, tipo: id % 8, ruta: [], fin: null, dentro: false, espera: Math.random() * 2, fase: Math.random() * 4, vel: 0.95 + azar(id, 4) * 0.3, tarea: 'Mira a su alrededor', meta: '', oculto: false, turno: Math.floor(Math.random() * 4) }; gente.set(id, g); return g; };
  function ir(p: P.Partida, g: Persona, c: [number, number], punto: [number, number] | null, meta: string, tarea: string, dentro = false): boolean { suelo ??= P.suelo(p); const r = P.camino(suelo, [casillaDe(g.x), casillaDe(g.y)], c); if (!r) return false; g.ruta = r; g.fin = punto ?? med(...c, 22); g.meta = meta; g.tarea = tarea; g.dentro = dentro; return true; }
  /** un sitio de trabajo alrededor del edificio: un árbol, un surco o la roca */
  function faena(p: P.Partida, g: Persona, b: P.Edificio): boolean {
    const d = P.DEF[b.tipo], casa = P.puerta(b); g.turno++; if (b.tipo !== 'granja' && g.turno % 2) return ir(p, g, casa, null, 'curro', d.oficio ?? '');
    if (b.tipo === 'granja') { const L = P.casillas(b), [i, j] = L[Math.floor(Math.random() * L.length)], [x, y] = P.centro(b), [w, h] = P.medidas(b.tipo, b.r); return ir(p, g, casa, [Math.max(x - w * 24 + 14, Math.min(x + w * 24 - 14, W(i) + Math.random() * 48)), Math.max(y - h * 24 + 14, Math.min(y + h * 24 - 14, W(j) + Math.random() * 48))], 'curro', d.oficio ?? '', true); }
    const L: [number, number][] = [], [w, h] = P.medidas(b.tipo, b.r), R = b.tipo === 'lenador' ? 4 : 2, s = (suelo ??= P.suelo(p)); for (let i = b.i - R; i < b.i + w + R; i++) for (let j = b.j - R; j < b.j + h + R; j++) if (nivel(i, j) === nivel(b.i, b.j) && s.coste[j * LADO + i] && !P.limpia(p, i, j) && (b.tipo === 'lenador' ? arbolesEn(i, j) : roca(i, j))) L.push([i, j]); else if (b.tipo === 'cantera' && penasco(i, j) && !P.limpia(p, i, j)) for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (s.coste[(j + c) * LADO + i + a]) L.push([i + a, j + c]);
    if (!L.length) return ir(p, g, casa, null, 'curro', d.oficio ?? ''); const c = L[Math.floor(Math.random() * L.length)], a = cosasDe(...c).find(esArbol); return ir(p, g, c, a && b.tipo === 'lenador' ? [a.x + 5, a.y + 9] : null, 'curro', d.oficio ?? '') || ir(p, g, casa, null, 'curro', d.oficio ?? '');
  }
  function decidir(p: P.Partida, g: Persona, v: P.Vecino, casas: Map<number, number>, n: number) {
    const fuego = p.ed.find((b) => b.tipo === 'hoguera')!; if (P.esNoche(p.hora)) { const b = p.ed.find((x) => x.id === casas.get(g.id)); if (b) { if (g.meta === 'casa') { g.oculto = true; g.tarea = 'Duerme en su casa'; g.espera = 1; return; } if (ir(p, g, P.puerta(b), null, 'casa', 'Vuelve a casa')) return; } const a = n * 2.4; if (g.meta !== 'raso') ir(p, g, [fuego.i + (Math.cos(a) > 0 ? 2 : -1), fuego.j + (Math.sin(a) > 0 ? 1 : 0)], null, 'raso', 'Duerme al raso, junto al fuego'); g.espera = 3; return; }
    if (g.oculto) { g.oculto = false; g.meta = ''; } const t = p.ed.find((b) => b.id === v.trabajo); if (t && faena(p, g, t)) return;
    const obras = p.ed.filter((b) => !P.acabado(b)); if (obras.length && !t) { const b = obras[Math.floor(n / 2) % obras.length], [w, h] = P.medidas(b.tipo, b.r), L: [number, number][] = []; for (let i = b.i - 1; i <= b.i + w; i++) for (let j = b.j - 1; j <= b.j + h; j++) if ((i < b.i || i >= b.i + w || j < b.j || j >= b.j + h) && nivel(i, j) === nivel(b.i, b.j) && (suelo ??= P.suelo(p)).coste[j * LADO + i]) L.push([i, j]); if (L.length && ir(p, g, L[Math.floor(Math.random() * L.length)], null, 'curro', `Levanta: ${P.DEF[b.tipo].nombre.toLowerCase()}`)) return; }
    for (let k = 0; k < 4; k++) { const i = fuego.i - 3 + Math.floor(Math.random() * 8), j = fuego.j - 3 + Math.floor(Math.random() * 8); if (nivel(i, j) >= 0 && (suelo ??= P.suelo(p)).coste[j * LADO + i] && ir(p, g, [i, j], null, 'paseo', 'Pasea por el campamento')) return; } g.espera = 2;
  }
  function mover(p: P.Partida, dt: number) {
    const k = p.ed.map((b) => `${b.id},${b.i},${b.j},${b.r},${b.obra >= 1}`).join(';') + '|' + p.sendas.length; if (k !== clave) { clave = k; olvidar(); } const casas = P.casas(p), vivos = new Set(p.vecinos.map((v) => v.id)); for (const id of gente.keys()) if (!vivos.has(id)) gente.delete(id);
    p.vecinos.forEach((v, n) => { const g = gente.get(v.id) ?? nace(v.id, P.LLEGADA); if (g.oculto && P.esNoche(p.hora)) return; if (g.espera > 0) { g.espera -= dt; if (g.meta === 'curro' && !g.ruta.length) { g.fase += dt * 3.4; g.fr = [0, 1, 3, 1][Math.floor(g.fase) & 3]; } else g.fr = 0; return; }
      const fin = g.ruta.length ? med(...g.ruta[0]) : g.fin; if (!fin) { decidir(p, g, v, casas, n); return; } const sig = g.ruta[0], [tx, ty] = sig ? (g.ruta.length === 1 && !g.dentro && g.fin ? g.fin : [W(sig[0]) + 24 + ((g.id * 7) % 17) - 8, W(sig[1]) + 24 + ((g.id * 11) % 17) - 8]) : g.fin!, dx = tx - g.x, dy = ty - g.y, l = Math.hypot(dx, dy), v1 = g.vel * 48 * dt * (P.esNoche(p.hora) ? 1.5 : 1);
      if (l <= v1 + 0.5) { g.x = tx; g.y = ty; if (sig) { g.ruta.shift(); if (!g.ruta.length && !g.dentro) g.fin = null; } else g.fin = null; if (!g.ruta.length && !g.fin) { if (g.meta === 'casa') g.espera = 0.01; else g.espera = g.meta === 'curro' ? 3 + Math.random() * 4 : g.meta === 'raso' ? 5 : 2 + Math.random() * 5; g.fr = 0; } return; }
      g.x += (dx / l) * v1; g.y += (dy / l) * v1; const lado = Math.abs(dx) > Math.abs(dy) * (g.dir & 1 ? 0.8 : 1.25); g.dir = lado ? (dx > 0 ? 3 : 1) : dy > 0 ? 0 : 2; g.fase += dt * g.vel * 7; g.fr = PASO[Math.floor(g.fase) & 3]; });
  }
  /** pone a los vecinos ya repartidos por el campamento (al cargar la partida) */
  const situar = (p: P.Partida) => { gente.clear(); const h = p.ed.find((b) => b.tipo === 'hoguera')!; p.vecinos.forEach((v, n) => nace(v.id, [h.i - 1 + (n % 4), h.j + (n % 8 < 4 ? -1 : 2)])); };
  return { mover, situar, uno: (id: number) => gente.get(id), visibles: () => [...gente.values()].filter((g) => !g.oculto) };
}
