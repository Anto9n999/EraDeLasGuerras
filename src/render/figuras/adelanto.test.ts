import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
// un hilo de mentira que apunta lo que le piden y contesta cuando se le dice
type Pide = { k: string; ps: string[] };
const hilos: { onmessage?: (e: { data: unknown }) => void; pedidos: Pide[] }[] = [];
class Falso { onmessage?: (e: { data: unknown }) => void; pedidos: Pide[] = []; constructor() { hilos.push(this); } postMessage(p: Pide) { this.pedidos.push(p); } terminate() {} }
const contesta = () => { const h = hilos[0], p = h.pedidos.at(-1)!; for (const q of p.ps) h.onmessage!({ data: { q: p.k + '#' + q, f: { w: 1, h: 1, d: new Uint8ClampedArray(4), k: 3, vis: [16, 16] } } }); h.onmessage!({ data: { fin: p.k } }); };
describe('figuras por adelantado', () => {
  beforeAll(() => { vi.stubGlobal('Worker', Falso); vi.stubGlobal('OffscreenCanvas', class {}); vi.stubGlobal('ImageData', class {}); vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, getContext: () => ({ putImageData() {} }) }) }); });
  afterAll(() => { vi.unstubAllGlobals(); });
  it('de cuatro en cuatro, primero lo que pelea, sin repetir lo que ya se dibujó aquí y cada pose una vez', async () => {
    const A = await import('./adelanto'), { densidad, visDe } = await import('../hd'), P = ['a', 'b', 'c', 'd', 'e', 'f'];
    expect(A.recoge('u:x', 'a')).toBeNull(); // nadie la ha encargado
    A.encarga('u:x', P, 1); A.encarga('u:x', P, 1); const h = hilos[0]; expect(h.pedidos).toEqual([{ k: 'u:x', ps: ['a', 'b', 'c', 'd'] }]);
    expect(A.recoge('u:x', 'e')).toBeNull(); // hace falta ya: se dibuja aquí y no se vuelve a pedir
    A.encarga('v', ['z'], 0); A.encarga('u:y', ['m'], 3); contesta(); expect(h.pedidos[1].k).toBe('u:y'); contesta(); expect(h.pedidos[2]).toEqual({ k: 'u:x', ps: ['f'] }); contesta(); expect(h.pedidos[3].k).toBe('v');
    const c = A.recoge('u:x', 'a')!; expect(densidad(c)).toBe(3); expect(visDe(c)).toEqual([16, 16]); expect(A.recoge('u:x', 'a')).toBeNull(); expect(A.recoge('u:x', 'e')).toBeNull();
  });
});
