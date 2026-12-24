// EFECTOS DE COMBATE, el hilo aparte: aquí se dibujan los fotogramas nuevos, punto a punto, sin parar el juego. Devuelve cada uno como imagen ya lista.
import { hace, type Encargo } from './obras';
self.onmessage = async (ev: MessageEvent<Encargo>) => {
  const e = ev.data, yo = self as unknown as Worker, t0 = performance.now();
  try {
    const t = hace(e), hay = t.puntos() > 0, im = hay ? await createImageBitmap(new ImageData(new Uint8ClampedArray(t.d.buffer as ArrayBuffer, 0, t.w * t.h * 4), t.w, t.h)) : null;
    yo.postMessage({ k: e.k, c: im, x: t.x0, y: t.y0, w: t.w, h: t.h, ms: performance.now() - t0 }, im ? [im] : []);
  } catch (err) { yo.postMessage({ k: e.k, mal: String(err) }); }
};
