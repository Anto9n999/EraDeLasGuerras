// VISTA 3D: el archivo de los modelos viene «por columnas» (scripts/hornear3d.mjs): primero el byte 0 de todas las fichas, luego el 1… Así lo parecido
// queda junto y pesa la mitad. Aquí se devuelve cada cosa a su sitio, a trozos pequeños para no pedir memoria de golpe.
/** deja en `sale` las fichas de `paso` bytes que en `d` están por columnas */
function filas(d: Uint8Array, paso: number, sale: Uint8Array): Uint8Array {
  const m = d.length / paso; if (paso === 2) { for (let i = 0, k = 0; i < m; i++) { sale[k++] = d[i]; sale[k++] = d[m + i]; } return sale; }
  for (let k = 0; k < paso; k++) for (let i = 0, o = k, q = k * m; i < m; i++, o += paso) sale[o] = d[q++]; return sale;
}
/** lo mismo sobre el propio archivo, trozo a trozo (`cuantas` fichas en cada uno) */
export function enFilas(d: Uint8Array, paso: number, cuantas: number) { const n = cuantas * paso, tmp = new Uint8Array(Math.min(n, d.length)); for (let o = 0; o < d.length; o += n) { const q = d.subarray(o, o + n), t = tmp.subarray(0, q.length); t.set(q); filas(t, paso, q); } }
