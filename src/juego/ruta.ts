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
  // si no se llegó, vale acercarse lo más posible (pero solo si se avanza de verdad)
  if (mejorH > 0 && (!parcial || mejorH >= h(sx, sy) - 1)) return null;
  const pts: [number, number][] = [];
  for (let k: number | undefined = mejor; k !== undefined; k = padre.get(k)) {
    const x = Math.floor(k / 65536) - 32768, y = (k % 65536) - 32768;
    pts.push([x + 0.5, y + 0.5]);
  }
  pts.reverse();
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
