import { afterEach, describe, expect, it, vi } from 'vitest';
import { bajar, esDescarga, SinDescarga } from './descarga';

const bueno = () => new Response(new Blob(['hola']).stream().pipeThrough(new CompressionStream('deflate')));
afterEach(() => { vi.unstubAllGlobals(); });

describe('descarga del archivo 3D', () => {
  it('si falla la conexión, lo vuelve a intentar', async () => {
    const f = vi.fn().mockRejectedValueOnce(new TypeError('Failed to fetch')).mockResolvedValueOnce(new Response('', { status: 503 })).mockImplementation(async () => bueno()); vi.stubGlobal('fetch', f);
    expect(new TextDecoder().decode(await bajar('x', [0, 0]))).toBe('hola'); expect(f).toHaveBeenCalledTimes(3);
  });
  it('si no hay manera, dice que es la descarga y no el navegador', async () => {
    const f = vi.fn(async () => new Response('no está', { status: 404 })); vi.stubGlobal('fetch', f);
    const e = await bajar('x', [0, 0]).catch((q) => q); expect(e).toBeInstanceOf(SinDescarga); expect(esDescarga(e)).toBe(true); expect(f).toHaveBeenCalledTimes(3);
  });
  it('un archivo que llega roto o es otra cosa cuenta como mala descarga', async () => {
    vi.stubGlobal('fetch', async () => new Response('<!doctype html>')); expect(esDescarga(await bajar('x', []).catch((q) => q))).toBe(true);
  });
  it('distingue los fallos del navegador', () => {
    expect(esDescarga(new Error('sin WebGL2'))).toBe(false);
    expect(esDescarga(new TypeError('Failed to fetch dynamically imported module: vista.js'))).toBe(true); expect(esDescarga(new TypeError('x is not a function'))).toBe(false);
  });
});
