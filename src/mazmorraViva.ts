/** v0.99.410: LA MAZMORRA (O CUEVA) EN LA QUE ESTÁ EL REY. Monta el sitio en el hueco del subsuelo, mete sus criaturas en el combate de siempre
 *  y lleva lo que pasa dentro: llave, puertas, cofres, pinchos, fuentes, vetas y salida. main.ts le pasa lo que necesita y aplica los premios. */
import * as M from './mundo/mundo';
import * as M3 from './juego/mazmorra3d';
import * as MZ from './juego/mazmorras';
import * as CU from './juego/cuevas';
import * as MI from './juego/minerales';
import type { SitioMapa } from './tres/sitioMapa';
import type { Interior, LuzCasa } from './juego/interiorCastillo';

export interface Ajuste {
  rey(): { x: number; y: number }; vivo(): boolean; equipo(): MI.Equipo; soldados(): number;
  crear(tipo: string, x: number, y: number, extra: Record<string, unknown>): number; unidad(id: number): { x: number; y: number; vida: number; despierto?: boolean } | undefined; quitarUnidades(): void;
  herir(n: number): void; curar(f: number): void; avisar(t: string, tipo?: 'bien' | 'mal' | ''): void; sonar(n: string, v?: number): void; flotar(x: number, y: number, t: string, c: string, g?: boolean): void; chispas(x: number, y: number, c: string[]): void;
  visto(tipo: string): void; /** el Rey da un golpe de pico hacia ahí */ picazo?(x: number, y: number): void; reliquia?(jefe: boolean): string | null; musica(n: string | null): void; redibujar(/** ha cambiado el sitio entero */ todo?: boolean): void; salir(r: Resultado): void; /** v0.99.415: algo que se hace en una sala del castillo */ punto?(id: string): void; /** cuántos enemigos hay fuera, atacando */ fuera?(): number; /** luz del día en el castillo */ luz?(): LuzCasa; /** lo que ocupa de verdad un modelo (vista 3D), en octavos de casilla */ huella?(m: string, r: number): { m: Uint8Array; n: number } | null;
}
export interface Resultado { muerto: boolean; oro: number; cofres: number; bajas: number; jefe: boolean; /** la mina quedó limpia */ victoria: boolean; botin: Record<string, number>; lugar: M3.Lugar }
export const ZONA = 'maz:dentro';
interface Viva { l: M3.Lugar; cx: Ajuste; oro: number; cofres: number; bajas: number; jefe: boolean; llave: boolean; botin: Record<string, number>; abiertas: Set<number>; hechos: Set<number>; picadas: Set<number>; bebidas: Set<number>; solidos: Set<number>; visto: Uint8Array; vivos: Map<number, M3.Bicho3>; idJefe: number; mira: number; pincha: number; t: number; minando: { i: number; t: number; total: number } | null; avisoT: number; luchaJefe: boolean; ver: number; origen: { x: number; y: number }; /** castillo: octavos de casilla que tapan los muebles tal como se ven */ macizo: Map<number, Uint8Array> | null }
let v: Viva | null = null;
export const dentro = () => v !== null;
export const lugar = () => v?.l ?? null;
const OX = M.HUECO_XY.x, OY = M.HUECO_XY.y;
export const aMundo = (c: { x: number; y: number }) => ({ x: c.x + OX, y: c.y + OY });
const K = (x: number, y: number) => Math.floor(y - OY) * v!.l.capa.w + Math.floor(x - OX);
/** ¿hay una columna, un mueble, un cofre o una puerta cerrada? */
export const solido = (x: number, y: number): boolean => { if (v === null || !M.enMaz(x, y)) return false; if (!v.macizo) return v.solidos.has(K(x, y)); const q = v.macizo.get(K(x, y)); return !!q && (q[Math.floor((y - Math.floor(y)) * 8)] & (1 << Math.floor((x - Math.floor(x)) * 8))) !== 0; };
/** castillo: si empuja contra el muro al lado de una puerta, hacia dónde ladearse para pasar por ella */
export function ladear(x: number, y: number, dx: number, dy: number): [number, number] | null { const q = v; if (!q || q.l.clase !== 'castillo') return null; for (const p of (q.l as Interior).pasos) { const a = p.x + OX - x, b = p.y + OY - y; if (Math.abs(a) < 1.2 && Math.abs(b) > 0.04 && Math.abs(b) < 0.85 && Math.abs(dx) > 0.35 && a * dx > -0.2) return [0, Math.sign(b)]; } return null; }
/** junta lo que ocupan los muebles según su dibujo; el muro y la puerta de la calle, enteros */
function macizoDe(l: M3.Lugar, huella: NonNullable<Ajuste['huella']>): Map<number, Uint8Array> | null {
  const w = l.capa.w, o = new Map<number, Uint8Array>(); for (const q of l.muebles) { if (q.m[0] === '!' || q.m === 'haz') continue; const h = huella('en_' + q.m, q.r); if (!h) return null; const ox = Math.round(q.x * 8) - h.n / 2, oy = Math.round(q.y * 8) - h.n / 2; for (let j = 0; j < h.n; j++) for (let i = 0; i < h.n; i++) if (h.m[j * h.n + i]) { const X = ox + i, Y = oy + j, k = (Y >> 3) * w + (X >> 3); let b = o.get(k); if (!b) o.set(k, (b = new Uint8Array(8))); b[Y & 7] |= 1 << (X & 7); } }
  for (let k = 0; k < l.capa.t.length; k++) if (l.capa.t[k] === M3.SALIDA) o.set(k, new Uint8Array(8).fill(255)); return o;
}
export const descubierto = (x: number, y: number): boolean => { if (!v) return false; const i = Math.floor(x - OX), j = Math.floor(y - OY), { w, h } = v.l.capa; if (i < -8 || j < -8 || i >= w + 8 || j >= h + 8) return false; return v.visto[Math.max(0, Math.min(h - 1, j)) * w + Math.max(0, Math.min(w - 1, i))] === 1; };

export function entrar(l: M3.Lugar, cx: Ajuste, origen: { x: number; y: number }) {
  const { w, h } = l.capa, solidos = new Set<number>(), pon = (x: number, y: number) => solidos.add(Math.floor(y) * w + Math.floor(x));
  if (l.clase === 'castillo') for (const k of (l as Interior).tapas) solidos.add(k); else for (const q of l.muebles) for (const [x, y] of M3.casillasDe(q)) pon(x, y); for (const c of l.cofres) pon(c.x, c.y); for (const p of l.puertas) for (const [x, y] of p.c) pon(x, y); for (const m of l.menas) pon(m.x, m.y);
  for (let k = 0; k < l.capa.t.length; k++) if (l.capa.t[k] === M3.SALIDA) solidos.add(k);
  l.capa.quieto = new Set([...solidos, ...l.pinchos.map(([x, y]) => y * w + x), ...l.muebles.map((q) => Math.floor(q.y) * w + Math.floor(q.x)), ...(l.llave ? [Math.floor(l.llave.y) * w + Math.floor(l.llave.x)] : [])]);
  M.ponerHueco(l.capa);
  v = { l, cx, oro: 0, cofres: 0, bajas: 0, jefe: false, llave: !l.puertas.length, botin: {}, abiertas: new Set(), hechos: new Set(), picadas: new Set(), bebidas: new Set(), solidos, visto: new Uint8Array(w * h).fill(l.clase === 'castillo' ? 1 : 0), vivos: new Map(), idJefe: -1, mira: 0, pincha: 0, t: 0, minando: null, avisoT: 0, luchaJefe: false, ver: 0, origen, macizo: l.clase === 'castillo' && cx.huella ? macizoDe(l, cx.huella) : null };
  for (const b of l.bichos) { const c = CU.CRIATURAS[b.tipo], p = aMundo(b), id = cx.crear(M3.PREFIJO + b.tipo, p.x, p.y, { zona: ZONA, casa: { ...p }, mult: b.mult, ...(l.parteXp ? { parteXp: b.jefe ? l.parteXp.jefe : l.parteXp.bichos } : {}), ...(b.jefe ? { nombre: c.nombre } : {}) }); v.vivos.set(id, b); if (b.jefe) v.idJefe = id; }
  const r = cx.rey(), a = aMundo(l.ini); r.x = a.x; r.y = a.y; mirar(); if (l.defensa) for (const id of v.vivos.keys()) { const u = cx.unidad(id); if (u) u.despierto = true; } cx.redibujar(true);
}
/** v0.99.508: el castillo ha cambiado por dentro (un adorno, una cuna) sin salir de él: mismo tamaño y el Rey donde estaba */
export function rehacer(l: Interior) {
  const q = v; if (!q || q.l.clase !== 'castillo') return; if (l.capa.t.length !== q.l.capa.t.length) return;
  q.l = l; q.solidos = new Set(l.tapas); for (let k = 0; k < l.capa.t.length; k++) if (l.capa.t[k] === M3.SALIDA) q.solidos.add(k);
  l.capa.quieto = new Set([...q.solidos, ...l.muebles.map((m) => Math.floor(m.y) * l.capa.w + Math.floor(m.x))]); q.macizo = q.cx.huella ? macizoDe(l, q.cx.huella) : null; M.ponerHueco(l.capa); q.ver++; q.cx.redibujar(true);
}
export const origen = () => v?.origen ?? null;
/** lo ganado hasta ahora ahí dentro (se cobra al salir; se guarda por si se cierra el juego antes) */
export const ganado = () => (v ? { oro: v.oro, cofres: v.cofres, bajas: v.bajas, jefe: v.jefe, victoria: !!v.l.defensa && v.vivos.size === 0 } : null);
/** se acabó: borra el sitio (main.ts lleva al Rey de vuelta) */
export function cerrar(muerto: boolean) { if (!v) return; const q = v, r: Resultado = { muerto, oro: q.oro, cofres: q.cofres, bajas: q.bajas, jefe: q.jefe, victoria: !!q.l.defensa && q.vivos.size === 0, botin: q.botin, lugar: q.l }; q.cx.quitarUnidades(); v = null; M.ponerHueco(null); q.cx.musica(null); q.cx.redibujar(true); q.cx.salir(r); }

/** lo que alcanza a ver el Rey queda descubierto (y las paredes que lo rodean) */
function mirar() {
  const q = v!, r = q.cx.rey(), { w, h, t } = q.l.capa, x = r.x - OX, y = r.y - OY, R = 13, cierra = (a: number, b: number) => q.solidos.has(b * w + a) && q.l.puertas.some((p, i) => !q.abiertas.has(i) && p.c.some(([i2, j2]) => i2 === a && j2 === b)); let n = 0;
  for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const a = Math.floor(x) + i, b = Math.floor(y) + j; if (i * i + j * j > R * R || a < 0 || b < 0 || a >= w || b >= h || !t[b * w + a] || q.visto[b * w + a] === 1) continue; if (!M3.seVe(q.l.capa, x, y, a + 0.5, b + 0.5, cierra)) continue; q.visto[b * w + a] = 1; n++; for (let e = -4; e <= 4; e++) for (let f = -4; f <= 4; f++) { const c = a + f, d = b + e; if (c >= 0 && d >= 0 && c < w && d < h && !t[d * w + c]) q.visto[d * w + c] = 1; } }
  if (n) q.l.puertas.forEach((p) => { if (p.c.some(([a, b]) => q.visto[b * w + a] === 1)) for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { if (Math.abs(p.ns ? j : i) > 1) continue; const a = Math.floor(p.x) + i, b = Math.floor(p.y) + j; if (a >= 0 && b >= 0 && a < w && b < h) q.visto[b * w + a] = 1; } }); // la puerta se ve entera, con su marco
  return n;
}
const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x + OX - b.x, a.y + OY - b.y);
function darMineral(id: string, n: number) { const q = v!; if (MI.dar(q.cx.equipo(), id, n)) q.cx.avisar(`¡Mineral nuevo: ${MI.MINERALES[id].nombre}!`, 'bien'); q.botin[id] = (q.botin[id] ?? 0) + n; const r = q.cx.rey(); q.cx.flotar(r.x, r.y - 1.7, `+${n} ${MI.MINERALES[id].nombre.toLowerCase()}`, '#ffe8a0'); }
const minerales = () => { const l = v!.l; return CU.mineralesDeCueva(Math.max(1, Math.min(5, l.nivel)), MI.zonaMin(v!.origen.x, v!.origen.y)); }, uno = <T>(l: T[]) => l[Math.floor(Math.random() * l.length)];
/** ¿están fuera los pinchos? (salen, se quedan un momento y vuelven a bajar) */
export const pinchos = (x: number, y: number, t: number): number => { const f = (t * 0.55 + (Math.floor(x / 4) + Math.floor(y / 4)) * 0.31) % 2; return f < 0.12 ? f / 0.12 : f < 0.7 ? 1 : f < 0.82 ? (0.82 - f) / 0.12 : f > 1.75 ? 0.18 : 0; };

export function tick(dt: number) {
  const q = v; if (!q) return; const { cx, l } = q, r = cx.rey(), w = l.capa.w; q.t += dt; q.avisoT -= dt; if (!cx.vivo()) return;
  if ((q.mira -= dt) <= 0) { q.mira = 0.15; if (mirar()) cx.redibujar(); }
  // las criaturas duermen hasta que el Rey entra en su sala (o las despiertan a golpes); al despertar una, despiertan las de al lado
  for (const [id, b] of q.vivos) { const u = cx.unidad(id);
    if (!u || u.vida <= 0) { q.vivos.delete(id); cayo(b, id); if (!v) return; continue; }
    if (!u.despierto) { const d = Math.hypot(u.x - r.x, u.y - r.y), alc = b.jefe ? 9 : CU.CRIATURAS[b.tipo].conducta === 'embosca' || CU.CRIATURAS[b.tipo].conducta === 'guardian' ? 4.5 : 8; if (d < alc && M3.seVe(l.capa, u.x - OX, u.y - OY, r.x - OX, r.y - OY, (x, y) => q.solidos.has(y * w + x) && b.jefe === true && !q.abiertas.size)) { u.despierto = true; cx.visto(b.tipo); if (!b.jefe) for (const o of q.vivos.keys()) { const z = cx.unidad(o); if (z && o !== q.idJefe && Math.hypot(z.x - u.x, z.y - u.y) < 5) z.despierto = true; } else { q.luchaJefe = true; cx.musica('batalla.mp3'); cx.sonar('horda', 0.8); cx.flotar(u.x, u.y - 2.6, CU.CRIATURAS[b.tipo].nombre.toUpperCase(), '#ff9a7a', true); } } } }
  if (l.llave && !q.llave && dist(l.llave, r) < 1.1) { q.llave = true; q.ver++; cx.sonar('botin', 0.8); cx.flotar(r.x, r.y - 1.9, 'Llave del guardián', '#ffe070', true); cx.avisar('Tienes la llave del guardián. Busca la gran puerta de hierro.', 'bien'); cx.redibujar(); }
  if ((q.pincha -= dt) <= 0 && l.pinchos.length) { const x = Math.floor(r.x - OX), y = Math.floor(r.y - OY); if (pinchos(x, y, q.t) > 0.6 && l.pinchos.some(([a, b]) => a === x && b === y)) { q.pincha = 0.9; cx.herir(9 * Math.sqrt(l.mult)); cx.sonar('golpe', 0.6); cx.chispas(r.x, r.y, ['#d8d8e0', '#c83a3a']); } }
  if (q.minando) { const m = l.menas[q.minando.i]; if (dist(m, r) > 1.9) q.minando = null; else { const a = q.minando.t; q.minando.t += dt; if (Math.floor(a / 0.4) !== Math.floor(q.minando.t / 0.4)) { const p = aMundo(m); cx.picazo?.(p.x, p.y); cx.chispas(p.x, p.y, ['#8a8a8a', MI.MINERALES[m.mineral].color]); cx.sonar('golpe', 0.35); }
    if (q.minando.t >= q.minando.total) { const i = q.minando.i, eq = cx.equipo(), pico = MI.mejorPico(eq); q.minando = null; q.picadas.add(i); q.solidos.delete(Math.floor(m.y) * w + Math.floor(m.x)); q.ver++; darMineral(m.mineral, 1 + Math.floor(Math.random() * 2) + (cx.soldados() >= 3 ? 1 : 0)); cx.sonar('botin', 0.5); if (MI.gastar(eq, pico)) cx.avisar(`Se ha roto tu ${pico.nombre.toLowerCase()}.`, 'mal'); cx.redibujar(); } } }
}
function cayo(b: M3.Bicho3, id: number) {
  const q = v!, { cx, l } = q; q.bajas++; const c = CU.CRIATURAS[b.tipo]; cx.visto(b.tipo);
  if (c.id === 'hada_de_las_setas') { cx.curar(0.3); cx.avisar('El hada te bendice: recuperas vida.', 'bien'); }
  if (l.defensa && !q.vivos.size) { cx.sonar('victoria', 0.8); cx.avisar('La mina está limpia. Vuelve a la escalera.', 'bien'); }
  if (id !== q.idJefe) { if (Math.random() < (l.clase === 'cueva' ? 0.45 : 0.25)) darMineral(uno(minerales()), 1 + Math.floor(Math.random() * 2)); return; }
  q.jefe = true; q.ver++; cx.musica('noche.mp3'); cx.sonar('victoria', 0.8); const rq = cx.reliquia?.(true); cx.curar(0.35); cx.avisar(`¡Has vencido a ${c.nombre}! ${rq ? rq + ' ' : ''}Abre sus cofres. Junto a él se ha abierto una escalera de vuelta.`, 'bien'); cx.redibujar();
}
/** escalera que se abre en la sala del jefe al vencerlo */
const vuelta = () => { const j = v!.l.jefe!; return { x: Math.round(j.x + j.w / 2), y: Math.round(j.y + j.h / 2) }; };
type Accion = { texto: string; hacer: () => void };
function cerca(): Accion | null {
  const q = v!, { cx, l } = q, r = cx.rey(), w = l.capa.w; if (!cx.vivo()) return null; let m: Accion | null = null, d = 1e9; const op = (c: { x: number; y: number }, R: number, a: () => Accion) => { const k = dist(c, r); if (k < R && k < d) { d = k; m = a(); } };
  l.cofres.forEach((c, i) => { if (!q.hechos.has(i)) op(c, 1.9, () => ({ texto: 'Abrir el cofre (E)', hacer: () => { q.hechos.add(i); q.cofres++; q.ver++; const enJefe = !!l.jefe && c.x > l.jefe.x && c.x < l.jefe.x + l.jefe.w && c.y > l.jefe.y && c.y < l.jefe.y + l.jefe.h, oro = Math.round(MZ.oroCofre(l.nivel, Math.random()) * (enJefe ? 2 : 1) * (l.parteOro ?? 1)), p = aMundo(c); q.oro += oro; cx.sonar('botin', 0.7); cx.chispas(p.x, p.y, ['#ffe070', '#fff6c0']); cx.flotar(p.x, p.y - 1.2, `+${oro} oro`, '#ffe070', true); if (Math.random() < 0.6) darMineral(uno(minerales()), 1 + Math.floor(Math.random() * (1 + l.nivel / 3))); cx.reliquia?.(false); cx.redibujar(); } })); });
  l.puertas.forEach((p, i) => { if (!q.abiertas.has(i)) op(p, 3.4, () => (q.llave ? { texto: 'Abrir la puerta del guardián (E)', hacer: () => { for (let k = 0; k < l.puertas.length; k++) { q.abiertas.add(k); for (const [x, y] of l.puertas[k].c) q.solidos.delete(y * w + x); } q.ver++; cx.sonar('puerta', 1); cx.avisar('La reja se levanta con un chirrido. Algo enorme se mueve al fondo.', ''); cx.redibujar(); } } : { texto: 'Cerrada: hace falta la llave del guardián', hacer: () => cx.avisar('La puerta está cerrada. La llave está sobre un pedestal en otra sala.', '') })); });
  l.fuentes.forEach((f, i) => { if (!q.bebidas.has(i)) op(f, 2.7, () => ({ texto: 'Beber de la fuente: recuperas la vida (E)', hacer: () => { q.bebidas.add(i); q.ver++; cx.curar(1); cx.sonar('objetivo', 0.6); cx.avisar('El agua clara te cura las heridas. La fuente se seca.', 'bien'); cx.redibujar(); } })); });
  l.menas.forEach((n, i) => { if (!q.picadas.has(i) && !q.minando) op(n, 1.7, () => ({ texto: MI.textoPicar(cx.equipo(), n.mineral), hacer: () => picarVeta(i) })); });
  for (const c of l.puntos ?? []) op(c, c.r, () => ({ texto: c.texto, hacer: () => cx.punto?.(c.id) }));
  op(l.salida, l.clase === 'castillo' ? 1.9 : 2.3, () => ({ texto: l.clase === 'castillo' ? 'Salir del castillo (E)' : 'Subir por la escalera y salir (E)', hacer: () => cerrar(false) })); if (q.jefe) op(vuelta(), 2.2, () => ({ texto: 'Volver a la superficie con el botín (E)', hacer: () => cerrar(false) }));
  return m;
}
export const texto = (): string => (v ? (v.minando ? `Picando… ${Math.round((v.minando.t / v.minando.total) * 100)} %` : cerca()?.texto ?? '') : '');
export const picandoVeta = () => !!v?.minando;
/** golpe de pico (clic con el pico en la mano): empieza la veta de al lado o adelanta la que está picando; devuelve dónde, o null si no hay */
export function golpePico(): { x: number; y: number } | null {
  const q = v; if (!q || !q.cx.vivo()) return null; const r = q.cx.rey(); if (q.minando) { q.minando.t += 0.3; return aMundo(q.l.menas[q.minando.i]); }
  let i = -1, d = 1.7; q.l.menas.forEach((n, k) => { if (!q.picadas.has(k) && dist(n, r) < d) { d = dist(n, r); i = k; } }); if (i < 0) return null; picarVeta(i); return aMundo(q.l.menas[i]);
}
function picarVeta(i: number) {
  const q = v!, { cx } = q, n = q.l.menas[i], eq = cx.equipo(), mi = MI.MINERALES[n.mineral]; if (!MI.puedeMinar(eq, n.mineral)) return cx.avisar(`Necesitas ${MI.PICOS[mi.tier].nombre.toLowerCase()} (nivel ${mi.tier}) para picar ${mi.nombre.toLowerCase()}. Se hace en la Mochila (U).`, ''); q.minando = { i, t: 0, total: MI.tiempoMinado(n.mineral, MI.mejorPico(eq)) }; const p = aMundo(n); cx.picazo?.(p.x, p.y);
}
export function accion(): boolean { if (!v) return false; cerca()?.hacer(); return true; }

/** los modelos 3D de lo que hay dentro, alrededor de un punto */
export function sitios(cx: number, cy: number, alc: number): SitioMapa[] {
  const q = v; if (!q) return []; const l = q.l, L: SitioMapa[] = [], [C, R, F] = l.tinte, MAD: [string, string, string] = ['#8a5a30', '#2a1c14', '#f2c230'], pon = (k: string, m: SitioMapa['l'], c: { x: number; y: number }, t = [C, R, F] as [string, string, string], alto = 0, rot?: SitioMapa['rot']) => { const p = aMundo(c); if (Math.abs(p.x - cx) < alc && Math.abs(p.y - cy) < alc) L.push({ k: `mz${k}`, l: m, x: p.x, y: p.y, t, rad: 0, alto, rot }); };
  if (l.clase === 'castillo') { const z = q.cx.luz?.(), v3 = z?.vidrio ?? '#d8f0ff'; l.muebles.forEach((m, i) => { const c = m.m, k = 'm' + i; if (c === 'haz') { if (z?.haz) pon(k + z.fase, [['en_haz' + z.haz, 0, 0, 0, m.r]], m, [C, R, z.color]); } else if (c === 'ventana') pon(k + (z?.fase ?? ''), [['en_ventana', 0, 0, 0, m.r]], m, [C, R, v3]); else pon(k, [[c[0] === '!' ? c.slice(1) : 'en_' + c, 0, 0, 0, m.r]], m, m.t ?? [C, R, F]); }); return L; }
  l.muebles.forEach((m, i) => { if (m.m === 'fuente') { const f = l.fuentes.findIndex((o) => o.x === m.x && o.y === m.y); pon('f' + i + (q.bebidas.has(f) ? 'x' : ''), [[q.bebidas.has(f) ? 'q_fuenteseca' : 'q_fuente', 0, 0]], m); } else pon('m' + i, [['q_' + m.m, 0, 0, 0, m.r]], m); });
  l.cofres.forEach((c, i) => { const w = l.capa.w, x = Math.floor(c.x), y = Math.floor(c.y), r = l.capa.t[(y - 1) * w + x] === 0 ? 0 : l.capa.t[y * w + x + 1] === 0 ? 1 : l.capa.t[(y + 1) * w + x] === 0 ? 2 : 3; pon('c' + i + (q.hechos.has(i) ? 'a' : ''), [[q.hechos.has(i) ? 'q_cofreabierto' : 'q_cofre', 0, 0, 0, r]], c, MAD); });
  l.puertas.forEach((p, i) => { const xs = p.c.map((c) => (p.ns ? c[0] : c[1])), an = Math.max(...xs) - Math.min(...xs) + 1, n = Math.max(1, Math.round(an / 4)); for (let k = 0; k < n; k++) { const d = ((k + 0.5) / n - 0.5) * an, c = { x: p.x + (p.ns ? d : 0), y: p.y + (p.ns ? 0 : d) }, r = p.ns ? 0 : 1; pon(`p${i}.${k}` + (q.abiertas.has(i) ? 'a' : ''), [['q_puerta', 0, 0, 0, r], ...(q.abiertas.has(i) ? [] : [['q_reja', 0, 0, 0, r] as SitioMapa['l'][0]])], c); } });
  if (l.llave) pon('ll' + (q.llave ? 'x' : ''), [['q_pedestal', 0, 0], ...(q.llave ? [] : [['q_llave', 0, 0] as SitioMapa['l'][0]])], l.llave);
  l.pinchos.forEach(([x, y]) => pon(`k${x},${y}`, [['q_pinchera', 0, 0]], { x: x + 0.5, y: y + 0.5 }));
  l.menas.forEach((m, i) => { if (q.picadas.has(i)) return; const mi = MI.MINERALES[m.mineral]; pon('v' + i, [[(mi.tier >= 5 || /gema|cristal|cuarzo|rub|zafir|esmerald|diamant|amatist|topaci|ambar/.test(mi.id) ? 's_gema' : 's_veta') + (i & 1), 0, 0]], m, [C, R, mi.color]); });
  pon('sal', [['q_escalera', 0, 0, 0, 3]], { x: l.salida.x - 0.4, y: l.salida.y }); if (q.jefe) pon('vue', [['q_escalera', 0, 0, 0, 0]], { x: vuelta().x, y: vuelta().y - 1.6 });
  return L;
}
export const version = () => (v ? v.ver : -1);
/** pinchos y barras que se pintan encima del suelo */
export function pinchosVisibles(cx: number, cy: number, R: number): { x: number; y: number; f: number }[] { const q = v; if (!q) return []; const o: { x: number; y: number; f: number }[] = []; for (const [x, y] of q.l.pinchos) { const a = x + OX, b = y + OY; if (Math.abs(a - cx) < R && Math.abs(b - cy) < R && q.visto[y * q.l.capa.w + x]) o.push({ x: a + 0.5, y: b + 0.5, f: pinchos(x, y, q.t) }); } return o; }
export interface Estado { nombre: string; nivel: number; clase: M3.Lugar['clase']; llave: boolean; hayLlave: boolean; puerta: boolean; jefe: boolean; cofres: number; deCofres: number; oro: number; vetas: number; objetivo: string }
export function estado(): Estado | null { const q = v; if (!q) return null; const l = q.l, abierta = q.abiertas.size > 0; return { nombre: l.nombre, nivel: l.nivel, clase: l.clase, llave: q.llave, hayLlave: !!l.llave, puerta: abierta, jefe: q.jefe, cofres: q.cofres, deCofres: l.cofres.length, oro: q.oro, vetas: l.menas.length - q.picadas.size, objetivo: l.defensa ? (q.vivos.size ? `Echa a las criaturas de la mina: quedan ${q.vivos.size}` : 'Mina limpia: vuelve a la escalera') : l.clase === 'castillo' ? ((n) => (n ? `Estás a salvo. Fuera atacan ${n} enemigos` : 'Estás a salvo aquí dentro'))(q.cx.fuera?.() ?? 0) : l.clase === 'cueva' ? 'Pica las vetas y vuelve a la escalera' : q.jefe ? 'Recoge los cofres y sal' : abierta ? 'Vence al guardián' : q.llave ? 'Abre la puerta de hierro' : 'Encuentra la llave' }; }
/** plano de lo recorrido, con el Rey en el centro */
export function plano(g: CanvasRenderingContext2D, W: number) {
  const q = v; if (!q) return; const r = q.cx.rey(), { w, h, t } = q.l.capa, k = 3 * (W / 180), x0 = r.x - OX - W / 2 / k, y0 = r.y - OY - W / 2 / k, R = (c: string, x: number, y: number, n = 1) => { g.fillStyle = c; g.fillRect(Math.floor((x - x0) * k), Math.floor((y - y0) * k), Math.ceil(n * k), Math.ceil(n * k)); };
  g.fillStyle = '#1b1720'; g.fillRect(0, 0, W, W);
  for (let y = Math.max(0, Math.floor(y0)); y < Math.min(h, y0 + W / k + 1); y++) for (let x = Math.max(0, Math.floor(x0)); x < Math.min(w, x0 + W / k + 1); x++) { const i = y * w + x; if (!q.visto[i]) continue; const c = t[i]; R(!c ? '#4a4254' : c === M3.LAVA ? '#e0601c' : c === M3.AGUA ? '#2f6a92' : q.solidos.has(i) ? '#8a7c60' : '#cdbb92', x, y); }
  const ve = (c: { x: number; y: number }) => q.visto[Math.floor(c.y) * w + Math.floor(c.x)], P = (c: { x: number; y: number }, col: string, n = 2.4) => { g.fillStyle = '#1b1720'; const X = (c.x - x0) * k, Y = (c.y - y0) * k, s = n * k; g.fillRect(X - s / 2 - 1, Y - s / 2 - 1, s + 2, s + 2); g.fillStyle = col; g.fillRect(X - s / 2, Y - s / 2, s, s); };
  P(q.l.salida, '#ffffff'); if (q.l.llave && !q.llave && ve(q.l.llave)) P(q.l.llave, '#ffe070'); q.l.puertas.forEach((p, i) => { if (!q.abiertas.has(i) && p.c.some(([a, b]) => ve({ x: a, y: b }))) P(p, '#b8322e', 3); }); q.l.cofres.forEach((c, i) => { if (!q.hechos.has(i) && [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => ve({ x: c.x + a, y: c.y + b }))) P(c, '#e8a02a'); }); q.l.fuentes.forEach((f, i) => { if (!q.bebidas.has(i) && ve({ x: f.x + 2, y: f.y })) P(f, '#4ac0e8'); }); q.l.menas.forEach((m, i) => { if (!q.picadas.has(i) && ve(m)) P(m, MI.MINERALES[m.mineral].color, 1.6); });
  for (const id of q.vivos.keys()) { const u = q.cx.unidad(id); if (u?.despierto) P({ x: u.x - OX, y: u.y - OY }, '#ff5a3a', id === q.idJefe ? 3 : 1.8); }
  P({ x: r.x - OX, y: r.y - OY }, '#f2c230', 2.6);
}
