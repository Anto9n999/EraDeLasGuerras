import { describe, expect, it, vi } from 'vitest';
import * as T from './tablas';
import { hace, OBRAS, type Obra } from './obras';
import { elige, foto, trabaja, MS_AQUI } from './taller';
import { sencillo } from './sencillo';
import { VISTA_PLANA as V } from './formas';

const R = T.RAMPA.fuego, tajo = (forma: 'arco' | 'lanza' | 'aplastar' | 'disparo'): Obra => ['tajo', { forma, alcance: 1.6, min: 0, ancho: 0.4, dir: 0.5, espejo: false, gesto: T.GESTO_ARMA.espada_larga!, cal: 3, R, E: R }];
/** uno de cada encargo */
const UNO: Obra[] = [tajo('arco'), tajo('lanza'), tajo('aplastar'), tajo('disparo'), ['especial', 'torbellino', 0, 2, R], ['especial', 'dardos', 0, 4, R], ['especial', 'carga', 0, 4, R], ['impacto', 'carne', 20, 0.5, true, 1, 0.3], ['remate', T.REMATE.veneno.remate, 'veneno', 20, 1, 1, 0], ['cifra', '128'], ['muerteJefe', 40, R, 'carne', 1], ['muerte', 20, R, 'carne', 1], ['gesto', 'parada', 0.4], ['boca', 'fogonazo', 0.4, R, 2], ['llegada', 'explosion', 20, R, 1], ['pinchos', 1.8, 1], ['garra', T.perfil('z', { nombre: '' } as never).cerca, 0.4, 'fisico', 1], ['golpazo', 'barrida', 2, R, 1, 0], ['aura', T.ESTADO.veneno.aura, 20, 16, 'veneno'], ['aviso', 2, 'fuego'], ['union', 'rayo', 60, 20, R, 2], ['proyectil', 'flecha', 0.4, R, 1]];

describe('dibujar sin parar el juego', () => {
  it('todos los encargos se pueden mandar a otro hilo, y salen igual', () => {
    expect(new Set(UNO.map((o) => o[0]))).toEqual(new Set(Object.keys(OBRAS)));
    for (const o of UNO) { const e = { k: 'x', o, p: 0.4, i: 3, V }, a = hace(e), b = hace(structuredClone(e)); expect(a.puntos(), o[0]).toBeGreaterThan(0); expect(b.w, o[0]).toBe(a.w); expect(Array.from(b.d), o[0]).toEqual(Array.from(a.d)); }
  });
  it('mientras no está el dibujo se pinta algo sencillo, siempre', () => {
    for (const o of UNO) { if (o[0] === 'aura') continue; const c = { fillRect: vi.fn(), strokeText: vi.fn(), fillText: vi.fn() }; sencillo(c as unknown as CanvasRenderingContext2D, o, 0.3, V, 2, 0, 0); expect(c.fillRect.mock.calls.length + c.fillText.mock.calls.length, o[0]).toBeGreaterThan(0); expect(c.fillRect.mock.calls.length, o[0]).toBeLessThan(200); }
  });
  it('primero lo importante y, entre iguales, lo que aún llega a tiempo', () => {
    const l = [{ n: 'tarde', prio: 1, para: 5 }, { n: 'luego', prio: 1, para: 30 }, { n: 'pronto', prio: 1, para: 20 }, { n: 'poco', prio: 0, para: 11 }];
    expect(elige(l, 10)!.n).toBe('pronto'); expect(elige([...l, { n: 'rey', prio: 3, para: 0 }], 10)!.n).toBe('rey'); expect(elige([], 0)).toBe(null);
  });
  it('sin otro hilo: pedir no dibuja, y cada vuelta hace solo un rato', () => {
    (globalThis as unknown as { document: unknown }).document = { createElement: () => ({ getContext: () => ({ putImageData: () => undefined }) }) }; (globalThis as unknown as { ImageData: unknown }).ImageData ??= class {}; 
    const pide = () => { let n = 0; for (let i = 0; i < 40; i++) if (foto('p' + i, ['especial', 'torbellino', i, 3, R], 0.4, i, V, 1)) n++; return n; };
    expect(pide()).toBe(0); trabaja(''); const n = pide(); expect(n).toBeGreaterThan(0); expect(n).toBeLessThan(40); expect(MS_AQUI).toBeLessThanOrEqual(4); for (let i = 0; i < 60; i++) trabaja(''); expect(pide()).toBe(40);
  });
});
