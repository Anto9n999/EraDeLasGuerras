// v0.99.370: trabajo pesado del mundo en otros hilos (la primera vez que se abre el juego; luego se guarda en el navegador):
//  · 'hidro': ríos y lagos de una región (lo más caro del arranque), para pasarlos al hilo principal;
//  · 'trozo': un trozo de terreno de 32×32 casillas (la carga por trozos, ver cargaTrozos.ts);
//  · 'vista': (con los ríos que dejó guardados el hilo principal) muestrea filas de la imagen del mundo entero (tipo, nivel y continente del agua profunda); el color se pone fuera.
type Pedido =
  | { tipo: 'hidro'; ls: Record<string, string>; reg: number }
  | { tipo: 'trozo'; ls: Record<string, string>; semilla: number; ver: number; prot?: [number, number][]; cx: number; cy: number }
  | { tipo: 'lejos'; ls: Record<string, string>; semilla: number; ver: number; prot?: [number, number][]; l: [p: number, x: number, y: number][] }
  | { tipo: 'vista'; ls: Record<string, string>; w: number; y0: number; y1: number; paso: number };
let hidroLista = false;
let mundo: typeof import('../mundo/mundo') | null = null;
async function cargar(ls: Record<string, string>) {
  if (mundo) return mundo;
  // el mundo lee la semilla y el modo del almacenamiento del navegador: aquí se le da una copia
  (globalThis as unknown as { localStorage: Pick<Storage, 'getItem'> }).localStorage = { getItem: (k: string) => ls[k] ?? null };
  return (mundo = await import('../mundo/mundo'));
}
self.onmessage = async (e: MessageEvent<Pedido>) => {
  const d = e.data, M = await cargar(d.ls), yo = self as unknown as Worker;
  if (d.tipo === 'hidro') { yo.postMessage({ reg: d.reg, hidro: M.hidroDe(d.reg) }); return; }
  if (d.tipo === 'trozo') { // v0.99.371: trozos de terreno adelantados a donde va el jugador
    if (!hidroLista) { await M.precargarHidrografia(); hidroLista = true; }
    if (d.prot) M.protegerTerreno(d.prot);
    if (M.SEMILLA !== d.semilla) { yo.postMessage({ cx: d.cx, cy: d.cy, ver: -1 }); return; }
    const t = M.calcularTrozoSolo(d.cx, d.cy);
    yo.postMessage({ cx: d.cx, cy: d.cy, ver: d.ver, t }, [t.tipos.buffer, t.suelo.buffer, t.nivel.buffer, t.forma.buffer, t.esc.buffer, t.alt.buffer, t.sueP.buffer, t.nivP.buffer]);
    return;
  }
  if (d.tipo === 'lejos') { // v0.99.440: el terreno de la vista lejana (src/tres/lectura.ts)
    if (!hidroLista) { await M.precargarHidrografia(); hidroLista = true; }
    if (d.prot) M.protegerTerreno(d.prot);
    const L = await import('../tres/lectura'), r = M.SEMILLA === d.semilla ? d.l.map(([p, x, y]) => ({ p, x, y, ...L.bloqueLejos(p, x, y) })) : [];
    yo.postMessage({ lejos: r, ver: r.length ? d.ver : -1 }, r.flatMap((q) => [q.d.buffer, q.s.buffer]));
    return;
  }
  await M.precargarHidrografia(); // los ríos ya calculados y guardados por el hilo principal (si no, se calculan aquí)
  const { w, y0, y1, paso } = d;
  const n = (y1 - y0) * w, tipo = new Uint8Array(n), nivel = new Int8Array(n), cont = new Float32Array(n);
  for (let y = y0; y < y1; y++) for (let x = 0; x < w; x++) {
    const tx = M.X_MIN + x * paso + 8, ty = M.Y_MIN + y * paso + 8, m = M.muestra(tx, ty), i = (y - y0) * w + x;
    tipo[i] = m.tipo; nivel[i] = m.nivel;
    if (m.tipo === M.T.PROFUNDO || m.tipo === M.T.MAR_HELADO || m.tipo === M.T.HIELO_GRUESO) cont[i] = M.continente(tx, ty);
  }
  yo.postMessage({ y0, tipo, nivel, cont }, [tipo.buffer, nivel.buffer, cont.buffer]);
};
