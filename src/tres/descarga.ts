// VISTA 3D: bajar el archivo de los modelos. Con mala conexión se vuelve a intentar, y si no hay manera se distingue de «este navegador no puede».
export class SinDescarga extends Error {}
const espera = (ms: number) => new Promise<void>((r) => { setTimeout(r, ms); });

/** baja un archivo comprimido y lo devuelve abierto; `pausas` = lo que se espera antes de cada nuevo intento */
export async function bajar(url: string, pausas = [1000, 3000]): Promise<ArrayBuffer> {
  if (typeof DecompressionStream === 'undefined') throw new Error('sin DecompressionStream'); // navegador viejo: volver a bajarlo no lo arregla
  for (let i = 0; ; i++) {
    try { const r = await fetch(url); if (!r.ok || !r.body) throw new Error(`respuesta ${r.status}`); return await new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer(); }
    catch (e) { if (i >= pausas.length) throw new SinDescarga(`no se ha podido cargar ${url}: ${e instanceof Error ? e.message : e}`); await espera(pausas[i]); }
  }
}
/** ¿ha fallado por la conexión? (el archivo de los modelos o un trozo del propio juego, que cada navegador dice a su manera) */
export const esDescarga = (e: unknown) => e instanceof SinDescarga || (e instanceof TypeError && /dynamically imported module|importing a module script/i.test(e.message));
