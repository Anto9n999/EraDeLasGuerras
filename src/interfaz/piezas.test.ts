import { describe, expect, it } from 'vitest';
import * as P from './piezas';

describe('piezas de los menús', () => {
  it('la rejilla siempre tiene filas enteras, también vacía', () => {
    for (const [n, h] of [[0, 12], [1, 12], [12, 12], [13, 24], [30, 36]]) { expect(P.huecos(n)).toBe(h); expect(P.rejilla(Array(n).fill({ img: '' })).match(/class="cas-h"/g)!.length).toBe(h); }
  });
  it('las barras no se salen aunque el dato se pase o falte', () => { expect(P.barra(3)).toContain('width:100%'); expect(P.barra(-1)).toContain('width:0%'); expect(P.barra(NaN)).toContain('width:0%'); });
  it('las comillas del título no rompen la casilla', () => { expect(P.casilla({ img: '', titulo: 'un "sello"' })).toContain('title="un &quot;sello&quot;"'); });
});
