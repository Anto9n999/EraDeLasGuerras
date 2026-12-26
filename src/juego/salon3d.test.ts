import { describe, it, expect } from 'vitest';
import * as IC from './interiorCastillo';
import * as S3 from './salon3d';
import * as M3 from './mazmorra3d';
import * as AD from './adornosCastillo';
import * as DCO from './decoracion';
import { INTERIOR } from '../tres/casaModelos';
import { ADORNOS3D } from '../tres/adornosModelos';

describe('v0.99.508: el salón del trono dentro del castillo', () => {
  it('se llega andando al trono, a todas las alas, a las cunas y a las esposas, con cualquier nivel', () => {
    for (let n = 1; n <= 15; n++) for (const mod of [0, 60]) {
      const l = IC.interior(1 + (n % 6), n, mod, 'B'), w = l.capa.w, v = M3.alcanza(l.capa.t, w, l.ini, new Set(l.tapas)), va = (x: number, y: number) => v[Math.floor(y) * w + Math.floor(x)];
      expect(l.zonas.length).toBe(1 + [3, 6, 9, 12].filter((q) => n >= q).length);
      for (const z of l.zonas) { let k = 0; for (let y = z.y0; y <= z.y1; y++) for (let x = z.x0; x <= z.x1; x++) k += va(x + z.dx, y + z.dy); expect(k, `nivel ${n} ${z.id}`).toBeGreaterThan(50); }
      const tr = l.puntos.find((p) => p.id === 'trono')!; expect(va(tr.x, tr.y)).toBe(1); for (const c of l.cunas) expect(Math.max(va(c.x, c.y), va(c.x, c.y - 1), va(c.x + 1, c.y), va(c.x - 1, c.y))).toBe(1); for (const d of l.damas) expect(va(d.x, d.y), `dama nivel ${n}`).toBe(1);
      expect(l.capa.t.every((c, k) => !c || (k % w > 1 && k % w < w - 2 && k > 2 * w))).toBe(true);
    }
  });
  it('los adornos guardados salen en su sitio, y los de salas que ya no existen vuelven al baúl', () => {
    const p: DCO.Pieza[] = [{ id: 'sillon_0', x: 10, y: 8, e: 1 }, { id: AD.ADORNOS.find((a) => a.fam.id === 'cuadro')!.id, x: 11, y: 0 }, { id: 'maceta', x: 3, y: 6 }]; p[0].id = AD.ADORNOS.find((a) => a.fam.id === 'sillon')!.id;
    const l = IC.interior(2, 3, 0, 'B', p), z = l.zonas[0], s = l.muebles.find((m) => m.m === 'ad_sillon')!, c = l.muebles.find((m) => m.m === 'ad_cuadro')!;
    expect([s.x, s.y, s.r]).toEqual([10.5 + z.dx, 8.5 + z.dy, 1]); expect(l.tapas).toContain((8 + z.dy) * l.capa.w + 10 + z.dx); expect(c.y).toBeCloseTo(1 + z.dy, 1);
    expect(S3.sinSitio(p, l.zonas)).toEqual([p[2]]); expect(S3.aPlano(l.zonas, 10 + z.dx, 8 + z.dy)).toEqual({ x: 10, y: 8, zona: 'trono' });
  });
  it('ventanas, cuadros y tapices van siempre contra un muro', () => {
    for (const n of [1, 6, 12]) { const l = IC.interior(2, n, 20, 'B'), w = l.capa.w; for (const m of l.muebles) if (['ventana', 'tapiz', 'cuadro', 'aplique'].includes(m.m)) { const [i, j] = [[0, -1], [1, 0], [0, 1], [-1, 0]][m.r]; expect(l.capa.t[(Math.floor(m.y - j * 0.1) + j) * w + Math.floor(m.x - i * 0.1) + i], `${m.m} ${m.x},${m.y},${m.r}`).toBe(0); } }
  });
  it('cada adorno y cada trofeo tiene su modelo en 3D', () => {
    for (const id of [...DCO.IDS_MUEBLE, ...AD.ADORNOS.map((a) => a.id)]) { const m = S3.modelo(id).m; expect(m.startsWith('ad_') ? m.slice(3) in ADORNOS3D : m in INTERIOR, id).toBe(true); }
  });
});
