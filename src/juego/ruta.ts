// Búsqueda de caminos para las tropas a pie: con el relieve por terrazas solo se cambia de nivel
// por las escaleras, así que ir en línea recta ya no vale. A* en casillas (8 direcciones, sin
// cortar esquinas) con un tope de nodos para que nunca congele el juego.

export type Pisable = (x: number, y: number) => boolean;
/** v0.99.4: coste de pisar una casilla (1 = normal; los caminos cuestan menos y la gente los prefiere). */
export type Coste = (x: number, y: number) => number;

/** ¿Se puede ir en línea recta de a a b sin pisar nada infranqueable? */
export function lineaLibre(ax: number, ay: number, bx: number, by: number, pisable: Pisable) {
  const d = Math.hypot(bx - ax, by - ay), n = Math.ceil(d / 0.4);
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    if (!pisable(ax + (bx - ax) * t, ay + (by - ay) * t)) return false;
  }
  return true;
}

/**
 * Camino de (ax, ay) a (bx, by) como lista de puntos (centros de casilla), ya simplificado.
 * null si no hay camino dentro del tope de nodos. Si el destino no es pisable, se busca el más cercano alcanzable.
 */
export function buscarRuta(ax: number, ay: number, bx: number, by: number, pisable: Pisable, tope = 6000, parcial = true, coste?: Coste): [number, number][] | null {
  const sx = Math.floor(ax), sy = Math.floor(ay), gx = Math.floor(bx), gy = Math.floor(by);
  if (sx === gx && sy === gy) return [[bx, by]];
  const rap = ventana.empezar(sx, sy, gx, gy, pisable, tope, coste) ? ventana.seguir(Infinity) : 'fuera';
  if (typeof rap === 'object') return acabar(ax, ay, bx, by, rap.pts, rap.h, sx, sy, gx, gy, pisable, parcial, coste);
  return buscarConMapa(ax, ay, bx, by, pisable, tope, parcial, coste);
}
/** El A* de siempre, sin límite de distancia: solo para lo que se sale de la ventana rápida. */
function buscarConMapa(ax: number, ay: number, bx: number, by: number, pisable: Pisable, tope: number, parcial: boolean, coste?: Coste): [number, number][] | null {
  const sx = Math.floor(ax), sy = Math.floor(ay), gx = Math.floor(bx), gy = Math.floor(by);
  const clave = (x: number, y: number) => (x + 32768) * 65536 + (y + 32768);
  const g = new Map<number, number>(), padre = new Map<number, number>();
  // montón binario de [f, x, y]
  const heap: [number, number, number][] = [];
  const push = (n: [number, number, number]) => { heap.push(n); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop()!; if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = i * 2 + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  const h = (x: number, y: number) => { const dx = Math.abs(x - gx), dy = Math.abs(y - gy); return (Math.max(dx, dy) + 0.41 * Math.min(dx, dy)) * (coste ? 0.6 : 1); };
  const ok = (x: number, y: number) => pisable(x + 0.5, y + 0.5);
  g.set(clave(sx, sy), 0);
  push([h(sx, sy), sx, sy]);
  let mejor = clave(sx, sy), mejorH = h(sx, sy), n = 0;
  while (heap.length && n++ < tope) {
    const [, x, y] = pop();
    const k = clave(x, y), gk = g.get(k)!;
    if (x === gx && y === gy) { mejor = k; mejorH = 0; break; }
    const hk = h(x, y);
    if (hk < mejorH) { mejorH = hk; mejor = k; }
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const nx = x + dx, ny = y + dy;
        if (!ok(nx, ny)) continue;
        if (dx && dy && (!ok(x + dx, y) || !ok(x, y + dy))) continue; // sin cortar esquinas
        const nk = clave(nx, ny), ng = gk + (dx && dy ? 1.41 : 1) * (coste ? coste(nx, ny) : 1);
        if (ng >= (g.get(nk) ?? Infinity)) continue;
        g.set(nk, ng);
        padre.set(nk, k);
        push([ng + h(nx, ny), nx, ny]);
      }
  }
  const pts: [number, number][] = [];
  for (let k: number | undefined = mejor; k !== undefined; k = padre.get(k)) {
    const x = Math.floor(k / 65536) - 32768, y = (k % 65536) - 32768;
    pts.push([x + 0.5, y + 0.5]);
  }
  pts.reverse();
  return acabar(ax, ay, bx, by, pts, mejorH, sx, sy, gx, gy, pisable, parcial, coste);
}
/** v0.99.379: el mismo A* con listas de números en una ventana de 256×256 casillas (unas 5 veces más rápido que con Map). Devuelve
 *  'fuera' si la búsqueda se sale de la ventana (entonces se usa el de siempre) y 'sigue' si se acaba el rato: se retoma donde iba. */
const VL = 256;
function crearVentana() {
const vG = new Float64Array(VL * VL), vPadre = new Int32Array(VL * VL), vSello = new Int32Array(VL * VL), vPisa = new Int8Array(VL * VL), vSelloP = new Int32Array(VL * VL);
let v = 0; const hF: number[] = [], hN: number[] = [];
let ox = 0, oy = 0, gx = 0, gy = 0, fc = 1, fin = 0, mejor = 0, mejorH = 0, n = 0, tope = 0, pisable: Pisable = () => false, coste: Coste | undefined;
  const h = (x: number, y: number) => { const dx = Math.abs(x - gx), dy = Math.abs(y - gy); return (Math.max(dx, dy) + 0.41 * Math.min(dx, dy)) * fc; };
  const ok = (i: number) => { if (vSelloP[i] === v) return vPisa[i] === 1; vSelloP[i] = v; const p = pisable(ox + (i & 255) + 0.5, oy + (i >> 8) + 0.5); vPisa[i] = p ? 1 : 0; return p; };
  const push = (f: number, k: number) => { let i = hF.length; hF.push(f); hN.push(k); while (i > 0) { const p = (i - 1) >> 1; if (hF[p] <= f) break; hF[i] = hF[p]; hN[i] = hN[p]; i = p; } hF[i] = f; hN[i] = k; };
  const pop = () => { const top = hN[0], f = hF.pop()!, k = hN.pop()!, n = hF.length; if (n) { let i = 0; for (;;) { let a = 2 * i + 1; if (a >= n) break; if (a + 1 < n && hF[a + 1] < hF[a]) a++; if (hF[a] >= f) break; hF[i] = hF[a]; hN[i] = hN[a]; i = a; } hF[i] = f; hN[i] = k; } return top; };
  function empezar(sx: number, sy: number, Gx: number, Gy: number, p: Pisable, top: number, c?: Coste): boolean {
    if (Math.abs(Gx - sx) > 100 || Math.abs(Gy - sy) > 100) return false;
    gx = Gx; gy = Gy; pisable = p; tope = top; coste = c; ox = ((sx + gx) >> 1) - VL / 2; oy = ((sy + gy) >> 1) - VL / 2; v++; fc = c ? 0.6 : 1; hF.length = 0; hN.length = 0;
    const ini = (sy - oy) * VL + (sx - ox); fin = (gy - oy) * VL + (gx - ox); mejor = ini; mejorH = h(sx, sy); n = 0;
    vG[ini] = 0; vSello[ini] = v; vPadre[ini] = -1; push(mejorH, ini); return true;
  }
  /** busca hasta que den las `hasta` (performance.now) */
  function seguir(hasta: number): { pts: [number, number][]; h: number } | 'fuera' | 'sigue' {
  while (hF.length && n < tope) {
    if (hasta !== Infinity && (n & 15) === 15 && performance.now() >= hasta) { n++; tope++; return 'sigue'; }
    n++;
    const k = pop(), x = k & 255, y = k >> 8;
    if (k === fin) { mejor = k; mejorH = 0; break; }
    if (x < 1 || y < 1 || x > VL - 2 || y > VL - 2) return 'fuera';
    const hk = h(ox + x, oy + y), gk = vG[k]; if (hk < mejorH) { mejorH = hk; mejor = k; }
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const q = k + dy * VL + dx;
      if (!ok(q) || (dx && dy && (!ok(k + dx) || !ok(k + dy * VL)))) continue; // sin cortar esquinas
      const X = ox + x + dx, Y = oy + y + dy, ng = gk + (dx && dy ? 1.41 : 1) * (coste ? coste(X, Y) : 1);
      if (vSello[q] === v && ng >= vG[q]) continue;
      vSello[q] = v; vG[q] = ng; vPadre[q] = k; push(ng + h(X, Y), q);
    }
  }
  const pts: [number, number][] = [];
  for (let k = mejor; k >= 0; k = vPadre[k]) pts.push([ox + (k & 255) + 0.5, oy + (k >> 8) + 0.5]);
  return { pts: pts.reverse(), h: mejorH };
  }
  return { empezar, seguir };
}
const ventana = crearVentana(); let ventanaLenta: ReturnType<typeof crearVentana> | null = null;
/** Una búsqueda que se hace a ratos (solo una a la vez): `seguir` devuelve undefined mientras no acaba. Da lo mismo que buscarRuta si el terreno no cambia por medio. */
export function rutaARatos(ax: number, ay: number, bx: number, by: number, pisable: Pisable, tope: number, coste?: Coste): (hasta: number) => [number, number][] | null | undefined {
  const sx = Math.floor(ax), sy = Math.floor(ay), gx = Math.floor(bx), gy = Math.floor(by), w = (ventanaLenta ??= crearVentana());
  if ((sx === gx && sy === gy) || !w.empezar(sx, sy, gx, gy, pisable, tope, coste)) return () => buscarRuta(ax, ay, bx, by, pisable, tope, true, coste);
  return (hasta) => { const r = w.seguir(hasta); return r === 'sigue' ? undefined : r === 'fuera' ? buscarConMapa(ax, ay, bx, by, pisable, tope, true, coste) : acabar(ax, ay, bx, by, r.pts, r.h, sx, sy, gx, gy, pisable, true, coste); };
}
/** Remata el camino: si no se llegó, vale acercarse lo más posible (solo si se avanza de verdad), y se quitan los puntos de más. */
function acabar(ax: number, ay: number, bx: number, by: number, pts: [number, number][], mejorH: number, sx: number, sy: number, gx: number, gy: number, pisable: Pisable, parcial: boolean, coste?: Coste): [number, number][] | null {
  const dx0 = Math.abs(sx - gx), dy0 = Math.abs(sy - gy), h0 = (Math.max(dx0, dy0) + 0.41 * Math.min(dx0, dy0)) * (coste ? 0.6 : 1);
  if (mejorH > 0 && (!parcial || mejorH >= h0 - 1)) return null;
  if (mejorH === 0) pts[pts.length - 1] = [bx, by];
  // simplificar: saltar puntos intermedios cuando hay línea recta libre
  const out: [number, number][] = [];
  let i = 0;
  let cx = ax, cy = ay;
  while (i < pts.length) {
    let j = pts.length - 1;
    // con coste: desde un camino solo se ataja por el camino (si no, el atajo cruzaría el campo)
    const ref = coste ? coste(Math.floor(cx), Math.floor(cy)) : 0, pis: Pisable = coste ? (x, y) => pisable(x, y) && coste(Math.floor(x), Math.floor(y)) <= ref + 0.01 : pisable;
    while (j > i && !lineaLibre(cx, cy, pts[j][0], pts[j][1], pis)) j--;
    out.push(pts[j]);
    [cx, cy] = pts[j];
    i = j + 1;
  }
  return out;
}
