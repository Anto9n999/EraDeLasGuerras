// v0.99.371: CARGA POR TROZOS EN SEGUNDO PLANO.
// El mundo ya se generaba por trozos de 32×32 casillas, pero en el hilo principal y justo cuando hacían falta: al avanzar
// rápido (a caballo, en barco, moviendo la cámara) el juego daba tirones. Ahora dos hilos aparte adelantan los trozos de
// alrededor del Rey y de la cámara, sobre todo hacia donde se va; cuando el juego los pide ya están hechos. Si alguno
// no ha llegado a tiempo, se calcula aquí como antes (nunca falta terreno). Lo que cambia el jugador no vive en los
// trozos (ver mundo.ts), así que olvidarlos y rehacerlos no pierde nada. Las ciudades se quedan siempre en memoria.
import * as M from '../mundo/mundo';
import { BUSQUEDAS, centroCelda } from '../juego/presupuestoCelda';

export interface Foco { x: number; y: number; /** medio ancho y medio alto de lo que se ve, en casillas */ ax: number; ay: number }
const C = M.CHUNK;
const MAX_EN_CAMINO = 6, MAX_PEDIDOS_RECT = 900;
let hilos: Worker[] = [];
let libres: Worker[] = [];
const enCamino = new Set<number>();
const cola: [number, number][] = [];
let ls: Record<string, string> = {};
const verDada = new WeakMap<Worker, number>();
let apagado = false;
export const stats = { pedidos: 0, llegados: 0, usados: 0, tarde: 0 };
const clave = (cx: number, cy: number) => cy * 4096 + cx;

/** Móviles y equipos con poca memoria. Cada hilo monta su propia copia del mundo (de 70 a 110 MB): ahí, los justos. */
export const pocaMemoria = () => ((navigator as { deviceMemory?: number }).deviceMemory ?? 8) <= 4 || (typeof innerWidth === 'number' && Math.min(innerWidth, innerHeight) < 620);
/** Arranca los hilos (dos, o tres si el ordenador tiene muchos núcleos: el resto queda para dibujar). */
export function iniciar(nuevoHilo: () => Worker, copiaLS: Record<string, string>, n = (navigator.hardwareConcurrency || 4) >= 6 && !pocaMemoria() ? 3 : 2) {
  if (hilos.length || typeof Worker === 'undefined') return;
  ls = copiaLS;
  try {
    for (let i = 0; i < n; i++) {
      const t = nuevoHilo();
      t.onmessage = (e: MessageEvent<{ cx: number; cy: number; ver: number; t?: M.Trozo; lejos?: BloqueLejos[] }>) => (e.data.lejos ? recibirLejos(t, e.data.lejos, e.data.ver) : recibir(t, e.data));
      t.onerror = () => { apagado = true; lejos.falla(); };
      hilos.push(t); libres.push(t);
    }
  } catch { apagado = true; }
}
function recibir(t: Worker, d: { cx: number; cy: number; ver: number; t?: M.Trozo }) {
  enCamino.delete(clave(d.cx, d.cy));
  libres.push(t);
  if (d.t && d.ver === M.versionTerreno) { stats.llegados++; if (M.ponerTrozo(d.t)) stats.usados++; else stats.tarde++; }
  despachar();
}
/** VISTA DE LEJOS: bloques de terreno a grandes trazos (src/tres/lectura.ts). `siguientes` da los más urgentes; `llega` los recibe */
export interface BloqueLejos { p: number; x: number; y: number; d: Uint8Array; s: Uint8Array }
export const lejos: { siguientes: ((n: number) => [number, number, number][]) | null; llega: ((b: BloqueLejos[]) => void) | null; falla: () => void; /** con el mapa lejos, esto es lo que se está viendo: va antes que los trozos de cerca */ primero: boolean } = { primero: false, siguientes: null, llega: null, falla: () => {} };
let enLejos = 0;
function recibirLejos(t: Worker, l: BloqueLejos[], ver: number) { enLejos--; libres.push(t); if (ver === -1) apagado = true; /* otra semilla: ese hilo no vale, se hace aquí */ if (ver === M.versionTerreno) lejos.llega?.(l); else lejos.falla(); despachar(); }
/** reparte el trabajo de la vista de lejos entre los hilos libres (si hay trozos en cola, como mucho la mitad de los hilos) */
export function repartirLejos() {
  if (apagado || !lejos.siguientes) return;
  while (libres.length && (!cola.length || lejos.primero || enLejos < Math.max(1, hilos.length >> 1))) {
    const l = lejos.siguientes(3); if (!l.length) return;
    const t = libres.pop()!, ver = M.versionTerreno, prot = verDada.get(t) === ver ? undefined : M.protegidosLista();
    enLejos++; verDada.set(t, ver); t.postMessage({ tipo: 'lejos', ls, semilla: M.SEMILLA, ver, prot, l });
  }
}
function despachar() {
  repartirLejos();
  while (libres.length && cola.length && enCamino.size < MAX_EN_CAMINO) {
    const [cx, cy] = cola.shift()!;
    const k = clave(cx, cy);
    if (enCamino.has(k) || M.tieneTrozo(cx, cy)) continue;
    const t = libres.pop()!;
    const ver = M.versionTerreno, prot = verDada.get(t) === ver ? undefined : M.protegidosLista();
    verDada.set(t, ver);
    enCamino.add(k); stats.pedidos++;
    t.postMessage({ tipo: 'trozo', ls, semilla: M.SEMILLA, ver, prot, cx, cy });
  }
}
const dentro = (cx: number, cy: number) => cx * C >= M.X_MIN && cy * C >= M.Y_MIN && cx * C < M.ANCHO && cy * C < M.Y_MAX;

/** lo que han echado en falta las búsquedas del mapa: se pide detrás de lo que se está viendo */
const pedidos = new Map<number, [number, number]>();
/** ¿hay otros hilos que lo hagan? */
export const activo = () => hilos.length > 0 && !apagado;
/** Pide el trozo de una casilla. false: no hace falta (ya está, o cae fuera de lo que saben hacer los otros hilos). */
export function pedir(x: number, y: number): boolean {
  const cx = Math.floor(x / C), cy = Math.floor(y / C);
  if (!dentro(cx, cy) || y >= M.Y_SUP || M.tieneTrozo(cx, cy)) return false;
  const k = clave(cx, cy); if (!enCamino.has(k) && pedidos.size < 600) pedidos.set(k, [cx, cy]);
  return true;
}

let ultimo: { x: number; y: number; t: number } | null = null;
/** Se llama unas cinco veces por segundo: decide qué trozos hacen falta pronto y los pide, los más urgentes primero.
 *  focos: la cámara y el Rey. Se adelanta en la dirección en que se mueve la cámara (hasta 2 s de camino). */
export function planificar(focos: Foco[]) {
  if (apagado || !hilos.length) return;
  const ahora = performance.now(), f0 = focos[0];
  let vx = 0, vy = 0;
  if (ultimo && ahora - ultimo.t > 0) { const dt = (ahora - ultimo.t) / 1000; vx = (f0.x - ultimo.x) / dt; vy = (f0.y - ultimo.y) / dt; if (Math.hypot(vx, vy) > 400) { vx = 0; vy = 0; } } // un salto (teletransporte) no es moverse
  ultimo = { x: f0.x, y: f0.y, t: ahora };
  const quiero: [number, number, number][] = [];
  const vistos = new Set<number>();
  const sumar = (x0: number, y0: number, x1: number, y1: number, cx0: number, cy0: number) => {
    const a = Math.floor(x0 / C), b = Math.floor(y0 / C), c = Math.floor(x1 / C), d = Math.floor(y1 / C);
    if ((c - a + 1) * (d - b + 1) > MAX_PEDIDOS_RECT) return; // vista muy alejada: el mapa usa otras capas
    for (let cy = b; cy <= d; cy++) for (let cx = a; cx <= c; cx++) {
      const k = clave(cx, cy);
      if (vistos.has(k) || !dentro(cx, cy) || M.tieneTrozo(cx, cy) || enCamino.has(k)) continue;
      vistos.add(k);
      quiero.push([cx, cy, Math.hypot((cx + 0.5) * C - cx0, (cy + 0.5) * C - cy0)]);
    }
  };
  for (const f of focos) {
    const m = f === f0 ? C * 4 : C * 1.5; // margen alrededor de lo que se ve (la cámara, más: ahí se buscan santuarios, tesoros…)
    sumar(f.x - f.ax - m, f.y - f.ay - m, f.x + f.ax + m, f.y + f.ay + m, f.x, f.y);
  }
  // por delante: donde estará la cámara dentro de 1 y 2 segundos
  if (Math.hypot(vx, vy) > 2) for (const s of [1, 2]) { const x = f0.x + vx * s, y = f0.y + vy * s; sumar(x - f0.ax - C, y - f0.ay - C, x + f0.ax + C, y + f0.ay + C, f0.x, f0.y); }
  // el terreno que mirarán las búsquedas del mapa (santuarios, tesoros, pasos, guaridas…) alrededor del centro de cada
  // celda cercana: es lo que más tirones daba (miran bastante más allá de la pantalla)
  const dentroVista = (x: number, y: number) => Math.abs(x - f0.x) <= f0.ax + C && Math.abs(y - f0.y) <= f0.ay + C;
  if (f0.ax < 400) for (const b of BUSQUEDAS) {
    const extra = b.margen + Math.min(400, Math.hypot(vx, vy) * 2);
    const x0 = f0.x - f0.ax - extra, x1 = f0.x + f0.ax + extra, y0 = f0.y - f0.ay - extra, y1 = Math.min(b.yMax ?? Infinity, f0.y + f0.ay + extra);
    for (let j = Math.floor(y0 / b.celda); j <= Math.floor(y1 / b.celda); j++) for (let i = Math.floor(x0 / b.celda); i <= Math.floor(x1 / b.celda); i++) {
      const c = centroCelda(b, i, j);
      if (!c) continue;
      const pen = dentroVista(c[0], c[1]) ? 0 : C * 2; // primero lo de la pantalla
      for (let cy = Math.floor((c[1] - b.radio) / C); cy <= Math.floor((c[1] + b.radio) / C); cy++) for (let cx = Math.floor((c[0] - b.radio) / C); cx <= Math.floor((c[0] + b.radio) / C); cx++) {
        const k = clave(cx, cy);
        if (vistos.has(k) || !dentro(cx, cy) || M.tieneTrozo(cx, cy) || enCamino.has(k)) continue;
        if (Math.hypot((cx + 0.5) * C - c[0], (cy + 0.5) * C - c[1]) > b.radio + C) continue;
        vistos.add(k);
        quiero.push([cx, cy, Math.hypot((cx + 0.5) * C - f0.x, (cy + 0.5) * C - f0.y) + pen]);
      }
    }
  }
  quiero.sort((p, q) => p[2] - q[2]);
  cola.length = 0;
  for (const [cx, cy] of quiero.slice(0, 400)) cola.push([cx, cy]);
  for (const [k, q] of pedidos) { if (vistos.has(k) || M.tieneTrozo(q[0], q[1])) pedidos.delete(k); else cola.push(q); }
  despachar();
}
/** Para el panel de rendimiento y las pruebas. */
export const estado = () => ({ ...stats, aqui: M.statsTrozo.aqui, enMemoria: M.trozosEnMemoria(), enCamino: enCamino.size, cola: cola.length, hilos: hilos.length, apagado });
