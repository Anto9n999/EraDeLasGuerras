import { describe, expect, it } from 'vitest';
import { F_CARA, F_FIG, F_SUELO, PASE_0, SUELO, V_FIG, clasesSuelo } from './sombreado';
describe('suelo 3D', () => {
  it('v0.99.408: los detalles de cada bioma usan la marca de color fijo (+1024), no la antigua (+64)', () => {
    // con la marca vieja se cogía la paleta de 64 filas más abajo: brea verde lima, lava blanca, ciénaga naranja
    expect(SUELO(2)).not.toMatch(/\+64\./);
    expect(SUELO(2)).toMatch(/f=pBrea;/); expect(SUELO(2)).toMatch(/fila=f\+1024\./);
  });
  it('se reparte en tres programas: uno solo con todo tardaba 46 s en compilar en Windows y congelaba la página', () => {
    expect(F_CARA).not.toContain('vec2 suelo('); for (const p of [0, 1, 2] as const) expect(F_SUELO(p)).toContain(`#define PASE ${p}\n`);
    // un «return» a mitad de estas funciones o los ruidos de uno en uno vuelven a disparar el tiempo de compilar
    const cuerpo = (n: string) => { const i = SUELO(2).indexOf(n); return SUELO(2).slice(i, SUELO(2).indexOf('return o; }', i)); }; expect(cuerpo('float detalle(')).not.toContain('return'); expect(SUELO(2).match(/\bru\(/g)!.length).toBeLessThan(12);
  });
  it('cada tesela sabe qué pasadas necesita: el agua y los biomas raros, también si están en su borde', () => {
    const d = new Uint16Array(1024), pon = (x: number, y: number, g: number, b: number) => { d[(y * 16 + x) * 4 + 1] = g; d[(y * 16 + x) * 4 + 2] = b; }; expect([...clasesSuelo(d)]).toEqual([0, 0, 0, 0, 0]);
    for (const c of PASE_0) pon(c, 3, 2, c); pon(5, 5, 2, 40); expect(clasesSuelo(d)[0]).toBe(0);
    pon(15, 4, 2, 13); expect([...clasesSuelo(d)]).toEqual([2, 0, 2, 0, 0]); pon(0, 0, 130, 0); expect([...clasesSuelo(d)]).toEqual([3, 1, 2, 1, 0]);
  });
});

describe('v0.99.501 (H051): las figuras, detrás de lo que las tapa', () => {
  it('cada punto se compara con su propia hondura, no toda la figura con la de lo alto de su celda', () => {
    expect(V_FIG).toContain('out float ky'); expect(F_FIG).toMatch(/tapa=prof-\(12\.\+\(ky>0\.\?/);
  });
});
