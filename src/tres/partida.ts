// JUEGO 3D: las reglas de la partida (edificios, recursos, vecinos, días). Sin dibujo: se prueba con tests.
import { LADO, altura, arbolesEn, azar, escalera, esAgua, nivel, paso, penasco, roca, W } from './mapa';

export type Rec = 'comida' | 'madera' | 'piedra';
export const RECURSOS: Rec[] = ['comida', 'madera', 'piedra'];
export type Tipo = 'jefe' | 'hoguera' | 'tienda' | 'choza' | 'granja' | 'lenador' | 'cantera' | 'almacen' | 'antorcha' | 'totem';
export interface Def { nombre: string; desc: string; w: number; h: number; coste: Partial<Record<Rec, number>>; obra: number; puestos: number; oficio?: string; vivienda?: number; cabe?: number; produce?: { r: Rec; porMin: number }; fijo?: boolean }
export const DEF: Record<Tipo, Def> = {
  jefe: { nombre: 'Casa del jefe', desc: 'El corazón de la tribu. Guarda 300 de cada recurso.', w: 4, h: 3, coste: {}, obra: 0, puestos: 0, cabe: 300, fijo: true },
  hoguera: { nombre: 'Hoguera del clan', desc: 'Donde se reúnen los que no tienen nada que hacer y duermen los que no tienen casa.', w: 2, h: 2, coste: {}, obra: 0, puestos: 0, fijo: true },
  tienda: { nombre: 'Tienda de pieles', desc: 'La vivienda de los primeros días: caben 3 vecinos.', w: 2, h: 2, coste: { madera: 25 }, obra: 6, puestos: 0, vivienda: 3 },
  choza: { nombre: 'Choza', desc: 'Casa de barro y paja para 4 vecinos.', w: 2, h: 2, coste: { madera: 30 }, obra: 8, puestos: 0, vivienda: 4 },
  granja: { nombre: 'Granja', desc: 'Da comida. Se puede poner en cualquier llano.', w: 2, h: 3, coste: { madera: 40 }, obra: 12, puestos: 4, oficio: 'Cultiva la huerta', produce: { r: 'comida', porMin: 42 } },
  lenador: { nombre: 'Leñador', desc: 'Da madera. Rinde según los árboles que tenga cerca.', w: 3, h: 2, coste: { madera: 50, piedra: 15 }, obra: 14, puestos: 4, oficio: 'Tala en el bosque', produce: { r: 'madera', porMin: 40 } },
  cantera: { nombre: 'Cantera', desc: 'Da piedra. Tiene que estar junto a un cortado o a un peñasco.', w: 3, h: 2, coste: { madera: 60 }, obra: 16, puestos: 5, oficio: 'Pica piedra', produce: { r: 'piedra', porMin: 28 } },
  almacen: { nombre: 'Almacén', desc: 'Guarda 600 más de cada recurso, a salvo de los ratones.', w: 2, h: 2, coste: { madera: 80, piedra: 40 }, obra: 15, puestos: 0, cabe: 600 },
  antorcha: { nombre: 'Antorcha', desc: 'Alumbra de noche.', w: 1, h: 1, coste: { madera: 5 }, obra: 2, puestos: 0 },
  totem: { nombre: 'Tótem', desc: 'Adorno para la plaza, con la calavera de un reptil.', w: 1, h: 1, coste: { madera: 30, piedra: 20 }, obra: 8, puestos: 0 },
};
export const CONSTRUIBLES: Tipo[] = ['choza', 'tienda', 'granja', 'lenador', 'cantera', 'almacen', 'antorcha', 'totem'];

export interface Edificio { id: number; tipo: Tipo; i: number; j: number; r: number; obra: number; quiere: number }
export interface Vecino { id: number; trabajo: number }
export interface Partida { v: 1; hora: number; dia: number; rec: Record<Rec, number>; ed: Edificio[]; sendas: string[]; limpias: string[]; vecinos: Vecino[]; sig: number; llega: number; hambre: number; meta: number }
export type Suceso = { q: 'terminado' | 'llega' | 'marcha' | 'hambre' | 'meta'; id?: number; texto?: string };
export const DIA_SEG = 20, NOCHE_SEG = 6; // segundos reales que dura cada hora, de día y de noche (la noche pasa deprisa)
export const esNoche = (h: number) => h < 6 || h >= 21;
const COME = 2.6; // comida por vecino y minuto (de día)

// ---------------- Sitio ----------------
export const medidas = (tipo: Tipo, r: number): [number, number] => (r & 1 ? [DEF[tipo].h, DEF[tipo].w] : [DEF[tipo].w, DEF[tipo].h]);
export const casillas = (b: { tipo: Tipo; i: number; j: number; r: number }): [number, number][] => { const [w, h] = medidas(b.tipo, b.r), L: [number, number][] = []; for (let a = 0; a < w; a++) for (let c = 0; c < h; c++) L.push([b.i + a, b.j + c]); return L; };
export const centro = (b: { tipo: Tipo; i: number; j: number; r: number }): [number, number, number] => { const [w, h] = medidas(b.tipo, b.r), x = W(b.i) + w * 24, y = W(b.j) + h * 24; return [x, y, Math.max(0, nivel(b.i, b.j)) * 42]; };
/** casilla que hay delante de la puerta (r: 0 mira a +y, 1 a -x, 2 a -y, 3 a +x) */
export function puerta(b: { tipo: Tipo; i: number; j: number; r: number }): [number, number] { const [w, h] = medidas(b.tipo, b.r), a = b.i + Math.floor((w - 1) / 2), c = b.j + Math.floor((h - 1) / 2); return b.r === 0 ? [a, b.j + h] : b.r === 1 ? [b.i - 1, c] : b.r === 2 ? [a, b.j - 1] : [b.i + w, c]; }
export const ocupadas = (p: Partida) => { const m = new Map<string, Edificio>(); for (const b of p.ed) for (const c of casillas(b)) m.set(c.join(), b); return m; };
export const limpia = (p: Partida, i: number, j: number) => p.limpias.includes(i + ',' + j);
const cerca = (b: { tipo: Tipo; i: number; j: number; r: number }, R: number, f: (i: number, j: number) => number) => { const [w, h] = medidas(b.tipo, b.r); let n = 0; for (let i = b.i - R; i < b.i + w + R; i++) for (let j = b.j - R; j < b.j + h + R; j++) n += f(i, j); return n; };
/** cuánto rinde el sitio, de 0 a 1 */
export function rinde(p: Partida, b: { tipo: Tipo; i: number; j: number; r: number }): number {
  if (b.tipo === 'lenador') { const n = cerca(b, 4, (i, j) => (limpia(p, i, j) ? 0 : arbolesEn(i, j))); return n < 4 ? 0 : Math.min(1, 0.25 + n / 32); }
  if (b.tipo === 'cantera') { const n = cerca(b, 1, (i, j) => (roca(i, j) ? 1 : 0)) + cerca(b, 2, (i, j) => (penasco(i, j) && !limpia(p, i, j) ? 3 : 0)); return n ? Math.min(1, 0.4 + n / 8) : 0; }
  return 1;
}
/** por qué no se puede poner ahí ('' si se puede). `yo` = el que se está moviendo */
export function pega(p: Partida, b: { tipo: Tipo; i: number; j: number; r: number }, yo = 0, oc = ocupadas(p)): string {
  const L = casillas(b), n = nivel(b.i, b.j); for (const [i, j] of L) { if (nivel(i, j) < 0) return 'Se sale del mapa'; if (esAgua(i, j)) return 'Ahí hay agua'; if (nivel(i, j) !== n) return 'El suelo no es llano'; if (escalera(i, j) !== undefined) return 'Taparía la escalera'; const o = oc.get(i + ',' + j); if (o && o.id !== yo) return 'Ya está ocupado'; }
  if (DEF[b.tipo].w > 1) { const [a, c] = puerta(b), o = oc.get(a + ',' + c), dentro = L.some(([i, j]) => paso(i, j, a, c)); if (!dentro || (o && o.id !== yo)) return 'La puerta queda tapada'; for (const e of p.ed) if (e.id !== yo && DEF[e.tipo].w > 1) { const [x, y] = puerta(e); if (L.some(([i, j]) => i === x && j === y)) return `Taparía la puerta: ${DEF[e.tipo].nombre.toLowerCase()}`; } }
  if (b.tipo === 'lenador' && !rinde(p, b)) return 'Necesita árboles cerca'; if (b.tipo === 'cantera' && !rinde(p, b)) return 'Necesita un cortado o un peñasco al lado'; return '';
}

// ---------------- Cuentas ----------------
export const acabado = (b: Edificio) => b.obra >= 1;
export const tope = (p: Partida) => p.ed.reduce((a, b) => a + (acabado(b) ? DEF[b.tipo].cabe ?? 0 : 0), 0);
export const plazas = (p: Partida) => p.ed.reduce((a, b) => a + (acabado(b) ? DEF[b.tipo].vivienda ?? 0 : 0), 0);
export const plantilla = (p: Partida, id: number) => p.vecinos.reduce((a, v) => a + (v.trabajo === id ? 1 : 0), 0);
export const libres = (p: Partida) => p.vecinos.filter((v) => !v.trabajo).length;
export const llega = (p: Partida, t: Tipo) => RECURSOS.every((r) => p.rec[r] >= (DEF[t].coste[r] ?? 0));
export const produccion = (p: Partida, b: Edificio) => { const d = DEF[b.tipo]; return d.produce && acabado(b) ? (d.produce.porMin * plantilla(p, b.id) * rinde(p, b)) / d.puestos : 0; };
/** lo que entra menos lo que se gasta, por minuto de día */
export function ritmo(p: Partida): Record<Rec, number> { const s = { comida: -p.vecinos.length * COME, madera: 0, piedra: 0 }; for (const b of p.ed) { const d = DEF[b.tipo].produce; if (d) s[d.r] += produccion(p, b); } return s; }
/** en qué casa duerme cada vecino (0 = al raso) */
export function casas(p: Partida): Map<number, number> { const m = new Map<number, number>(); let k = 0; for (const b of p.ed) if (acabado(b)) for (let n = 0; n < (DEF[b.tipo].vivienda ?? 0) && k < p.vecinos.length; n++) m.set(p.vecinos[k++].id, b.id); return m; }
const RANGOS: [number, string][] = [[0, 'Campamento'], [10, 'Poblado'], [18, 'Aldea tribal'], [30, 'Gran aldea'], [45, 'Tribu poderosa']];
export const rango = (p: Partida) => RANGOS.filter(([n]) => p.vecinos.length >= n).pop()![1];

export interface Meta { texto: string; hecho: (p: Partida) => boolean; premio: Partial<Record<Rec, number>> }
const hay = (p: Partida, t: Tipo, n = 1) => p.ed.filter((b) => b.tipo === t && acabado(b)).length >= n;
export const METAS: Meta[] = [
  { texto: 'Construye una granja: la comida se acaba', hecho: (p) => hay(p, 'granja'), premio: { madera: 40 } },
  { texto: 'Pon un leñador junto al bosque', hecho: (p) => hay(p, 'lenador'), premio: { comida: 60 } },
  { texto: 'Levanta una choza para que lleguen vecinos', hecho: (p) => hay(p, 'choza'), premio: { madera: 30 } },
  { texto: 'Abre una cantera al pie de un cortado', hecho: (p) => hay(p, 'cantera'), premio: { piedra: 30 } },
  { texto: 'Llega a 12 vecinos', hecho: (p) => p.vecinos.length >= 12, premio: { comida: 80, madera: 40 } },
  { texto: 'Construye un almacén', hecho: (p) => hay(p, 'almacen'), premio: { piedra: 40 } },
  { texto: 'Llega a 20 vecinos', hecho: (p) => p.vecinos.length >= 20, premio: { comida: 120, madera: 120 } },
  { texto: 'Alza un tótem para la tribu', hecho: (p) => hay(p, 'totem'), premio: { madera: 80, piedra: 80 } },
  { texto: 'Llega a 30 vecinos', hecho: (p) => p.vecinos.length >= 30, premio: { comida: 200, madera: 200, piedra: 200 } },
];

// ---------------- Órdenes ----------------
const suma = (p: Partida, r: Rec, n: number) => { p.rec[r] = Math.max(0, n > 0 ? Math.max(p.rec[r], Math.min(tope(p), p.rec[r] + n)) : p.rec[r] + n); };
export function nueva(): Partida {
  const p: Partida = { v: 1, hora: 8, dia: 1, rec: { comida: 150, madera: 160, piedra: 40 }, ed: [], sendas: [], limpias: [], vecinos: [], sig: 10, llega: 0, hambre: 0, meta: 0 };
  for (const [tipo, i, j, r] of [['jefe', 15, 11, 0], ['hoguera', 16, 16, 0], ['tienda', 12, 14, 3], ['tienda', 20, 16, 1]] as [Tipo, number, number, number][]) p.ed.push({ id: p.sig++, tipo, i, j, r, obra: 1, quiere: 0 });
  for (let i = 15; i <= 18; i++) for (let j = 15; j <= 18; j++) p.sendas.push(i + ',' + j); for (const k of ['16,14', '17,14', '14,14', '14,15', '19,16']) p.sendas.push(k);
  for (const b of p.ed) for (const c of casillas(b)) p.limpias.push(c.join()); for (const k of p.sendas) if (!p.limpias.includes(k)) p.limpias.push(k);
  for (let n = 0; n < 6; n++) p.vecinos.push({ id: p.sig++, trabajo: 0 }); return p;
}
/** quita lo que crece en la casilla; los árboles dan algo de madera y los peñascos, piedra */
function limpiar(p: Partida, i: number, j: number) { if (limpia(p, i, j)) return; suma(p, 'madera', arbolesEn(i, j) * 4); if (penasco(i, j)) suma(p, 'piedra', 12); p.limpias.push(i + ',' + j); }
export function construir(p: Partida, tipo: Tipo, i: number, j: number, r: number): Edificio | string {
  const b = { tipo, i, j, r }, no = pega(p, b); if (no) return no; if (!llega(p, tipo)) return 'Faltan recursos'; for (const k of RECURSOS) p.rec[k] -= DEF[tipo].coste[k] ?? 0; for (const [a, c] of casillas(b)) { limpiar(p, a, c); const k = p.sendas.indexOf(a + ',' + c); if (k >= 0) p.sendas.splice(k, 1); }
  const e: Edificio = { id: p.sig++, ...b, obra: 0, quiere: DEF[tipo].puestos }; p.ed.push(e); return e;
}
/** gira o cambia de sitio un edificio que ya existe (no cuesta) */
export function mover(p: Partida, id: number, i: number, j: number, r: number): string { const b = p.ed.find((x) => x.id === id); if (!b) return 'No existe'; const no = pega(p, { tipo: b.tipo, i, j, r }, id); if (no) return no; Object.assign(b, { i, j, r }); for (const [a, c] of casillas(b)) { limpiar(p, a, c); const k = p.sendas.indexOf(a + ',' + c); if (k >= 0) p.sendas.splice(k, 1); } return ''; }
export function derribar(p: Partida, id: number): boolean { const b = p.ed.find((x) => x.id === id); if (!b || DEF[b.tipo].fijo) return false; p.ed = p.ed.filter((x) => x !== b); for (const v of p.vecinos) if (v.trabajo === id) v.trabajo = 0; for (const k of RECURSOS) suma(p, k, Math.floor((DEF[b.tipo].coste[k] ?? 0) * (acabado(b) ? 0.5 : 1))); return true; }
export function senda(p: Partida, i: number, j: number, poner: boolean, oc = ocupadas(p)): boolean { const k = i + ',' + j, n = p.sendas.indexOf(k); if (!poner) { if (n < 0) return false; p.sendas.splice(n, 1); return true; } if (n >= 0 || nivel(i, j) < 0 || esAgua(i, j) || escalera(i, j) !== undefined || oc.has(k)) return false; limpiar(p, i, j); p.sendas.push(k); return true; }
export function plantillaDeseada(p: Partida, id: number, n: number) { const b = p.ed.find((x) => x.id === id); if (b) { b.quiere = Math.max(0, Math.min(DEF[b.tipo].puestos, n)); repartir(p); } }
/** cada puesto libre lo coge un vecino sin trabajo; primero los de comida */
export function repartir(p: Partida) {
  const cuenta = new Map<number, number>(), por = new Map(p.ed.filter(acabado).map((b) => [b.id, b])); for (const v of p.vecinos) { const b = por.get(v.trabajo), n = cuenta.get(v.trabajo) ?? 0; if (v.trabajo && (!b || n >= b.quiere)) v.trabajo = 0; else if (v.trabajo) cuenta.set(v.trabajo, n + 1); }
  const orden = [...por.values()].filter((b) => DEF[b.tipo].puestos).sort((a, b) => +(DEF[b.tipo].produce?.r === 'comida') - +(DEF[a.tipo].produce?.r === 'comida')), libre = p.vecinos.filter((v) => !v.trabajo);
  // por rondas: uno a cada edificio, y vuelta a empezar, para que ninguno se quede parado
  for (let ronda = 1; ronda <= 6 && libre.length; ronda++) for (const b of orden) if (libre.length && (cuenta.get(b.id) ?? 0) < Math.min(b.quiere, ronda)) { libre.pop()!.trabajo = b.id; cuenta.set(b.id, (cuenta.get(b.id) ?? 0) + 1); }
}
/** pasa el tiempo. Devuelve lo que ha ocurrido */
export function avanzar(p: Partida, seg: number, rnd: () => number = Math.random): Suceso[] {
  const S: Suceso[] = [], noche = esNoche(p.hora); p.hora += seg / (noche ? NOCHE_SEG : DIA_SEG); if (p.hora >= 24) { p.hora -= 24; p.dia++; }
  if (!noche) { const q = ritmo(p), m = seg / 60; for (const r of RECURSOS) suma(p, r, q[r] * m);
    // las obras las levantan los que no tienen trabajo; si no hay nadie, van despacio
    const obras = p.ed.filter((b) => !acabado(b)); let manos = libres(p); for (const b of obras) { const n = Math.min(2, manos); manos -= n; b.obra = Math.min(1, b.obra + (seg * (n ? 0.5 + n * 0.5 : 0.35)) / DEF[b.tipo].obra); if (acabado(b)) S.push({ q: 'terminado', id: b.id, texto: `${DEF[b.tipo].nombre}: obra terminada` }); }
    if (p.vecinos.length < plazas(p) && p.rec.comida > 20) { p.llega += seg; if (p.llega > 9 + rnd() * 5) { p.llega = 0; const v = { id: p.sig++, trabajo: 0 }; p.vecinos.push(v); S.push({ q: 'llega', id: v.id }); } } else p.llega = 0;
    if (p.rec.comida <= 0) { if (!p.hambre) S.push({ q: 'hambre', texto: 'No queda comida: si no lo arreglas, la gente se irá' }); p.hambre += seg; if (p.hambre > 45 && p.vecinos.length > 2) { p.hambre = 1; const v = p.vecinos.pop()!; S.push({ q: 'marcha', id: v.id, texto: 'Un vecino se ha marchado por hambre' }); } } else p.hambre = 0; }
  repartir(p); const M = METAS[p.meta]; if (M?.hecho(p)) { for (const r of RECURSOS) suma(p, r, M.premio[r] ?? 0); p.meta++; S.push({ q: 'meta', texto: `Conseguido: ${M.texto.split(':')[0].toLowerCase()}` }); } return S;
}
export const leer = (s: string | null): Partida | null => { try { const p = JSON.parse(s ?? '') as Partida; return p.v === 1 && Array.isArray(p.ed) && p.ed.some((b) => b.tipo === 'jefe') && p.ed.every((b) => DEF[b.tipo]) ? p : null; } catch { return null; } };

// ---------------- Caminos de la gente ----------------
export interface Suelo { coste: Float32Array }
export function suelo(p: Partida): Suelo { const c = new Float32Array(LADO * LADO), oc = ocupadas(p), s = new Set(p.sendas), l = new Set(p.limpias); for (let i = 0; i < LADO; i++) for (let j = 0; j < LADO; j++) { const k = i + ',' + j, b = oc.get(k); c[j * LADO + i] = b && b.tipo !== 'antorcha' ? 0 : s.has(k) ? 0.55 : !l.has(k) && penasco(i, j) ? 0 : l.has(k) ? 1 : 1 + arbolesEn(i, j) * 1.6; } return { coste: c }; }
/** casillas de un sitio a otro (sin contar la primera); null si no se llega. Se puede entrar a la de destino aunque esté ocupada */
export function camino(q: Suelo, a: [number, number], b: [number, number]): [number, number][] | null {
  if (nivel(a[0], a[1]) < 0 || nivel(b[0], b[1]) < 0) return null;
  const N = LADO, D = new Float32Array(N * N).fill(Infinity), de = new Int32Array(N * N).fill(-1), fin = b[1] * N + b[0], ini = a[1] * N + a[0], H = (k: number) => (Math.abs((k % N) - b[0]) + Math.abs(Math.floor(k / N) - b[1])) * 0.55, cola: [number, number][] = [[H(ini), ini]]; D[ini] = 0;
  while (cola.length) { let m = 0; for (let k = 1; k < cola.length; k++) if (cola[k][0] < cola[m][0]) m = k; const [f, k] = cola[m]; cola[m] = cola[cola.length - 1]; cola.pop(); if (k === fin) break; if (f > D[k] + H(k) + 1e-4) continue; const i = k % N, j = Math.floor(k / N);
    for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = i + x, v = j + y, n = v * N + u; if (u < 0 || v < 0 || u >= N || v >= N || !paso(i, j, u, v)) continue; const c = q.coste[n] || (n === fin ? 1 : 0); if (!c) continue; const d = D[k] + c; if (d < D[n] - 1e-6) { D[n] = d; de[n] = k; cola.push([d + H(n), n]); } } }
  if (de[fin] < 0 && fin !== ini) return null; const L: [number, number][] = []; for (let k = fin; k !== ini; k = de[k]) L.push([k % N, Math.floor(k / N)]); return L.reverse();
}
/** por dónde entra al valle la gente nueva */
export const LLEGADA: [number, number] = [18, 30];
export { altura, azar };
