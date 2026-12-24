import { describe, it, expect } from 'vitest';
import * as M from '../mundo/mundo';

describe('abismos (v0.66)', () => {
  it('hay grietas de abismo en la tierra volcánica y no se pueden cruzar andando', () => {
    let p: [number, number] | null = null;
    for (let y = 11400; y < 11440 && !p; y++) for (let x = 2700; x < 2740 && !p; x++) if (M.tipoEn(x, y) === M.T.ABISMO) p = [x, y];
    expect(p).not.toBeNull();
    expect(M.VELOCIDAD[M.T.ABISMO]).toBe(0);
    expect(M.NOMBRE_TIPO[M.T.ABISMO]).toBe('Abismo');
    expect(M.NOMBRE_TIPO.length).toBe(M.NUM_TIPOS);
    expect(M.VELOCIDAD.length).toBe(M.NUM_TIPOS);
    const [x, y] = p!;
    let volcan = 0; // alrededor de la grieta hay tierra volcánica
    for (let d = -4; d <= 4; d++) for (let e = -4; e <= 4; e++) if (M.tipoEn(x + d, y + e) === M.T.VOLCAN) volcan++;
    expect(volcan).toBeGreaterThan(0);
  }, 600000);
});
