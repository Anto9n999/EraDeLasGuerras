import { describe, it, expect } from 'vitest';
import * as M from './mundo';

describe('cordilleras: terreno protegido (v0.99.193)', () => {
  it('donde ya había estructuras el suelo no se levanta; fuera, sí', () => {
    let px = 0, py = 0;
    for (let y = 2000; y < M.BASE && !px; y += 200) for (let x = 2000; x < M.BASE; x += 200) if (M.fuerzaCordillera(x, y) > 0.95 && M.continente(x, y) > 0.56) { px = x; py = y; break; }
    expect(px).toBeGreaterThan(0); // también hay cordilleras en el mundo original
    const lejos = [px + 400, py] as const;
    const antes = M.alturaNiveles(px, py), antesLejos = M.alturaNiveles(...lejos);
    M.protegerTerreno([[px, py]]);
    expect(M.alturaNiveles(px, py)).toBeLessThan(antes);
    expect(M.alturaNiveles(...lejos)).toBe(antesLejos);
    expect(M.protegidosLista()).toEqual([[px, py]]);
  });
});
