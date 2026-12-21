// v0.99.370: trabajo pesado del mundo en otros hilos (la primera vez que se abre el juego; luego se guarda en el navegador):
//  · 'hidro': ríos y lagos de una región (lo más caro del arranque), para pasarlos al hilo principal;
//  · 'vista': (con los ríos que dejó guardados el hilo principal) muestrea filas de la imagen del mundo entero (tipo, nivel y continente del agua profunda); el color se pone fuera.
type Pedido =
  | { tipo: 'hidro'; ls: Record<string, string>; reg: number }
  | { tipo: 'vista'; ls: Record<string, string>; w: number; y0: number; y1: number; paso: number };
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
  await M.precargarHidrografia(); // los ríos ya calculados y guardados por el hilo principal (si no, se calculan aquí)
  const { w, y0, y1, paso } = d;
  const n = (y1 - y0) * w, tipo = new Uint8Array(n), nivel = new Int8Array(n), cont = new Float32Array(n);
  for (let y = y0; y < y1; y++) for (let x = 0; x < w; x++) {
    const tx = M.X_MIN + x * paso + 8, ty = M.Y_MIN + y * paso + 8, m = M.muestra(tx, ty), i = (y - y0) * w + x;
    tipo[i] = m.tipo; nivel[i] = m.nivel;
    if (m.tipo === M.T.PROFUNDO) cont[i] = M.continente(tx, ty);
  }
  yo.postMessage({ y0, tipo, nivel, cont }, [tipo.buffer, nivel.buffer, cont.buffer]);
};
