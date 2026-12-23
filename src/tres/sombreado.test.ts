import { describe, expect, it } from 'vitest';
import { SUELO } from './sombreado';
describe('suelo 3D', () => {
  it('v0.99.408: los detalles de cada bioma usan la marca de color fijo (+1024), no la antigua (+64)', () => {
    // con la marca vieja se cogía la paleta de 64 filas más abajo: brea verde lima, lava blanca, ciénaga naranja
    expect(SUELO).not.toMatch(/fila=[^;]*\+64\./);
    expect(SUELO).toMatch(/fila=pBrea\+1024\./);
  });
});
